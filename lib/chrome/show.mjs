// A SHOW (core step 1043, part V-2, the contract `1043/contract-steps.md`): one of our two test pages is led in the person's Chrome move by move. The page asks, the phone draws the question, one press of the person is one move, until the page has told its end.
// 🔒 Nothing here knows what a page asks: the question, its options and their order come with each answer of the engine (`question.mjs`).
// The state lives here, by its number, in one line of `tg_chrome_last`; the phone only draws it, so the app closed and opened again stands where the show stands.
//   opening → asks → moving → asks … → done (told · unknown · held) | refused; `asks` whose `until` has passed is `late`: nobody keeps a timer, the moment is looked at
// 🔒 One press, one move: a press takes the show out of `asks` by `swapShow` BEFORE anybody is asked, and only with the number of the move it answers, so a second tap, a second window and an old screen move nothing.
// 🔒 A button of the page may send, whatever it is called. What cannot be told of such a press ends the show as `unknown`, and nothing is pressed after it. A move is never stopped.
// 🔒 What the person typed the engine does not repeat, so it is kept here by its question for the summary before a button, and only until the show ends (`given`, `forget`); a mail never: it comes back masked.
// 🔒 The Chrome is asked for by a list a minute old at most; an older one is asked anew before the press is signed, for a press lives a minute too. While a show goes on nobody asks for a list (`api/chrome` refuses).
// The work goes on behind the request (`running`): the phone may sleep. A server started again knows no such work and looks the move up by the number that was kept before it was asked.
import { createHash } from 'node:crypto'
import { listNow } from './check.mjs'
import { keepFresh } from './computers.mjs'
import { askLook, askShow, newNumber, toTheEnd, UNSURE } from './neighbour.mjs'
import { actOf, askOf, endOf, givenBy, withGiven } from './question.mjs'
import { STILL_WAITS } from './show-words.mjs'
import { addressOf } from './site.mjs'
import { dropShow, isLive, keepGone, lastOf, showOf, swapShow } from './store.mjs'
import { whereTo } from './which.mjs'

/** Our own margin under the contract's minute: a signature may take five seconds. */
const LIST_IS_FRESH = 45_000
/** The contract: a move with a break may take four minutes. Longer than this nothing is waited for. */
const LONGEST = 5 * 60_000
/** An ended show is shown again for so long to somebody who comes back; then the road begins as always. */
const REMEMBERED = 10 * 60_000
/** Of a pressed button these say nothing certain. */
const UNTOLD = [UNSURE, 'claude_silent', 'cut_short', 'show_used', 'move_old']

/** What one move is signed for, by the contract; no value — no space at the end. @param {{ do: string, show: string, move: string | number, value?: string }} act */
export const whatOf = ({ do: act, show, move, value }) => createHash('sha256').update(['chrome/show', act, show, move, ...(value === undefined ? [] : [value])].join(' ')).digest('hex')

/** `sign` — the core signs one press: the token, or a word of `words.mjs`; `off` — is «Мой браузер» off; `there` — does that address answer (`site.mjs`).
 *  @typedef {{ sql: import('./store.mjs').Sql, me: string | null, sign: (initData: string, what?: string) => Promise<{ token?: string, word?: string }>, off: () => Promise<boolean>, there?: (url: string) => Promise<boolean>, every?: number }} Io */
/** @typedef {import('./store.mjs').Show} Show */
/** @typedef {import('./neighbour.mjs').Said} Said */

/** The work of this process, by the number of the show. @type {Map<string, Promise<void>>} */
const running = new Map()
function run(id, work) {
  const p = work().catch((e) => console.error('[chrome/show]', e instanceof Error ? e.message : e)).finally(() => { if (running.get(id) === p) running.delete(id) })
  running.set(id, p)
}

/** One step of a show that stands in `phase`; it may have moved meanwhile, then nothing is done. @param {Io} io @param {string} id @param {Show['phase']} phase @param {(s: Show) => Show} next */
async function step({ sql }, id, phase, next) {
  for (let n = 0; n < 5; n++) {
    const s = await showOf(sql)
    if (!s || s.id !== id || s.phase !== phase) return false
    if (await swapShow(sql, s.raw, next(s))) return true
  }
  return false
}
/** Its end: of the question and the answers nothing is kept. */
const over = (/** @type {Show} */ s, /** @type {Partial<Show>} */ more) => { const { show: _, ask: __, from: ___, broke: ____, given: _____, giving: ______, ...kept } = s; return /** @type {Show} */ ({ ...kept, word: null, after: null, ...more, ended: Date.now() }) }
/** The engine has answered: the page asks on, or has told its end. */
function answered(/** @type {Show} */ s, /** @type {Record<string, any>} */ answer) {
  const end = endOf(answer), pressedBy = (/** @type {import('./question.mjs').Broke | null} */ b) => s.pressed === true || (s.act === 'press' && !(b && b.back === null)) // a break that was not mended in time: that move was not made
  if (end) return over(s, { phase: 'done', pressed: pressedBy(end.broke), ...end })
  const { ask, show, until, broke } = /** @type {NonNullable<ReturnType<typeof askOf>>} */ (askOf(answer))
  const { giving, ...rest } = s, made = giving && !(broke && broke.back === null) ? [giving] : [], { chosen, given } = withGiven(ask.chosen, [...(s.given ?? []), ...made])
  return { ...rest, phase: /** @type {const} */ ('asks'), show, until, ask: { ...ask, chosen }, given, broke, from: s.number, pressed: pressedBy(broke), word: null, after: null }
}

