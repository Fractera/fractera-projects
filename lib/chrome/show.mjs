// A SHOW (core step 1043, part V-2, the contract `1043/contract-steps.md`): one of our two test pages is led in the person's Chrome move by move. The page asks, the phone draws the question, one press of the person is one move, until the page has told its end.
// 🔒 Nothing here knows what a page asks: the question, its options and their order come with each answer of the engine (`question.mjs`).
// The state lives here, by its number, in one line of `tg_chrome_last`; the phone only draws it, so the app closed and opened again stands where the show stands.
//   part W2 (`1043/contract-sites.md`): a show may begin with what the person said beforehand (`wish`, `told`; `wish.mjs`), and while a switch of theirs allows it the ROAD goes by itself: `roadOn`, one `go` for one move, made here and not by the phone. A refusal of `go` ends the road: the question stands, and nobody sends `go` again until a press of the person was answered.
//   «Не отправлять» is heard at any moment: between two moves at once, during one (`stop`) when that one has ended; the engine is told, so the Chrome is free.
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
import { actOf, askOf, endOf, givenBy, valueOf, withGiven } from './question.mjs'
import { STILL_WAITS } from './show-words.mjs'
import { addressOf } from './site.mjs'
import { dropShow, isLive, keepGone, lastOf, showOf, swapShow } from './store.mjs'
import { whereTo } from './which.mjs'
import { dropWish, pairsOf, wholeOf, wishOf } from './wish.mjs'

/** Our own margin under the contract's minute: a signature may take five seconds. */
const LIST_IS_FRESH = 45_000
/** The contract: a move with a break may take four minutes. Longer than this nothing is waited for. */
const LONGEST = 5 * 60_000
/** An ended show is shown again for so long to somebody who comes back; then the road begins as always. */
const REMEMBERED = 10 * 60_000
/** More moves in a row than any page of ours has: a road that comes here is no road. */
const FARTHEST = 60
/** Somebody looked at the show so lately that no message of the bot is needed. */
const LOOKING = 5000
/** Of a pressed button these say nothing certain. */
const UNTOLD = [UNSURE, 'claude_silent', 'cut_short', 'show_used', 'move_old']

/** What one move is signed for, by the contract; no value — no space at the end. @param {{ do: string, show: string, move: string | number, value?: string }} act */
export const whatOf = ({ do: act, show, move, value }) => createHash('sha256').update(['chrome/show', act, show, move, ...(value === undefined ? [] : [value])].join(' ')).digest('hex')

/** `sign` — the core signs one press: the token, or a word of `words.mjs`; `off` — is «Мой браузер» off; `there` — does that address answer (`site.mjs`).
 *  `tell` — a show that began in the bot's chat stands or is over, and nobody looks at it: one message there.
 *  `over` — a show that does an action of the planner is over, whatever its end (`lib/engine/sites.mjs` siteOver): told before its line may go, and told twice it is heard once.
 *  `stands` — asked before every move of a show that does an action of the planner: null — its visit stands as it did, a day and an hour — it stands there now and the site holds nothing else, `hour` — the site holds another one, and not a move more is made.
 *  @typedef {{ over?: (show: Show) => Promise<unknown>, stands?: (show: Show) => Promise<'hour' | import('./store.mjs').Spot | null>, sql: import('./store.mjs').Sql, me: string | null, tell?: (show: Show) => Promise<unknown>, sign: (initData: string, what?: string) => Promise<{ token?: string, word?: string }>, off: () => Promise<boolean>, there?: (url: string) => Promise<boolean>, every?: number }} Io */
/** @typedef {import('./store.mjs').Show} Show */
/** @typedef {import('./neighbour.mjs').Said} Said */

