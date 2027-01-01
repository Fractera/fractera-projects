// @api the connection of the person's own Chrome which are connected our page opened by their press the switch the reminder
import { NextRequest, NextResponse } from "next/server"
import { browserState } from "@/lib/browser/neighbour"
import { chatSql } from "@/lib/chat/server"
import { isOff } from "@/lib/chrome/home.mjs"
import { askList, askLook, askOpen, chromeGiven, isChrome, kindOf, newNumber } from "@/lib/chrome/neighbour.mjs"
import { remindOfRoad } from "@/lib/chrome/remind.mjs"
import { KEYS, STORE } from "@/lib/chrome/road.mjs"
import { keepList, keepMine, keepOpen, keepOut, keepSelf, keepStop, keepSwitch, isLive, lastOf, showOf } from "@/lib/chrome/store.mjs"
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
//   POST { do: "list", number }                     → an answer of a list; it opens nothing and needs no signature
//   POST { do: "open", chrome, initData, number }   → an answer of an opening; one press is one opening, always of our own page with the house (`/<lang>/chrome-page`)
//      `number` — the phone's own, made before it asks: cut in the middle, it looks by it. A page without one (of an older build) gets ours.
//   POST { do: "mine", chrome } · { do: "switch", on } · { do: "self", on } · { do: "stop", stop: { at, until, began } | null }   → { ok }   their «Да, вижу её», the switch «Мой браузер», «Действовать самому», where a spent limit stopped the road
//   POST { do: "remind", at }                       → { ok }   an entry of our own calendar at that moment, ms
//   POST { do: "link", initData }                   → { ok }   this element's bot writes them the address of the extension
//   GET ?look=<number>                              → the same answer by its number, asked again until it is no longer `working`
//   GET ?last=1                                     → { ok, list, mine, allowed, self, out, show, stop, clock, here } what is known, no Chrome and no Claude is asked; `out` — nobody is signed in to Claude; `clock` — the person has said whose hour is theirs; `here` — somebody on this node gives `chrome-open`
// An answer: { ok: true, state: "working", number } · { ok: true, state: "done", number, … } · { ok: false, error, line, after? } — `error` is one of `REFUSALS`, `line` is ready to be shown.
//   a list:     at, account (masked), limit, chromes: [id]    the newest first; none — an answer and not a refusal
//   an opening: chrome
// 🔒 The switch off — nothing is opened: the word is `switched_off`, and neither the core nor the neighbour is asked.
// 🔒 A show holds the Chrome from its first press to its end (1043, `api/show`): until then nobody is asked for a list or an opening, `chair_taken` is said at once.
// 🔒 The phone names no address: it is made here, and no code stands in it.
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

type Said = Awaited<ReturnType<typeof askLook>>
async function told(said: Said, number: string, lang: string) {
  if (said.state === "working") return say({ ok: true, state: "working", number })
  if (said.state === "refused" && said.word === "not_signed_in" && kindOf(number) === "l") await keepOut(chatSql, number)
  if (said.state === "refused") return refuse(said.word, lang, said.after)
  if (kindOf(number) === "l") {
    await keepList(chatSql, number, said.answer)
    return say({ ok: true, state: "done", number, ...(await lastOf(chatSql)).list })
  }
  await keepOpen(chatSql, number, said.answer.chrome)
  return say({ ok: true, state: "done", number, chrome: said.answer.chrome })
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ lang: string }> }) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  const q = req.nextUrl.searchParams, lang = (await ctx.params).lang
  if (q.get("last")) return say({ ok: true, ...(await lastOf(chatSql)), clock: zoneHere().from === "person", here: await chromeGiven() })
  const look = q.get("look")
  return ["l", "n"].includes(kindOf(look) ?? "") ? told(await askLook(look as string, { me: ownId() }), look as string, lang) : say({ ok: false, error: "bad-body" }, 400)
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
  const lang = (await ctx.params).lang, me = ownId(), bad = () => say({ ok: false, error: "bad-body" }, 400)
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null, initData = typeof b?.initData === "string" ? b.initData : ""
  if (b?.do === "mine") return (await keepMine(chatSql, b.chrome)) ? say({ ok: true }) : bad()
  if (b?.do === "self" || b?.do === "switch") { if (typeof b.on !== "boolean") return bad(); await (b.do === "self" ? keepSelf : keepSwitch)(chatSql, b.on); return say({ ok: true }) }
  if (b?.do === "stop") { const stop = stopOf(b.stop); if (b.stop !== null && !stop) return bad(); await keepStop(chatSql, stop); return say({ ok: true }) }
  if (b?.do === "remind") return whole(b.at) && (await remindOfRoad(elementDirOf(), { at: b.at as number, lang })) ? say({ ok: true }) : bad()
  if (b?.do === "link") { const l = LINK[lang] ?? LINK.en; return (await writeTo(initData, `${l.text}\n${STORE}`, { label: l.key, href: `/${lang}/browser/connect` })) ? say({ ok: true }) : say({ ok: false, error: "not-sent" }, 502) }
  const number = numbered(b?.number, b?.do === "list" ? "l" : "n")
  if (!number) return bad()
  if (b?.do === "list" || b?.do === "open") { const s = await showOf(chatSql), now = Date.now(); if (isLive(s, now)) return refuse("chair_taken", lang, s?.phase === "wait" ? Math.ceil(((s.until ?? now) - now) / 1000) : null) }
  if (b?.do === "list") return told(await askList(number, { me }), number, lang)
  if (b?.do !== "open" || !isChrome(b.chrome)) return bad()
  if (await switchedOff()) return refuse("switched_off", lang)
  const home = ownSiteUrl()
  if (!home) return refuse("no_address", lang)
  const s = await signed(initData)
  if (!s.token) return refuse(UNSIGNED[s.error ?? ""] ?? "no_press", lang)
  return told(await askOpen(number, { chrome: b.chrome as string, url: `${home}/${lang === "ru" ? "ru" : "en"}/chrome-page`, press: s.token, lang }, { me }), number, lang)
}
