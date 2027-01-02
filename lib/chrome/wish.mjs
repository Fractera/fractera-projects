// A WISH SAID BEFOREHAND (core step 1043, part W2; `1043/contract-sites.md`, sections 2 and 3): «закажи столик в тестовом ресторане: …» becomes the site and pairs «about — words» for the engine, which finds the question each one answers.
//   soundWish — the form of whoever read the words (the agent of the bot, or the pack `wish`), believed only as far as the words themselves say it, pure · settleDay — a day said in words by the person's own today, pure
//   readWish — one small call of a model, through the core's door as every thought of this element; no such pack there — null, nobody guesses · keepWish, wishOf, dropWish, pairsOf — the one wish that waits
// 🔒 Nothing is guessed: words that do not stand in what was said are dropped, a day or an hour that can be read two ways has no `iso`, and then the page's own question comes as a screen.
// 🔒 «в субботу» is the person's Saturday: `today` is the day of their wall, null — nobody knows their clock, and no day and no hour is settled, never by the machine's.
// 🔒 An address of a mail goes neither to a model nor into the base: it waits in the memory of this process alone, and after a restart the question of the mail is simply asked.
// 🔒 No question and no option of a page is known here.
import { randomUUID } from 'node:crypto'
import { dayOn } from '../clock-wall.mjs'
import { askCorePack } from '../engine/think.mjs'
import { mailsIn, maskMails } from './question.mjs'
import { isPage } from './site.mjs'
import { rowOf, swapRow } from './store.mjs'

/** @typedef {import('./question.mjs').Pair} Pair */
/** @typedef {import('./site.mjs').Page} Page */
/** `by` — who asks; `matter` — the name of the project's matter; `chat` — the chat of the bot it was said in; `action` — the planner's action it does, `stood` — where its visit stood when this was told (the bridge, `lib/engine/sites.mjs`). @typedef {{ id: string, page: Page, pairs: Pair[], by: 'person' | 'project', matter: string | null, chat: string | null, action?: string, stood?: import('./store.mjs').Stood, at: number }} Wish */

const WEEK = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const real = (/** @type {string} */ day) => !Number.isNaN(Date.parse(day)) && dayOn(day, 0) === day
/** What a reader may write of a day: today · tomorrow · +2 · sat · 15 · 01-15 · 2027-01-15. The nearest one ahead; a weekday or a bare number that is today's own may mean a later one too, so it is not settled.
 *  @param {unknown} said @param {string | null} today @returns {string | null} */
export function settleDay(said, today) {
  const t = String(said ?? '').trim().toLowerCase()
  if (!today || !t) return null
  const on = t === 'today' ? 0 : t === 'tomorrow' ? 1 : /^\+\d{1,3}$/.test(t) ? Number(t) : null
  if (on !== null) return dayOn(today, on)
  if (WEEK.includes(t)) { const ahead = (WEEK.indexOf(t) - new Date(`${today}T00:00:00Z`).getUTCDay() + 7) % 7; return ahead ? dayOn(today, ahead) : null } // @utc — the name of a day
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return real(t) && t >= today ? t : null
  if (/^\d{2}-\d{2}$/.test(t)) { const year = Number(today.slice(0, 4)); return [`${year}-${t}`, `${year + 1}-${t}`].find((d) => real(d) && d >= today) ?? null }
  if (!/^\d{1,2}$/.test(t) || Number(t) === Number(today.slice(8))) return null
  for (let n = 1; n < 62; n++) if (Number(dayOn(today, n).slice(8)) === Number(t)) return dayOn(today, n)
  return null
}
/** An hour as far as the words say it: its number stands in them, and an hour after noon said by a small number has a word beside it («в 6 вечера», «at 6 pm»). @param {unknown} said @param {string} words */
export function settleTime(said, words) {
  const t = String(said ?? ''), m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(t), nums = (words.match(/\d+/g) ?? []).map(Number)
  if (!m) return null
  const h = Number(m[1]), min = Number(m[2])
  if (min ? !nums.includes(min) : nums.length > 1 && nums[1] !== 0) return null
  return nums[0] === h ? t : h > 12 && nums[0] === h - 12 && /p\.?\s?m\b|\p{L}{4,}/iu.test(words) ? t : null
}

