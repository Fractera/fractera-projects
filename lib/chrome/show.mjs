// A SHOW (core step 1043, the order `1043/order-show.md`, the contract `1043/contract-show.md`): one of our two test pages is filled in by one press of the person in their Chrome, they look, and a second press, «Отправляй», sends it.
// The state lives here, by its number, in one line of `tg_chrome_last`; the phone only draws it, so the app closed and opened again stands where the show stands.
//   filling → wait → sending → done (sent · not_sent · unknown) | refused; `wait` whose `until` has passed is `late`: nobody keeps a timer, the moment is looked at
// 🔒 One press, one `send`: «Отправляй» takes the show out of `wait` by `swapShow` BEFORE anybody is asked, so a second tap, a second window and a reload find it taken. A `send` is never stopped and never repeated: what cannot be told ends as `unknown`.
// 🔒 The Chrome is asked for by a list a minute old at most; an older one is asked anew before the press is signed, for a press lives a minute too. Between the two presses nobody asks for a list (`api/chrome` refuses while a show is live).
// 🔒 The heading of the page is no sign of success: `outcome` alone is read. The picture is never kept: it is asked for when it is looked at, and only while the show is live.
// The work goes on behind the request (`running`): the phone may sleep. A server started again knows no such work and looks the show up by the number that was kept before it was asked.
import { createHash } from 'node:crypto'
import { askList, askLook, askPicture, askShow, newNumber, UNSURE } from './neighbour.mjs'
import { STILL_WAITS } from './show-words.mjs'
import { dropShow, isLive, keepList, keepOut, lastOf, showOf, swapShow } from './store.mjs'

/** Our own margin under the contract's minute: a signature may take five seconds. */
const LIST_IS_FRESH = 45_000
const LOOK_EVERY = 3000
/** The contract: a filling may take three minutes. Longer than this nothing is waited for. */
const LONGEST = 4 * 60_000, LIST_LONGEST = 150_000
/** An ended show is shown again for so long to somebody who comes back; then the road begins as always. */
const REMEMBERED = 10 * 60_000

export const PAGES = /** @type {const} */ (['barbershop', 'restaurant'])
export const SERVICES = ['Haircut', 'Styling', 'Haircut + styling'], PLACES = ['Outside', 'Inside']
/** What may be chosen on a page, and nothing beside; null — it is not that. @param {unknown} page @param {any} pick @returns {{ page: 'barbershop' | 'restaurant', pick: Record<string, string | number> } | null} */
export function choiceOf(page, pick) {
  if (page === 'barbershop') return SERVICES.includes(pick?.service) ? { page, pick: { service: pick.service } } : null
  return page === 'restaurant' && PLACES.includes(pick?.place) && Number.isInteger(pick?.guests) && pick.guests >= 1 && pick.guests <= 4 ? { page, pick: { place: pick.place, guests: pick.guests } } : null
}
/** What the second press is signed for. @param {string} show */
export const whatOf = (show) => createHash('sha256').update(`chrome/show send ${show}`).digest('hex')

/** `sign` — the core signs one press: the token, or a word of `words.mjs`; `off` — is «Мой браузер» off.
 *  @typedef {{ sql: import('./store.mjs').Sql, me: string | null, sign: (initData: string, what?: string) => Promise<{ token?: string, word?: string }>, off: () => Promise<boolean>, every?: number }} Io */
/** @typedef {import('./store.mjs').Show} Show */
/** @typedef {import('./neighbour.mjs').Said} Said */

/** The work of this process, by the number of the show. @type {Map<string, Promise<void>>} */
const running = new Map()
const rest = (ms) => new Promise((ok) => setTimeout(ok, ms))
function run(id, work) {
  const p = work().catch((e) => console.error('[chrome/show]', e instanceof Error ? e.message : e)).finally(() => { if (running.get(id) === p) running.delete(id) })
  running.set(id, p)
}

