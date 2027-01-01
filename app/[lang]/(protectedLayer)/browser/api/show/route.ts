// @api a show in the person's Chrome a test page filled in by one press and sent by another its state and its picture
import { NextRequest, NextResponse } from "next/server"
import { browserState } from "@/lib/browser/neighbour"
import { chatSql } from "@/lib/chat/server"
import { isOff } from "@/lib/chrome/home.mjs"
import { showGiven } from "@/lib/chrome/neighbour.mjs"
import { beginShow, choiceOf, endShow, pictureOf, seeShow, sendShow } from "@/lib/chrome/show.mjs"
import { lastOf } from "@/lib/chrome/store.mjs"
import { lineOf } from "@/lib/chrome/words.mjs"
import { ownId } from "@/lib/own-id"
import { adminOfMiniApp, fromOwnPage } from "../../../tg/_libs/admin-only"
import { signed } from "../../_libs/press"

// A SHOW AFTER THE ROAD THAT CONNECTS THE CHROME (core step 1043, `1043/contract-show.md`). Its state and its rules are `lib/chrome/show.mjs`; this door lets in the person of the Mini App alone and carries their two presses.
//   GET                                                 → { ok, given, show }   `given` — the element that opens pages has `chrome/show`; without it the road ends as before
//   GET ?wait=1                                         → { ok, show }   the same when its step has ended, or after fifty seconds: asked again until `phase` is neither `filling` nor `sending`, and never after
//   GET ?picture=<id>                                   → the picture of the page, while the show is live; it passes through and is kept nowhere
//   POST { do: "fill", id, page, pick, initData }       → { ok, show } | { ok: false, error: "switched_off", line }   the first press; `id` — made by the phone, so a cut press is found again
//   POST { do: "send", id, initData }                   → the same   the second one, «Отправляй»: one a show, whatever comes twice
//   POST { do: "end", id }                              → { ok }   an ended show is forgotten
// `show`: null or { id, page, pick, phase, now, until, chosen, mail, front, picture, outcome, word, after }; `now` and `until` — the server's clock, ms; `phase` — filling · wait · sending · done · late · refused.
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
  const q = req.nextUrl.searchParams, picture = q.get("picture")
  if (picture !== null) {
    const r = ID.test(picture) ? await pictureOf(io(), picture) : null
    return r ? new NextResponse(r.body, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } }) : new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } })
  }
  if (q.get("wait")) return say({ ok: true, show: await seeShow(io(), HOLD) })
  const [given, show] = await Promise.all([showGiven(), seeShow(io())])
  return say({ ok: true, given, show })
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ lang: string }> }) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  if (!fromOwnPage(req)) return say({ ok: false, error: "not-here" }, 403)
  const lang = (await ctx.params).lang, b = (await req.json().catch(() => null)) as Record<string, unknown> | null, id = typeof b?.id === "string" && ID.test(b.id) ? b.id : null, initData = typeof b?.initData === "string" ? b.initData : ""
  const choice = b?.do === "fill" ? choiceOf(b.page, b.pick) : null
  if (!b || !id || !["fill", "send", "end"].includes(String(b.do)) || (b.do === "fill" && !choice)) return say({ ok: false, error: "bad-body" }, 400)
  if (b.do === "end") { await endShow(io(), id); return say({ ok: true }) }
  const off = choice ? await beginShow(io(), { id, ...choice, initData }) : await sendShow(io(), { id, initData })
  return off ? say({ ok: false, error: "switched_off", line: lineOf("switched_off", lang) }, 409) : say({ ok: true, show: await seeShow(io(), HOLD) })
}
