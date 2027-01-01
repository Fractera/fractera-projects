// @api a show in the person's Chrome a test page led move by move one press of the person one move its state
import { NextRequest, NextResponse } from "next/server"
import { browserState } from "@/lib/browser/neighbour"
import { chatSql } from "@/lib/chat/server"
import { isOff } from "@/lib/chrome/home.mjs"
import { showGiven } from "@/lib/chrome/neighbour.mjs"
import { beginShow, endShow, holdShow, moveShow, seeShow } from "@/lib/chrome/show.mjs"
import { isPage, tongueOf } from "@/lib/chrome/site.mjs"
import { lastOf } from "@/lib/chrome/store.mjs"
import { lineOf } from "@/lib/chrome/words.mjs"
import { personTongue } from "@/lib/cron/telegram"
import { ownId } from "@/lib/own-id"
import { adminOfMiniApp, fromOwnPage } from "../../../tg/_libs/admin-only"
import { signed } from "../../_libs/press"

// A SHOW AFTER THE ROAD THAT CONNECTS THE CHROME (core step 1043, `1043/contract-steps.md`). Its state and its rules are `lib/chrome/show.mjs`; this door lets in the person of the Mini App alone and carries their presses, one press — one move.
//   GET                                                 → { ok, given, show }   `given` — the element that opens pages has `chrome/show`; without it the road ends as before
//   GET ?wait=1                                         → { ok, show }   the same when its step has ended, or after fifty seconds: asked again until `phase` is neither `opening` nor `moving`, and never after
//   POST { do: "open", id, page, initData }             → { ok, show } | { ok: false, error: "switched_off", line }   the show begins; `id` — made by the phone, so a cut press is found again; the page is opened in the language of the person's profile
//   POST { do: "pick", id, move, options, initData } · { do: "type", …, value } · { do: "skip", … } · { do: "press", … }   → the same   one answer to the question `move`; an old screen and a second tap move nothing and get what stands now
//   POST { do: "hold", id }                             → { ok, show }   «Не отправлять»: the button of the page is not pressed, the show is over
//   POST { do: "end", id }                              → { ok }   an ended show is forgotten
// `show`: null or { id, page, tongue, phase, now, until, ask, act, broke, pressed, outcome, said, word, after }; `now` and `until` — the server's clock, ms; `phase` — opening · asks · moving · done · late · refused; `ask` — the question as the engine said it (`lib/chrome/question.mjs`).
export const dynamic = "force-dynamic"

const HOLD = 50_000
const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
/** Why the core did not sign, in the words of this branch. */
const UNSIGNED: Record<string, string> = { stale: "stale", "not-owner": "not_owner", "core-silent": "silent", "no-core": "silent" }
const io = () => ({
  sql: chatSql, me: ownId(),
  sign: async (initData: string, what?: string) => { const s = await signed(initData, what); return s.token ? { token: s.token } : { word: UNSIGNED[s.error ?? ""] ?? "no_press" } },
  off: async () => { const { allowed } = await lastOf(chatSql); return isOff(allowed, allowed === null ? await browserState() : null) },
})
const ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

export async function GET(req: NextRequest) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  if (req.nextUrl.searchParams.get("wait")) return say({ ok: true, show: await seeShow(io(), HOLD) })
  const [given, show] = await Promise.all([showGiven(), seeShow(io())])
  return say({ ok: true, given, show })
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ lang: string }> }) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  if (!fromOwnPage(req)) return say({ ok: false, error: "not-here" }, 403)
  const lang = (await ctx.params).lang, b = (await req.json().catch(() => null)) as Record<string, unknown> | null, id = typeof b?.id === "string" && ID.test(b.id) ? b.id : null, initData = typeof b?.initData === "string" ? b.initData : ""
  const bad = () => say({ ok: false, error: "bad-body" }, 400)
  if (!b || !id) return bad()
  if (b.do === "end") { await endShow(io(), id); return say({ ok: true }) }
  let no: "off" | "bad" | null = null
  if (b.do === "hold") await holdShow(io(), id)
  else if (b.do === "open") { if (!isPage(b.page)) return bad(); no = await beginShow(io(), { id, page: b.page, tongue: tongueOf(personTongue(), lang), initData }) }
  else if (["pick", "type", "skip", "press"].includes(String(b.do))) no = await moveShow(io(), { ...b, id, move: b.move, initData })
  else return bad()
  if (no === "bad") return bad()
  return no ? say({ ok: false, error: "switched_off", line: lineOf("switched_off", lang) }, 409) : say({ ok: true, show: await seeShow(io(), HOLD) })
}
