// @api the one-time door of the page that asks whose Chrome it is
import { NextRequest, NextResponse } from "next/server"
import { chatSql } from "@/lib/chat/server"
import { saveByCode } from "@/lib/chrome/store.mjs"

// THE DOOR OF «ЧЕЙ ЭТО CHROME?» (core step 1042, part 2, plan 11, part C). Whoever asks is signed in to nothing here, so it guards itself: its lock is the code the HQ put into the address
// of the page — bound to one Chrome, good for ten minutes, for one save and ten tries (`lib/chrome/store.mjs`).
//   POST { code, mail } → { ok: true, mail }      the HQ knows this Chrome by this mail now
//   POST { code }       → 422 { error: "mail" }   the code is good, a mail is waited for: how the page learns, as it opens, that it may ask
//   anything else       → 403 { error: "no" }     no code, a wrong, late, used or worn-out one: one word for all of them
// 🔒 It takes a name and gives back that name alone: no other Chrome, no number, nothing of the HQ. Neither the code nor the mail is written into a log.

const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const LONGEST = 1000

export async function POST(req: NextRequest) {
  if (Number(req.headers.get("content-length") ?? 0) > LONGEST) return say({ ok: false, error: "no" }, 403)
  const raw = await req.text().catch(() => "")
  let b: { code?: unknown; mail?: unknown } | null = null
  try { b = raw.length <= LONGEST ? JSON.parse(raw) : null } catch { /* no code in it */ }
  try {
    const r = await saveByCode(chatSql, typeof b?.code === "string" ? b.code : null, b?.mail)
    return r.ok ? say({ ok: true, mail: r.mail }) : say({ ok: false, error: r.why }, r.why === "mail" ? 422 : 403)
  } catch { return say({ ok: false, error: "silent" }, 502) }
}
