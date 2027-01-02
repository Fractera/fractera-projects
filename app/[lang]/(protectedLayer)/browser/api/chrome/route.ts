// @api the connection of the person's own Chrome which are connected our page opened by their press the switch the reminder
import { NextRequest, NextResponse } from "next/server"
import { browserState } from "@/lib/browser/neighbour"
import { chatSql } from "@/lib/chat/server"
import { beginCheck, beginOpen, endOfCheck, endOpen, isOnItsWay, lookCheck, waitCheck } from "@/lib/chrome/check.mjs"
import { beginRound, computersOf, keepFresh, newKey, seeRound, takeOldChoice, waitChoice } from "@/lib/chrome/computers.mjs"
import { isOff } from "@/lib/chrome/home.mjs"
import { askLook, askOpen, chromeGiven, isChrome, kindOf, newNumber, toTheEnd } from "@/lib/chrome/neighbour.mjs"
import { remindOfRoad } from "@/lib/chrome/remind.mjs"
import { KEYS, STORE } from "@/lib/chrome/road.mjs"
import { forgetRoad, roomCame } from "@/lib/chrome/room.mjs"
import { keepGone, keepList, keepOpen, keepOut, keepSelf, keepStop, keepSwitch, holdsChrome, lastOf, OPEN_LONGEST, showOf } from "@/lib/chrome/store.mjs"
import { lineOf } from "@/lib/chrome/words.mjs"
import { zoneHere } from "@/lib/clock.mjs"
import { elementDirOf } from "@/lib/cron/pen.mjs"
import { ownId } from "@/lib/own-id"
import { ownSiteUrl } from "@/lib/own-site"
import { adminOfMiniApp, fromOwnPage } from "../../../tg/_libs/admin-only"
import { writeTo } from "../../_libs/link"
import { signed } from "../../_libs/press"

// THE CONNECTION OF THE PERSON'S CHROME (core step 1042, plan 12). The element that gives `chrome-open` sees the person's Chromes and opens one page in one of them; this door carries that to the
// road of the connect window and keeps the person's own presses. The older door beside it, `api/browser`, speaks with another element and stays as it is.
//   POST { do: "check", auto? }                     → { ok, last }   ONE CHECK FOR THE WHOLE HQ (1043, order T, `lib/chrome/check.mjs`): begun, or the one that runs is joined; `auto` — the app was opened and nobody pressed, then it may be held back
//   GET ?check=1                                    → { ok, last }   the same when that check has ended, or after twenty-five seconds: asked again while `last.check.runs`, and never after
//   POST { do: "list", number }                     → an answer of a list; the road asks it: the same one check. It opens nothing and needs no signature
//   POST { do: "open", chrome, initData, number, round?, page? }   → an answer of an opening; one press is one opening, always of our own page: with the house and «Нажмите сюда» (`/<lang>/chrome-page`), or, `page: "hq"`, «Ваш Личный Штаб будет работать с этим браузером» (`/<lang>/chrome-page/hq`)
//      "hq" is opened by a list a minute old at most: an older one — `error: "old_list"`, and nobody was asked. The same page in the same Chrome, asked twice at once, is one tab: the second is given the number of the first
//      the house carries a secret of that very opening after `#k=` (part V, `lib/chrome/computers.mjs`): by it the page sends the signs of its computer and the press «Управлять этим компьютером»; `round` — one number for all the openings of «Открыть на всех»
//   POST { do: "all", round, initData }              → { ok, round }   «Открыть на всех»: the server opens the house on every connected computer, one after another, each press signed by the launch that was sent once; one that goes on is joined. In memory alone: after a restart `round` is null
//   GET ?round=<round>&seen=<step>                  → { ok, round }   how it stands (`Round` of `lib/chrome/computers.mjs`), held until something changes; `round=` — the one that goes on, if any
//      `number` — the phone's own, made before it asks: cut in the middle, it looks by it. A page without one (of an older build) gets ours.
//   POST { do: "switch", on } · { do: "self", on } · { do: "stop", stop: { at, until, began } | null }   → { ok }   the switch «Мой браузер», «Действовать самому», where a spent limit stopped the road; null — they went on with it, and the reminder goes too
//   POST { do: "remind", at }                       → { ok }   an entry of our own calendar at that moment, ms
//   POST { do: "link", initData }                   → { ok }   this element's bot writes them the address of the extension
//   GET ?computers=1                                → { ok, computers }   the connected ones of the last list, each with its signs, the chosen first; nobody is asked
//   GET ?chosen=<number>                            → { ok, chosen, live }   which Chrome was chosen on its own computer in the round of that opening: held until the press, twenty-five seconds at most; asked again only while `live`
//   GET ?look=<number>                              → the same answer by its number, asked again until it is no longer `working`
//   GET ?last=1                                     → { ok, now, list, mine, allowed, self, out, outAt, check, show, busy, stop, clock, here } what is known, `last` is the same, no Chrome and no Claude is asked; `out` — nobody is signed in to Claude; `clock` — the person has said whose hour is theirs; `here` — somebody on this node gives `chrome-open`
// An answer: { ok: true, state: "working", number, tab? } (`number` — what to look by from now on; `tab` — of an opening: the tab stands open, whether it is in front is not known yet) · { ok: true, state: "done", number, … } · { ok: false, error, line, after? } — `error` is one of `REFUSALS`, `line` is ready to be shown.
//   a list:     at, account (masked), limit, chromes: [id]    the newest first; none — an answer and not a refusal
//   an opening: chrome, front — was the tab brought forward; on a server it usually cannot be (1043, T4)
// 🔒 The switch off — nothing is opened: the word is `switched_off`, and neither the core nor the neighbour is asked.
// 🔒 A show holds the Chrome from its first press to its end (1043, `api/show`): until then nobody is asked for a list or an opening, `chair_taken` is said at once; so it is with a list while a page is being opened.
// 🔒 The phone names no address: it is made here. The secret after `#` goes to that Chrome alone: neither the phone nor the log of a server sees it, and it is kept as a hash.
export const dynamic = "force-dynamic"

