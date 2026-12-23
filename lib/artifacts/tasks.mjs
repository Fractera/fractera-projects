// THE LIVE LINES OF AN ARTIFACT (step 8, part 1; Roma, 2026-12-22: «человек должен открыть артефакт нажать чек бокс и продиктовать … хранится
// внутри артефакты как какой-то его внутренний объект переживающий открытие на разных устройствах»). Pure, no Node import: the owner's screen
// and the door read a body by the same rule. The body stays Markdown and is never rewritten: every `- [ ]` line is a live part, known by a key
// made of its section, its words and its turn among the same words — so an old artifact wakes with not a word of it changed.
// Part 2 (2026-12-23): a line has a LASTING NAME, `{#k3f9}` at its end (marks.mjs) — its key whatever its words become; the command writes it
// (names.mjs). A line with no name is known as before, so an artifact nobody rewrote since keeps every answer. Answers whose line is gone
// stay in the table with the words they were given to, and the screen and the secretary still get them (`old`, below).
import { NAME, OPTION_MAX, readTask, scan, withNames, withoutMarks } from './marks.mjs'

/** 53 bits of a string (cyrb53) in base 36 — the same in a browser and in Node, no crypto. */
function hash(s) {
  let a = 0xdeadbeef
  let b = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}

const norm = (s) => String(s ?? '').toLowerCase().replace(/ё/g, 'е').replace(/[*_`~]/g, '').replace(/\s+/g, ' ').trim()

/** The key of a part as the door takes it. */
export const PART = NAME

/**
 * The body as its live screen draws it, in order: `text` — Markdown the kit draws, `heading` — a heading with the line it stands on (of the
 * trimmed body, as `headingsOf` counts), `task` — a live line: its key (its name, else its place), its words (Markdown, no marks), its field
 * (null — words), whether the text itself has it ticked, its depth. `place` — the key by section, words and turn; `written` — the name in the text.
 * @param {string} body
 * @returns {({ kind: 'text', text: string } | { kind: 'heading', text: string, line: number } | { kind: 'task', key: string, place: string, written: string | null, field: import('./marks.mjs').Field | null, words: string, on: boolean, depth: number })[]}
 */
export function blocksOf(body) {
  const lines = String(body ?? '').replace(/\r\n/g, '\n').trim().split('\n')
  /** @type {ReturnType<typeof blocksOf>} */
  const out = []
  const path = []
  const turns = new Map()
  const named = new Set()
  let text = []
  let afterTask = false
  const flush = () => {
    if (text.some((l) => l.trim())) {
      // what stands under a task is indented by it: without that indent it is a list of its own, never a code listing
      const pad = afterTask ? Math.min(...text.filter((l) => l.trim()).map((l) => /^\s*/.exec(l)[0].length)) : 0
      out.push({ kind: 'text', text: text.map((l) => l.slice(pad)).join('\n').replace(/^\n+|\s+$/g, '') })
      afterTask = false
    }
    text = []
  }
  for (const b of scan(lines)) {
    if (b.kind === 'line') { text.push(lines[b.from]); continue }
    flush()
    if (b.kind === 'heading') {
      afterTask = false
      path.length = b.level - 1
      path[b.level - 1] = norm(b.words)
      out.push({ kind: 'heading', text: lines[b.from].trim(), line: b.from + 1 })
      continue
    }
    const { words, name, field } = readTask(b.words)
    const at = `${path.filter(Boolean).join(' / ')}\n${norm(words)}`
    const turn = (turns.get(at) ?? 0) + 1
    turns.set(at, turn)
    const place = `k${hash(`${at}\n${turn}`)}`
    // a name written twice belongs to the first line that has it (the command never lets such a body in)
    const key = name && !named.has(name) ? name : place
    named.add(key)
    out.push({ kind: 'task', key, place, written: name, field, words, on: b.on, depth: Math.min(3, Math.floor(b.indent.replace(/\t/g, '    ').length / 2)) })
    afterTask = true
  }
  flush()
  return out
}

/** The live lines alone. @param {string} body */
export const tasksOf = (body) => blocksOf(body).flatMap((b) => (b.kind === 'task' ? [b] : []))

/** Does this artifact have a live line — the kit's Markdown with at least one task. @param {{ tool: string, body: string }} a */
export const isLive = (a) => a.tool === 'artifact-markdown' && tasksOf(a.body).length > 0

/**
 * A row of the table: `tick` 1 or 0 · `words`, `number`, `choice` — what was given, '' taken back · `photo` — the storage id of one given, `-<id>`
 * taken away, `+<id>` returned · `gone` — the person had the line removed · `done` — a press of «Готово».
 * @typedef {'tick' | 'words' | 'number' | 'choice' | 'photo' | 'gone' | 'done'} AnswerField
 * @typedef {{ n: number, id: string, artifact: string, part: string, field: AnswerField, value: string, line: string, base: number, device: string, author: string, at: number }} AnswerRow
 * @typedef {{ text: string, at: number }} EarlierWords
 * @typedef {{ on: boolean, n: number }} LiveTick
 * @typedef {{ text: string, n: number, at: number, earlier: EarlierWords[] }} LiveWords
 * @typedef {{ ids: string[], n: number, at: number }} LivePhotos
 * @typedef {{ tick?: LiveTick, words?: LiveWords, number?: LiveWords, choice?: LiveWords, photos?: LivePhotos }} LivePart
 * @typedef {{ part: string, line: string, text: string, photos: string[], at: number }} OldPart
 * @typedef {{ parts: Record<string, LivePart>, old: OldPart[], gone: OldPart[], ticked: number, all: number, fresh: boolean, unheard: boolean, last: number }} LiveState
 */

export const WORDS_MAX = 2000
/** The longest option of a choice and the longest unit of a number a line may ask for (`wrongMarks` holds them). */
export { OPTION_MAX } from './marks.mjs'
/** What each field takes — one rule for the screen and for the door, so an answer the screen sends is never refused there. A photo itself comes
 *  as a file; here it is only taken away (`-<id>`) or returned (`+<id>`). '' takes an answer back. */
export const TAKES = {
  tick: (v) => v === '1' || v === '0',
  words: (v) => v.length <= WORDS_MAX,
  number: (v) => /^(?:[-+]?\d[\d ., ]{0,19})?$/.test(v),
  choice: (v) => v.length <= OPTION_MAX,
  photo: (v) => /^[-+][A-Za-z0-9][A-Za-z0-9-]{7,63}$/.test(v),
}

/** The fields that hold one value, the newest wins. */
export const VALUES = /** @type {const} */ (['words', 'number', 'choice'])

/**
 * What the rows of an artifact's answers say now. The newest by the server's order wins in every field. What another device wrote while this
 * one was writing over older ones stays readable under it (`earlier`): the rows after the one the writer had seen (`base`) and before
 * theirs. `old` — answers whose line is no longer in the text; `gone` — the same, removed on the person's word. `fresh` — something changed
 * since the last «Готово»; `unheard` — that «Готово» stands in the talk but its run never started.
 * @param {string} body
 * @param {AnswerRow[]} rows in the order of `n`
 * @returns {LiveState}
 */
export function foldAnswers(body, rows) {
  const tasks = tasksOf(body)
  const known = new Set(tasks.map((t) => t.key))
  /** @type {Record<string, LivePart>} */
  const parts = {}
  const lines = new Map()
  const removed = new Set()
  const given = new Map()
  let done = { upto: 0, ran: true }
  for (const r of rows) {
    if (r.field === 'done') { try { done = JSON.parse(r.value) } catch { /* a broken record sent nothing */ } continue }
    if (r.field === 'gone') { removed.add(r.part); continue }
    const p = (parts[r.part] ??= {})
    if (r.line) lines.set(r.part, r.line)
    if (r.field === 'tick') { p.tick = { on: r.value === '1', n: r.n }; continue }
    if (r.field === 'photo') {
      const id = r.value.replace(/^[-+]/, '')
      const all = given.get(r.part) ?? given.set(r.part, new Map()).get(r.part)
      // only a photo the door itself took is one: a sign before an id nobody gave shows nothing
      if (id === r.value || all.has(id)) all.set(id, !r.value.startsWith('-'))
      p.photos = { ids: [...all].filter(([, on]) => on).map(([x]) => x), n: r.n, at: r.at }
      continue
    }
    const unseen = new Map()
    for (const e of rows) {
      if (e.n >= r.n) break
      if (e.n > r.base && e.part === r.part && e.field === r.field && e.device !== r.device) unseen.set(e.device, e)
    }
    p[r.field] = { text: r.value, n: r.n, at: r.at, earlier: [...unseen.values()].filter((e) => e.value && e.value !== r.value).map((e) => ({ text: e.value, at: e.at })) }
  }
  const moments = (p) => [p.tick?.n ?? 0, p.photos?.n ?? 0, ...VALUES.map((f) => p[f]?.n ?? 0)]
  const newest = Math.max(0, ...Object.values(parts).flatMap(moments))
  const lost = Object.entries(parts).filter(([k]) => !known.has(k)).map(([part, p]) => ({
    part, line: lines.get(part) ?? '', text: VALUES.map((f) => p[f]?.text).filter(Boolean).join(' · '), photos: p.photos?.ids ?? [], at: Math.max(p.photos?.at ?? 0, ...VALUES.map((f) => p[f]?.at ?? 0)),
  })).filter((o) => o.text || o.photos.length)
  return {
    parts: Object.fromEntries(Object.entries(parts).filter(([k]) => known.has(k))),
    old: lost.filter((o) => !removed.has(o.part)),
    gone: lost.filter((o) => removed.has(o.part)),
    ticked: tasks.filter((t) => parts[t.key]?.tick?.on ?? t.on).length,
    all: tasks.length,
    fresh: newest > (done.upto ?? 0),
    unheard: done.ran === false,
    last: rows.at(-1)?.n ?? 0,
  }
}

/**
 * What the person gave at a line, a phrase each: their words in quotes, the number with its unit, the choice, how many photos. `after` — only
 * what came after that row of the table; `max` — the longest words told whole.
 * @param {LivePart | undefined} p @param {import('./marks.mjs').Field | null} field
 * @param {{ after?: number, max?: number, photos?: (n: number) => string, ids?: string[] }} [o]
 * @returns {string[]}
 */
export function saidOf(p, field, { after = 0, max = Infinity, photos = (n) => `${n} photo(s)`, ids = p?.photos?.ids ?? [] } = {}) {
  const of = (f) => (p?.[f]?.text && p[f].n > after ? p[f].text : null)
  const words = of('words')
  const number = of('number')
  return [words && `«${words.length > max ? `${words.slice(0, max - 1)}…` : words}»`, number && field?.kind === 'number' && field.unit ? `${number} ${field.unit}` : number, of('choice'), ids.length ? photos(ids.length) : null].filter(Boolean)
}

/** A person's words inside Markdown: every sign of it stands as a sign, a line break is a stroke, an address stays one that opens. */
const asWords = (s) => s.replace(/\s*\n\s*/g, ' / ').split(/(https?:\/\/[^\s<>«»]+)/).map((x, i) => (i % 2 ? `<${x}>` : x.replace(/[\\`*_[\]<>~|&]/g, '\\$&'))).join('')

/**
 * The text as its owner READS it on a screen where its lines do not live — the core's «План» of the day is the first (core step 1006-4): their ticks
 * in the squares, what they gave after the line, in the phrases of «Готово»; no mark and no name. Markdown, for their eyes alone.
 * @param {string} body the text with its marks @param {LiveState} state @param {(n: number) => string} [photos]
 * @returns {string}
 */
export function readBody(body, state, photos) {
  const text = String(body ?? '').replace(/\r\n/g, '\n')
  const tasks = tasksOf(text)
  const lines = withoutMarks(withNames(text, (i) => tasks[i].key, (i) => state.parts[tasks[i].key]?.tick?.on)).split('\n')
  let n = 0
  for (const b of scan(text.split('\n'))) {
    if (b.kind !== 'task') continue
    const t = tasks[n++]
    const says = saidOf(state.parts[t.key], t.field, photos ? { photos } : {})
    if (says.length) lines[b.to] = `${lines[b.to].trimEnd()} — ${says.map(asWords).join(', ')}`
  }
  return lines.join('\n')
}