/** One step of a show that stands in `phase`; it may have moved meanwhile, then nothing is done. @param {Io} io @param {string} id @param {Show['phase']} phase @param {(s: Show) => Show} step */
async function move({ sql }, id, phase, step) {
  for (let n = 0; n < 5; n++) {
    const s = await showOf(sql)
    if (!s || s.id !== id || s.phase !== phase) return false
    if (await swapShow(sql, s.raw, step(s))) return true
  }
  return false
}
/** Looked up by its number until it is no longer being worked at. A look that found nobody is no answer. @param {Io} io @param {Said} said @param {string} number @param {number} longest @returns {Promise<Said | null>} null — too long */
async function toTheEnd({ me, every = LOOK_EVERY }, said, number, longest) {
  for (const from = Date.now(); said.state === 'working';) {
    if (Date.now() - from > longest) return null
    await rest(every)
    const next = await askLook(number, { me })
    if (!(next.state === 'refused' && next.word === 'silent')) said = next
  }
  return said
}
const over = (/** @type {Show} */ s, more) => { const { show: _, chosen: __, picture: ___, ...kept } = s; return { ...kept, word: null, after: null, ...more, ended: Date.now() } }
const text = (v) => (typeof v === 'string' ? v.slice(0, 120) : Number.isInteger(v) ? v : null)

/** The first press has its answer. @param {Io} io @param {string} id @param {Said | null} said */
const filled = (io, id, said) => move(io, id, 'filling', (s) => {
  if (said?.state !== 'done') return over(s, { phase: 'refused', word: said?.state === 'refused' ? said.word : 'claude_silent', after: said?.state === 'refused' ? said.after : null })
  const a = said.answer, chosen = Object.fromEntries(['service', 'place', 'day', 'time', 'guests'].map((k) => [k, text(a.chosen[k])]).filter(([, v]) => v !== null))
  return { ...s, phase: 'wait', show: a.show, until: Date.parse(a.until), chosen, mail: /** @type {string | null} */ (typeof a.mail === 'string' ? text(a.mail) : null), front: a.front !== false, picture: (said.files ?? []).some((f) => f?.name === 'page.jpg') }
})
/** The second one has. @param {Io} io @param {string} id @param {Said | null} said */
async function sent(io, id, said) {
  let end = said
  // «it was sent already»: the answer of that request, never a second sending
  if (said?.state === 'refused' && said.word === 'show_used') {
    const s = await showOf(io.sql)
    end = null
    for (const was of s?.id === id ? s.sends.slice(0, -1).reverse() : []) if (end?.state !== 'done') end = await toTheEnd(io, await askLook(was, { me: io.me }), was, LONGEST)
  }
  return move(io, id, 'sending', (s) => {
    if (end?.state === 'done') return over(s, { phase: 'done', outcome: end.answer.outcome })
    if (end?.state !== 'refused' || end !== said || end.word === UNSURE) return over(s, { phase: 'done', outcome: 'unknown' })
    // gone because its two minutes are over: it is late, and that is what is said
    if (end.word === 'show_gone' && !isLive({ ...s, phase: 'wait' }, Date.now())) return { ...s, phase: 'wait' }
    return STILL_WAITS.includes(end.word) ? { ...s, phase: 'wait', word: end.word, after: null } : over(s, { phase: 'refused', word: end.word, after: end.after })
  })
}

/** @param {Io} io @param {string} id @param {string} number @param {Show} show @param {string} initData */
async function fillWork(io, id, number, show, initData) {
  const no = (word, after = null) => filled(io, id, { state: 'refused', word, after })
  let last = await lastOf(io.sql)
  if (!last.list || Date.now() - last.list.at > LIST_IS_FRESH) {
    const l = newNumber('l'), said = await toTheEnd(io, await askList(l, { me: io.me }), l, LIST_LONGEST)
    if (said?.state !== 'done') { if (said?.state === 'refused' && said.word === 'not_signed_in') await keepOut(io.sql, l); await no(said?.state === 'refused' ? said.word : 'claude_silent', said?.state === 'refused' ? said.after : null); return }
    await keepList(io.sql, l, said.answer)
    last = await lastOf(io.sql)
  }
  if (!last.mine?.on) { await no('chrome_gone'); return }
  const press = await io.sign(initData)
  if (!press.token) { await no(press.word ?? 'no_press'); return }
  await filled(io, id, await toTheEnd(io, await askShow(number, { do: 'fill', chrome: last.mine.chrome, page: show.page, ...show.pick, press: press.token }, { me: io.me }), number, LONGEST))
}
/** @param {Io} io @param {string} id @param {string} number @param {Show} show @param {string} initData */
async function sendWork(io, id, number, show, initData) {
  const press = await io.sign(initData, whatOf(show.show ?? ''))
  if (!press.token) { await sent(io, id, { state: 'refused', word: press.word ?? 'no_press', after: null }); return }
  await sent(io, id, await toTheEnd(io, await askShow(number, { do: 'send', show: show.show, press: press.token }, { me: io.me }), number, LONGEST))
}

