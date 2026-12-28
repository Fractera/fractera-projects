// @api the day's letters and one letter with what stands under each: its one question, or the matter the person's own word put it into (core step 1015, part 2, point 14)
import { underLetters } from '../engine/mail-asks.mjs'
import { fileHref } from '../projects/clock.mjs'

const LISTS = ['waiting', 'rest']
/** The letter's own name: the row of a day holds its newest one, the page of a letter the one asked for. */
const nameOf = (x) => x?.letter ?? x?.record?.id ?? null

/** What the screen shows of one answer of the engine. A matter the person said nothing about is shown nowhere: that letter looks as before. */
function shown(u, letter, lang) {
  if (u.ask) { const { why, ...rest } = u; return { ...rest, letter, ...(u.ask === 'guess' ? { why } : {}) } }
  return u.in.how ? { done: u.in.how, title: u.in.title, href: fileHref(u.in, lang) } : null
}

/**
 * The answer of the mail with `under` beside its letters, read by one read for the whole list. `body` — a day (`waiting`, `rest`) or one letter (`card`, `record`).
 * @param {import('../engine/hand.mjs').Sql} sql @param {any} body @param {string} lang
 */
export async function withUnder(sql, body, lang) {
  const card = body.card ? { ...body.card, letter: body.record?.id ?? nameOf(body.card) } : null
  const names = [...LISTS.flatMap((k) => body[k] ?? []), ...(card ? [card] : [])].map(nameOf).filter(Boolean)
  if (!names.length) return body
  const found = await underLetters(sql, names)
  const put = (x) => { const name = nameOf(x), u = name && found.get(name), face = u ? shown(u, name, lang) : null; return face ? { ...x, under: face } : x }
  return { ...body, ...Object.fromEntries(LISTS.filter((k) => body[k]).map((k) => [k, body[k].map(put)])), ...(card ? { card: put(card) } : {}) }
}
