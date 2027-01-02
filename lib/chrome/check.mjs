// ONE CHECK OF THE BROWSER AT A TIME FOR THE WHOLE HQ (core step 1043, order T; the architect, 1 January 2027, 6703, 6709). A check is one `chrome/list`: it opens nothing. It stands as one line of `tg_chrome_last` with its number, so a second window, a second press,
// a reload, the road and a show join the one that runs, and two of them never stand side by side (✗ that day two ran together, 52 and 73 seconds).
//   beginCheck — begins it, or names the one that runs, or says why not · waitCheck — held until it has ended · listNow — begun or joined, to its end
//   beginOpen · endOpen — the same for a page being opened in their Chrome: while it goes on, nobody asks for a list, and a second press of the same key gets the same tab
// 🔒 It goes on behind the request: the phone may sleep or leave. A server started again knows no such work and looks it up by the number that was kept before it was asked.
// 🔒 It always ends: the door of that element is held 100 seconds, then it is looked up, and at two minutes nobody waits any longer — what came of it is «no answer», never «not connected».
// 🔒 A check by itself (`auto`) is made only when the app is opened or come back to: no timer stands here or in the phone. What holds it back — `holdsBack` of `home.mjs`, one rule for the phone and for this door.
import { takeOldChoice } from './computers.mjs'
import { holdsBack } from './home.mjs'
import { askList, askLook, toTheEnd } from './neighbour.mjs'
import { roomCame } from './room.mjs'
import { CHECK_LONGEST, checkRuns, keepList, keepOut, lastOf, openRuns, rowOf, swapRow } from './store.mjs'

/** @typedef {{ sql: import('./store.mjs').Sql, me: string | null, off: () => Promise<boolean>, every?: number, dir?: string }} Io `off` — is «Мой браузер» off; `dir` — this element's folder (`room.mjs`) */
/** @typedef {import('./neighbour.mjs').Said} Said */

/** The work of this process, by the number of the check. @type {Map<string, Promise<void>>} */
const running = new Map()
/** A number nobody knows yet may still be on its way there. */
const ON_ITS_WAY = 15_000

/** The check has its end; written once, whoever brings it. @param {Io} io @param {string} number @param {Said | null} said null — waited for too long */
async function end({ sql, dir }, number, said) {
  const c = await rowOf(sql, 'check')
  if (!c || c.number !== number || c.ended) return
  const now = Date.now(), refused = said?.state === 'refused' ? said : null, out = refused?.word === 'not_signed_in'
  // the answer first: whoever sees the end finds it
  if (said?.state === 'done') { await keepList(sql, number, said.answer, now); await takeOldChoice(sql, now); await roomCame({ sql, dir }, 'list') }
  if (out) await keepOut(sql, number, now)
  await swapRow(sql, 'check', number, c.raw, { number, since: c.since, ended: now, word: said?.state === 'done' || out ? null : refused?.word ?? 'claude_silent', after: refused?.after ?? null }, now)
}

/** @param {Io} io @param {{ number: string, auto?: boolean }} how `auto` — nobody pressed, the app was opened @returns {Promise<{ number: string, held?: undefined } | { held: 'off' | 'fresh' | 'busy' | 'plan' }>} */
export async function beginCheck(io, { number, auto = false }) {
  for (let n = 0; n < 5; n++) {
    const now = Date.now(), c = await rowOf(io.sql, 'check')
    if (checkRuns(c, now)) return { number: c.number }
    const last = await lastOf(io.sql, now), held = auto ? holdsBack(last, await io.off()) : last.busy ? 'busy' : null
    if (held && held !== 'runs') return { held }
    if (await swapRow(io.sql, 'check', number, c?.raw ?? null, { number, since: now }, now)) { run(io, number); return { number } }
  }
  return { held: 'busy' }
}
/** @param {Io} io @param {string} number */
function run(io, number) {
  const from = Date.now(), work = async () => { const first = await askList(number, { me: io.me }); await end(io, number, await toTheEnd(io, first, number, CHECK_LONGEST - (Date.now() - from))) }
  const p = work().catch((e) => { console.error('[chrome/check]', e instanceof Error ? e.message : e); return end(io, number, { state: 'refused', word: 'broken', after: null }).catch(() => {}) }).finally(() => running.delete(number))
  running.set(number, p)
}