/** A question whose time is over keeps nothing of what was answered, whether anybody looks or not. @param {Io} io @param {string} id */
const forget = (io, id) => step(io, id, 'asks', (s) => { const { ask: _, given: __, broke: ___, ...kept } = s; return isLive(s, Date.now()) ? s : kept })
async function waitOver(/** @type {Io} */ io, /** @type {string} */ id) {
  const s = await showOf(io.sql)
  if (s?.id === id && s.phase === 'asks') setTimeout(() => { forget(io, id).catch(() => {}) }, Math.max(0, (s.until ?? 0) - Date.now()) + 500).unref?.()
}

/** The opening has its answer. @param {Io} io @param {string} id @param {Said | null} said */
const opened = (io, id, said) => step(io, id, 'opening', (s) => (said?.state === 'done' ? answered(s, said.answer) : over(s, { phase: 'refused', word: said?.state === 'refused' ? said.word : 'claude_silent', after: said?.state === 'refused' ? said.after : null })))
/** A move has. @param {Io} io @param {string} id @param {Said | null} said null — waited for too long */
async function moved(io, id, said) {
  let last = said
  // «this move is an old one», «it has ended»: the page went on by a request of ours whose answer was lost, and that answer is the one to show
  if (said?.state === 'refused' && ['move_old', 'show_used'].includes(said.word)) {
    const s = await showOf(io.sql)
    for (const was of s?.id === id ? s.sends.slice(s.sends.indexOf(s.from ?? '') + 1, -1).reverse() : []) if (last?.state !== 'done') { const found = await toTheEnd(io, await askLook(was, { me: io.me }), was, LONGEST); if (found?.state === 'done') last = found }
  }
  return step(io, id, 'moving', (s) => {
    if (last?.state === 'done') return answered(s, last.answer)
    const word = last?.state === 'refused' ? last.word : 'claude_silent', after = last?.state === 'refused' ? last.after : null
    if ((s.act === 'press' && UNTOLD.includes(word)) || (word === 'show_used' && s.pressed)) return over(s, { phase: 'done', outcome: 'unknown', said: null })
    // gone because its minutes are over: it is late, and that is what is said
    if (STILL_WAITS.includes(word) || (word === 'show_gone' && !isLive({ ...s, phase: 'asks' }, Date.now()))) { const { giving: _, ...rest } = s; return { ...rest, phase: 'asks', word, after } }
    return over(s, { phase: 'refused', word, after })
  })
}

/** @param {Io} io @param {Show} show @param {string} initData */
async function openWork(io, { id, number, page, tongue }, initData) {
  const no = (word, after = null) => opened(io, id, { state: 'refused', word, after }), url = addressOf(page, tongue, io.there)
  let last = await lastOf(io.sql)
  // one that was not seen a moment ago may have been opened since: it is asked anew too
  if (!last.list || !last.mine?.on || Date.now() - last.list.at > LIST_IS_FRESH) {
    const refused = await listNow(io, newNumber('l'))
    if (refused) { await no(refused.word, refused.after); return }
    last = await lastOf(io.sql)
  }
  // never the one that joined last: with others there the person chooses, and the show begins anew (part V)
  const to = whereTo(last), chrome = last.mine?.chrome ?? ''
  if (to !== 'mine') { await no(to === 'others' ? 'others' : 'chrome_gone'); return }
  const input = { do: 'open', chrome, url: await url, lang: tongue }, press = await io.sign(initData)
  if (!press.token) { await no(press.word ?? 'no_press'); return }
  const said = await toTheEnd(io, await askShow(number, { ...input, press: press.token }, { me: io.me }), number, LONGEST)
  // no screen calls a Chrome connected that has just not answered
  if (said?.state === 'refused' && said.word === 'chrome_gone') await keepGone(io.sql, chrome)
  await opened(io, id, said)
  await waitOver(io, id)
  if (said?.state === 'done') await keepFresh(io.sql, chrome)
}
/** @param {Io} io @param {Show} s as it stood when it was pressed @param {string} number @param {import('./question.mjs').Act} act @param {string} initData */
async function moveWork(io, s, number, act, initData) {
  const show = s.show ?? '', move = s.ask?.move ?? '', press = await io.sign(initData, whatOf({ do: act.do, show, move, value: act.value }))
  if (!press.token) { await moved(io, s.id, { state: 'refused', word: press.word ?? 'no_press', after: null }); return }
  const said = await toTheEnd(io, await askShow(number, { do: act.do, show, move, ...act.input, press: press.token }, { me: io.me }), number, LONGEST)
  if (said?.state === 'refused' && said.word === 'chrome_gone') await keepGone(io.sql, (await lastOf(io.sql)).mine?.chrome ?? '')
  await moved(io, s.id, said)
  await waitOver(io, s.id)
}