/** The work of this process, by the number of the show. 🔒 One for the whole process: every door of Next has modules of its own, and a road begun by one is waited for at another. @type {Map<string, Promise<void>>} */
const running = globalThis[Symbol.for('kub97.chrome.running')] ??= new Map()
/** @param {Io} io @param {string} id @param {() => Promise<void>} work what goes before the road */
function run(io, id, work) {
  const p = work().then(() => roadOn(io, id)).catch((e) => console.error('[chrome/show]', e instanceof Error ? e.message : e)).finally(() => { if (running.get(id) === p) running.delete(id); turned(id) }).then(() => rested(io, id)).catch(() => {})
  running.set(id, p)
}
/** Who waits for the next turn of a show, and when it was looked at last. @type {Map<string, Set<() => void>>} */
const waiting = globalThis[Symbol.for('kub97.chrome.waiting')] ??= new Map()
/** @type {Map<string, number>} */
const seenAt = globalThis[Symbol.for('kub97.chrome.seenAt')] ??= new Map()
function turned(/** @type {string} */ id) { const all = waiting.get(id); waiting.delete(id); all?.forEach((go) => go()) }
const nextTurn = (/** @type {string} */ id, /** @type {number} */ ms) => new Promise((/** @type {(v?: unknown) => void} */ ok) => { const t = setTimeout(ok, ms), all = waiting.get(id) ?? new Set(); all.add(() => { clearTimeout(t); ok() }); waiting.set(id, all) })
/** Every step of a show goes by here, so whoever waits for it hears. @param {Io} io @param {Show & { raw: string } | null} was @param {Show} next */
async function swap({ sql }, was, next) { const mine = await swapShow(sql, was?.raw ?? null, next); if (mine) turned(next.id); return mine }
/** Nothing goes by itself any more: what was said is forgotten with the end, and a show of the bot is told of. @param {Io} io @param {string} id */
async function rested(io, id) {
  const s = await showOf(io.sql)
  if (!s || s.id !== id || s.phase === 'opening' || s.phase === 'moving') return
  await tellOver(io, s)
  if (s.phase === 'done' && s.wish) await dropWish(io.sql, s.wish)
  if (s.chat && !waiting.has(id) && Date.now() - (seenAt.get(id) ?? 0) > LOOKING) await io.tell?.(s)
}

/** 🔒 The planner hears of every end of a show that does its action, before the line of the show may go: what nobody told would leave its matter «предварительно» for good. @param {Io} io @param {Show | null} s */
async function tellOver(io, s) {
  if (!s?.action || !io.over || isLive(s, Date.now())) return
  await io.over(s).catch((e) => console.error('[chrome/show] the planner was not told of the end, its minute will ask:', e instanceof Error ? e.message : e))
}
/** The day and the hour that were chosen on the page, the last ones of each: of an option its `iso`, of a field what was typed. @param {import('./question.mjs').Chosen[]} chosen */
function bookedIn(chosen) {
  const said = chosen.filter((c) => !c.button && !c.passed).flatMap((c) => (c.text ? [c.text.iso ?? c.text.page] : c.answers.map((a) => a.iso ?? ''))), last = (/** @type {RegExp} */ re) => said.map((v) => re.exec(v)?.[1] ?? null).filter(Boolean).at(-1) ?? null
  return { day: last(/^(\d{4}-\d{2}-\d{2})(?:T|$)/), time: last(/^(?:\d{4}-\d{2}-\d{2}T)?(\d{2}:\d{2})(?::\d{2})?$/) }
}

/** The day and the hour the page holds by the answers given to it, the one on its way too; null — none was given. @param {Show} s @returns {import('./store.mjs').Spot} */
export function holdsOf(s) {
  const g = s.giving, last = g && !g.button ? [{ question: { page: g.question, local: null }, answers: (g.names ?? []).map(([page, iso]) => ({ page, local: null, iso })), text: g.typed ? { page: g.typed, local: null } : null, typed: g.typed !== null, passed: false, none: false, button: false }] : []
  return s.booked ?? bookedIn([...(s.ask?.chosen ?? []), ...last])
}
/** 🔒 May this show make one more move? Its visit may have been moved by the person while the page was being filled in: nothing is sent for an hour that is no longer theirs (✗ 2 January 2027: the site booked 11:30, the visit stood at 12:30). → the show as it stands now, null — it may not
 *  @param {Io} io @param {Show & { raw: string }} s */
