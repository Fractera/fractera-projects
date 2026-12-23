// THE LASTING NAMES OF A CHECKLIST'S LINES (step 8, part 2; Roma's plan, 2.3: «the secretary rewrites the text … a body that loses an answered name is
// refused, with the answer quoted and the line to keep»). The agent's command calls this before it writes a body: every `- [ ]` line gets its
// name — the one it had, whatever became of its words, or a new short one — so the person's answers stay at their lines. Pure.
// 🔒 The name of an old line that holds answers is the very key the table knows it by: not one row moves.
import { ANSWER_OPEN, markOf, scan, withNames } from './marks.mjs'
import { tasksOf } from './tasks.mjs'
import { plainText, withoutTitle } from './text.mjs'

const same = (s) => plainText(String(s ?? '')).toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t }

/**
 * @param {{ body: string, title: string, prior?: { title: string, body: string } | null, answered?: { part: string, line: string, says: string[], ticked: boolean }[], drop?: string[] }} input
 *   answered — what the person gave, by the name the table knows its line (`ticked` — by their own hand); drop — the names of lines they had removed
 * @returns {{ body: string, lines: number, kept: number } | { errors: string[] }}
 */
export function nameLines({ body, title, prior = null, answered = [], drop = [] }) {
  const before = prior ? tasksOf(withoutTitle(prior.body, prior.title)) : []
  const now = tasksOf(withoutTitle(body, title))
  const held = new Map(answered.map((a) => [a.part, a]))
  const lineOf = new Map(before.map((t) => [t.key, t]))
  const errors = []
  /** @type {(string | null)[]} */
  const names = now.map(() => null)
  const taken = new Set()
  const give = (i, name) => { names[i] = name; taken.add(name) }

  // 1. a name written in the text stays where it stands; on two lines — at the one that still asks the same
  const written = new Map()
  for (const [i, name] of namesIn(body).entries()) if (name) written.set(name, [...(written.get(name) ?? []), i])
  for (const [name, at] of written) {
    const was = lineOf.get(name)
    const asks = at.length > 1 && was ? at.filter((i) => same(now[i].words) === same(was.words)) : at
    if (at.length === 1 || asks.length === 1) give(asks[0], name)
    else if (held.has(name) || was) errors.push(`{#${name}} stands on ${at.length} lines: leave it at the one that asks «${clip(was?.words ?? held.get(name).line, 80)}», write the others with no name — the command names them`)
    else give(at[0], name)
  }
  // 2. a line that came without its name and still says the same is the same line: in its place, else the only one with these words
  const free = (t) => !taken.has(t.key) && (t.written === t.key || held.has(t.key))
  for (const [i, t] of now.entries()) if (!names[i]) { const was = before.find((b) => free(b) && b.place === t.place); if (was) give(i, was.key) }
  for (const [i, t] of now.entries()) {
    if (names[i]) continue
    const was = before.filter((b) => free(b) && same(b.words) === same(t.words))
    if (was.length === 1 && now.filter((x, k) => !names[k] && same(x.words) === same(t.words)).length === 1) give(i, was[0].key)
  }
  // 3. nothing the person answered is lost in silence
  for (const a of answered) {
    if (taken.has(a.part) || drop.includes(a.part)) continue
    const was = lineOf.get(a.part)
    if (!was) continue
    errors.push(`the person answered «${clip(plainText(was.words), 90)}»: ${a.says.map((x) => clip(x, 160)).join(', ')} — your text lost it. Keep the name at the line that asks it, whatever words you give it:\n    - [ ] ${was.words}${was.field ? ` ${markOf(was.field)}` : ''} {#${a.part}}\n  (the person asked to remove the line — add --drop ${a.part})`)
  }
  for (const d of drop) if (!held.has(d)) errors.push(`--drop ${clip(d, 24)}: no answered line has this name`)
  if (errors.length) return { errors }
  // 4. every other line — a short name of its own, the same at every writing of the same words
  const seen = new Set([...taken, ...before.map((t) => t.key), ...answered.map((a) => a.part), ...written.keys()])
  for (const [i, t] of now.entries()) {
    if (names[i]) continue
    let k = 3
    let name = `k${t.place.slice(-k)}`
    while (seen.has(name) && k < t.place.length - 1) name = `k${t.place.slice(-++k)}`
    seen.add(name)
    give(i, name)
  }
  // their ticks live apart from the text: a square they ticked is never printed ticked for everybody who reads it
  const square = (i) => { const a = held.get(names[i]); const was = lineOf.get(names[i]); return a?.ticked && was && !was.on && now[i].on ? false : undefined }
  return { body: withNames(body, (i) => names[i], square), lines: now.length, kept: answered.filter((a) => taken.has(a.part)).length }
}

/** The name each task of the body was written with, in their order; null — none. */
const namesIn = (body) => tasksOf(body).map((t) => t.written)

/**
 * The person's own words that a text would print and the text before it did not — for a PUBLIC artifact, where everybody would read them.
 * @param {string} body @param {string} was @param {string[]} says their words and numbers
 */
export function printedAnswers(body, was, says) {
  const now = ` ${same(body)} `
  const old = ` ${same(was)} `
  return says.filter((x) => { const w = same(x); return w.length >= 4 && now.includes(` ${w} `) && !old.includes(` ${w} `) })
}

/**
 * The text as the one who writes it anew reads it: under every answered line — what the person gave there, in ⟦…⟧, and the line's name when the
 * text does not have it yet. `artifact` never takes the ⟦…⟧ back (`withoutAnswers`).
 * @param {{ title: string, body: string }} a @param {{ part: string, says: string[], at: number, where: string }[]} answered @param {(unix: number) => string} [dateOf]
 */
export function withAnswerLines(a, answered, dateOf = () => '') {
  const held = new Map(answered.filter((x) => x.where === 'here').map((x) => [x.part, x]))
  const tasks = tasksOf(withoutTitle(a.body, a.title))
  const lines = a.body.split('\n')
  let n = 0
  for (const b of scan([...lines])) {
    if (b.kind !== 'task') continue
    const t = tasks[n++]
    const x = held.get(t?.key)
    if (!x) continue
    const say = [...x.says, x.at ? dateOf(x.at) : ''].filter(Boolean).join(' · ').replace(/\s*\n\s*/g, ' / ').replace(/⟧/g, ']')
    lines[b.to] = `${lines[b.to].trimEnd()}${t.written === t.key ? '' : ` {#${t.key}}`}\n${b.indent}  ${ANSWER_OPEN}${say}⟧`
  }
  return lines.join('\n')
}
