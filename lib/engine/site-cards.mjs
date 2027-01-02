// THE CARD OF A BOOKING IN THE CHAT OF A DAY (core step 1043, the bridge, part 1; the drawing `1043/drawings/bridge-2.png`, the words of section 5 of step 18). One card, four moments: A — it goes, then it is booked · B — the site
// waits for the person · E — it did not work out · F — nobody saw the end. B, E and F are made of the very parts of A.
//   siteFace — what stands on it, pure: from the action, its show and the question about it · siteCards — every card of one day's chat, read at this minute · addressHere — where «Перейти на сайт» leads
// 🔒 NOTHING OF IT IS KEPT: «Предварительно» stands only while the action goes AND its show is alive or waits for their press; a show that broke off says at once what came of it.
// 🔒 Every card names the site and has the way to it: a plain link into the browser of their own phone, with no Chrome, no signature and no limit; it never touches the tab the agent works in.
import { goesItself } from '../chrome/show.mjs'
import { sayWords } from '../chrome/question.mjs'
import { addressOf, isThere, nameOf, SITE_NAMES } from '../chrome/site.mjs'
import { isLive, showOf } from '../chrome/store.mjs'
import { wallAt } from '../cron/moment.cjs'
import { placeMark } from '../cron/mark.mjs'
import { entryOf } from '../cron/pen.mjs'
import { daysFrom, dayWords } from '../day-words.mjs'
import { LIVE } from './events.mjs'
import { actionRow, eventRow, questionRow } from './hand.mjs'
import { endOfShow, mayBook, movedFrom, notBooked, onTheirs, ours, saidOf, spotOf, wallOfSite, wishId } from './sites.mjs'

const SIGN = { restaurant: '🍽️', barbershop: '💈' }
const WORDS = {
  ru: {
    early: { restaurant: 'Предварительно, ресторан ещё не подтвердил', barbershop: 'Предварительно, парикмахерская ещё не подтвердила' }, booked: 'Забронировано', kept: { restaurant: 'Ответ ресторана записан в дело', barbershop: 'Ответ парикмахерской записан в дело' },
    asks: { restaurant: 'Ресторан спрашивает: {q}', barbershop: 'Парикмахерская спрашивает: {q}' }, send: 'Всё выбрано, осталось отправить', unchecked: 'День не проверил', busy: 'Chrome занят другой бронью, начну после неё',
    go: 'Перейти на сайт ↗', watch: 'Смотреть, как бронирую', hold: 'Не отправлять', open: { restaurant: 'Открыть ресторан', barbershop: 'Открыть парикмахерскую' }, check: 'Проверить и отправить', answer: 'Ответить',
  },
  en: {
    early: { restaurant: 'Preliminary, the restaurant has not confirmed yet', barbershop: 'Preliminary, the barbershop has not confirmed yet' }, booked: 'Booked', kept: { restaurant: 'The answer of the restaurant is in the matter', barbershop: 'The answer of the barbershop is in the matter' },
    asks: { restaurant: 'The restaurant asks: {q}', barbershop: 'The barbershop asks: {q}' }, send: 'All is chosen, it only has to be sent', unchecked: 'I could not check your day', busy: 'Chrome is busy with another booking, I begin after it',
    go: 'Go to the site ↗', watch: 'Watch me book', hold: 'Do not send', open: { restaurant: 'Open the restaurant', barbershop: 'Open the barbershop' }, check: 'Check and send', answer: 'Answer',
  },
}
const two = (lang) => (String(lang ?? '').startsWith('ru') ? 'ru' : 'en')
/** So often the screen looks again while the agent goes by itself, ms. */
const GOES = 2500

