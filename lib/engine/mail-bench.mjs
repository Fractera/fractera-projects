// THE STORY OF THE EXAMPLES, for the tests of the letters (core step 1015): `mail-examples.json` is the contract in JSON, a byte copy of the core's file — the asking side sends such a body, this side gives such an answer.
// The base is as `given` says: three live matters, one action that wrote to three masters. Nothing here is a person; no server loads this file.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ensureChatTables } from '../chat/tables.mjs'
import { sqlOnFile } from '../projects/store.mjs'
import { ensureTables } from '../projects/threads.mjs'

export const EXAMPLES = JSON.parse(readFileSync(new URL('./mail-examples.json', import.meta.url), 'utf8'))
export const example = (name) => { const e = EXAMPLES.examples.find((x) => x.name === name); if (!e) throw new Error(`no example «${name}»`); return structuredClone(e) }
export const REPAIR = 'mt4f9c2a', TRIP = 'mt2d6e55', SCHOOL = 'mt81be07', ACT = 'act7f3a0c1b2d'
export const PEDRO = 'pedro@carpinteria-santana.example', LUCIA = 'taller@lucia-muebles.example', MARCOS = 'marcos@restaura.example', ME = 'anna.example@gmail.com'
export const n = (x) => `k7m2qa-18500010000000000${String(x).padStart(2, '0')}`
export const NOW = new Date(1798480000 * 1000)
export class PowerOff extends Error {}

/** A letter by the shape of the contract, `here` and `whose` alike. */
export const letter = (id, more = {}) => ({ id, thread: id, mine: false, at: 1798460000, from: { address: PEDRO, name: 'Pedro Santana', proven: true }, to: [ME], kind: 'letter', who: 'Pedro Santana', firm: null, about: null, gist: 'Заберёт в четверг', text: 'Pedro Santana. Заберёт в четверг.', topic: 'home', state: 'wait_me', request: true, case: null,
  term: null, amount: null, sum: null, currency: null, place: null, numbers: [], files: [], urgent: false, spam: false, sure: true, gmail: null, guess: null, ...more })

/** @param {{ told?: boolean }} [how] `told` — the letter to Pedro stands in the matter already */
export async function mailWorld({ told = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'mail-in-')); mkdirSync(join(dir, 'OWN-SERVICE-PROPS'), { recursive: true })
  writeFileSync(join(dir, 'OWN-SERVICE-PROPS', 'CRON.json'), JSON.stringify({ events: ['node-notice', 'agent-task'].map((id) => ({ id })) }))
  const db = new (createRequire(import.meta.url)('better-sqlite3'))(':memory:'), plain = sqlOnFile(db), w = { dir, db, plain, off: 0, writes: 0 } // `off` — the power goes at this write and stays away
  await ensureTables(plain); await ensureChatTables(plain)
  await plain("UPDATE tg_mirror SET at = 1 WHERE key = 'look:since'", []) // the story has its own clock: every matter of it is born after the release
  w.sql = async (text, params) => { if (!/^\s*(select|with|pragma|create)\b/i.test(text) && (w.writes += 1) >= (w.off || Infinity)) throw new PowerOff('the power is off'); return plain(text, params) }
  w.put = (t, row) => plain(`INSERT INTO ${t} (${Object.keys(row).join(', ')}) VALUES (${Object.keys(row).map(() => '?').join(', ')})`, Object.values(row))
  w.matter = (id, title, last, more = {}) => w.put('tg_nodes', { id, project: 'home/repairs', kind: 'file', title, state: 'open', created_at: 1798440000, updated_at: 1798440000, last_event: last, ...more })
  w.action = (id, matter, to, more = {}) => w.put('tg_actions', { id, matter, event: `ev-${id}`, goal: 'Узнать цену и день', tool: 'mail', input: JSON.stringify({ to, subject: 'Reparación de una cómoda', text: 'Buenos días', meaning: 'Спрашиваем цену и день ремонта комода' }), gives: 'branches', state: 'running', until: 1798448500 + 72 * 3600, look_at: 1798490000, created_at: 1798448500, updated_at: 1798448500, ...more })
  /** A letter that stands in a matter. */
  w.row = (x, more = {}) => { const letter = typeof x === 'number' ? n(x) : x, matter = more.matter ?? REPAIR; return w.put('tg_letters', { id: `${matter}.${letter}`, matter, letter, thread: letter, mine: 0, at: 1798450000, address: PEDRO, action: null, proof: 'person', state: 'here', created_at: 1, updated_at: 1, ...more }) }
  w.person = (id, name) => w.put('tg_people', { id, name, created_at: 1798440000 })
  await w.matter(REPAIR, 'Ремонт комода', 1798448530, { next_step: 'выбрать мастера' }); await w.matter(TRIP, 'Поездка на Лансароте', 1798448000, { next_step: 'заезд 3 января' }); await w.matter(SCHOOL, 'Школа Миши', 1798447000)
  await w.person('pr19ac', 'Pedro Santana'); await w.person('pr20', 'Lucía'); await w.person('pr21', MARCOS); await w.person('pr30', 'отель Marina')
  await w.put('tg_events', { id: `ev-${ACT}`, matter: REPAIR, title: 'Написать мастерам', what: 'mail', state: 'open', created_at: 1798448500, updated_at: 1798448500 })
  await w.action(ACT, REPAIR, [{ person: 'pr19ac', address: PEDRO }, { person: 'pr20', address: LUCIA }, { person: 'pr21', address: MARCOS }])
  await w.action('actTrip', TRIP, [{ person: 'pr30', address: 'reservas@marina.example' }], { state: 'done', input: JSON.stringify({ to: [{ person: 'pr30', address: 'reservas@marina.example' }], meaning: 'Просим номер' }) })
  if (told) await w.row(1, { mine: 1, address: PEDRO, action: ACT, proof: 'answer', at: 1798448520 })
  return w
}
