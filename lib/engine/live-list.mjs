// THE ONE LIST OF LIVE MATTERS (core step 1015; the contract, section 7): a line for each — title · people · the next step when there is one — up to a hundred characters. The mail's router, the draft of a reply and whoever
// else must know what the person is busy with read it here. Live matters first, the latest first, then the open candidates (a talk of the mail that asks for a matter). No place and no last record: these are words of a head.
import { actionRow } from './hand.mjs'

export const LIVE_STATES = ['open', 'waiting']
/** So many go into one answer of the door. */
export const MOST = 40
const LINE = 100, TITLE = 60, PEOPLE = 3
const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trim()}…` : t }
const marks = (list) => list.map(() => '?').join(', ')

/** One line. A person known only by an address is left out: an address is no name. Pure. */
export function lineOf({ title, people = [], step = null }) {
  const names = [...new Set(people.map((p) => clip(p, 40)).filter((p) => p && !p.includes('@')))].slice(0, PEOPLE).join(', ')
  return clip([clip(title, TITLE), names, clip(step, LINE)].filter(Boolean).join(' · '), LINE)
}

/** Whom each matter writes to, by name. → Map matter → names */
async function peopleOf(sql, ids) {
  const out = new Map(ids.map((id) => [id, []]))
  if (!ids.length) return out
  const acts = (await sql(`SELECT * FROM tg_actions WHERE input LIKE '%"to":[%' AND state != 'cancelled' AND matter IN (${marks(ids)}) ORDER BY created_at, rowid`, ids)).map(actionRow)
  const to = acts.flatMap((a) => (Array.isArray(a.input.to) ? a.input.to : []).map((t) => ({ matter: a.matter, person: t.person }))).filter((t) => t.person), who = [...new Set(to.map((t) => t.person))], names = new Map()
  for (let i = 0; i < who.length; i += 400) { const part = who.slice(i, i + 400); for (const p of await sql(`SELECT id, name FROM tg_people WHERE id IN (${marks(part)})`, part)) names.set(p.id, p.name) }
  for (const t of to) if (names.has(t.person)) out.get(t.matter).push(names.get(t.person))
  return out
}

/** @param {import('./hand.mjs').Sql} sql @param {{ most?: number, candidates?: boolean }} [how] @returns {Promise<{ ref: string, line: string }[]>} */
export async function liveMatters(sql, { most = MOST, candidates = true } = {}) {
  const live = await sql(`SELECT id, title, next_step FROM tg_nodes WHERE kind = 'file' AND state IN (${marks(LIVE_STATES)}) ORDER BY last_event DESC, rowid DESC LIMIT ?`, [...LIVE_STATES, most])
  const people = await peopleOf(sql, live.map((n) => n.id)), left = most - live.length
  const asked = candidates && left > 0 ? await sql("SELECT id, title FROM tg_candidates WHERE state = 'open' AND title != '' ORDER BY last_at DESC, rowid DESC LIMIT ?", [left]) : []
  return [...live.map((n) => ({ ref: n.id, line: lineOf({ title: n.title, people: people.get(n.id), step: n.next_step }) })), ...asked.map((c) => ({ ref: c.id, line: lineOf({ title: c.title }) }))]
}