/** «воскресенье, 11:00–11:30»: the day by its name within a week, the hours by their wall, those of a place with its clock beside them. Pure. @param {any} s the entry of the visit @param {any} visit @param {{ lang: string, today: string, timed?: boolean }} q */
export function whenLine(s, visit, { lang, today, timed = true }) {
  const n = daysFrom(today, s.start), day = n > 0 && n < 7 ? new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${s.start}T12:00:00Z`)) : dayWords(s.start, today, lang)
  const end = visit.minutes ? new Date(Date.parse(`${s.start}T${s.time}:00Z`) + visit.minutes * 60_000).toISOString().slice(11, 16) : null // @utc — a wall hour and its length, nobody's moment
  return timed ? `${day}, ${s.time}${end ? `–${end}` : ''}${placeMark(s, lang)}` : day
}

/**
 * @typedef {{ act: 'watch' | 'hold' | 'open' | 'check' | 'answer' | 'press', label: string, main?: true, v?: string, question?: string }} SiteKey `press` — a key of the question about it
 * @typedef {{ id: string, matter: string, state: 'goes' | 'booked' | 'open' | 'send' | 'asks' | 'failed' | 'unknown', title: string, when: string, dot: 'orange' | 'green' | 'gray', line: string, more: string | null, quiet: string | null,
 *   site: { sign: string, name: string, host: string, url: string }, go: string, keys: SiteKey[], look: number | null }} SiteCard `look` — the screen reads again in so many ms, null — nothing changes by itself
 */
/**
 * What stands on it, or null — no card. Pure. @param {{ a: any, visit: any, entry: any, show: import('../chrome/store.mjs').Show | null, question?: any, may?: boolean }} of `may` — an action that has not begun may begin now
 * @param {{ lang: string, today: string, now: number, url: string }} q `now` — ms @returns {SiteCard | null}
 */
export function siteFace({ a, visit, entry: s, show, question = null, may = true }, { lang, today, now, url }) {
  if (!visit || !LIVE.has(visit.state) || !s) return null
  const l = two(lang), w = WORDS[l], page = a.input.page, own = ours(show, a) ? show : null, live = own && isLive(own, now), wall = wallOfSite(s)
  const card = (state, dot, line, { more = null, quiet = null, keys = [], look = null, timed = true } = {}) => ({ id: a.id, matter: a.matter, state, title: visit.title, when: whenLine(s, visit, { lang: l, today, timed }), dot, line, more, quiet, site: { sign: SIGN[page], name: SITE_NAMES[l][page], host: nameOf(page).split('/')[0], url }, go: w.go, keys, look })
  const key = (act, label, main) => ({ act, label, ...(main ? { main: /** @type {const} */ (true) } : {}) }), hold = key('hold', w.hold)
  const done = (at) => (!at || (at.day === wall.day && (!at.time || at.time === wall.time)) ? card('booked', 'green', w.booked, { quiet: w.kept[page], timed: !at || Boolean(at.time) }) : null) // the visit stands at another hour by now: that hour nobody booked
  const over = (as) => { const lines = saidOf(as, l), keys = (question?.buttons ?? []).map(([, label], i) => ({ act: /** @type {const} */ ('press'), label, v: `b:${i}`, question: question.id, ...(i ? {} : { main: /** @type {const} */ (true) }) })), look = keys.length ? null : GOES
    return as.result?.end === 'unknown' ? card('unknown', 'orange', lines[0].replace(/\.$/, ''), { keys, look }) : card('failed', 'gray', notBooked(as, l), { more: lines[0], keys, look }) }
  if (a.state === 'done') return a.result?.end === 'booked' ? done(a.result.at) : null
  // the visit was moved and the show is not held yet, or its last move is still on its way: the site holds another hour than the one on this card, so nothing is promised beside it
  if (live && a.state !== 'done' && (own.why === 'hour' || movedFrom(own, spotOf(visit, s)) === 'hour')) return over({ ...a, why: 'hour', result: { end: own.pressed || (own.phase === 'moving' && own.act === 'press') ? 'unknown' : 'failed' } })
  if (live) {
    if (own.phase !== 'asks' || goesItself(own) || !own.ask) return card('goes', 'orange', w.early[page], { keys: [key('watch', w.watch, true), ...(own.stop ? [] : [hold])], look: GOES })
    const look = Math.max(1000, (own.until ?? now) - now + 1500)
    if (own.ask.go && !own.ask.options.length && !own.ask.field) return card('send', 'orange', w.early[page], { more: w.send, keys: [key('check', w.check, true)], look })
    return card('asks', 'orange', w.early[page], { more: w.asks[page].replace('{q}', () => sayWords(own.ask.question, own.tongue, today)), quiet: a.result?.unchecked && a.result.hour === false ? w.unchecked : null, keys: [key('answer', w.answer, true)], look })
  }
  if (a.state === 'failed') return over(a)
  // it has ended this very second, or broke off, and the matter has not heard of it yet: it is said as it is, never «предварительно»
  const end = own && ['starting', 'running'].includes(a.state) && own.wish === wishId(a) ? endOfShow(own, now) : null
  if (end) return end.end === 'booked' ? done(end.at?.day ? end.at : null) : over({ ...a, why: end.why, result: { end: end.end, said: end.said } })
  if (a.state === 'ready' ? !may : !['starting', 'running'].includes(a.state)) return null
  if (a.state === 'running') return a.result?.waits === 'open' ? card('open', 'orange', w.early[page], { keys: [key('open', w.open[page], true)] }) : over({ ...a, result: { end: 'unknown' } })
  return card('goes', 'orange', w.early[page], { quiet: show && isLive(show, now) ? w.busy : null, keys: [hold], look: GOES })
}

const MINUTES = 10 * 60_000
/** The version of a page is looked for once in ten minutes: a card is drawn every few seconds. @type {Map<string, { at: number, url: Promise<string> }>} */
const known = new Map()
/** The page in the language of their profile, the English one while that version is not there. @param {import('../chrome/site.mjs').Page} page @param {string} tongue @param {(url: string) => Promise<boolean>} [there] */
export function addressHere(page, tongue, there = isThere) {
  const key = `${page} ${tongue}`, had = known.get(key)
  if (had && Date.now() - had.at < MINUTES) return had.url
  const url = addressOf(page, tongue, there)
  known.set(key, { at: Date.now(), url })
  return url
}

/**
 * The cards of one day's chat, the oldest first. One that still waits for anybody stands in today's chat too; what is booked stands under the talk until something newer is said there: then the matter's own card speaks for it.
 * @param {import('./hand.mjs').Sql} sql @param {{ plan: any, day: string, today: string, lang: string, zone: string, now?: Date, tongue: string, last?: number, there?: (url: string) => Promise<boolean> }} q `last` — when the newest line of the talk was said, ms
 * @returns {Promise<SiteCard[]>}
 */
export async function siteCards(sql, { plan, day, today, lang, zone, now = new Date(), tongue, last = 0, there = isThere }) {
  const rows = (await sql("SELECT * FROM tg_actions WHERE tool = 'site' AND state NOT IN ('cancelled', 'stopping') ORDER BY created_at, rowid", [])).map(actionRow), out = []
  if (!rows.length) return out
  const show = await showOf(sql), may = mayBook(sql, now)
  for (const a of rows) {
    const on = a.input.on ?? wallAt(a.created_at * 1000, zone).start, newer = last > (a.ended_at ?? 0) * 1000 + 999
    if (!(on === day || (day === today && on < today && a.state !== 'done')) || (a.state === 'done' && newer)) continue
    const visit = eventRow((await sql('SELECT * FROM tg_events WHERE id = ?', [a.input.visit]))[0]), question = questionRow((await sql("SELECT * FROM tg_questions WHERE matter = ? AND kind = 'site' AND state = 'open' ORDER BY rowid DESC LIMIT 1", [a.matter]))[0])
    const face = siteFace({ a, visit, entry: onTheirs(entryOf(plan, visit?.entry)), show, question: question?.about?.action === a.id ? question : null, may: a.state !== 'ready' || await may({ ...a, input: JSON.stringify(a.input) }, plan) }, { lang, today, now: now.getTime(), url: await addressHere(a.input.page, tongue, there) })
    if (face) out.push(face)
  }
  return out
}
