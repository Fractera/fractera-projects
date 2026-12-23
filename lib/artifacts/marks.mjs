// THE MARKS OF A LIVING LINE (step 8, part 2; the still Roma approved on 2026-12-23: «Согласовано И выглядит превосходно»). Pure, no import: the
// owner's screen, the agent's command and every reader for a stranger take a body apart by this one grammar. A mark stands at the END of a
// `- [ ]` line and gives it its field: `{text: brand and model}` · `{number: €}` · `{choice: 1/2 | 3/4 | 1}` · `{photo}`; `{#k3f9}` is the
// line's lasting name — the command writes it, answers hang on it. One line — one field; no mark — a field for words, typed or spoken.
// 🔒 A stranger never reads a mark: `withoutMarks` stands inside `shownBody` and `plainText` (text.mjs).

/** @typedef {{ kind: 'text', label: string } | { kind: 'number', unit: string } | { kind: 'choice', options: string[] } | { kind: 'photo' }} Field */

/** The longest option of a choice, the longest unit of a number, the longest hint of a words' field: they stand on a phone's screen. */
export const OPTION_MAX = 80
const UNIT_MAX = 24
const HINT_MAX = 80
const cut = (s, n) => ([...s].length <= n ? s : `${[...s].slice(0, n).join('').replace(/\s+\S*$/, '')}`)
/** The same field within those lengths. @param {Field} f @returns {Field} */
const fitting = (f) => (f.kind === 'choice' ? { ...f, options: f.options.map((o) => cut(o, OPTION_MAX)) } : f.kind === 'number' ? { ...f, unit: cut(f.unit, UNIT_MAX) } : f.kind === 'text' ? { ...f, label: cut(f.label, HINT_MAX) } : f)

/** A line's name as it stands in the text and in the table of answers: a short one of the command, or the key an older line was known by. */
export const NAME = /^k[0-9a-z]{3,14}$/

const HEADING = /^ {0,3}(#{1,6})[ \t]+(\S.*?)(?:[ \t]+#+)?[ \t]*$/
const TASK = /^(\s*)(?:[-*+]|\d{1,9}[.)])[ \t]+\[([ xX])\][ \t]+(\S.*)$/
const ITEM = /^\s*(?:[-*+]|\d{1,9}[.)])[ \t]+/
const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/
/** A line that never continues the words of the task above it. */
const BREAKS = /^\s*(?:$|>|\||#{1,6}[ \t]|(?:[-*_][ \t]*){3,}$)/

/**
 * The body line by line: a heading, a task with the lines that go on with its words, any other line (`code` — of a fenced listing).
 * @param {string[]} lines
 * @returns {Generator<{ kind: 'heading', from: number, to: number, level: number, words: string } | { kind: 'task', from: number, to: number, indent: string, on: boolean, words: string[] } | { kind: 'line', from: number, to: number, code: boolean }>}
 */
export function* scan(lines) {
  let fence = ''
  for (let i = 0; i < lines.length; i++) {
    const mark = FENCE.exec(lines[i])
    if (mark || fence) {
      if (mark && !fence) fence = mark[1]
      else if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !mark[2].trim()) fence = ''
      yield { kind: 'line', from: i, to: i, code: true }
      continue
    }
    const head = HEADING.exec(lines[i])
    if (head) { yield { kind: 'heading', from: i, to: i, level: head[1].length, words: head[2] }; continue }
    const task = TASK.exec(lines[i])
    if (!task) { yield { kind: 'line', from: i, to: i, code: false }; continue }
    const from = i
    while (i + 1 < lines.length && !BREAKS.test(lines[i + 1]) && !ITEM.test(lines[i + 1]) && !FENCE.test(lines[i + 1])) i++
    yield { kind: 'task', from, to: i, indent: task[1], on: task[2] !== ' ', words: [task[3], ...lines.slice(from + 1, i + 1)] }
  }
}

