// THE PERSON'S ANSWERS INSIDE AN ARTIFACT (step 8, parts 1 and 2). The only writer and reader of `tg_artifact_answers` (declared with the tree's
// tables in `threads.mjs`): a tick, words, a number, a choice, a photo are one INSERT each — the data door has no transaction, and nothing of
// theirs is overwritten.
// 🔒 An answer wakes NOBODY: it is written here and nowhere else. «Готово» alone writes one message of the person into the matter's talk — with the
// photos given since the last press — and starts that matter's executor once; it never closes the matter.
// 🔒 A PHOTO IS CLOSED BEFORE IT IS AN ANSWER: `keepPhoto` writes its storage id into `tg_answer_photos` first — the open media route refuses
// every id of that register, whatever the artifact's page is — and only then into the answers; a register that did not take it takes the file back.
// 🔒 A STRANGER NEVER MEETS THIS FILE: the page of a public artifact, its Markdown copy and its PDF read `artifacts.mjs`, which knows no answer;
// `scripts/check-live-artifact.mjs` refuses a build where a public file reaches it.
import { foldAnswers, isLive, PART, readBody, saidOf, TAKES, tasksOf, VALUES } from '../artifacts/tasks.mjs'
import { liveBody, plainText, shownBody } from '../artifacts/text.mjs'
import { getMessage, saveMessage, storageIdOf, storageUrl } from '../chat/store.mjs'
import { getArtifact, PICTURE_MAX } from './artifacts.mjs'
import { getNode, nowUnix } from './threads.mjs'

/** @typedef {(text: string, params?: unknown[]) => Promise<Record<string, any>[]>} Sql */
export const BATCH_MAX = 100
/** How many photos stand at one line at once, and what a phone's picker gives (never SVG, never a GIF: an answer is a photo). */
export const PHOTOS_MAX = 10
export const PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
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
  return foldAnswers(liveBody(a), await rowsOf(sql, a.id))
}

/** An artifact's text for its owner where its lines do not live: a checklist with their own ticks and answers in it (`readBody`), any other — as everybody
 *  reads it. @param {Sql} sql @param {Record<string, any>} a its row @param {(n: number) => string} [photos] @returns {Promise<string>} */
export async function readText(sql, a, photos) {
  const body = liveBody(a)
  return isLive({ tool: a.tool, body }) ? readBody(body, foldAnswers(body, await rowsOf(sql, a.id)), photos) : shownBody(a)
}

/** One answer as the screen sends it, checked; null — not one. */
function answerOf(raw) {
  const { id, part, field, value, line, base } = raw ?? {}
  if (!UUID.test(String(id ?? '')) || !PART.test(String(part ?? '')) || !Object.hasOwn(TAKES, String(field)) || typeof value !== 'string') return null
  const said = field === 'words' ? value.replace(/\r\n/g, '\n').trim() : value.replace(/\s+/g, ' ').trim()
  if (!TAKES[field](said)) return null
  return { id: String(id), part: String(part), field, value: said, line: lineOf(line), base: Number.isSafeInteger(base) && base > 0 ? base : 0 }
}
const lineOf = (line) => String(line ?? '').replace(/\s+/g, ' ').trim().slice(0, LINE_MAX)

/**
 * Keep what the person ticked, said or chose, in the order it was sent; an answer that came twice (the phone never heard the first «kept») is kept once.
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

/**
 * A photo given at a line, drawn again without the place and the device a camera wrote into it. Sent twice — kept once.
 * @param {Sql} sql
 * @param {{ artifact: string, part: unknown, line: unknown, id: unknown, device: unknown, author: string, bytes: Buffer, type: string }} input
 * @param {{ put: (bytes: Buffer, name: string, type: string) => Promise<string>, drop: (id: string) => Promise<boolean> }} storage
 * @returns {Promise<import('../artifacts/tasks.mjs').LiveState | { error: 'bad-answers' | 'bad-photo' | 'too-many' } | null>} null — no such living artifact
 */
