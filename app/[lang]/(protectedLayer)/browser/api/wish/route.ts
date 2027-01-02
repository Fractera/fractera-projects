// @api a wish about one of our test sites said beforehand from the bot by this element's own key or typed into the browser window
import { NextRequest, NextResponse } from "next/server"
import { hearWish } from "@/lib/chrome/wish-bot.mjs"
import { keepWish, readWish } from "@/lib/chrome/wish.mjs"
import { tongueOf } from "@/lib/chrome/site.mjs"
import { personTongue } from "@/lib/cron/telegram"
import { nodeOnly } from "@/lib/node-key"
import { getNode } from "@/lib/projects/threads.mjs"
import { linkLang, sendWithButtons } from "@/lib/projects/telegram.mjs"
import { adminOfMiniApp, fromOwnPage } from "../../../tg/_libs/admin-only"
import { chromeIo, todayOf } from "../../_libs/io"

// A WISH SAID BEFOREHAND (core step 1043, part W2, `1043/contract-sites.md`): «закажи столик в тестовом ресторане: …».
//   POST { words, form, chat, matter? } with this element's own key → { ok, kind } | { ok: false, error }   the command `npm run browser -- wish`: the words were read by the agent of the bot (`form`), the person gets one message with one key (`lib/chrome/wish-bot.mjs`)
//        `matter` — the id of the project's matter that asks: it is refused while «Проекты могут записывать здесь» is off
//   POST { words, tz } from the Mini App → { ok, wish: { id, page } | null }   typed into the browser window: read by one small call of a model; null — no wish about our sites, or nobody could read it, and the window answers as before
// 🔒 The key opens no right: a show without a press begins only while the person's own switch is on, and the engine looks at that switch itself.
export const dynamic = "force-dynamic"

const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(req: NextRequest, ctx: { params: Promise<{ lang: string }> }) {
  const byKey = nodeOnly(req.headers.get("x-node-key"))
  if (!byKey) {
    const who = await adminOfMiniApp(req)
    if (who !== 200) return say({ ok: false }, who)
    if (!fromOwnPage(req)) return say({ ok: false, error: "not-here" }, 403)
  }
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null, words = typeof b?.words === "string" ? b.words.trim() : "", io = chromeIo()
  if (!b || !words || words.length > 1000) return say({ ok: false, error: "bad-body" }, 400)
  if (!byKey) {
    const said = await readWish(words, todayOf(b.tz)), wish = said && (await keepWish(io.sql, said))
    return say({ ok: true, wish: wish && { id: wish.id, page: wish.page } })
  }
  const chat = String(b.chat ?? "")
  if (!/^\d{1,20}$/.test(chat)) return say({ ok: false, error: "bad-body" }, 400)
  const matter = b.matter === undefined ? null : ((await getNode(io.sql, String(b.matter))) as { title?: string } | null)
  if (b.matter !== undefined && !matter?.title) return say({ ok: false, error: "no-matter" }, 404)
  const heard = await hearWish(io, { form: b.form, words, today: todayOf(), chat, matter: matter?.title ?? null, lang: linkLang(process.env), tongue: tongueOf(personTongue(), (await ctx.params).lang) })
  if (!heard) return say({ ok: false, error: "no-wish" }, 422)
  const sent = await sendWithButtons(process.env, { chat, ...heard.message, max: 1 })
  return say({ ok: true, kind: heard.kind, sent: sent.ok, ...(sent.ok ? {} : { why: sent.detail }) })
}
