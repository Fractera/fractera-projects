// THE PERSON'S ANSWERS INSIDE AN ARTIFACT (step 8, part 1). The only writer and reader of `tg_artifact_answers` (declared with the tree's
// tables in `threads.mjs`): a tick or words are one INSERT each — the data door has no transaction, and nothing of theirs is overwritten.
// 🔒 A tick and words wake NOBODY: they are written here and nowhere else. «Готово» alone writes one message of the person into the matter's
// talk and starts that matter's executor once; it never closes the matter.
// 🔒 A STRANGER NEVER MEETS THIS FILE: the page of a public artifact, its Markdown copy and its PDF read `artifacts.mjs`, which knows no answer;
// `scripts/check-live-artifact.mjs` refuses a build where a public file reaches it.
import { foldAnswers, PART, tasksOf } from '../artifacts/tasks.mjs'
import { plainText, shownBody } from '../artifacts/text.mjs'
import { saveMessage } from '../chat/store.mjs'
import { getArtifact } from './artifacts.mjs'
import { getNode, nowUnix } from './threads.mjs'

/** @typedef {(text: string, params?: unknown[]) => Promise<Record<string, any>[]>} Sql */
export const WORDS_MAX = 2000
export const BATCH_MAX = 100
const LINE_MAX = 300
const UUID = /^[A-Za-z0-9-]{8,64}$/
/** The longest message «Готово» writes into the talk, and the longest list of answers in the executor's task. */
const SAID_MAX = 3800
const TOLD_MAX = 9000

const rowsOf = async (/** @type {Sql} */ sql, id) =>
  (await sql('SELECT * FROM tg_artifact_answers WHERE artifact = ? ORDER BY n', [id])).map((r) => ({ ...r, n: Number(r.n), base: Number(r.base), at: Number(r.at) }))

/** The living state of an artifact, or null — no such artifact, or nothing in it is live. @param {Sql} sql @param {string} id */
export async function answersOf(sql, id) {
  const a = await getArtifact(sql, id)
  if (!a || a.tool !== 'artifact-markdown') return null
  return foldAnswers(shownBody(a), await rowsOf(sql, a.id))
}

/** One answer as the screen sends it, checked; null — not one. */
function answerOf(raw) {
  const { id, part, field, value, line, base } = raw ?? {}
  if (!UUID.test(String(id ?? '')) || !PART.test(String(part ?? ''))) return null
  if (field === 'tick' ? value !== '1' && value !== '0' : field !== 'words' || typeof value !== 'string' || value.length > WORDS_MAX) return null
  return { id: String(id), part: String(part), field, value: field === 'words' ? value.replace(/\r\n/g, '\n').trim() : value, line: String(line ?? '').replace(/\s+/g, ' ').trim().slice(0, LINE_MAX), base: Number.isSafeInteger(base) && base > 0 ? base : 0 }
}

/**
 * Keep what the person ticked or said, in the order it was sent; an answer that came twice (the phone never heard the first «kept») is kept once.
 * @param {Sql} sql
 * @param {{ artifact: string, answers: unknown, device: unknown, author: string }} input
 * @returns {Promise<import('../artifacts/tasks.mjs').LiveState | { error: string } | null>} null — no such living artifact
 */
export async function keepAnswers(sql, { artifact, answers, device, author }) {
  const list = Array.isArray(answers) ? answers.map(answerOf) : []
  if (!list.length || list.length > BATCH_MAX || list.includes(null) || !UUID.test(String(device ?? ''))) return { error: 'bad-answers' }
  const a = await getArtifact(sql, artifact)
  if (!a || a.tool !== 'artifact-markdown') return null
  for (const x of list) {
    await sql('INSERT OR IGNORE INTO tg_artifact_answers (id, artifact, part, field, value, line, base, device, author, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [x.id, a.id, x.part, x.field, x.value, x.line, x.base, String(device), author, nowUnix()])
  }
  return answersOf(sql, a.id)
}

const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t }
/** Whole lines up to `max` characters; what did not fit is counted, never cut in silence. */
function fit(lines, max, more) {
  const out = []
  let size = 0
  for (const [i, l] of lines.entries()) {
    if (size + l.length + 1 > max) return [...out, more.replace('{n}', String(lines.length - i))]
    out.push(l)
    size += l.length + 1
  }
  return out
}

