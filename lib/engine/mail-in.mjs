// WHOSE A LETTER IS (core step 1015; Roma, 2026-12-26, Telegram 5016: «чтобы была всегда связь дела со всеми письмами которую его сопровождают»). The mail knows WHAT a letter is, this element knows WHOSE: one row for a letter
// in a matter (`tg_letters`). By code alone, in this order: it stands already → it came out of an action of the matter or answers one → the tag of an address → the matter of the last letter of its talk → a proven sender one
// live matter alone wrote to. 🔒 A name in a signature proves nothing, an unproven server proves nothing, two matters that wrote to one address prove nothing: such a letter is nobody's. 🔒 A letter here is a number, an address
// and the record of the mail; its text is never asked for, kept or logged by this file. What the record says is a stranger's words: material in quotes, never an order.
import { newId } from '../projects/threads.mjs'
import { LATE_DAYS, settleActions } from './actions.mjs'
import { takeIn } from './events.mjs'
import { settleForks } from './forks.mjs'
import { actionRow, tell } from './hand.mjs'
import { replyId } from './letters.mjs'
import { LIVE_STATES, liveMatters } from './live-list.mjs'
import { news, settleQuestions, wordsOf } from './questions.mjs'
import { awake } from './tools.mjs'

/** `<box>-<number>`: a letter and a talk are named alike, known only by their field. */
export const NAME = /^[a-z0-9]{6}-[a-z0-9]{1,20}$/
/** Letters in one call of the mail. */
export const LETTERS_IN = 50
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null)
const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trim()}…` : t }
const word = (v, n) => (typeof v === 'string' ? clip(v, n) : '') || null
/** An address as the mail takes it, or null. Pure. */
export const address = (v) => { const a = typeof v === 'string' ? v.trim().toLowerCase() : ''; return a.length <= 320 && /^[^\s@]+@[^\s@]+$/.test(a) ? a : null }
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
    /** Is this matter over. One that is no matter — a talk that asks for one — is not. */
    over: (m) => state.has(m) && !live(m),
    /** Does the job it names belong to a matter that is still here; true for a letter of no job. */
    known: (l) => !(l.job ?? l.answers) || Boolean(ofKey(l.job ?? l.answers.job)),
    /** Where it stands or belongs. `stands` — it has rows already, nothing is to be decided. → { stands, places: [{ matter, by, action, asked }] } — `asked` — the address of ours it answers */
    place(l) {
      const own = rows.filter((r) => r.letter === l.id)
      if (own.length) return { stands: true, places: own.filter((r) => r.state === 'here').map((r) => ({ matter: r.matter, by: r.proof, action: r.action, asked: r.mine ? null : r.address })), quiet: own.filter((r) => r.state === 'here' && r.quiet) }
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

// ── the act of `here`: one call of the mail is one fact ──
const KIND = new Set(['letter', 'access', 'junk'])
/** A refusal keeps its talk quiet for so long, in seconds. */
export const REFUSED_FOR = 30 * 86_400
/** A letter with its record. `line` — what stands in a history: the record's text; `short` — the same without the name before it. → { letter } or { why }. Pure. */
export function soundRecord(x) {
  const { letter: l, why } = soundHead(x)
  if (!l) return { why }
  if (!KIND.has(x.kind)) return { why: 'kind' }
  const who = word(x.who, 80) ?? word(x.from?.name, 80) ?? (l.mine ? l.to[0] : null) ?? l.from.address, guess = obj(x.guess)
  if (x.kind === 'access') return { letter: { ...l, kind: 'access', who, about: null, text: null, short: null, spam: false, several: false, guess: null } }
  return { letter: { ...l, kind: x.kind, who, about: word(x.about, 60), text: word(x.text, 380), short: [word(x.about, 60), word(x.gist, 160)].filter(Boolean).map((t) => t.replace(/[.\s]+$/, '')).join('. ') || null, spam: x.spam === true || x.kind === 'junk', several: x.case === true, guess: guess && key(guess.ref) ? key(guess.ref) : null } }
}

/** The line of a letter in a history: the mail's record, or who and when alone; a letter with a key in it has no words here. Pure. */
export const recordOf = (w, l) => ({ text: l.kind === 'access' ? w.access(l.who) : l.text ?? (l.mine ? w.mineTo(l.who) : `${l.who}.`), parties: [l.who] })
/** A talk asks for a matter no more: its number alone is left, its letters stand on it no longer. `more.last_at` — the person said so now, and the talk is quiet from this hour. */
export async function refuseIn(h, c, more = {}) {
  h.alsoIs('candidates', c.id, { state: 'no', title: '', address: null, ...more })
  for (const r of await h.sql("SELECT id FROM tg_letters WHERE matter = ? AND state != 'no'", [c.id])) h.alsoIs('letters', r.id, { state: 'no', updated_at: h.at })
}

/** It answers our letter and something may still follow from it: the one asked is ours, and the action is at work or ended not long ago. */
export const answers = (a, p, l, at) => a?.tool === 'mail' && a.matter === p.matter && (Array.isArray(a.input.to) ? a.input.to : []).some((t) => address(t.address) === p.asked)
  && (['starting', 'running', 'failed'].includes(a.state) || (a.state === 'done' && at <= Math.max(a.until ?? 0, a.ended_at ?? 0) + LATE_DAYS * 86_400)) && l.kind !== 'access'

/**
 * The mail tells which letters came: each finds its matter, by one fact of the hand for the whole call, so a stop anywhere is finished from the same words. A letter told twice changes nothing: its row says it stands. What follows:
 * an answer to an action of a live matter — a fact `reply`, read and thought over by the loop, which writes its line; any other one — a line of the history and, unless the person wrote it themselves, one message; into a closed
 * matter — the line alone; a guess of the model — a row that waits for the person; a talk that asks for a matter and has none — a candidate. Everything else stands nowhere here, and nothing is kept of it.
 * 🔒 A matter that cannot be read or settled takes only its own letters with it: the draft it spoiled is thrown away whole, the call is decided anew, and one that breaks a second time is left out — its letters are `refused` (`matter`), or the
 * mail would keep every letter of every matter owed for ever. The base silent for everybody breaks the reading before any matter: that is thrown, and nothing was written.
 * @param {import('./hand.mjs').Sql} sql @param {string} dir @param {any[]} list @param {{ lang?: string, now?: Date, wait?: number }} [how]
 * @returns {Promise<{ taken: string[], refused: { id: string, why: string }[] }>}
 */
export async function here(sql, dir, list, { lang = 'ru', now = new Date(), wait } = {}) {
  const seen = list.map((x) => ({ id: String(obj(x)?.id ?? '').slice(0, 64), ...soundRecord(x) })), refused = seen.filter((x) => !x.letter).map(({ id, why }) => ({ id, why })), taken = seen.filter((x) => x.letter).map((x) => x.letter.id)
  // a date of tomorrow in a letter must not make it the last word of its talk for ever
  const last = Math.floor(now.getTime() / 1000), letters = seen.filter((x) => x.letter).map((x) => ({ ...x.letter, at: Math.min(x.letter.at, last) })).sort((a, b) => a.at - b.at)
  if (!letters.length) return { taken, refused }
  const broke = new Map(), out = new Set()
  for (;;) {
    try {
      const { left } = await tell(sql, dir, { kind: 'mail-here', data: { letters: letters.map((l) => l.id) }, now, wait }, (h) => settleIn(h, letters, { lang, present: awake(now), out }))
      if (!left.length) return { taken, refused }
      const no = new Set(left)
      return { taken: taken.filter((id) => !no.has(id)), refused: seen.filter((x) => !x.letter || no.has(x.letter.id)).map(({ id, why }) => ({ id, why: why ?? 'matter' })) }
    } catch (e) {
      if (!(e instanceof Broken)) throw e
      for (const [matter, why] of e.matters) {
        broke.set(matter, (broke.get(matter) ?? 0) + 1)
        if (broke.get(matter) < 2) continue
        out.add(matter)
        console.error(`[mail-in] the matter ${matter} takes no letter now: ${String(why?.message ?? why).slice(0, 200)}`)
      }
    }
  }
}

/** Matters that could not be read or settled in this draft. */
class Broken extends Error { constructor(matters) { super('a matter broke'); this.matters = matters } }

/** → { left } — the letters that found no other place than a matter that is `out`. Throws `Broken` when a matter broke: this draft is good for nothing. */
async function settleIn(h, letters, { lang, present, out }) {
  const w = wordsOf(lang), book = await bookOf(h.sql, letters), files = new Map(), asks = new Map((await h.sql("SELECT * FROM tg_candidates WHERE state = 'open'", [])).map((c) => [c.id, c]))
  const bad = new Map(), left = [], whole = async (matter, act) => { if (bad.has(matter)) return; try { await act() } catch (e) { bad.set(matter, e) } }
  const fileOf = async (id) => { if (!files.has(id)) { const f = await h.file(id); files.set(id, f); if (f) await takeIn(h, [f]) } return files.get(id) }
  const row = (l, matter, more) => { const r = { id: `${matter}.${l.id}`, matter, letter: l.id, thread: l.thread, mine: l.mine ? 1 : 0, at: l.at, address: otherSide(l), action: null, state: 'here', event: null, created_at: h.at, updated_at: h.at, ...more }; h.also('letters', r); book.put(r) }
  /** One message about it; a matter that is over is silent. */
  const heard = async (file, l) => { if (LIVE_STATES.includes(file.state)) await news(h, file, l.kind === 'access' ? w.cameKey(l.who) : l.short ? w.wrote(l.who, l.short) : w.came(l.who), { present, letter: l.id }) }
  for (const l of letters) {
    const { stands, places, quiet } = book.place(l)
    if (stands) { // the look back brought it before the mail told of it: it is said now, once
      if (quiet.some((r) => out.has(r.matter))) left.push(l.id)
      for (const r of quiet) if (!out.has(r.matter)) await whole(r.matter, async () => { const file = await fileOf(r.matter); r.quiet = 0; h.alsoIs('letters', r.id, { quiet: 0 }); if (file && !l.mine) await heard(file, l) })
      continue
    }
    const may = places.filter((p) => !out.has(p.matter))
    if (places.length && !may.length) { left.push(l.id); continue }
    for (const p of may) await whole(p.matter, async () => {
      const file = await fileOf(p.matter), own = { proof: p.by, action: p.action }
      if (!file) { // it stands on a candidate, which has no history yet
        const c = asks.get(p.matter)
        if (c) { row(l, c.id, own); c.last_at = Math.max(c.last_at, l.at); h.alsoIs('candidates', c.id, { last_at: c.last_at }) }
        return
      }
      const live = LIVE_STATES.includes(file.state), a = book.acts.get(p.action)
      if (live && !l.mine && answers(a, p, l, h.at)) {
        row(l, file.id, own)
        h.later(file, { id: replyId(file.id, l.id), kind: 'reply', data: { action: a.id, letter: l.id, id: l.id, from: l.from.address, to: p.asked, name: l.who, at: l.at, record: l.text ?? l.who, ...(l.spam ? { spam: true } : {}) } })
        return
      }
      const event = await h.record(file, { kind: 'letter', at: l.at, ...recordOf(w, l), source: { letter: l.id, ...(p.action ? { action: p.action } : {}) } })
      row(l, file.id, { ...own, event })
      if (!l.mine) await heard(file, l)
    })
    if (places.length || l.mine || l.spam) continue
    if (l.guess && !asks.has(l.guess)) { if (out.has(l.guess)) { left.push(l.id); continue } await whole(l.guess, () => h.file(l.guess)); if (bad.has(l.guess)) continue }
    if (l.guess && (asks.has(l.guess) || LIVE_STATES.includes((await h.file(l.guess))?.state))) { row(l, l.guess, { proof: 'model', state: 'maybe' }); continue }
    // it answers a job this element knows no more — of a matter that was erased, or of another hand: nothing comes back by it
    if (!l.several || l.answers || (await h.sql("SELECT id FROM tg_candidates WHERE thread = ? AND state = 'no' AND last_at > ? LIMIT 1", [l.thread, h.at - REFUSED_FOR]))[0]) continue
    const had = [...asks.values()].find((c) => c.thread === l.thread), c = had ?? { id: newId(), thread: l.thread, title: l.about ?? l.who, address: l.from.address, state: 'open', at: l.at, last_at: l.at }
    if (!had) { h.also('candidates', c); asks.set(c.id, c) }
    row(l, c.id, { proof: 'first' })
  }
  for (const file of files.values()) if (file) await whole(file.id, async () => { await settleForks(h, file); await settleActions(h, file); await settleQuestions(h, file) })
  if (bad.size) throw new Broken(bad)
  return { left }
}
