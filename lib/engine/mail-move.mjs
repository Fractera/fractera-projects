// «NOT OF THIS MATTER» (core step 1015; the core's answers, points 21 and 22). It acts at once and asks nothing before: the letter stands in this matter no more, its line says so, the graph forgets the matter's old words. Where it
// goes is asked after it: `to` — another live matter, `none` — just a letter, `back` — here again. Not answered — it stands nowhere. The last answer is the true one: what an earlier one did is taken back.
// 🔒 The line of the matter it left keeps the letter's record beside its words (`source.was`), so «Вернуть сюда» needs no mail; no search, brief or mirror reads `source`. The fact names numbers alone, its deeds are forgotten when done.
import { newId } from '../projects/threads.mjs'
import { drafts } from './actions.mjs'
import { takeIn } from './events.mjs'
import { tell } from './hand.mjs'
import { replyId } from './letters.mjs'
import { LIVE_STATES } from './live-list.mjs'
import { NAME, REFUSED_FOR, refuseIn } from './mail-in.mjs'
import { letterOff } from './moves.mjs'
import { addressId, knownAddresses } from './people.mjs'
import { hold, wordsOf } from './questions.mjs'

export const MOVES = ['away', 'to', 'none', 'back']
/** So many matters are offered. */
const OFFERED = 2
/** Why an answer nobody read yet is read no more; putting the letter back wakes it by this very word. */
const OUT = 'the letter was taken out'
const read = (v, no) => { try { return JSON.parse(v ?? 'null') ?? no } catch { return no } }

/** What a matter keeps of its letter: its line, the answer that still waits for the reader, and the letter's record — of it another matter's line is made; null — its line has not come yet, the mail is asked for it (`look-back.mjs`). */
async function traceOf(h, row) {
  const [line] = row.event ? await h.sql('SELECT * FROM tg_thread_events WHERE id = ?', [row.event]) : [], [fact] = await h.sql('SELECT * FROM tg_facts WHERE id = ?', [replyId(row.matter, row.letter)])
  const source = read(line?.source, {}), data = read(fact?.data, null), own = source.was ?? (line ? { text: line.text, parties: read(line.parties, []) } : null)
  return { line, source, own, fact: fact && !fact.deeds ? fact : null, record: data?.record ? { text: data.record, parties: [data.name].filter(Boolean) } : own }
}
/** A line changed in its place: the graph and the vectors hold the old words, so this matter is forgotten there and written again whole (`mirror.mjs`). */
function lineIs(h, file, id, patch) { h.alsoIs('records', id, patch); h.matterIs(file, { mirrored_at: -1 }) }

/**
 * The right to answer whoever wrote it goes with the letter: a draft to them that waits for the person's yes is written to them no more; nobody else in it — it is ended, and so is its event when that was only a letter. 🔒 The right alone decides:
 * whoever the person named, who was written to by a yes of theirs before, or has another letter here is written to as before, and a letter that has the yes already goes.
 */
async function rightGone(h, file, row, lang) {
  if ((await knownAddresses(h.sql, file.id, '', { but: row.letter })).has(addressId({ instrument: 'mail', address: row.address }))) return
  const others = (a) => (a.input.to ?? []).filter((t) => t.address !== row.address), lost = drafts(await h.actions(file.id)).filter((a) => others(a).length < (a.input.to ?? []).length)
  if (!lost.length) return
  await takeIn(h, [file])
  for (const a of lost) {
    const to = others(a)
    if (to.length) h.actionIs(a, { input: { ...a.input, to } })
    else { h.actionIs(a, { state: 'cancelled', ended_at: h.at }); await letterOff(h, file, a.event) }
  }
  await hold(h, file, { lang, present: true }) // its question is over: the next one of the matter is asked
}

/** It stands here no more. `text` — what its line says now; `to` — the person's answer where it goes: a matter, `none`; null — not answered yet, the talk asks (`letter-cards.mjs`). */
async function takeOut(h, file, row, lang, text, to = null) {
  const t = await traceOf(h, row), { to: had = null, ...kept } = t.source, source = { ...kept, was: t.own, ...(to ? { to } : {}) }
  if (t.line && t.line.text !== text) lineIs(h, file, t.line.id, { text, parties: [], source })
  else if (t.line && had !== to) h.alsoIs('records', t.line.id, { source }) // the same words: the graph has nothing to forget
  if (row.state === 'no') return
  h.alsoIs('letters', row.id, { state: 'no', updated_at: h.at })
  if (t.fact?.state === 'new') h.alsoIs('facts', t.fact.id, { state: 'done', why: OUT, lease: null })
  // its message has not been said yet: it is not said
  for (const q of await h.sql("SELECT id, about FROM tg_questions WHERE matter = ? AND kind = 'news' AND state = 'news' AND shown = 0 AND about IS NOT NULL", [file.id])) if (read(q.about, {}).letter === row.letter) h.alsoIs('questions', q.id, { state: 'gone', done_at: h.at })
  await rightGone(h, file, row, lang)
}
/** It stands here again: the line has its words, an answer nobody read is read, and whoever wrote it may be answered here; a draft that was ended is not brought back. */
async function putBack(h, file, row) {
  const { line, source: { was, to: _, ...source }, fact } = await traceOf(h, row)
  if (line && was) lineIs(h, file, line.id, { text: was.text, parties: was.parties, source })
  h.alsoIs('letters', row.id, { state: 'here', updated_at: h.at })
  if (fact?.state === 'done' && fact.why === OUT) h.alsoIs('facts', fact.id, { state: 'new', why: null, held: null, tries: 0 })
}

