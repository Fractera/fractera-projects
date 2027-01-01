// @api the page with the house says what computer it stands on and that its button was pressed by the secret of that opening
import { NextRequest, NextResponse } from "next/server"
import { chatSql } from "@/lib/chat/server"
import { seePage } from "@/lib/chrome/computers.mjs"
import { fromOwnPage } from "../../../../(protectedLayer)/tg/_libs/admin-only"

// THE DOOR OF THE PAGE WITH THE HOUSE (core step 1043, part V). That Chrome is signed in to nothing here, so the door is open to everybody and its whole right is the secret of one opening, ten minutes and one press (`lib/chrome/computers.mjs`).
//   POST { k, signs, press? }   → { ok, state }   `k` — what stands after `#k=` of the address; `signs` — what the page read of its computer; `press` — «Управлять этим компьютером»
//      state: live — the button may be pressed · done — this computer is chosen · other — another one was, a moment earlier · used — it was pressed already · none — no such secret, or its time is over: nothing was kept
// 🔒 A stranger with the address has no secret: nothing of theirs is kept, and the answer says nothing of this element or its person.
export const dynamic = "force-dynamic"

const MOST = 2000
const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(req: NextRequest) {
  if (!fromOwnPage(req)) return say({ ok: false }, 403)
  if (Number(req.headers.get("content-length") ?? 0) > MOST) return say({ ok: false }, 413)
  const text = await req.text().catch(() => "")
  if (!text || text.length > MOST) return say({ ok: false }, 400)
  let b: Record<string, unknown> | null = null
  try { b = JSON.parse(text) as Record<string, unknown> | null } catch { /* said below */ }
  if (!b || typeof b !== "object" || typeof b.k !== "string") return say({ ok: false }, 400)
  return say({ ok: true, state: await seePage(chatSql, { k: b.k, signs: b.signs, press: b.press === true }) })
}