async function mayGo(io, s) {
  const at = s.action && io.stands ? await io.stands(s) : null
  if (at === 'hour') { await holdShow(io, s.id, 'hour'); return null }
  if (!at) return s
  await step(io, s.id, 'asks', (x) => ({ ...x, seen: at }))
  const now = await showOf(io.sql)
  return now?.id === s.id && now.phase === 'asks' && now.ask?.move === s.ask?.move ? now : null
}

/** One step of a show that stands in `phase`; it may have moved meanwhile, then nothing is done. @param {Io} io @param {string} id @param {Show['phase']} phase @param {(s: Show) => Show} next */
async function step(io, id, phase, next) {
  for (let n = 0; n < 5; n++) {
    const s = await showOf(io.sql)
    if (!s || s.id !== id || s.phase !== phase) return false
    if (await swap(io, s, next(s))) return true
  }
  return false
}
/** What the agent did by itself is told at the end; where the person pressed everything nothing is kept. @param {import('./question.mjs').Chosen[] | undefined} chosen */
const didOf = (chosen) => (chosen?.some((c) => c.by) ? { did: chosen } : {})
/** Its end: of the question and the answers nothing is kept, but what was done without the person. */
const over = (/** @type {Show} */ s, /** @type {Partial<Show>} */ more) => { const { show: _, ask: __, from: ___, broke: ____, given: _____, giving: ______, told: _______, stop: ________, auto: _________, ...kept } = s; return /** @type {Show} */ ({ ...kept, word: null, after: null, ...(s.action && s.ask ? { booked: holdsOf(s) } : {}), ...more, ended: Date.now() }) }
/** The engine has answered: the page asks on, or has told its end. */
function answered(/** @type {Show} */ s, /** @type {Record<string, any>} */ answer) {
  const end = endOf(answer), pressedBy = (/** @type {import('./question.mjs').Broke | null} */ b) => s.pressed === true || (s.act === 'press' && !(b && b.back === null)) // a break that was not mended in time: that move was not made
  const { giving, auto: _, ...rest } = s, all = (/** @type {import('./question.mjs').Broke | null} */ b) => [...(s.given ?? []), ...(giving && !(b && b.back === null) ? [giving] : [])]
  if (end) { const { chosen, ...told } = end, whole = withGiven(chosen, all(end.broke)).chosen; return over(s, { phase: 'done', pressed: pressedBy(end.broke), ...told, ...didOf(whole), ...(s.action ? { booked: bookedIn(whole) } : {}) }) }
  const { ask, show, until, broke } = /** @type {NonNullable<ReturnType<typeof askOf>>} */ (askOf(answer)), { chosen, given } = withGiven(ask.chosen, all(broke))
  // «Не отправлять» was pressed while this move was being made
  if (s.stop) return over(s, { phase: 'done', outcome: 'held', until, pressed: pressedBy(broke), ...didOf(chosen) })
  return { ...rest, phase: /** @type {const} */ ('asks'), show, until, ask: { ...ask, chosen }, given, broke, from: s.number, pressed: pressedBy(broke), word: null, after: null }
}

/** A question whose time is over keeps nothing of what was answered, whether anybody looks or not. @param {Io} io @param {string} id */
const forget = (io, id) => step(io, id, 'asks', (s) => { const { ask: _, given: __, broke: ___, told: ____, ...kept } = s; return isLive(s, Date.now()) ? s : kept })
async function waitOver(/** @type {Io} */ io, /** @type {string} */ id) {
  const s = await showOf(io.sql)
  if (s?.id === id && s.phase === 'asks') setTimeout(() => { forget(io, id).then(() => showOf(io.sql)).then((x) => (x?.id === id ? tellOver(io, x) : undefined)).catch(() => {}) }, Math.max(0, (s.until ?? 0) - Date.now()) + 500).unref?.()
}