const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const refuse = (error: string, lang: string, after: number | null = null) => say({ ok: false, error, line: lineOf(error, lang, after), ...(after ? { after } : {}) }, error === "none" || error === "silent" ? 502 : error === "chair_taken" ? 429 : 409)
/** Why the core did not sign, in the words of this door. */
const UNSIGNED: Record<string, string> = { stale: "stale", "not-owner": "not_owner" }
const LINK: Record<string, { text: string; key: string }> = {
  ru: { text: "Расширение Claude для Chrome. Откройте эту ссылку на компьютере, в Chrome с нужной почтой:", key: "Продолжить подключение" },
  en: { text: "The Claude extension for Chrome. Open this link on the computer, in the Chrome with the right mail:", key: "Go on connecting" },
}

/** The number of the phone; null — it is no number, or one of another kind. */
const numbered = (given: unknown, kind: "l" | "n") => (given === undefined ? newNumber(kind) : kindOf(given) === kind ? (given as string) : null)

/** By a list older than that our page is not opened: it lives a minute, and the signature takes a few seconds of it. */
const LIST_IS_FRESH = 45_000
/** The road looks again by the number, so its request is not held for long; a screen that waits for the check asks nothing in between. */
const LIST_HOLD = 5000, CHECK_HOLD = 25_000, PRESS_HOLD = 25_000
const ROUND = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
const checkIo = () => ({ sql: chatSql, me: ownId(), off: switchedOff, dir: elementDirOf() })
const known = async () => ({ ...(await lastOf(chatSql)), clock: zoneHere().from === "person", here: await chromeGiven() })

type Said = Awaited<ReturnType<typeof askLook>>
/** The answer of a list asked by the road: as the one check of the HQ stands. */
async function toldCheck(number: string, lang: string) {
  const e = await endOfCheck(checkIo(), number)
  if (e?.state === "refused") return refuse(e.word, lang, e.after)
  return say(e?.state === "working" ? { ok: true, state: "working", number } : { ok: true, state: "done", number, ...(await lastOf(chatSql)).list })
}
/** `looked` — asked by the number, so an opening that is still being signed may not be known there yet. */
async function told(said: Said, number: string, lang: string, looked = false) {
  if (said.state === "working") return say({ ok: true, state: "working", number, ...(said.tab ? { tab: true } : {}) })
  if (kindOf(number) === "n") {
    if (looked && said.state === "refused" && said.word === "cut_short" && (await isOnItsWay(chatSql, number))) return say({ ok: true, state: "working", number })
    const chrome = await endOpen(chatSql, number)
    // no screen calls a Chrome connected that has just not answered
    if (chrome && said.state === "refused" && said.word === "chrome_gone") await keepGone(chatSql, chrome)
  }
  if (said.state === "refused" && said.word === "not_signed_in" && kindOf(number) === "l") await keepOut(chatSql, number)
  if (said.state === "refused") return refuse(said.word, lang, said.after)
  if (kindOf(number) === "l") {
    await keepList(chatSql, number, said.answer)
    await takeOldChoice(chatSql)
    await roomCame(checkIo(), "list")
    return say({ ok: true, state: "done", number, ...(await lastOf(chatSql)).list })
  }
  await keepOpen(chatSql, number, said.answer.chrome)
  await keepFresh(chatSql, said.answer.chrome)
  await roomCame(checkIo(), "open")
  return say({ ok: true, state: "done", number, chrome: said.answer.chrome, front: said.answer.front === true })
}