/** The show begins. One that goes on is not begun a second time: it is the one that is shown. @param {Io} io @param {{ id: string, page: import('./site.mjs').Page, tongue: string, initData: string }} press @returns {Promise<'off' | null>} */
export async function beginShow(io, { id, page, tongue, initData }) {
  const was = await showOf(io.sql), now = Date.now()
  if (was && (was.id === id || isLive(was, now))) return null
  if (await io.off()) return 'off'
  const number = newNumber('o'), show = /** @type {Show} */ ({ v: 2, id, page, tongue, phase: 'opening', number, sends: [number], since: now })
  if (await swapShow(io.sql, was?.raw ?? null, show)) run(id, () => openWork(io, show, initData))
  return null
}
/** One press of the person. @param {Io} io @param {{ id: string, move: unknown, initData: string, do?: unknown, options?: unknown, value?: unknown }} press `move` — the question it answers @returns {Promise<'off' | 'bad' | null>} null — it goes, or the page has gone on since */
export async function moveShow(io, { id, move, initData, ...body }) {
  const s = await showOf(io.sql)
  if (!s?.ask || s.id !== id || s.phase !== 'asks' || !isLive(s, Date.now()) || String(move) !== String(s.ask.move)) return null
  const act = actOf(s.ask, body)
  if (!act) return 'bad'
  if (await io.off()) return 'off'
  const number = newNumber(act.do === 'press' ? 's' : 'm'), giving = givenBy(s.ask, act) ?? undefined
  if (await swapShow(io.sql, s.raw, { ...s, phase: 'moving', act: act.do, giving, number, sends: [...s.sends, number], since: Date.now(), broke: null, word: null, after: null })) run(id, () => moveWork(io, s, number, act, initData))
  return null
}
/** «Не отправлять»: the button of the page is not pressed, and the show is over for the person. The engine has no word for it and lets the page go by its own time. @param {Io} io @param {string} id */
export const holdShow = (io, id) => step(io, id, 'asks', (s) => (isLive(s, Date.now()) ? over(s, { phase: 'done', outcome: 'held' }) : s))
/** «Готово», «Не сейчас»: an ended show is forgotten, one that goes on stays. @param {Io} io @param {string} id */
export async function endShow({ sql }, id) { const s = await showOf(sql); if (s?.id === id && !isLive(s, Date.now())) await dropShow(sql, s.raw) }

/** A show nobody in this process works at: the server was started again. Looked up once by its number. @param {Io} io */
async function takeUp(io) {
  const s = await showOf(io.sql)
  // one of the older way, filled in by two presses: its engine is gone
  if (s && s.v !== 2) { await dropShow(io.sql, s.raw); return }
  if (!s || (s.phase !== 'opening' && s.phase !== 'moving') || running.has(s.id)) return
  const said = await askLook(s.number, { me: io.me }), nobody = said.state === 'working' || (said.state === 'refused' && said.word === 'silent')
  if (nobody && Date.now() - s.since < LONGEST) return
  await (s.phase === 'opening' ? opened : moved)(io, s.id, nobody ? null : said)
}
/** How the show stands now, as the phone may know it; null — none. `hold` — wait for its step to end, ms at most. @param {Io} io @param {number} [hold] */
export async function seeShow(io, hold = 0) {
  await takeUp(io)
  const before = await showOf(io.sql), work = before && running.get(before.id)
  if (hold && work) await new Promise((ok) => { const t = setTimeout(ok, hold); work.then(() => { clearTimeout(t); ok(undefined) }) })
  const s = hold && work ? await showOf(io.sql) : before, now = Date.now()
  if (!s) return null
  const late = s.phase === 'asks' && !isLive(s, now), ended = late ? s.until ?? now : s.ended
  if (ended !== undefined && now - ended > REMEMBERED) { await dropShow(io.sql, s.raw); return null }
  if (late && s.ask) await forget(io, s.id)
  return {
    id: s.id, page: s.page, tongue: s.tongue, phase: late ? /** @type {const} */ ('late') : s.phase, now, until: s.until ?? null, ask: late ? null : s.ask ?? null, act: s.act ?? null, broke: late ? null : s.broke ?? null, pressed: s.pressed === true,
    outcome: s.outcome ?? null, said: s.said ?? null, word: s.word ?? null, after: s.after ? Math.max(0, Math.ceil(s.after - (now - (ended ?? now)) / 1000)) : null,
  }
}