export async function keepPhoto(sql, { artifact, part, line, id, device, author, bytes, type }, storage) {
  if (!UUID.test(String(id ?? '')) || !PART.test(String(part ?? '')) || !UUID.test(String(device ?? ''))) return { error: 'bad-answers' }
  if (!Object.hasOwn(PHOTO_TYPES, type) || !bytes.length || bytes.length > PICTURE_MAX) return { error: 'bad-photo' }
  const a = await getArtifact(sql, artifact)
  if (!a || a.tool !== 'artifact-markdown') return null
  const heldBy = async () => (await sql('SELECT value FROM tg_artifact_answers WHERE id = ?', [String(id)]))[0]?.value ?? null
  if (await heldBy()) return answersOf(sql, a.id)
  const rows = await rowsOf(sql, a.id)
  if ((foldAnswers(liveBody(a), rows).parts[String(part)]?.photos?.ids.length ?? 0) >= PHOTOS_MAX) return { error: 'too-many' }
  let clean
  try { clean = await (await import('../artifacts/picture.mjs')).withoutMetadata(bytes, type) } catch { return { error: 'bad-photo' } }
  const media = await storage.put(clean, `answer-${a.id}.${PHOTO_TYPES[type]}`, type)
  try {
    await sql('INSERT INTO tg_answer_photos (media, artifact, type, at) VALUES (?, ?, ?, ?)', [media, a.id, type, nowUnix()])
    await sql('INSERT OR IGNORE INTO tg_artifact_answers (id, artifact, part, field, value, line, base, device, author, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [String(id), a.id, String(part), 'photo', media, lineOf(line), 0, String(device), author, nowUnix()])
    // the same photo sent twice at once: the first is the answer, this copy leaves
    if ((await heldBy()) !== media) await forgetPhoto(sql, storage, media)
  } catch (e) {
    await forgetPhoto(sql, storage, media).catch(() => {})
    throw e
  }
  return answersOf(sql, a.id)
}
/** The file first, its closed row after it: while the file stands, it is closed. */
async function forgetPhoto(sql, storage, media) {
  await storage.drop(media)
  await sql('DELETE FROM tg_answer_photos WHERE media = ?', [media])
}

/**
 * The lines the person gave something at — for the command that shows a text and writes it anew. `where`: `here` — the line stands in the text,
 * `old` — it was lost before names were lasting, `gone` — they had it removed.
 * @param {string} body the artifact's `liveBody` @param {import('../artifacts/tasks.mjs').LiveState} state
 * @returns {{ part: string, line: string, says: string[], texts: string[], ticked: boolean, at: number, where: 'here' | 'old' | 'gone' }[]} `texts` — their
 *   words and numbers as they are
 */
export function answeredOf(body, state) {
  const here = tasksOf(body).flatMap((t) => {
    const p = state.parts[t.key]
    const ticked = p?.tick?.on === true
    const says = [...(ticked ? ['ticked'] : []), ...saidOf(p, t.field)]
    return says.length ? [{ part: t.key, line: plainText(t.words), says, texts: [p.words?.text, p.number?.text].filter(Boolean), ticked, at: Math.max(0, p.photos?.at ?? 0, p.words?.at ?? 0, p.number?.at ?? 0, p.choice?.at ?? 0), where: /** @type {const} */ ('here') }] : []
  })
  const lost = (list, where) => list.map((o) => ({ part: o.part, line: o.line, says: [o.text && `«${o.text}»`, o.photos.length && `${o.photos.length} photo(s)`].filter(Boolean), texts: [o.text].filter(Boolean), ticked: false, at: o.at, where }))
  return [...here, ...lost(state.old, 'old'), ...lost(state.gone, 'gone')]
}

/** The person had these lines removed: their answers leave the screen and stay in the table — a line that gets the name back has them again.
 *  @param {Sql} sql @param {{ artifact: string, parts: string[], author: string }} input */
export async function letGo(sql, { artifact, parts, author }) {
  for (const part of parts) {
    await sql('INSERT INTO tg_artifact_answers (id, artifact, part, field, value, line, base, device, author, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [globalThis.crypto.randomUUID(), artifact, part, 'gone', '1', '', 0, '', author, nowUnix()])
  }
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
  return [head, ...fit(said.map((s) => `• ${clip(s.line, 90)} — ${s.says.join(', ')}`), SAID_MAX - head.length, words.more)].join('\n')
}

/** Each artifact's press now at work in this server: a double tap or a second device is the same press. */
const pressing = new Map()

/**
 * «Готово»: one message of the person in the matter's talk, then ONE run of its executor. Nothing new since the last press — nothing at all; a press
 * whose run did not start is run again by the next one, with no second message.
 * @param {Sql} sql
 * @param {{ artifact: string, author: string, words: { sum: string, more: string, answers: (n: number) => string, photos: (n: number) => string } }} input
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
  const body = liveBody(a)
  const rows = await rowsOf(sql, a.id)
  const state = foldAnswers(body, rows)
  if (!state.fresh && !state.unheard) return { state, message: null, run: null }
  const last = rows.filter((r) => r.field === 'done').at(-1)
  const before = last ? JSON.parse(last.value) : { upto: 0, message: null }
  const upto = before.upto ?? 0
  const newIds = new Set(rows.filter((r) => r.field === 'photo' && r.n > upto).map((r) => r.value))
  const gave = (ids) => (ids ?? []).filter((x) => newIds.has(x))
  const lines = [
    ...tasksOf(body).map((t) => ({ line: plainText(t.words), field: t.field, on: state.parts[t.key]?.tick?.on ?? t.on, p: state.parts[t.key] })),
    ...state.old.map((o) => ({ line: o.line, field: null, on: null, p: partOfOld(rows, o) })),
  ]
  const said = lines.map((l) => ({ line: l.line, says: saidOf(l.p, l.field, { after: upto, max: 600, photos: words.photos, ids: gave(l.p?.photos?.ids) }) })).filter((l) => l.says.length)
  const mark = (message, ran) => sql('INSERT INTO tg_artifact_answers (id, artifact, part, field, value, line, base, device, author, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [globalThis.crypto.randomUUID(), a.id, '', 'done', JSON.stringify({ message, ran, upto: state.last }), '', 0, '', author, nowUnix()])
  let message = before.message
  if (state.fresh || !message) {
    const types = new Map((await sql('SELECT media, type FROM tg_answer_photos WHERE artifact = ?', [a.id])).map((r) => [r.media, r.type]))
    const files = lines.flatMap((l) => gave(l.p?.photos?.ids)).filter((x) => types.has(x))
      .map((x, i) => ({ type: 'file', mediaType: types.get(x), filename: `photo-${i + 1}.${PHOTO_TYPES[types.get(x)]}`, url: storageUrl(x) }))
    message = String((await saveMessage(sql, matter.id, { role: 'user', parts: [{ type: 'text', text: doneWords({ title: a.title, ticked: state.ticked, all: state.all, said, words }) }, ...files], metadata: { via: 'miniapp', author, artifact: a.id } })).id)
    await mark(message, false)
  }
  // the photos of that message by the place each holds in it — the command that opens one for the secretary
  const at = new Map(((await getMessage(sql, message))?.parts ?? []).flatMap((p, i) => { const x = p.type === 'file' ? storageIdOf(p.url) : null; return x ? [[x, i]] : [] }))
  const told = fit(lines.filter((l) => l.on !== false || saidOf(l.p, l.field).length).map((l) => {
    const says = saidOf(l.p, l.field)
    const looks = (l.p?.photos?.ids ?? []).filter((x) => at.has(x)).map((x) => `npm run chat -- file --message ${message} --idx ${at.get(x)}`)
    const earlier = VALUES.flatMap((f) => l.p?.[f]?.earlier ?? []).map((e) => ` · written on another device at the same time: «${e.text}»`).join('')
    return `${l.on === null ? '(a line no longer in the text)' : l.on ? '[x]' : '[ ]'} ${clip(l.line, 160)}${says.length ? ` — ${saidOf(l.p, l.field, { after: upto, ids: gave(l.p?.photos?.ids) }).length ? '(new) ' : ''}${says.join(', ')}` : ''}${looks.length ? ` · look: ${looks.join(' ; ')}` : ''}${earlier}`
  }), TOLD_MAX, '… and {n} more line(s)').join('\n')
  const ran = await run({ chat: matter.id, title: matter.title, message, state, told })
  if (ran.ok) await mark(message, true)
  return { state: /** @type {any} */ (await answersOf(sql, a.id)), message, run: ran }
}
/** An answer whose line left the text, as a part again — its values with the row each came by. */
function partOfOld(rows, o) {
  const p = {}
  for (const f of VALUES) { const r = rows.filter((x) => x.part === o.part && x.field === f).at(-1); if (r) p[f] = { text: r.value, n: r.n, at: r.at, earlier: [] } }
  return o.photos.length ? { ...p, photos: { ids: o.photos, n: 0, at: o.at } } : p
}