/** The first press. A show that goes on is not begun a second time: it is the one that is shown. @param {Io} io @param {{ id: string, page: 'barbershop' | 'restaurant', pick: Record<string, string | number>, initData: string }} press @returns {Promise<'off' | null>} */
export async function beginShow(io, { id, page, pick, initData }) {
  const was = await showOf(io.sql), now = Date.now()
  if (was && (was.id === id || isLive(was, now))) return null
  if (await io.off()) return 'off'
  const show = /** @type {Show} */ ({ id, page, pick, phase: 'filling', fill: newNumber('f'), since: now, sends: [] })
  if (await swapShow(io.sql, was?.raw ?? null, show)) run(id, () => fillWork(io, id, show.fill, show, initData))
  return null
}
/** The second press, «Отправляй». @param {Io} io @param {{ id: string, initData: string }} press @returns {Promise<'off' | null>} */
export async function sendShow(io, { id, initData }) {
  const s = await showOf(io.sql)
  if (!s || s.id !== id || s.phase !== 'wait' || !isLive(s, Date.now())) return null
  if (await io.off()) return 'off'
  const number = newNumber('s')
  if (await swapShow(io.sql, s.raw, { ...s, phase: 'sending', since: Date.now(), sends: [...s.sends, number], word: null, after: null })) run(id, () => sendWork(io, id, number, s, initData))
  return null
}
/** «Готово», «Не сейчас»: an ended show is forgotten, one that goes on stays. @param {Io} io @param {string} id */
export async function endShow({ sql }, id) { const s = await showOf(sql); if (s?.id === id && !isLive(s, Date.now())) await dropShow(sql, s.raw) }

/** A show nobody in this process works at: the server was started again. Looked up once by its number. @param {Io} io */
async function takeUp(io) {
  const s = await showOf(io.sql)
  if (!s || (s.phase !== 'filling' && s.phase !== 'sending') || running.has(s.id)) return
  const filling = s.phase === 'filling', number = filling ? s.fill : s.sends.at(-1) ?? '', said = await askLook(number, { me: io.me }), nobody = said.state === 'working' || (said.state === 'refused' && said.word === 'silent')
  if (nobody && Date.now() - s.since < LONGEST) return
  await (filling ? filled : sent)(io, s.id, nobody ? null : said)
}
/** How the show stands now, as the phone may know it; null — none. `hold` — wait for its step to end, ms at most. @param {Io} io @param {number} [hold] */
export async function seeShow(io, hold = 0) {
  await takeUp(io)
  const before = await showOf(io.sql), work = before && running.get(before.id)
  if (hold && work) await new Promise((ok) => { const t = setTimeout(ok, hold); work.then(() => { clearTimeout(t); ok(undefined) }) })
  const s = hold && work ? await showOf(io.sql) : before, now = Date.now()
  if (!s) return null
  const late = s.phase === 'wait' && !isLive(s, now), ended = late ? s.until ?? now : s.ended
  if (ended !== undefined && now - ended > REMEMBERED) { await dropShow(io.sql, s.raw); return null }
  return {
    id: s.id, page: s.page, pick: s.pick, phase: late ? /** @type {const} */ ('late') : s.phase, now, until: s.until ?? null, chosen: late ? null : s.chosen ?? null, mail: s.mail ?? null, front: s.front !== false, picture: !late && s.picture === true,
    outcome: s.outcome ?? null, word: s.word ?? null, after: s.after ? Math.max(0, Math.ceil(s.after - (now - (ended ?? now)) / 1000)) : null,
  }
}
/** @param {Io} io @param {string} id @returns {Promise<Response | null>} */
export async function pictureOf({ sql, me }, id) {
  const s = await showOf(sql)
  return s?.id === id && s.picture && isLive(s, Date.now()) ? askPicture(s.fill, { me }) : null
}