/** The engine is told that the page is left alone: then the Chrome is free. Nobody heard it — it is free when the time of the question is over. @param {Io} io @param {string} id @param {string | undefined} show */
async function letGo(io, id, show) {
  if (!show) return
  const number = newNumber('e'), said = await toTheEnd(io, await askShow(number, { do: 'stop', show }, { me: io.me }, 20), number, LONGEST)
  if (said?.state === 'done') await step(io, id, 'done', (s) => ({ ...s, until: Math.min(s.until ?? 0, Date.now()) }))
}
/** Was it stopped while the engine worked? @param {Io} io @param {string} id @param {string | undefined} show */
async function stopped(io, id, show) { const s = await showOf(io.sql); if (s?.id === id && s.phase === 'done' && s.outcome === 'held') await letGo(io, id, show) }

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
    if ((s.act === 'press' && UNTOLD.includes(word)) || (word === 'show_used' && s.pressed)) return over(s, { phase: 'done', outcome: 'unknown', said: null, ...didOf(s.ask?.chosen) })
    if (s.stop && STILL_WAITS.includes(word)) return over(s, { phase: 'done', outcome: 'held', ...didOf(s.ask?.chosen) })
    // gone because its minutes are over: it is late, and that is what is said
    if (STILL_WAITS.includes(word) || (word === 'show_gone' && !isLive({ ...s, phase: 'asks' }, Date.now()))) {
      const { giving: _, auto: __, ...rest } = s
      // a `go` that was refused is never sent again by itself; a switch turned off in between is no trouble, the question is simply the person's
      return { ...rest, ...(s.auto && s.ask ? { ask: { ...s.ask, goOn: null } } : {}), phase: 'asks', word: word === 'press_needed' ? null : word, after }
    }
    return over(s, { phase: 'refused', word, after })
  })
}

/** What was said beforehand, as the engine takes it. @param {Show} s */
const saidTo = (s) => (s.told?.length ? { said: s.told.map((p) => { const { about, words, iso } = wholeOf(s.wish, p); return { about, words, ...(iso ? { iso } : {}) } }) } : {})
/** @param {Io} io @param {Show} show @param {string | null} initData null — nobody pressed here: the switch «Проходить шаги самому» opens it, and the engine looks at that switch itself */
async function openWork(io, show, initData) {
  const { id, number, page, tongue } = show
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
  const input = { do: 'open', chrome, url: await url, lang: tongue, ...saidTo(show) }, press = initData === null ? null : await io.sign(initData)
  if (press && !press.token) { await no(press.word ?? 'no_press'); return }
  const said = await toTheEnd(io, await askShow(number, { ...input, ...(press ? { press: press.token } : {}) }, { me: io.me }), number, LONGEST)
  // no screen calls a Chrome connected that has just not answered
  if (said?.state === 'refused' && said.word === 'chrome_gone') await keepGone(io.sql, chrome)
  await opened(io, id, said)
  await stopped(io, id, said?.state === 'done' ? said.answer.show : undefined)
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
  await stopped(io, s.id, show)
  await waitOver(io, s.id)
}
/** The pair that answers the question which stands. @param {Show} s */
const pairOf = (s) => { const p = s.ask?.said ? s.told?.[s.ask.said.at] : null; return p ? wholeOf(s.wish, p) : null }
/** 🔒 The road that goes by itself: one `go` for one move, as long as the engine says by which switch it would go (`goOn`). It ends at a question of the person, at the end of the page, at «Не отправлять», at «Мой браузер» turned off and at any refusal. @param {Io} io @param {string} id */
async function roadOn(io, id) {
  for (let n = 0; n < FARTHEST; n++) {
    const was = await showOf(io.sql)
    if (!was || was.id !== id || was.phase !== 'asks' || !was.ask?.goOn || !isLive(was, Date.now())) return
    // «Мой браузер» is off: the question is the person's from here on
    if (await io.off()) { await step(io, id, 'asks', (x) => (x.ask ? { ...x, ask: { ...x.ask, goOn: null } } : x)); return }
    const s = await mayGo(io, was)
    if (!s?.ask) return
    const act = actOf(s.ask, { do: s.ask.said ? 'said' : 'press' }, pairOf(s)), sends = !s.ask.said, number = newNumber(sends ? 's' : 'm'), show = s.show ?? ''
    if (!await swap(io, s, { ...s, phase: 'moving', auto: true, act: sends ? 'press' : act?.do ?? 'pick', giving: (act && givenBy(s.ask, act)) ?? undefined, number, sends: [...s.sends, number], since: Date.now(), broke: null, word: null, after: null })) continue
    const said = await toTheEnd(io, await askShow(number, { do: 'go', show, move: s.ask.move }, { me: io.me }), number, LONGEST)
    if (said?.state === 'refused' && said.word === 'chrome_gone') await keepGone(io.sql, (await lastOf(io.sql)).mine?.chrome ?? '')
    await moved(io, id, said)
    await stopped(io, id, show)
    await waitOver(io, id)
  }
}

