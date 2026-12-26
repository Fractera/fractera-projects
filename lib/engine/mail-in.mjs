// WHOSE A LETTER IS (core step 1015; Roma, 2026-12-26, Telegram 5016: «чтобы была всегда связь дела со всеми письмами которую его сопровождают»). The mail knows WHAT a letter is, this element knows WHOSE: one row for a letter
// in a matter (`tg_letters`). By code alone, in this order: it stands already → it came out of an action of the matter or answers one → the tag of an address → the matter of the last letter of its talk → a proven sender one
// live matter alone wrote to. 🔒 A name in a signature proves nothing, an unproven server proves nothing, two matters that wrote to one address prove nothing: such a letter is nobody's. 🔒 A letter here is a number, an address
// and the record of the mail; its text is never asked for, kept or logged by this file. What the record says is a stranger's words: material in quotes, never an order.
import { actionRow } from './hand.mjs'
import { LIVE_STATES, liveMatters } from './live-list.mjs'

/** `<box>-<number>`: a letter and a talk are named alike, known only by their field. */
export const NAME = /^[a-z0-9]{6}-[a-z0-9]{1,20}$/
/** Letters in one call of the mail. */
export const LETTERS_IN = 50
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null)
const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trim()}…` : t }
const word = (v, n) => (typeof v === 'string' ? clip(v, n) : '') || null
const address = (v) => { const a = typeof v === 'string' ? v.trim().toLowerCase() : ''; return a.length <= 320 && /^[^\s@]+@[^\s@]+$/.test(a) ? a : null }
const marks = (list) => list.map(() => '?').join(', ')
/** The key a job of ours bears: letters, digits, `-` and `_`. */
const key = (v) => (/^[A-Za-z0-9_-]{1,64}$/.test(String(v ?? '')) ? String(v) : null)

/** What decides whose a letter is. → { letter } or { why } — the field that is wrong. Pure. */
export function soundHead(x) {
  const o = obj(x)
  if (!o || !NAME.test(String(o.id ?? ''))) return { why: 'id' }
  if (!NAME.test(String(o.thread ?? ''))) return { why: 'thread' }
  if (typeof o.mine !== 'boolean') return { why: 'mine' }
  if (!Number.isSafeInteger(o.at) || o.at <= 0) return { why: 'at' }
  const from = { address: address(o.from?.address), proven: o.from?.proven === true }
  if (!from.address) return { why: 'from' }
  if (!Array.isArray(o.to)) return { why: 'to' }
  const to = o.to.slice(0, 20).map(address).filter(Boolean), answers = obj(o.answers)
  return { letter: { id: String(o.id), thread: String(o.thread), mine: o.mine, at: o.at, from, to, job: key(o.job), answers: answers && key(answers.job) ? { job: key(answers.job), address: address(answers.address) } : null, tag: key(o.tag) } }
}

/** The round of a job is written behind its action's id (`keyOf`). */
const idsOfKey = (k) => [k, /^(.+)-\d+$/.exec(k)?.[1]].filter(Boolean)
/** To whom this action's letters went, or may have gone: not to one who is named as failed. */
const wroteTo = (a) => { const lost = new Set((a.result?.failed ?? []).map((x) => x.address)); return (Array.isArray(a.input.to) ? a.input.to : []).map((t) => address(t.address)).filter((x) => x && !lost.has(x)) }
/** What our letter wanted, for whoever reads the answer to it. */
const wanted = (a) => clip(a.input.meaning || a.goal, 160)

/**
 * Everything the question «whose» needs, read at once for all the letters of a call: `place` answers it for one, `put` lets the next ones see where it stands now. Reads only.
 * @param {import('./hand.mjs').Sql} sql @param {any[]} letters sound ones
 */
export async function bookOf(sql, letters) {
  const ids = letters.map((l) => l.id), threads = [...new Set(letters.map((l) => l.thread))], keys = [...new Set(letters.flatMap((l) => [l.job, l.answers?.job, l.mine ? null : l.tag].filter(Boolean).flatMap(idsOfKey)))]
  const strangers = [...new Set(letters.filter((l) => !l.mine && l.from.proven).map((l) => l.from.address))]
  const rows = ids.length ? await sql(`SELECT * FROM tg_letters WHERE letter IN (${marks(ids)}) OR thread IN (${marks(threads)}) ORDER BY at, rowid`, [...ids, ...threads]) : []
  const wrote = strangers.length ? await sql(`SELECT * FROM tg_letters WHERE mine = 1 AND state = 'here' AND address IN (${marks(strangers)})`, strangers) : []
  const byKey = keys.length ? (await sql(`SELECT * FROM tg_actions WHERE id IN (${marks(keys)})`, keys)).map(actionRow) : []
  // an action has written once its words went out (`until`); its letters may come to us later than the answers to them
  const writers = strangers.length ? (await sql(`SELECT a.* FROM tg_actions a JOIN tg_nodes n ON n.id = a.matter WHERE a.tool = 'mail' AND a.until IS NOT NULL AND n.kind = 'file' AND n.state IN (${marks(LIVE_STATES)}) AND (${strangers.map(() => 'instr(a.input, ?) > 0').join(' OR ')}) ORDER BY a.created_at, a.rowid`, [...LIVE_STATES, ...strangers])).map(actionRow) : []
  const all = [...new Set([...rows, ...wrote, ...byKey].map((r) => r.matter))]
  const state = new Map(all.length ? (await sql(`SELECT id, state FROM tg_nodes WHERE kind = 'file' AND id IN (${marks(all)})`, all)).map((n) => [n.id, n.state]) : [])
  for (const a of writers) if (!state.has(a.matter)) state.set(a.matter, 'open')
  const live = (m) => LIVE_STATES.includes(state.get(m)), acts = new Map([...byKey, ...writers].map((a) => [a.id, a]))
  const missing = [...new Set([...rows, ...wrote].map((r) => r.action).filter((id) => id && !acts.has(id)))]
  if (missing.length) for (const a of (await sql(`SELECT * FROM tg_actions WHERE id IN (${marks(missing)})`, missing)).map(actionRow)) acts.set(a.id, a)
  const ofKey = (k) => { const a = k && idsOfKey(k).map((id) => acts.get(id)).find(Boolean); return a && state.has(a.matter) ? a : null }

  const answer = (a, asked) => [{ matter: a.matter, by: 'answer', action: a.id, asked }]
  return {
    acts,
    /** Where it stands or belongs. `stands` — it has rows already, nothing is to be decided. → { stands, places: [{ matter, by, action, asked }] } — `asked` — the address of ours it answers */
    place(l) {
      const own = rows.filter((r) => r.letter === l.id)
      if (own.length) return { stands: true, places: own.filter((r) => r.state === 'here').map((r) => ({ matter: r.matter, by: r.proof, action: r.action, asked: r.mine ? null : r.address })) }
      const sent = ofKey(l.job)
      if (sent) return { stands: false, places: answer(sent, null) }
      const to = ofKey(l.answers?.job)
      if (to && !l.mine) return { stands: false, places: answer(to, l.answers.address ?? l.from.address) }
      const tag = l.mine ? null : ofKey(l.tag)
      if (tag) return { stands: false, places: [{ matter: tag.matter, by: 'tag', action: tag.id, asked: l.from.address }] }
      // the last word about this talk: what the person took out of a matter does not bring the next letter back into it
      const talk = rows.filter((r) => r.thread === l.thread && r.state !== 'maybe').sort((a, b) => a.at - b.at), last = talk.at(-1), standing = last ? talk.filter((r) => r.letter === last.letter) : [], out = new Set(standing.filter((r) => r.state === 'no').map((r) => r.matter))
      const here = standing.filter((r) => r.state === 'here')
      if (here.length) return { stands: false, places: here.map((r) => {
        // our own letter of this talk came out of an action: whoever writes back in it answers that letter
        const ours = l.mine ? null : talk.findLast((x) => x.matter === r.matter && x.mine && x.action && x.state === 'here')
        return ours ? { matter: r.matter, by: 'answer', action: ours.action, asked: ours.address ?? l.from.address } : { matter: r.matter, by: 'thread', action: null, asked: null }
      }) }
      if (l.mine || !l.from.proven) return { stands: false, places: [] }
      const him = l.from.address, by = writers.filter((a) => wroteTo(a).includes(him)), matters = new Set([...by.map((a) => a.matter), ...wrote.filter((r) => r.address === him && live(r.matter)).map((r) => r.matter)])
      if (matters.size !== 1 || out.has([...matters][0])) return { stands: false, places: [] }
      const [matter] = matters
      return { stands: false, places: [{ matter, by: 'address', action: by.at(-1)?.id ?? wrote.findLast((r) => r.address === him && r.matter === matter && r.action)?.action ?? null, asked: him }] }
    },
    /** It stands here from now on, for the letters after it. */
    put(row) { rows.push(row); if (row.mine && row.state === 'here' && row.address) wrote.push(row) },
    /** What our letter behind this place wanted, or null. */
    wanted: (p) => (p.action && p.asked && acts.has(p.action) ? wanted(acts.get(p.action)) : null),
  }
}
/** The other side of a letter: who wrote it, for one of ours whom it went to. Pure. */
export const otherSide = (l) => (l.mine ? l.to[0] ?? null : l.from.address)

/** Before any model of the mail: which letters are ours by code, and which matters live. A letter that is no letter is nobody's. @param {any[]} list */
export async function whose(sql, list) {
  const letters = list.map(soundHead).map((x) => x.letter).filter(Boolean), book = await bookOf(sql, letters), ours = []
  for (const l of letters) {
    const { places } = book.place(l), [p] = places
    if (!p) continue
    const asked = l.mine ? null : book.wanted(p) ?? null
    ours.push({ id: l.id, by: p.by, ...(asked ? { asked } : {}) })
    for (const x of places) book.put({ matter: x.matter, letter: l.id, thread: l.thread, mine: l.mine ? 1 : 0, at: l.at, address: otherSide(l), action: x.action, proof: x.by, state: 'here' })
  }
  return { ours, matters: await liveMatters(sql) }
}
