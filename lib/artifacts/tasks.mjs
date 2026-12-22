// THE LIVE LINES OF AN ARTIFACT (step 8, part 1; Roma, 2026-12-22: «человек должен открыть артефакт нажать чек бокс и продиктовать … хранится
// внутри артефакты как какой-то его внутренний объект переживающий открытие на разных устройствах»). Pure, no Node import: the owner's screen
// and the door read a body by the same rule. The body stays Markdown and is never rewritten: every `- [ ]` line is a live part, known by a key
// made of its section, its words and its turn among the same words — so an old artifact wakes with not a word of it changed.
// 🔒 A line whose words or section were rewritten is ANOTHER part: its answers stay in the table with the words they were given to, and the
// screen and the secretary still get them (`old`, below). Lasting names inside the text are part 2 of the step.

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
const HEADING = /^ {0,3}(#{1,6})[ \t]+(\S.*?)(?:[ \t]+#+)?[ \t]*$/
const TASK = /^(\s*)(?:[-*+]|\d{1,9}[.)])[ \t]+\[([ xX])\][ \t]+(\S.*)$/
const ITEM = /^\s*(?:[-*+]|\d{1,9}[.)])[ \t]+/
const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/
/** A line that never continues the words of the task above it. */
const BREAKS = /^\s*(?:$|>|\||#{1,6}[ \t]|(?:[-*_][ \t]*){3,}$)/

/** The key of a part as the door takes it. */
export const PART = /^k[0-9a-z]{4,14}$/

/**
 * The body as its live screen draws it, in order: `text` — Markdown the kit draws, `heading` — a heading with the line it stands on (of the
 * trimmed body, as `headingsOf` counts), `task` — a live line: its key, its words (Markdown), whether the text itself has it ticked, its depth.
 * @param {string} body
 * @returns {({ kind: 'text', text: string } | { kind: 'heading', text: string, line: number } | { kind: 'task', key: string, words: string, on: boolean, depth: number })[]}
 */
export function blocksOf(body) {
  const lines = String(body ?? '').replace(/\r\n/g, '\n').trim().split('\n')
  /** @type {ReturnType<typeof blocksOf>} */
  const out = []
  const path = []
  const turns = new Map()
  let text = []
  let fence = ''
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
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const mark = FENCE.exec(raw)
    if (mark || fence) {
      if (mark && !fence) fence = mark[1]
      else if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !mark[2].trim()) fence = ''
      text.push(raw)
      continue
    }
    const head = HEADING.exec(raw)
    if (head) {
      flush()
      afterTask = false
      path.length = head[1].length - 1
      path[head[1].length - 1] = norm(head[2])
      out.push({ kind: 'heading', text: raw.trim(), line: i + 1 })
      continue
    }
    const task = TASK.exec(raw)
    if (!task) { text.push(raw); continue }
    flush()
    const words = [task[3].trim()]
    while (i + 1 < lines.length && !BREAKS.test(lines[i + 1]) && !ITEM.test(lines[i + 1]) && !FENCE.test(lines[i + 1])) words.push(lines[++i].trim())
    const said = words.join(' ')
    const name = `${path.filter(Boolean).join(' / ')}\n${norm(said)}`
    const turn = (turns.get(name) ?? 0) + 1
    turns.set(name, turn)
    out.push({ kind: 'task', key: `k${hash(`${name}\n${turn}`)}`, words: said, on: task[2] !== ' ', depth: Math.min(3, Math.floor(task[1].replace(/\t/g, '    ').length / 2)) })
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
 * @typedef {{ n: number, id: string, artifact: string, part: string, field: 'tick' | 'words' | 'done', value: string, line: string, base: number, device: string, author: string, at: number }} AnswerRow
 * @typedef {{ text: string, at: number }} EarlierWords
 * @typedef {{ on: boolean, n: number }} LiveTick
 * @typedef {{ text: string, n: number, at: number, earlier: EarlierWords[] }} LiveWords
 * @typedef {{ tick?: LiveTick, words?: LiveWords }} LivePart
 * @typedef {{ parts: Record<string, LivePart>, old: { part: string, line: string, text: string, at: number }[], ticked: number, all: number, fresh: boolean, unheard: boolean, last: number }} LiveState
 */

/**
 * What the rows of an artifact's answers say now. The newest by the server's order wins in every field. Words that another device wrote while this
 * one was writing over older ones stay readable under them (`earlier`): the rows after the one the writer had seen (`base`) and before
 * theirs. `fresh` — something changed since the last «Готово»; `unheard` — that «Готово» stands in the talk but its run never started.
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
  let done = { upto: 0, ran: true }
  for (const r of rows) {
    if (r.field === 'done') { try { done = JSON.parse(r.value) } catch { /* a broken record sent nothing */ } continue }
    const p = (parts[r.part] ??= {})
    lines.set(r.part, r.line)
    if (r.field === 'tick') { p.tick = { on: r.value === '1', n: r.n }; continue }
    const unseen = new Map()
    for (const e of rows) {
      if (e.n >= r.n) break
      if (e.n > r.base && e.part === r.part && e.field === 'words' && e.device !== r.device) unseen.set(e.device, e)
    }
    p.words = { text: r.value, n: r.n, at: r.at, earlier: [...unseen.values()].filter((e) => e.value && e.value !== r.value).map((e) => ({ text: e.value, at: e.at })) }
  }
  const newest = Math.max(0, ...Object.values(parts).flatMap((p) => [p.tick?.n ?? 0, p.words?.n ?? 0]))
  return {
    parts: Object.fromEntries(Object.entries(parts).filter(([k]) => known.has(k))),
    old: Object.entries(parts).filter(([k, p]) => !known.has(k) && p.words?.text).map(([part, p]) => ({ part, line: lines.get(part) ?? '', text: p.words.text, at: p.words.at })),
    ticked: tasks.filter((t) => parts[t.key]?.tick?.on ?? t.on).length,
    all: tasks.length,
    fresh: newest > (done.upto ?? 0),
    unheard: done.ran === false,
    last: rows.at(-1)?.n ?? 0,
  }
}