/** The show begins. One that goes on is not begun a second time: it is the one that is shown. `wish` — what was said beforehand; `auto` — the switch «Проходить шаги самому» is on, so the phone shows a road from the first moment; `chat` — of the bot, told when it stands.
 *  @param {Io} io @param {{ id: string, page: import('./site.mjs').Page, tongue: string, initData: string | null, wish?: import('./wish.mjs').Wish | null, auto?: boolean, chat?: string | null }} press @returns {Promise<'off' | null>} */
export async function beginShow(io, { id, page, tongue, initData, wish = null, auto = false, chat = null }) {
  // an ended show may be written once more at this very moment (the engine has just let the Chrome go): then it is read again
  for (let n = 0; n < 5; n++) {
    const was = await showOf(io.sql), now = Date.now()
    if (was && (was.id === id || isLive(was, now))) return null
    if (await io.off()) return 'off'
    await tellOver(io, was)
    const number = newNumber('o'), show = /** @type {Show} */ ({ v: 2, id, page, tongue, phase: 'opening', number, sends: [number], since: now, ...(wish ? { wish: wish.id, told: pairsOf(wish) } : {}), ...(auto ? { auto } : {}), ...(chat ? { chat } : {}), ...(wish?.action ? { action: wish.action } : {}), ...(wish?.stood ? { stood: wish.stood } : {}) })
    if (await swap(io, was, show)) { run(io, id, () => openWork(io, show, initData)); return null }
  }
  return null
}
/** One press of the person. @param {Io} io @param {{ id: string, move: unknown, initData: string, do?: unknown, options?: unknown, value?: unknown }} press `move` — the question it answers @returns {Promise<'off' | 'bad' | null>} null — it goes, or the page has gone on since */
export async function moveShow(io, { id, move, initData, ...body }) {
  const was = await showOf(io.sql)
  if (!was?.ask || was.id !== id || was.phase !== 'asks' || !isLive(was, Date.now()) || String(move) !== String(was.ask.move)) return null
  const act = actOf(was.ask, body, pairOf(was))
  if (!act) return 'bad'
  if (await io.off()) return 'off'
  const s = await mayGo(io, was)
  if (!s?.ask) return null
  const number = newNumber(act.do === 'press' ? 's' : 'm'), giving = givenBy(s.ask, act) ?? undefined
  if (await swap(io, s, { ...s, phase: 'moving', act: act.do, giving, number, sends: [...s.sends, number], since: Date.now(), broke: null, word: null, after: null })) run(io, id, () => moveWork(io, s, number, act, initData))
  return null
}
/** «Не отправлять»: nothing more is pressed, and the show is over for the person. A move that is on its way is not called back: the show ends when it has. `why` — not the person held it. @param {Io} io @param {string} id @param {'hour' | null} [why] */
export async function holdShow(io, id, why = null) {
  const by = why ? { why } : {}
  for (let n = 0; n < 10; n++) {
    const s = await showOf(io.sql)
    if (!s || s.id !== id || s.stop || !isLive(s, Date.now())) return
    if (s.phase !== 'asks') { if (await swap(io, s, { ...s, ...by, stop: true })) return; continue }
    if (await swap(io, s, over(s, { phase: 'done', outcome: 'held', ...by, ...didOf(s.ask?.chosen) }))) { void letGo(io, id, s.show).then(() => rested(io, id)).catch(() => {}); return }
  }
}
/** «Готово», «Не сейчас»: an ended show is forgotten, one that goes on stays. @param {Io} io @param {string} id */
export async function endShow(io, id) { const s = await showOf(io.sql); if (s?.id === id && !isLive(s, Date.now())) { seenAt.delete(id); await tellOver(io, s); await dropShow(io.sql, s.raw) } }
/** How it stands at this moment, for the planner's own look at its action: one nobody works at after a restart is taken up first. Nobody is counted as looking at it. @param {Io} io */
export async function standOf(io) { await takeUp(io); return showOf(io.sql) }

