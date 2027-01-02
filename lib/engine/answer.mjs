// THE PERSON ANSWERS A QUESTION OF THE ENGINE (core step 1011-6): one press in the window `tg/ask/<question>?v=<the button>`, or their words wherever they say them. The button is named by its number, what it
// means stands with the question: a window that is older than its question presses nothing of another one.
import { hoursFor, valueAt } from './choices.mjs'
import { inMatter } from './events.mjs'
import { ASIDE, eventRow, NOT_ITS_OWN, questionRow } from './hand.mjs'
import { freeBy } from './acts-ask.mjs'
import { mayUndo, undoAct } from './acts-hand.mjs'
import { pressed, said } from './loop.mjs'

export const isQuestion = (v) => /^[a-z0-9]{8,40}$/.test(String(v ?? ''))
/** @param {import('./hand.mjs').Sql} sql @param {string} id */
export const questionOf = async (sql, id) => (isQuestion(id) ? questionRow((await sql('SELECT q.*, n.title AS matter_title FROM tg_questions q LEFT JOIN tg_nodes n ON n.id = q.matter WHERE q.id = ?', [id]))[0]) : null)

/** «Изменить» under the card of a letter: it says where to write and keeps «Отправить» beside «Не отправлять» (`letter-cards.mjs`). The question stands, their next words are the new text. */
const changing = (sql, dir, q, now) => inMatter(sql, dir, { id: `change:${q.id}`, kind: 'change', matter: q.matter, now }, async (h, file) => {
  const own = file && (await h.questions(file.id)).find((x) => x.id === q.id)
  if (own) h.questionIs(own, { about: { ...own.about, change: true } })
  return { open: Boolean(own) }
})

/**
 * The button number `v` of this question. → { ok, label, thinks? } | { ok: false, why: 'gone' | 'answered' | 'no-button' | 'past' | 'no-hour' }
 * @param {{ sql: import('./hand.mjs').Sql, dir: string, env?: Record<string, string | undefined>, lang?: string, zone?: string, person?: { who: string | null, alone: boolean }, now?: Date, day?: any }} at @param {{ question: string, v: number }} press
 */
export async function answer(at, { question, v }) {
  const { sql, dir, lang = 'ru', now = new Date() } = at, q = await questionOf(sql, question)
  if (!q) return { ok: false, why: 'gone' }
  const [value, label] = q.buttons[v] ?? []
  if (value === 'words' && q.kind === 'permit' && q.about?.card) return q.state === 'open' && (await changing(sql, dir, q, now)).open ? { ok: true, label } : { ok: false, why: 'answered' }
  if (!value || value === 'words' || value === 'box') return { ok: false, why: 'no-button' } // «Назвать ящик» is a screen of its own, the letter goes on when the box is there
  // «Вернуть» stands under what was done already: its row was said, not asked (core step 1024)
  if (q.kind === 'acted') { const r = await undoAct(sql, dir, q, { now, lang }); return r.ok ? { ok: true, label, took: value } : { ok: false, why: r.why } }
  if (q.state !== 'open') return { ok: false, why: 'answered' }
  // an option of the planner's own words is their answer in words: it is thought over
  if (value === 'say') { const r = await said(sql, dir, { id: `say-${q.id}`, matter: q.matter, text: label, now, lang, live: true }); return { ok: true, label, thinks: true, ...(r.again ? { again: true } : {}) } }
  let take = value
  if (q.kind === 'when' && value === 'any') {
    const ev = eventRow((await sql('SELECT * FROM tg_events WHERE id = ?', [String(q.about?.event ?? '')]))[0]), [first] = ev ? await hoursFor(at, ev) : []
    if (!first) return { ok: false, why: 'no-hour' }
    take = valueAt(first, at.zone)
  }
  try {
    const r = await pressed(sql, dir, { question, value: take, now, lang, ...(ASIDE.has(q.kind) ? { free: freeBy({ ...at, now }) } : {}) })
    return r.ok ? { ok: true, label, took: take, held: r.held } : { ok: false, why: r.why }
  } catch (e) { if (e?.message === 'past') return { ok: false, why: 'past' }; throw e }
}

/** Do these words, said to one matter, go to the engine: they answer what it asked, plan, or name an event. A text, a search and a build have their own hands. Pure.
 *  @param {{ kind: string, unit?: string | null, open: boolean }} q */
export const forEngine = ({ kind, unit = null, open }) => (['talk', 'hint', 'plan'].includes(kind) && (open || unit === 'event')) || kind === 'plan'
/** May this question still be pressed: it is open, or it is an act whose key lives. */
export const openNow = (q, now = new Date()) => q?.state === 'open' || mayUndo(q, now)
/** Does the engine wait for an answer in this matter. */
export const asksNow = async (sql, matter) => Boolean((await sql(`SELECT id FROM tg_questions WHERE matter = ? AND state = 'open' AND kind NOT IN (${NOT_ITS_OWN}) LIMIT 1`, [matter]))[0])