type Asked = { number: string; said: Said }
/** One page in one Chrome: its place is taken, the press is signed, the tab is asked for. */
async function openOne({ number, chrome, page, round, initData, lang }: { number: string; chrome: string; page: "hq" | "house"; round: string; initData: string; lang: string }): Promise<Asked> {
  const no = (word: string): Asked => ({ number, said: { state: "refused", word, after: null } })
  const one = await beginOpen(checkIo(), { number, chrome, page })
  if (!one) return no("chair_taken")
  if (one.joined) return { number: one.number, said: { state: "working" } }
  const s = await signed(initData)
  if (!s.token) return no(UNSIGNED[s.error ?? ""] ?? "no_press")
  const tail = page === "hq" ? "/hq" : `#k=${await newKey(chatSql, { number, chrome, round })}`
  return { number, said: await askOpen(number, { chrome, url: `${ownSiteUrl()}/${lang === "ru" ? "ru" : "en"}/chrome-page${tail}`, press: s.token, lang }, { me: ownId() }) }
}
/** The same to its end, whether the phone looks or sleeps. */
const toItsEnd = async ({ number, said }: Asked, lang: string) => told((await toTheEnd({ me: ownId(), every: 1000 }, said, number, OPEN_LONGEST)) ?? { state: "refused", word: "claude_silent", after: null }, number, lang)
/** A show holds the Chrome; null — nobody does. */
async function chair(lang: string) { const s = await showOf(chatSql), now = Date.now(); return holdsChrome(s, now) ? refuse("chair_taken", lang, s?.phase === "asks" || s?.phase === "done" ? Math.ceil(((s.until ?? now) - now) / 1000) : null) : null }
/** Why no page may be opened now; null — it may. */
const shut = async (lang: string) => (await chair(lang)) ?? ((await switchedOff()) ? refuse("switched_off", lang) : ownSiteUrl() ? null : refuse("no_address", lang))

export async function GET(req: NextRequest, ctx: { params: Promise<{ lang: string }> }) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  const q = req.nextUrl.searchParams, lang = (await ctx.params).lang
  if (q.get("last")) return say({ ok: true, ...(await known()) })
  if (q.get("check")) { await waitCheck(checkIo(), CHECK_HOLD); return say({ ok: true, last: await known() }) }
  if (q.get("computers")) return say({ ok: true, computers: await computersOf(chatSql) })
  const round = q.get("round")
  if (round !== null) return say({ ok: true, round: await seeRound(round, Number(q.get("seen")), PRESS_HOLD) })
  const chosen = q.get("chosen")
  if (chosen !== null) return kindOf(chosen) === "n" ? say({ ok: true, ...(await waitChoice(chatSql, chosen, PRESS_HOLD)) }) : say({ ok: false, error: "bad-body" }, 400)
  const look = q.get("look")
  if (look && kindOf(look) === "l" && (await endOfCheck(checkIo(), look))) { await lookCheck(checkIo(), look); return toldCheck(look, lang) }
  return ["l", "n"].includes(kindOf(look) ?? "") ? told(await askLook(look as string, { me: ownId() }), look as string, lang, true) : say({ ok: false, error: "bad-body" }, 400)
}

/** Our own record; while the person has never moved it here, the older element is asked. */
async function switchedOff(): Promise<boolean> {
  const { allowed } = await lastOf(chatSql)
  return isOff(allowed, allowed === null ? await browserState() : null)
}