/** A show nobody in this process works at: the server was started again. Looked up once by its number. @param {Io} io */
async function takeUp(io) {
  const s = await showOf(io.sql)
  // one of the older way, filled in by two presses: its engine is gone
  if (s && s.v !== 2) { await dropShow(io.sql, s.raw); return }
  if (!s || running.has(s.id)) return
  if (s.phase === 'asks' && s.ask?.goOn) goOnAlone(io, s.id)
  if (s.phase !== 'opening' && s.phase !== 'moving') return
  const said = await askLook(s.number, { me: io.me }), nobody = said.state === 'working' || (said.state === 'refused' && said.word === 'silent')
  if (nobody && Date.now() - s.since < LONGEST) return
  await (s.phase === 'opening' ? opened : moved)(io, s.id, nobody ? null : said)
  await stopped(io, s.id, s.phase === 'opening' && said.state === 'done' ? said.answer.show : s.show)
  goOnAlone(io, s.id)
}
/** A road whose server was started again goes on from where it stood. @param {Io} io @param {string} id */
const goOnAlone = (io, id) => { if (!running.has(id)) run(io, id, async () => {}) }
/** The road goes by itself at this moment: between two moves too. @param {Show} s */
export const goesItself = (s) => (s.auto === true && (s.phase === 'moving' || s.phase === 'opening')) || (s.phase === 'asks' && Boolean(s.ask?.goOn) && running.has(s.id))
/** One turn of a show, for whoever asks for the next. @param {Show} s */
const turnOf = (s) => `${s.sends.length}-${goesItself(s) ? 'road' : s.phase}-${s.stop ? 1 : 0}`
/** How the show stands now, as the phone may know it; null — none. `hold` — wait for its step to end, ms at most; of a road that goes by itself — for its next turn after `at`. @param {Io} io @param {number} [hold] @param {string | null} [at] */
export async function seeShow(io, hold = 0, at = null) {
  await takeUp(io)
  let s = await showOf(io.sql)
  for (const end = Date.now() + hold; s && running.has(s.id) && (goesItself(s) ? turnOf(s) === at : s.phase === 'opening' || s.phase === 'moving') && Date.now() < end;) { await nextTurn(s.id, end - Date.now()); seenAt.set(s.id, Date.now()); s = await showOf(io.sql) }
  const now = Date.now()
  if (s) seenAt.set(s.id, now)
  if (!s) return null
  const late = s.phase === 'asks' && !isLive(s, now), ended = late ? s.until ?? now : s.ended
  if (ended !== undefined && now - ended > REMEMBERED) { await tellOver(io, s); await dropShow(io.sql, s.raw); return null }
  if (late && s.ask) await forget(io, s.id)
  const road = goesItself(s), pair = s.phase === 'asks' && s.ask?.said && !s.ask.said.options ? s.told?.[s.ask.said.at] : null
  return {
    auto: road, stopping: s.stop === true, turn: turnOf(s), wish: s.wish ?? null, did: s.did ?? null, /** what was said of a field, an address masked */ mark: pair ? { value: pair.mail ? null : valueOf(pair, s.ask?.field ?? null), words: pair.words } : null,
    id: s.id, page: s.page, tongue: s.tongue, phase: late ? /** @type {const} */ ('late') : road && s.phase === 'asks' ? /** @type {const} */ ('moving') : s.phase, now, until: s.until ?? null, ask: late ? null : s.ask ?? null, act: s.act ?? null, broke: late ? null : s.broke ?? null, pressed: s.pressed === true,
    outcome: s.outcome ?? null, said: s.said ?? null, word: s.word ?? null, after: s.after ? Math.max(0, Math.ceil(s.after - (now - (ended ?? now)) / 1000)) : null,
  }
}
