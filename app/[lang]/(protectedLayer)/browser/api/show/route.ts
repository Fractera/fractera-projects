// @api a show in the person's Chrome a test page led move by move one press of the person one move its state
import { NextRequest, NextResponse } from "next/server"
import { showGiven } from "@/lib/chrome/neighbour.mjs"
import { beginShow, endShow, holdShow, moveShow, seeShow } from "@/lib/chrome/show.mjs"
import { isPage, tongueOf } from "@/lib/chrome/site.mjs"
import { seeSites } from "@/lib/chrome/sites.mjs"
import { wishOf } from "@/lib/chrome/wish.mjs"
import { lineOf } from "@/lib/chrome/words.mjs"
import { personTongue } from "@/lib/cron/telegram"
import { adminOfMiniApp, fromOwnPage } from "../../../tg/_libs/admin-only"
import { chromeIo as io } from "../../_libs/io"

// A SHOW AFTER THE ROAD THAT CONNECTS THE CHROME (core step 1043, `1043/contract-steps.md`). Its state and its rules are `lib/chrome/show.mjs`; this door lets in the person of the Mini App alone and carries their presses, one press — one move.
//   GET                                                 → { ok, given, show }   `given` — the element that opens pages has `chrome/show`; without it the road ends as before
//   GET ?wait=1                                         → { ok, show }   the same when its step has ended, or after fifty seconds: asked again until `phase` is neither `opening` nor `moving`, and never after
//       &at=<turn>                                       of a road that goes by itself (`auto`): its next turn after that one
//   GET ?wish=<id>                                      → { …, wish }   part W2: a wish said beforehand, by its number: { id, page } or null — it is too old, or another one came
//   POST { do: "open", …, wish }                        → the same as below, with what was said beforehand; the page is the wish's own
//   POST { do: "said", id, move, initData }             → one press confirms what stands marked: the value is taken from what was said, the phone does not send it
//   POST { do: "open", id, page, initData }             → { ok, show } | { ok: false, error: "switched_off", line }   the show begins; `id` — made by the phone, so a cut press is found again; the page is opened in the language of the person's profile
//   POST { do: "pick", id, move, options, initData } · { do: "type", …, value } · { do: "skip", … } · { do: "press", … }   → the same   one answer to the question `move`; an old screen and a second tap move nothing and get what stands now
//   POST { do: "hold", id }                             → { ok, show }   «Не отправлять»: the button of the page is not pressed, the show is over
//   POST { do: "end", id }                              → { ok }   an ended show is forgotten
// `show`: null or { id, page, tongue, phase, now, until, ask, act, broke, pressed, outcome, said, word, after }; part W2: auto — it goes by itself now, stopping — «Не отправлять» was heard, turn, wish, mark — what was said of the field, did — what was done without the person; `now` and `until` — the server's clock, ms; `phase` — opening · asks · moving · done · late · refused; `ask` — the question as the engine said it (`lib/chrome/question.mjs`).
export const dynamic = "force-dynamic"

const HOLD = 50_000
const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

export async function GET(req: NextRequest) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  const q = req.nextUrl.searchParams, asked = q.get("wish")
  if (q.get("wait")) return say({ ok: true, show: await seeShow(io(), HOLD, q.get("at")) })
  const [given, show, wish] = await Promise.all([showGiven(), seeShow(io()), asked ? wishOf(io().sql, asked) : null])
  return say({ ok: true, given, show, ...(asked ? { wish: wish && { id: wish.id, page: wish.page } } : {}) })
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
  else if (b.do === "open") {
    const wish = typeof b.wish === "string" ? await wishOf(io().sql, b.wish) : null, page = wish?.page ?? b.page
    if (!isPage(page)) return bad()
    // the phone shows a road from its first moment; what the engine does is its own to say
    const auto = wish ? (await seeSites(io())).sites?.[page].steps === true : false
    no = await beginShow(io(), { id, page, tongue: tongueOf(personTongue(), lang), initData, wish, auto })
  }
  else if (["pick", "type", "skip", "press", "said"].includes(String(b.do))) no = await moveShow(io(), { ...b, id, move: b.move, initData })
  else return bad()
  if (no === "bad") return bad()
  return no ? say({ ok: false, error: "switched_off", line: lineOf("switched_off", lang) }, 409) : say({ ok: true, show: await seeShow(io(), HOLD) })
}