const whole = (v: unknown) => typeof v === "number" && Number.isInteger(v) && v >= 0
/** Where the limit stopped the road, as the phone tells it: a step of the road and two numbers, nothing else is kept. */
function stopOf(v: unknown): { at: string; until: number | null; began: number | null } | null {
  const s = v as { at?: unknown; until?: unknown; began?: unknown } | null
  return s && typeof s.at === "string" && Object.hasOwn(KEYS, s.at) ? { at: s.at, until: whole(s.until) ? (s.until as number) : null, began: whole(s.began) && (s.began as number) <= 100 ? (s.began as number) : null } : null
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ lang: string }> }) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  if (!fromOwnPage(req)) return say({ ok: false, error: "not-here" }, 403)
  const lang = (await ctx.params).lang, bad = () => say({ ok: false, error: "bad-body" }, 400)
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null, initData = typeof b?.initData === "string" ? b.initData : ""
  if (b?.do === "self" || b?.do === "switch") { if (typeof b.on !== "boolean") return bad(); await (b.do === "self" ? keepSelf : keepSwitch)(chatSql, b.on); return say({ ok: true }) }
  if (b?.do === "stop") { const stop = stopOf(b.stop); if (b.stop !== null && !stop) return bad(); await keepStop(chatSql, stop); if (!stop) await forgetRoad(elementDirOf()); return say({ ok: true }) }
  if (b?.do === "remind") return whole(b.at) && (await remindOfRoad(elementDirOf(), { at: b.at as number, lang })) ? say({ ok: true }) : bad()
  if (b?.do === "link") { const l = LINK[lang] ?? LINK.en; return (await writeTo(initData, `${l.text}\n${STORE}`, { label: l.key, href: `/${lang}/browser/connect` })) ? say({ ok: true }) : say({ ok: false, error: "not-sent" }, 502) }
  if (b?.do === "check") {
    const r = (await chromeGiven()) ? await beginCheck(checkIo(), { number: newNumber("l"), auto: b.auto === true }) : null, last = await known()
    // a press while a show or an opening holds the Chrome: the answer of the element would be the same word, a few seconds later
    return say({ ok: true, last: r?.held === "busy" && !last.check?.runs ? { ...last, check: { runs: false, word: "chair_taken", after: null, at: last.now } } : last })
  }
  const number = numbered(b?.number, b?.do === "list" ? "l" : "n")
  if (!number) return bad()
  if (b?.do === "all") {
    if (!ROUND.test(String(b.round))) return bad()
    const no = await shut(lang), round = String(b.round)
    return no ?? say({ ok: true, round: beginRound(round, (await computersOf(chatSql)).map((c) => c.id), async (chrome, heard) => {
      const shutNow = await shut(lang)
      if (shutNow) return shutNow.json()
      const one = await openOne({ number: newNumber("n"), chrome, page: "house", round, initData, lang })
      if (one.said.state === "working" && one.said.tab) heard(one.number)
      return { ...(await (await toItsEnd(one, lang)).json()), number: one.number }
    }) })
  }
  if (b?.do === "list") {
    const taken = await chair(lang)
    if (taken) return taken
    const r = await beginCheck(checkIo(), { number })
    if (r.held !== undefined) return refuse("chair_taken", lang)
    await waitCheck(checkIo(), LIST_HOLD)
    return toldCheck(r.number, lang)
  }
  if (b?.do !== "open" || !isChrome(b.chrome) || (b.page !== undefined && b.page !== "hq") || (b.round !== undefined && !ROUND.test(String(b.round)))) return bad()
  const no = await shut(lang)
  if (no) return no
  const chrome = b.chrome as string, page = b.page === "hq" ? "hq" : "house"
  if (b.page === "hq") {
    const last = await lastOf(chatSql)
    if (!last.list || last.now - last.list.at > LIST_IS_FRESH) return say({ ok: false, error: "old_list", line: lineOf("silent", lang) }, 409)
    if (!last.list.chromes.includes(chrome)) return refuse("chrome_gone", lang)
  }
  const one = await openOne({ number, chrome, page, round: typeof b.round === "string" ? b.round : number, initData, lang })
  // the phone goes on by the early word; the end is written down even if it never looks again
  if (one.said.state === "working" && one.said.tab) void toItsEnd(one, lang).catch(() => {})
  return told(one.said, one.number, lang)
}