const GROUP = /[ \t]*\{([^{}\n]*)\}[ \t]*$/
/** @returns {Field | null} */
function fieldOf(raw) {
  const m = /^\s*(text|number|choice|photo)\s*(?::(.*))?$/i.exec(raw)
  if (!m) return null
  const kind = m[1].toLowerCase()
  const say = (m[2] ?? '').replace(/\s+/g, ' ').trim()
  if (kind === 'text') return { kind, label: say }
  if (kind === 'number') return { kind, unit: say }
  if (kind === 'photo') return { kind }
  const options = [...new Set(say.split('|').map((x) => x.trim()).filter(Boolean))]
  return options.length > 1 ? { kind: 'choice', options } : null
}

/** One physical line without the marks at its end, and what they said. */
function endOf(line) {
  const out = { text: String(line), names: [], fields: [] }
  for (let m = GROUP.exec(out.text); m; m = GROUP.exec(out.text)) {
    const id = /^\s*#(.*)$/.exec(m[1])
    const field = id ? null : fieldOf(m[1])
    if (!id && !field) break
    if (id) out.names.unshift(id[1].trim().toLowerCase())
    else out.fields.unshift(field)
    out.text = out.text.slice(0, m.index)
  }
  return out
}

/**
 * The words of a task without its marks, its name (null — none that can be one) and its field (null — words); `fields` — all it was given.
 * @param {string[]} words the task's lines
 * @returns {{ words: string, name: string | null, field: Field | null, fields: Field[] }}
 */
export function readTask(words) {
  const ends = words.map(endOf)
  const fields = ends.flatMap((e) => e.fields)
  return { words: ends.map((e) => e.text.trim()).filter(Boolean).join(' '), name: ends.flatMap((e) => e.names).find((n) => NAME.test(n)) ?? null, field: fields[0] ?? null, fields }
}

/** The body with no mark on its tasks, line for line — what a stranger, a machine and the clipboard get. @param {string} body */
export function withoutMarks(body) {
  const lines = String(body ?? '').split('\n')
  for (const b of scan(lines)) if (b.kind === 'task') for (let i = b.from; i <= b.to; i++) lines[i] = endOf(lines[i]).text
  return lines.join('\n')
}

/** The body with every task's name written at its end, after its field. `nameOf(i)` — the name of the i-th task; `on(i)` — its square, undefined
 *  as it stands. @param {string} body @param {(i: number) => string} nameOf @param {(i: number) => boolean | undefined} [on] */
export function withNames(body, nameOf, on = () => undefined) {
  const lines = String(body ?? '').split('\n')
  let n = 0
  for (const b of scan(lines)) {
    if (b.kind !== 'task') continue
    for (let i = b.from; i <= b.to; i++) {
      const end = endOf(lines[i])
      if (end.names.length) lines[i] = [end.text, ...end.fields.map(markOf)].join(' ')
    }
    if (on(n) !== undefined) lines[b.from] = lines[b.from].replace(/\[[ xX]\]/, on(n) ? '[x]' : '[ ]')
    lines[b.to] = `${lines[b.to].trimEnd()} {#${nameOf(n)}}`
    n++
  }
  return lines.join('\n')
}

/** A field as it is written. @param {Field} f */
export const markOf = (f) => (f.kind === 'text' ? (f.label ? `{text: ${f.label}}` : '{text}') : f.kind === 'number' ? (f.unit ? `{number: ${f.unit}}` : '{number}') : f.kind === 'photo' ? '{photo}' : `{choice: ${f.options.join(' | ')}}`)

