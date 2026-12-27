// WHOM WE WRITE TO, AND BY WHAT (core step 1011-4; Roma, 2026-12-24, Telegram 4159: «нужно помнить с кем мы переписываемся чтобы например ответить не требовал … повторного выбора
// инструмента»). A person has addresses, each of one instrument; the instrument of the talk is where they answered last. 🔒 A recipient is never a model's word: an address is taken from
// the person's own words, from a page a tool read, or from somebody who wrote to us — an address that stands inside a letter is none of these. Whoever wrote into a matter by themselves may be answered in that matter alone
// (core step 1015, the core's word of 27 December 2026): the right comes with the letter and goes with it (`mail-move.mjs`); the book (`tg_addresses`) learns such an address by the person's yes to a letter that goes there, not before (`permitIn`).
import { createHash } from 'node:crypto'

const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/giu
const LINK = /https?:\/\/[^\s<>«»"')\]]+/gi
const TME = /(?:^|[^\p{L}\p{N}@./])@([a-z][a-z0-9_]{4,31})(?![\w.@])/giu
const PHONE = /\+?\d[\d\s()-]{7,18}\d/g
const plainLink = (v) => v.replace(/[.,;:!?]+$/, '')

/** An address as it is kept → { instrument, address } or null. A phone is the person's own call until an instrument for it is chosen. Pure. */
export function addressOf(raw) {
  const v = String(raw ?? '').trim()
  if (v.match(EMAIL)?.[0] === v) return { instrument: 'mail', address: v.toLowerCase() }
  const tg = /^(?:https?:\/\/)?t\.me\/([a-z][a-z0-9_]{4,31})\/?$/i.exec(v) ?? /^@([a-z][a-z0-9_]{4,31})$/i.exec(v)
  if (tg) return { instrument: 'telegram', address: `@${tg[1].toLowerCase()}` }
  if (/^https?:\/\/\S+$/i.test(v)) return { instrument: 'form', address: plainLink(v) }
  const digits = v.replace(/[\s()-]/g, '')
  return /^\+?\d{9,15}$/.test(digits) ? { instrument: 'phone', address: digits } : null
}
/** Every address that stands in these words. Pure. @param {string} text */
export function addressesIn(text) {
  const t = String(text ?? ''), rest = t.replace(EMAIL, ' ').replace(LINK, ' ')
  return [...(t.match(EMAIL) ?? []), ...(t.match(LINK) ?? []).map(plainLink), ...[...rest.matchAll(TME)].map((m) => `@${m[1]}`), ...(rest.match(PHONE) ?? [])].map(addressOf).filter(Boolean)
}
const keyOf = (a) => `${a.instrument} ${a.address}`
export const addressId = (a) => createHash('sha256').update(keyOf(a)).digest('hex').slice(0, 24)

/**
 * Who wrote into this matter, the last letter last: the address each letter really came from, and the name its line bears. 🔒 Only letters that stand here, proven or put here by the person: no guess, none that was taken out, none with a key or a
 * code in it; one whose line has not come yet is not known to be open. `but` — a letter that is being taken out at this very moment. Reads only.
 * @param {import('./hand.mjs').Sql} sql @param {string} matter @param {{ but?: string | null }} [how] @returns {Promise<{ address: string, name: string | null }[]>}
 */
export async function writersOf(sql, matter, { but = null } = {}) {
  const read = (v, no) => { try { return JSON.parse(v ?? 'null') ?? no } catch { return no } }
  const rows = await sql("SELECT l.letter, l.address, e.parties, e.source FROM tg_letters l JOIN tg_thread_events e ON e.id = l.event WHERE l.matter = ? AND l.mine = 0 AND l.state = 'here' AND l.address IS NOT NULL ORDER BY l.at, l.rowid", [matter])
  return rows.filter((r) => r.letter !== but && !read(r.source, {}).closed).map((r) => ({ address: r.address, name: read(r.parties, [])[0] ?? null }))
}
/** The addresses that may be written to in this matter. → a Map: the id → where it is known from: `said` — the person's own words in it, `book` — whoever is known already, `letter` — nothing but a letter that stands here. `but` — see `writersOf`. */
export async function knownAddresses(sql, matter, words = '', { but = null } = {}) {
  const said = await sql("SELECT text FROM tg_thread_events WHERE thread = ? AND kind = 'said'", [matter]), book = await sql('SELECT id FROM tg_addresses', [])
  return new Map([...(await writersOf(sql, matter, { but })).map((w) => [addressId({ instrument: 'mail', address: w.address }), 'letter']), ...book.map((r) => [r.id, 'book']), ...addressesIn([words, ...said.map((r) => r.text)].join('\n')).map((a) => [addressId(a), 'said'])])
}

/** An address is known from now on; the same one twice is one. `person` — whose it is, none — somebody new. → its row */
export async function meet(h, a, { source, name = null, person = null }) {
  const id = addressId(a), [had] = await h.sql('SELECT * FROM tg_addresses WHERE id = ?', [id])
  if (had) return had
  const who = person ?? `p-${id}`, row = { id, person: who, instrument: a.instrument, address: a.address, source, heard_at: null, wrote_at: null, chosen_at: null, created_at: h.at }
  if (!person) h.also('people', { id: who, name: String(name ?? a.address).slice(0, 80), created_at: h.at })
  h.also('addresses', row)
  return row
}

/**
 * By what to write to this person: where they answered last → where the person sent them last by their own choice → the only one there is; several and nothing known → null: the person is asked.
 * Pure. @param {{ instrument: string, heard_at: number | null, chosen_at: number | null }[]} addresses
 */
export function instrumentFor(addresses) {
  const last = (k) => addresses.filter((a) => a[k]).sort((a, b) => b[k] - a[k])[0]
  return last('heard_at') ?? last('chosen_at') ?? (addresses.length === 1 ? addresses[0] : null)
}
/** The address a letter to this one goes to: the talk's own instrument, or the address that was named. */
export async function wayTo(h, a, more) {
  const met = await meet(h, a, more), all = await h.sql('SELECT * FROM tg_addresses WHERE person = ?', [met.person])
  return instrumentFor(all.some((x) => x.id === met.id) ? all : [...all, met]) ?? met
}
