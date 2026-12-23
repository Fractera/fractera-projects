// @api the person's ticks, words and photos inside an artifact of the Mini App, for the element's administrator and the architect; «Готово» hands them to the matter
import { NextRequest, NextResponse } from "next/server"
import { readTicket, ticketOfCookie } from "@/lib/auth/telegram-ticket.mjs"
import { chatSql } from "@/lib/chat/server"
import { doneTask, matterModel, personChat, runMatter } from "@/lib/matters/dispatch.mjs"
import { routeOf } from "@/lib/matters/hand.mjs"
import { answersOf, keepAnswers, keepPhoto, pressDone } from "@/lib/projects/answers.mjs"
import { getArtifact, PICTURE_MAX } from "@/lib/projects/artifacts.mjs"
import { storageFor } from "@/lib/projects/store.mjs"
import { isId } from "@/lib/projects/threads.mjs"
import { adminOfMiniApp, adminSessionOfMiniApp, fromOwnPage } from "../../_libs/admin-only"
import { doneUi } from "@/components/artifacts/artifact-live.i18n"

// THE LIVING ARTIFACT'S DOOR (step 8, parts 1 and 2; Roma, 2026-12-22: «хранится внутри артефакты как какой-то его внутренний объект переживающий
// открытие на разных устройствах»). GET ?id=<artifact> → its state. POST { id, device, answers: [{ id, part, field, value, line, base }] } — ticks,
// words, numbers and choices, kept and nothing else: they wake nobody. POST as a form (id, device, part, line, answer, file) — ONE photo, closed
// for everybody but this door's own people before it becomes an answer (`keepPhoto`); it is seen through `tg/api/artifact?media=`. POST { id,
// done: true } — «Готово»: one message of the person in the matter's talk and one run of that matter's executor on the matter's own model. The
// answers leave this element by no other road: the public page, its Markdown and its PDF never read them, the open media route refuses the
// photos (`scripts/check-live-artifact.mjs`). A write answers only a page of this very site.
export const dynamic = "force-dynamic"
const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function GET(req: NextRequest) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return json({ ok: false }, who)
  const id = req.nextUrl.searchParams.get("id")
  if (!isId(id)) return json({ ok: false, error: "bad-id" }, 400)
  try {
    const state = await answersOf(chatSql, id as string)
    return state ? json({ ok: true, state }) : json({ ok: false, error: "no-artifact" }, 404)
  } catch (err) {
    console.error("[tg] the answers of the artifact", id, "are not read:", err)
    return json({ ok: false, error: "no-data" }, 503)
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ lang: string }> }) {
  const { status: who, session } = await adminSessionOfMiniApp(req)
  if (who !== 200 || !session) return json({ ok: false }, who)
  const type = (req.headers.get("content-type") ?? "").toLowerCase()
  const photo = type.startsWith("multipart/form-data")
  if (!photo && !type.startsWith("application/json")) return json({ ok: false, error: "json-only" }, 415)
  if (!fromOwnPage(req)) return json({ ok: false, error: "press-only" }, 403)
  const author = `person:${session.userId.replace(/[^A-Za-z0-9_.-]/g, "_").slice(0, 64)}`
  if (photo) return takePhoto(req, author)
  const body = (await req.json().catch(() => null)) as { id?: unknown; device?: unknown; answers?: unknown; done?: unknown } | null
  if (!isId(body?.id)) return json({ ok: false, error: "bad-id" }, 400)
  const id = body?.id as string
  try {
    if (body?.done !== true) {
      const state = await keepAnswers(chatSql, { artifact: id, answers: body?.answers, device: body?.device, author })
      if (!state) return json({ ok: false, error: "no-artifact" }, 404)
      return "error" in state ? json({ ok: false, error: state.error }, 400) : json({ ok: true, state })
    }
    const lang = (await params).lang
    // the answer goes to the very person who pressed — the Telegram id of this screen's signed ticket, never «the first one admitted»
    const tg = personChat(readTicket(ticketOfCookie(req.headers.get("cookie")), (process.env.SETTINGS_SECRET ?? "").trim()))
    const pressed = await pressDone(chatSql, { artifact: id, author, words: doneUi(lang) }, async ({ chat, title, message, state, told }) => {
      const artifact = await getArtifact(chatSql, id)
      // the matter's own model — the one chosen in it; none chosen yet — the router's row for a hint, never the element's costliest default
      const chosen = await matterModel(chatSql, chat)
      const m = chosen.model ? chosen : routeOf({ kind: "hint" })
      return runMatter(chatSql, { chat, title, text: doneTask({ chat, artifact: id, title: artifact?.title ?? title, message, ticked: state.ticked, all: state.all, told, tg }), why: "words", model: m.model, effort: m.effort, by: m.by })
    })
    if (!pressed) return json({ ok: false, error: "no-artifact" }, 404)
    return json({ ok: true, state: pressed.state, sent: Boolean(pressed.message), run: pressed.run })
  } catch (err) {
    console.error("[tg] the answers of the artifact", id, "are not kept:", err)
    return json({ ok: false, error: "failed" }, 500)
  }
}

/** A photo of a phone comes shrunk (`use-live-answers`); a form much larger than one picture is not read at all. */
async function takePhoto(req: NextRequest, author: string) {
  if (!(Number(req.headers.get("content-length")) <= PICTURE_MAX + 64 * 1024)) return json({ ok: false, error: "bad-photo" }, 413)
  const form = await req.formData().catch(() => null)
  const id = form?.get("id")
  const file = form?.get("file")
  if (!form || typeof id !== "string" || !isId(id) || !(file instanceof Blob)) return json({ ok: false, error: "bad-answers" }, 400)
  const storage = storageFor(process.env)
  if (!storage) return json({ ok: false, error: "no-storage" }, 503)
  try {
    const state = await keepPhoto(chatSql, { artifact: id, part: form.get("part"), line: form.get("line"), id: form.get("answer"), device: form.get("device"), author, bytes: Buffer.from(await file.arrayBuffer()), type: file.type }, storage)
    if (!state) return json({ ok: false, error: "no-artifact" }, 404)
    return "error" in state ? json({ ok: false, error: state.error }, 400) : json({ ok: true, state })
  } catch (err) {
    console.error("[tg] a photo of the artifact", id, "is not kept:", err)
    return json({ ok: false, error: "failed" }, 500)
  }
}
