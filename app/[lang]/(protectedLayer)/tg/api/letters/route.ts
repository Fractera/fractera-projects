// @api the person's «not of this matter» at a letter, and where it goes instead
import { after, NextRequest, NextResponse } from "next/server"
import { turnNow } from "@/lib/cron/events/thread-bound"
import { elementDirOf } from "@/lib/cron/pen.mjs"
import { personLang } from "@/lib/cron/telegram"
import { moveLetter } from "@/lib/engine/mail-move.mjs"
import { adminOfMiniApp, fromOwnPage } from "../../_libs/admin-only"
import { sql } from "../../_libs/day"
import { mirrorNow } from "../../_libs/threads"

// A LETTER OF A MATTER (core step 1015): only the person moves it.
//   POST { do: "away", letter, matter }          → { ok, places: [{ id, title }] }   it is out at once; up to two live matters it may belong to
//   POST { do: "to", letter, matter, to }        → { ok }   into that one; `matter` — still the one it was taken out of
//   POST { do: "none" | "back", letter, matter } → { ok }   just a letter, of no matter · here again
// Refusals: 400 a bad body · 404 `gone` no such letter in this matter, `no-matter` the other one is not live. No model, no mail; locked as every door of the Mini App, never cached.
export const dynamic = "force-dynamic"

const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(req: NextRequest) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  if (!fromOwnPage(req)) return say({ ok: false, error: "not-here" }, 403)
  const b = (await req.json().catch(() => null)) as { do?: unknown; letter?: unknown; matter?: unknown; to?: unknown } | null
  try {
    const r = await moveLetter(sql, elementDirOf(), { do: String(b?.do ?? ""), letter: String(b?.letter ?? ""), matter: String(b?.matter ?? ""), to: typeof b?.to === "string" ? b.to : null, lang: personLang() })
    if (!r.ok) return say({ ok: false, error: r.why }, r.why === "bad" ? 400 : 404)
    if (b?.do === "back") turnNow() // an answer nobody read yet is read now
    after(async () => { try { await mirrorNow() } catch (err) { console.error("[tg] the graph mirror is owed:", err) } })
    return say(r)
  } catch (err) {
    console.error("[tg] the letter was not moved:", err)
    return say({ ok: false, error: "failed" }, 500)
  }
}