const LIKE = [
  [/^(photo|foto|фото|image|img|picture|pic|camera|снимок)/i, () => ({ kind: 'photo' })],
  [/^(number|num|число|цена|price|сумма|amount|количество|qty)/i, (say) => ({ kind: 'number', unit: say })],
  [/^(choice|choose|select|options?|radio|enum|выбор|выбрать|вариант)/i, (say) => { const o = say.split(/\s*[|;,]\s*|\s+\/\s+/).filter(Boolean); return o.length > 1 ? { kind: 'choice', options: o } : null }],
  [/^(text|input|string|note|текст|слова|ввод)/i, (say) => ({ kind: 'text', label: say })],
]
/** What a mark written wrong most likely meant; null — it reads as plain words (a letter's own «{имя}»). @returns {Field | null} */
function meant(raw) {
  const cut = raw.search(/[:|]/)
  const word = (raw[cut] === ':' ? raw.slice(0, cut) : raw).trim()
  const said = raw[cut] === ':' ? raw.slice(cut + 1).trim() : ''
  for (const [is, make] of LIKE) if (is.test(word)) return make(said) ?? { kind: 'choice', options: ['A', 'B'] }
  if (raw.includes('|')) return LIKE[2][1](said || raw)
  return cut >= 0 || /^[a-z][a-z _-]*$/i.test(word) ? { kind: 'text', label: said || word } : null
}
const KNOWN = /\{\s*(?:#k[0-9a-z]{3,14}|photo|(?:text|number)\s*(?::[^{}\n]*)?|choice\s*:[^{}\n]*)\s*\}/i
const noCode = (line) => line.replace(/`[^`\n]*`/g, (m) => ' '.repeat(m.length))

/**
 * The marks written wrong, each with its line, why, and the line written right — what the command refuses a body with. Code is never read.
 * @param {string} body
 * @returns {{ line: number, why: string, fix: string }[]}
 */
export function wrongMarks(body) {
  const lines = String(body ?? '').replace(/\r\n/g, '\n').split('\n')
  const bad = []
  for (const b of scan(lines)) {
    if (b.kind === 'line' && b.code) continue
    const say = (why, words, fields) => bad.push({ line: b.from + 1, why, fix: fields.map((f) => `- [ ] ${words.replace(/\s+/g, ' ').trim() || '<what to do>'}${f ? ` ${markOf(f)}` : ''}`).join('\n') })
    if (b.kind === 'task') {
      const read = readTask(b.words)
      const seen = noCode(read.words)
      const last = GROUP.exec(seen)
      const inside = KNOWN.exec(seen)
      const guess = last ? meant(last[1]) : null
      if (read.fields.length > 1) say('two fields on one line — one line, one field', read.words, read.fields)
      else if (!read.words) say('a field with no words — the line says what to do', '', read.fields)
      else if (last && guess) say(`«${last[0].trim()}» is no mark — the marks are {text: …}, {number: €}, {choice: a | b}, {photo}`, read.words.slice(0, last.index), [guess])
      else if (read.field && markOf(fitting(read.field)) !== markOf(read.field)) say(`the mark is too long for a phone — an option or a hint is at most ${OPTION_MAX} characters, a unit ${UNIT_MAX}`, read.words, [fitting(read.field)])
      else if (inside) say('a mark inside the words — it stands at the end of the line', read.words.replace(KNOWN, ' '), [read.field ?? fieldOf(inside[0].slice(1, -1)) ?? meant(inside[0].slice(1, -1))])
      continue
    }
    const raw = noCode(lines[b.from])
    const item = ITEM.test(raw)
    const end = endOf(raw)
    // a letter's own «{number}» in a paragraph is its text; in a list, or with a name or a choice, it is a field that lost its square
    if (item ? end.fields.length || end.names.length : end.names.length || end.fields.some((f) => f.kind === 'choice')) {
      say('a mark works only on a «- [ ]» line', lines[b.from].slice(0, end.text.length).replace(ITEM, '').replace(/^\s*#+\s*/, ''), end.fields.length ? end.fields : [null])
    }
  }
  return bad
}

/** What stands under a line of `artifact-show` — the person's answers — and is never a part of a text. */
export const ANSWER_OPEN = '⟦'
/** The body without the answers `artifact-show` prints between its lines. @param {string} body @returns {{ body: string, dropped: number }} */
export function withoutAnswers(body) {
  let dropped = 0
  const lines = String(body ?? '').split('\n').flatMap((l) => {
    if (!l.includes(ANSWER_OPEN)) return [l]
    const left = l.replace(/[ \t]*⟦[^⟧\n]*⟧?/g, () => { dropped++; return '' })
    return left.trim() ? [left] : []
  })
  return { body: lines.join('\n'), dropped }
}