/** Nobody in this process works at it, or somebody asks by its number: one look. @param {Io} io @param {string} number */
export async function lookCheck(io, number) {
  const c = await rowOf(io.sql, 'check')
  if (!c || c.number !== number || !checkRuns(c, Date.now())) return
  const said = await askLook(number, { me: io.me })
  if (said.state === 'working' || (said.state === 'refused' && said.word === 'silent' && Date.now() - c.since < (running.has(number) ? CHECK_LONGEST : ON_ITS_WAY))) return
  await end(io, number, said)
}
/** Held until the check that runs has ended, `hold` ms at most. @param {Io} io @param {number} hold */
export async function waitCheck(io, hold) {
  const c = await rowOf(io.sql, 'check')
  if (!checkRuns(c, Date.now())) return
  const work = running.get(c.number)
  if (!work) return lookCheck(io, c.number)
  await new Promise((ok) => { const t = setTimeout(ok, hold); work.then(() => { clearTimeout(t); ok(undefined) }) })
}
/** How that check has ended; `working` — it has not. Another number is not known here. @param {Io} io @param {string} number @returns {Promise<{ state: 'working' } | { state: 'done' } | { state: 'refused', word: string, after: number | null } | null>} */
export async function endOfCheck({ sql }, number) {
  const c = await rowOf(sql, 'check')
  if (c?.number !== number) return null
  if (checkRuns(c, Date.now())) return { state: 'working' }
  return !c.ended ? { state: 'refused', word: 'claude_silent', after: null } : c.word ? { state: 'refused', word: c.word, after: c.after } : (await lastOf(sql)).out ? { state: 'refused', word: 'not_signed_in', after: null } : { state: 'done' }
}
/** A list of this minute for a show, which holds the Chrome itself: joined when one runs, else asked; to its end. @param {Io} io @param {string} number @returns {Promise<{ word: string, after: number | null } | null>} null — it has come */
export async function listNow(io, number) {
  let c = await rowOf(io.sql, 'check'), mine = number
  if (checkRuns(c, Date.now())) mine = c.number
  else if (await swapRow(io.sql, 'check', number, c?.raw ?? null, { number, since: Date.now() })) run(io, number)
  else { c = await rowOf(io.sql, 'check'); mine = c?.number ?? number }
  for (;;) {
    await waitCheck(io, CHECK_LONGEST)
    const e = await endOfCheck(io, mine)
    if (e?.state !== 'working') return e?.state === 'refused' ? { word: e.word, after: e.after } : null
    await new Promise((ok) => setTimeout(ok, io.every ?? 3000))
  }
}

/** One page being opened; `page` — `house` or `hq`, never an address. The same page in the same Chrome is joined: one press, one tab. @param {Io} io @param {{ number: string, chrome: string, page: string }} what @returns {Promise<{ number: string, joined: boolean } | null>} null — another page is being opened */
export async function beginOpen({ sql }, { number, chrome, page }) {
  const now = Date.now(), o = await rowOf(sql, 'opening')
  if (!openRuns(o, now) && (await swapRow(sql, 'opening', number, o?.raw ?? null, { number, chrome, page, since: now }, now))) return { number, joined: false }
  const other = openRuns(o, now) ? o : await rowOf(sql, 'opening')
  return other?.chrome === chrome && other.page === page ? { number: other.number, joined: true } : null
}
/** @param {import('./store.mjs').Sql} sql @param {string} number @returns {Promise<string | null>} in which Chrome it was */
export async function endOpen(sql, number) {
  const o = await rowOf(sql, 'opening')
  if (o?.number !== number) return null
  if (!o.ended) await swapRow(sql, 'opening', number, o.raw, { ...o, ended: Date.now() })
  return o.chrome
}
/** Is this opening so young that its number may not be known there yet? It is signed first. @param {import('./store.mjs').Sql} sql @param {string} number */
export async function isOnItsWay(sql, number) { const o = await rowOf(sql, 'opening'); return o?.number === number && !o.ended && Date.now() - o.since < ON_ITS_WAY }