/** The words of «Готово» in the talk: one line of the sum and under it the answers given since the last press. Pure. */
export function doneWords({ title, ticked, all, said, words }) {
  const head = words.sum.replace('{title}', clip(title, 120)).replace('{ticked}', String(ticked)).replace('{all}', String(all)).replace('{answers}', words.answers(said.length))
  return [head, ...fit(said.map((s) => `• ${clip(s.line, 90)} — «${clip(s.text, 600)}»`), SAID_MAX - head.length, words.more)].join('\n')
}

/** Each artifact's press now at work in this server: a double tap or a second device is the same press. */
const pressing = new Map()

/**
 * «Готово»: one message of the person in the matter's talk, then ONE run of its executor. Nothing new since the last press — nothing at all; a press
 * whose run did not start is run again by the next one, with no second message.
 * @param {Sql} sql
 * @param {{ artifact: string, author: string, words: { sum: string, more: string, answers: (n: number) => string } }} input
 * @param {(job: { chat: string, title: string, message: string, state: import('../artifacts/tasks.mjs').LiveState, told: string }) => Promise<{ ok: boolean, started?: boolean, queued?: number, reason?: string }>} run
 * @returns {Promise<{ state: import('../artifacts/tasks.mjs').LiveState, message: string | null, run: { ok: boolean, started?: boolean, queued?: number, reason?: string } | null } | null>}
 */
export function pressDone(sql, input, run) {
  const now = pressing.get(input.artifact)
  if (now) return now
  const work = press(sql, input, run).finally(() => pressing.delete(input.artifact))
  pressing.set(input.artifact, work)
  return work
}

async function press(sql, { artifact, author, words }, run) {
  const a = await getArtifact(sql, artifact)
  const matter = a && a.tool === 'artifact-markdown' ? await getNode(sql, a.thread) : null
  if (!a || !matter) return null
  const body = shownBody(a)
  const rows = await rowsOf(sql, a.id)
  const state = foldAnswers(body, rows)
  if (!state.fresh && !state.unheard) return { state, message: null, run: null }
  const last = rows.filter((r) => r.field === 'done').at(-1)
  const before = last ? JSON.parse(last.value) : { upto: 0, message: null }
  const tasks = tasksOf(body)
  const linesOf = [
    ...tasks.map((t) => ({ line: plainText(t.words), on: state.parts[t.key]?.tick?.on ?? t.on, w: state.parts[t.key]?.words, key: t.key })),
    ...state.old.map((o) => ({ line: o.line, on: null, w: rows.filter((r) => r.part === o.part && r.field === 'words').map((r) => ({ text: r.value, n: r.n, earlier: [] })).at(-1), key: o.part })),
  ]
  const said = linesOf.filter((l) => l.w?.text && l.w.n > (before.upto ?? 0)).map((l) => ({ line: l.line, text: l.w.text }))
  const mark = (message, ran) => sql('INSERT INTO tg_artifact_answers (id, artifact, part, field, value, line, base, device, author, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [globalThis.crypto.randomUUID(), a.id, '', 'done', JSON.stringify({ message, ran, upto: state.last }), '', 0, '', author, nowUnix()])
  let message = before.message
  if (state.fresh || !message) {
    message = String((await saveMessage(sql, matter.id, { role: 'user', parts: [{ type: 'text', text: doneWords({ title: a.title, ticked: state.ticked, all: state.all, said, words }) }], metadata: { via: 'miniapp', author, artifact: a.id } })).id)
    await mark(message, false)
  }
  const told = fit(linesOf.filter((l) => l.on !== false || l.w?.text).map((l) =>
    `${l.on === null ? '(a line rewritten since)' : l.on ? '[x]' : '[ ]'} ${clip(l.line, 160)}${l.w?.text ? ` — their words${l.w.n > (before.upto ?? 0) ? ' (new)' : ''}: «${l.w.text}»` : ''}${(l.w?.earlier ?? []).map((e) => ` · written on another device at the same time: «${e.text}»`).join('')}`),
  TOLD_MAX, '… and {n} more line(s)').join('\n')
  const ran = await run({ chat: matter.id, title: matter.title, message, state, told })
  if (ran.ok) await mark(message, true)
  return { state: /** @type {any} */ (await answersOf(sql, a.id)), message, run: ran }
}