const flat = (/** @type {unknown} */ v) => String(v ?? '').replace(/\s+/g, ' ').trim()
const plain = (/** @type {string} */ v) => flat(v).toLowerCase().replace(/ё/g, 'е')
const MAIL = /^\[mail (\d)\]$/
/** @param {any} form { site, said: [{ about, words, day?, time? }] } @param {string} phrase what the person said, whole @param {string | null} today @returns {{ page: Page, pairs: Pair[], mails: string[] } | null} null — no wish about one of our sites; `mails` — the addresses whole */
export function soundWish(form, phrase, today) {
  if (!isPage(form?.site)) return null
  const all = mailsIn(phrase), heard = plain(phrase), pairs = /** @type {Pair[]} */ ([]), mails = /** @type {string[]} */ ([])
  for (const x of Array.isArray(form.said) ? form.said : []) {
    const given = flat(x?.words), words = MAIL.test(given) ? all[Number(MAIL.exec(given)?.[1]) - 1] ?? '' : given, about = flat(x?.about).slice(0, 80), own = words === 'account', mail = mailsIn(words)
    if (pairs.length === 20 || !about || !words || words.length > 200 || (!own && !heard.includes(plain(words)))) continue
    if (mail.length) { if (mail.length === 1) pairs.push({ about: maskMails(about), words: maskMails(mail[0]), mail: mails.push(mail[0]) }); continue }
    // one pair is one answer: a day and an hour said in one breath are two
    const day = settleDay(x.day, today), time = today ? settleTime(x.time, words) : null, two = x.day && x.time
    if (two) pairs.push({ about: 'day', words, ...(day ? { iso: day } : {}) }, { about: 'time', words, ...(time ? { iso: time } : {}) })
    else pairs.push({ about, words, ...(day ?? time ? { iso: /** @type {string} */ (day ?? time) } : {}) })
  }
  return { page: form.site, pairs: pairs.slice(0, 20), mails }
}

/** What the pack `wish` reads: the words with every address hidden. @param {string} phrase */
export const wishInput = (phrase) => { let n = 0; return mailsIn(phrase).reduce((t, m) => t.replace(m, `[mail ${++n}]`), phrase) }
/** @param {string} phrase @param {string | null} today @param {(pack: string, input: string) => Promise<{ ok: boolean, decision?: any }>} [ask] */
export async function readWish(phrase, today, ask = askCorePack) {
  const r = await ask('wish', wishInput(phrase))
  return r.ok ? soundWish(r.decision, phrase, today) : null
}

/** A button in the chat is good for so long. */
const KEPT = 12 * 3600_000
/** The addresses of a wish, by its number: one for the whole process, for every door of Next has modules of its own. @type {Map<string, string[]>} */
const addresses = globalThis[Symbol.for('kub97.chrome.addresses')] ??= new Map()
/** @typedef {import('./store.mjs').Sql} Sql */
/** The one wish that waits; a newer one takes its place. @param {Sql} sql @param {{ page: Page, pairs: Pair[], mails: string[] }} said @param {{ by?: Wish['by'], matter?: string | null, chat?: string | null, id?: string, action?: string | null, stood?: import('./store.mjs').Stood | null }} [from] `id` — of the planner's own, so the same wish kept twice is one @returns {Promise<Wish>} */
export async function keepWish(sql, { page, pairs, mails }, { by = 'person', matter = null, chat = null, id = randomUUID(), action = null, stood = null } = {}) {
  const wish = { id, page, pairs, by, matter, chat, ...(action ? { action } : {}), ...(stood ? { stood } : {}), at: Date.now() }
  for (let n = 0; n < 5; n++) { const was = await rowOf(sql, 'wish'); if (await swapRow(sql, 'wish', wish.id, was?.raw ?? null, wish)) { if (was && was.id !== id) addresses.delete(was.id); break } }
  addresses.set(wish.id, mails)
  return wish
}
/** @param {Sql} sql @param {unknown} id @returns {Promise<Wish | null>} */
export async function wishOf(sql, id) {
  const w = await rowOf(sql, 'wish')
  if (w && Date.now() - w.at > KEPT) { await dropWish(sql, w.id); return null }
  return w && w.id === id ? w : null
}
/** @param {Sql} sql @param {string} id */
export async function dropWish(sql, id) { addresses.delete(id); await sql("DELETE FROM tg_chrome_last WHERE what = 'wish' AND number = ?", [id]) }
/** What can be told to the engine: a pair whose address this process does not know any more is left out. @param {Wish} wish @returns {Pair[]} */
export const pairsOf = (wish) => wish.pairs.filter((p) => !p.mail || addresses.get(wish.id)?.[p.mail - 1])
/** One pair with its address whole, for the engine alone. @param {string | undefined} wish @param {Pair} pair @returns {Pair} */
export const wholeOf = (wish, pair) => (pair.mail ? { ...pair, words: addresses.get(wish ?? '')?.[pair.mail - 1] ?? '' } : pair)
