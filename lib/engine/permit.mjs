// WHAT THE CARD «ОТПРАВИТЬ ЭТОТ ОТВЕТ?» KEEPS OF A LETTER A MATTER WRITES (core step 1015, the drawings lang-1…3 Roma agreed to on 27 December 2026; the core's word of the same day). The question is about one text, its card stands with the
// question (`about.card`) as it was shown: to whom, what goes, the same in the person's own words, what of their plan it is about. It cannot part from the text: a draft that changed ends its question (`settleQuestions`).
// Made inside the hand, once; drawn at every reading by `letter-cards.mjs`. 🔒 A draft written before the whole translation (`input.whole`) has a short sense in its place: it has no card, «перевод» never stands over a sense.
import { occursOn } from '../cron/occurs.mjs'
import { entryOf, passed } from '../cron/pen.mjs'
import { isCheck } from '../projects/clock.mjs'
import { askedOf } from './actions.mjs'
import { LIVE } from './events.mjs'

/** An entry that repeats is looked for so many days ahead. */
const AHEAD = 14
/** When this entry of the calendar comes next, in milliseconds; null — it is behind, switched off, or only a check of the matter. */
function nextOf(s, now) {
  if (!s || s.enabled === false || isCheck(s)) return null
  const [h, mi] = s.time.split(':').map(Number), at = (y, m, d) => new Date(y, m, d, h, mi)
  if (s.repeat === 'once') { const [y, m, d] = s.start.split('-').map(Number); return passed(s, now) ? null : at(y, m - 1, d).getTime() }
  for (let i = 0; i <= AHEAD; i++) { const t = at(now.getFullYear(), now.getMonth(), now.getDate() + i); if (t > now && occursOn(s, t)) return t.getTime() }
  return null
}
/** What the letter is about on the calendar: its own event when that has an hour ahead, else the matter's next one ahead, else nothing. */
async function planOf(h, file, a) {
  const ahead = (await h.events(file.id)).filter((e) => LIVE.has(e.state)).map((e) => ({ id: e.id, title: e.title, at: nextOf(entryOf(h.plan, e.entry), h.now) })).filter((e) => e.at), own = ahead.find((e) => e.id === a.event) ?? ahead.sort((x, y) => x.at - y.at)[0]
  return own ? { title: own.title, at: own.at } : null
}

/**
 * The card of this draft, or null: it has none. `what` — an «answer» only when everybody it goes to has written in this matter before, one new address among them makes it a «letter»; `letter` — the last letter of theirs, an answer leads to it.
 * @param {any} h @param {any} file @param {any} a the action, a draft
 * @returns {Promise<{ what: 'answer' | 'letter', to: { address: string, name?: string }[], letter: string | null, from: string | null, text: string, meaning: string | null, language: string | null, plan: { title: string, at: number } | null } | null>}
 */
export async function permitCard(h, file, a) {
  if (a.tool !== 'mail' || !a.input?.whole) return null
  const to = askedOf(a).map(({ address, name }) => ({ address, ...(name ? { name } : {}) }))
  const wrote = to.length ? await h.sql(`SELECT address, letter FROM tg_letters WHERE matter = ? AND mine = 0 AND state = 'here' AND address IN (${to.map(() => '?').join(', ')}) ORDER BY at, rowid`, [file.id, ...to.map((t) => t.address)]) : []
  const answer = to.length > 0 && to.every((t) => wrote.some((l) => l.address === t.address))
  return { what: answer ? 'answer' : 'letter', to, letter: answer ? wrote.at(-1).letter : null, from: a.result?.from ?? null, text: a.input.text, meaning: a.input.meaning ?? null, language: a.input.language ?? null, plan: await planOf(h, file, a) }
}
