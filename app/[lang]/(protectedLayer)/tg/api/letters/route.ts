// @api the person's «not of this matter» at a letter, where it goes instead, «is it about this matter?» and a talk that becomes a matter or does not
import { after, NextRequest, NextResponse } from "next/server"
import { turnNow } from "@/lib/cron/events/thread-bound"
import { elementDirOf } from "@/lib/cron/pen.mjs"
import { personLang } from "@/lib/cron/telegram"
import { bearCandidate, refuseCandidate } from "@/lib/engine/look-back.mjs"
import { answerGuess } from "@/lib/engine/mail-asks.mjs"
import { moveLetter } from "@/lib/engine/mail-move.mjs"
import { fileHref } from "@/lib/projects/clock.mjs"
import { adminOfMiniApp, fromOwnPage } from "../../_libs/admin-only"
import { sql } from "../../_libs/day"
import { mirrorNow } from "../../_libs/threads"

// A LETTER OF A MATTER (core step 1015): only the person moves it.
//   POST { do: "away", letter, matter }          → { ok, places: [{ id, title }] }   it is out at once; up to two live matters it may belong to
//   POST { do: "to", letter, matter, to }        → { ok }   into that one; `matter` — still the one it was taken out of
//   POST { do: "none" | "back", letter, matter } → { ok }   just a letter, of no matter · here again
//   POST { do: "yes" | "no", letter, matter }    → { ok, href? }   the mail's model guessed this matter: it is about it, its line comes after it · it is not, and its talk is not asked about this matter again
//   POST { do: "bear", candidate }               → { ok, matter, href }   a talk of the mail is a matter from now on, under the id its letters stand on; their lines come after it
//   POST { do: "refuse", candidate }             → { ok }   it is not: the talk asks for thirty days no more
// Refusals: 400 a bad body · 404 `gone` no such letter in this matter, no such talk, a guess that waits no more, `no-matter` the other one is not live. No model, no mail; locked as every door of the Mini App, never cached.
export const dynamic = "force-dynamic"

const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
/** The way to the matter a word of the person put a letter into: the screen shows it where the question was. */
const wayTo = async (matter: string) => { const [n] = await sql("SELECT id, project FROM tg_nodes WHERE id = ?", [matter]) as { id: string; project: string }[]; return n ? { href: fileHref(n, personLang()) } : {} }

export async function POST(req: NextRequest) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  if (!fromOwnPage(req)) return say({ ok: false, error: "not-here" }, 403)
  const b = (await req.json().catch(() => null)) as { do?: unknown; letter?: unknown; matter?: unknown; to?: unknown; candidate?: unknown } | null
  try {
    if (b?.do === "bear" || b?.do === "refuse") {
      if (typeof b.candidate !== "string" || !b.candidate) return say({ ok: false, error: "bad" }, 400)
      const r = await (b.do === "bear" ? bearCandidate : refuseCandidate)(sql, elementDirOf(), { candidate: b.candidate })
      if (!r.ok) return say({ ok: false, error: r.why }, 404)
      if (b.do === "bear") turnNow() // the mail is asked for its letters now
      return say("matter" in r ? { ...r, ...(await wayTo(r.matter)) } : r)
    }
    if (b?.do === "yes" || b?.do === "no") {
      const r = await answerGuess(sql, elementDirOf(), { do: b.do, letter: String(b.letter ?? ""), matter: String(b.matter ?? "") })
      if (!r.ok) return say({ ok: false, error: r.why }, r.why === "bad" ? 400 : 404)
      if (b.do === "yes") turnNow() // the mail is asked for its line now, the graph takes it with the matter
      return say(b.do === "yes" ? { ...r, ...(await wayTo(String(b.matter))) } : r)
    }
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
