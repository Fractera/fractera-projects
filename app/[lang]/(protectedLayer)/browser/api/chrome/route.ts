// @api the person's own Chromes which are connected a page opened by their press and its picture
import { NextRequest, NextResponse } from "next/server"
import { chatSql } from "@/lib/chat/server"
import { askList, askLook, askOpen, askPicture, isChrome, isPicture, kindOf, newNumber } from "@/lib/chrome/neighbour.mjs"
import { keepList, keepOpen, lastOf, namesOf, newCode } from "@/lib/chrome/store.mjs"
import { lineOf } from "@/lib/chrome/words.mjs"
import { ownId } from "@/lib/own-id"
import { ownSiteUrl } from "@/lib/own-site"
import { adminOfMiniApp, fromOwnPage } from "../../../tg/_libs/admin-only"
import { signed } from "../../_libs/press"

// THE FIRST LAUNCH OF THE BROWSER OUT OF THE HQ (core step 1042, part 2, plan 11, part A). The element that gives `chrome-open` sees the person's Chromes and opens one page in one of
// them; this door carries that to the connect window. The older door beside it, `api/browser`, speaks with another element and stays as it is.
//   POST { do: "list", number }                     → an answer of a list; it opens nothing and needs no signature
//   POST { do: "open", chrome, what, initData, number } → an answer of an opening; one press is one opening. `what`: "site" — fractera.ai, "name" — our own page «Чей это Chrome?»
//      `number` — the phone's own, made before it asks: cut in the middle, it looks by it. A page without one (of an older build) gets ours.
//   GET ?look=<number>                              → the same answer by its number, asked again until it is no longer `working`
//   GET ?last=1                                     → { ok, list, opened } what the last check saw and where a page was opened last; nobody is asked
//   GET ?picture=<number>&file=page.jpg             → the picture of an opened site
// An answer: { ok: true, state: "working", number } · { ok: true, state: "done", number, … } · { ok: false, error, line, after? } — `error` is one of `REFUSALS`, `line` is ready to be shown.
//   a list:     at, account (masked), chromes: [{ id, mail, on }]    none of them `on` — an empty list, which is an answer and not a refusal
//   an opening: chrome, mail, and for a site host, title, sentence, picture
// 🔒 The phone names no address: it says «site» or «name», the address is made here. The code of the name page is never told to the phone.
export const dynamic = "force-dynamic"

const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const refuse = (error: string, lang: string, after: number | null = null) => say({ ok: false, error, line: lineOf(error, lang, after), ...(after ? { after } : {}) }, error === "none" || error === "silent" ? 502 : error === "chair_taken" ? 429 : 409)
/** Why the core did not sign, in the words of this door. */
const UNSIGNED: Record<string, string> = { stale: "stale", "not-owner": "not_owner" }

/** The number of the phone; null — it is no number, or one of another kind. */
const numbered = (given: unknown, kind: "l" | "n" | "o") => (given === undefined ? newNumber(kind) : kindOf(given) === kind ? (given as string) : null)

type Said = Awaited<ReturnType<typeof askLook>>
async function told(said: Said, number: string, lang: string) {
  if (said.state === "working") return say({ ok: true, state: "working", number })
  if (said.state === "refused") return refuse(said.word, lang, said.after)
  const { answer: a, files } = said, kind = kindOf(number), text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null)
  if (kind === "l") {
    await keepList(chatSql, number, a)
    return say({ ok: true, state: "done", number, ...(await lastOf(chatSql)).list })
  }
  const mail = (await namesOf(chatSql)).get(a.chrome) ?? null, base = { ok: true, state: "done", number, chrome: a.chrome, mail }
  if (kind === "n") return say(base)
  await keepOpen(chatSql, number, a.chrome)
  let host: string | null = null
  try { host = new URL(a.url).hostname } catch { /* it did not say where the tab stands */ }
  return say({ ...base, host, title: text(a.title), sentence: text(a.sentence), picture: files.find((f) => isPicture(f?.name))?.name ?? null })
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ lang: string }> }) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  const q = req.nextUrl.searchParams, lang = (await ctx.params).lang, me = ownId()
  if (q.get("last")) return say({ ok: true, ...(await lastOf(chatSql)) })
  const look = q.get("look")
  if (look !== null) return kindOf(look) ? told(await askLook(look, { me }), look, lang) : say({ ok: false, error: "bad-body" }, 400)
  const picture = await askPicture(q.get("picture") ?? "", q.get("file") ?? "", { me })
  if (!picture) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } })
  return new NextResponse(picture.body, { headers: { "Content-Type": picture.type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" } })
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ lang: string }> }) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  if (!fromOwnPage(req)) return say({ ok: false, error: "not-here" }, 403)
  const lang = (await ctx.params).lang, me = ownId()
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const kind = b?.do === "list" ? "l" : b?.what === "name" ? "n" : "o", number = numbered(b?.number, kind)
  if (!number) return say({ ok: false, error: "bad-body" }, 400)
  if (b?.do === "list") return told(await askList(number, { me }), number, lang)
  if (b?.do !== "open" || !isChrome(b.chrome) || (b.what !== "site" && b.what !== "name")) return say({ ok: false, error: "bad-body" }, 400)
  const chrome = b.chrome as string, home = ownSiteUrl()
  if (b.what === "name" && !home) return refuse("no_address", lang)
  const s = await signed(typeof b.initData === "string" ? b.initData : "")
  if (!s.token) return refuse(UNSIGNED[s.error ?? ""] ?? "no_press", lang)
  const url = b.what === "name" ? `${home}/${lang}/chrome-name?code=${await newCode(chatSql, chrome)}` : `https://fractera.ai/${lang === "ru" ? "ru" : "en"}`
  return told(await askOpen(number, { chrome, url, press: s.token, lang }, { me }), number, lang)
}