async function moveIn(h, { what, letter, matter, to, lang }) {
  const w = wordsOf(lang)
  const rows = await h.sql('SELECT * FROM tg_letters WHERE letter = ? ORDER BY rowid', [letter]), from = rows.find((r) => r.matter === matter), file = await h.file(matter)
  if (!file || !from || from.state === 'maybe') return { ok: false, why: 'gone' }
  if (what === 'away') { if (from.state === 'here') await takeOut(h, file, from, lang, w.takenOut); return { ok: true } }
  const goal = what === 'to' ? await h.file(to) : null, back = what === 'back' || (what === 'to' && to === matter)
  if (what === 'to' && !back && !LIVE_STATES.includes(goal?.state)) return { ok: false, why: 'no-matter' }
  // where an earlier answer to this very question put it: by the person's hand, after it was taken out of here
  for (const r of rows) if (r !== from && r.matter !== to && from.state === 'no' && r.state === 'here' && r.proof === 'person' && r.updated_at >= from.updated_at) { const f = await h.file(r.matter); if (f) await takeOut(h, f, r, lang, w.takenOut, back ? matter : goal?.id ?? 'none') }
  if (back) { if (from.state === 'no') await putBack(h, file, from); return { ok: true } }
  const { record, source: { closed } } = await traceOf(h, from) // one with a key in it is closed wherever it stands
  await takeOut(h, file, from, lang, goal ? w.movedOn : w.takenOut, goal?.id ?? 'none')
  if (goal) {
    const had = rows.find((r) => r.matter === goal.id)
    if (had?.state === 'here') return { ok: true }
    if (had?.event) { await putBack(h, goal, had); h.alsoIs('letters', had.id, { proof: 'person' }); return { ok: true } }
    const event = record ? await h.record(goal, { kind: 'letter', at: from.at, text: record.text, parties: record.parties, source: { letter, ...(closed ? { closed: true } : {}) } }) : null, own = { action: null, proof: 'person', state: 'here', event, updated_at: h.at }
    if (had) h.alsoIs('letters', had.id, own)
    else h.also('letters', { id: `${goal.id}.${letter}`, matter: goal.id, letter, thread: from.thread, mine: from.mine, at: from.at, address: from.address, language: from.language, created_at: h.at, ...own })
    return { ok: true }
  }
  // «just a letter»: its talk is offered as a matter no more for a while
  const asks = await h.sql("SELECT id, state FROM tg_candidates WHERE thread = ? AND (state = 'open' OR (state = 'no' AND last_at > ?))", [from.thread, h.at - REFUSED_FOR])
  for (const c of asks) if (c.state === 'open') await refuseIn(h, c, { last_at: h.at })
  if (!asks.length) h.also('candidates', { id: newId(), thread: from.thread, title: '', address: from.address, state: 'no', at: h.at, last_at: h.at })
  return { ok: true }
}

/** Where it may belong: live matters that write to the same person first, then the latest; never one it stands in or was taken out of. */
export async function placesFor(sql, letter, matter) {
  const rows = await sql('SELECT matter, address, state FROM tg_letters WHERE letter = ?', [letter]), not = new Set([matter, ...rows.filter((r) => r.state !== 'maybe').map((r) => r.matter)]), him = rows.find((r) => r.matter === matter)?.address
  const his = new Set(him ? (await sql(`SELECT matter FROM tg_letters WHERE address = ? AND state = 'here' UNION SELECT matter FROM tg_actions WHERE tool = 'mail' AND until IS NOT NULL AND instr(input, ?) > 0`, [him, `"address":${JSON.stringify(him)}`])).map((r) => r.matter) : [])
  const live = (await sql(`SELECT id, title FROM tg_nodes WHERE kind = 'file' AND state IN (${LIVE_STATES.map(() => '?').join(', ')}) ORDER BY last_event DESC, rowid DESC`, LIVE_STATES)).filter((n) => !not.has(n.id))
  return [...live.filter((n) => his.has(n.id)), ...live.filter((n) => !his.has(n.id))].slice(0, OFFERED)
}

/**
 * The person's press at a letter of a matter. A press that comes twice changes nothing the second time.
 * @param {import('./hand.mjs').Sql} sql @param {string} dir
 * @param {{ do: string, letter: string, matter: string, to?: string | null, lang?: string, now?: Date }} press `matter` — the one it was taken out of, `to` — for `to` alone
 * @returns {Promise<{ ok: boolean, places?: { id: string, title: string }[], why?: 'bad' | 'gone' | 'no-matter' }>} `places` — what is offered after «away»
 */
export async function moveLetter(sql, dir, { do: what, letter, matter, to = null, lang = 'ru', now = new Date() }) {
  if (!MOVES.includes(what) || !NAME.test(String(letter ?? '')) || !matter || typeof matter !== 'string' || (what === 'to') !== (typeof to === 'string' && to !== '')) return { ok: false, why: 'bad' }
  const r = await tell(sql, dir, { kind: 'mail-moved', data: { letter }, now }, (h) => moveIn(h, { what, letter, matter, to, lang }))
  return r.ok && what === 'away' ? { ok: true, places: await placesFor(sql, letter, matter) } : r
}
