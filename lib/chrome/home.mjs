// HOW THE PERSON'S BROWSER STANDS, one word for every screen (core steps 1042, 1043), pure: the card of the home, the line of «Работа в браузере» and the row of «Настройки» all ask `stateOf` and nobody else, so they can never differ
// (the architect, 1 January 2027, Telegram 6670: the home had hidden the plate while «Работа в браузере» said «Не подключён», each by another element's answer).
// `last` — what we know without asking (`browser/api/chrome?last=1`), `gate` — what the element that gives `browser-gate` says. 🔒 Of the older element the switch alone is read here, never its `ready` nor its `reason`.
// 🔒 The switch «Мой браузер» is our own record (`last.allowed`) wherever somebody gives `chrome-open`: it turns both ways at once, the older element is told and its refusal changes nothing (1043: while it said «choose», a switch turned off
//    could not be turned on again). Until the person has moved it here, the older element's word holds (`isOff`).
//   off — the switch is off and somebody has looked at the browser at least once (`checkedAt`; a switch nobody ever touched reads «off» too, and that person needs the way to Chrome, 1043). It is their own word and no trouble, so it
//         comes before the rest, a node nobody is signed in to Claude on too: what a person has turned off has a door on the home (the architect, 26 December)
//   checking — the browser is being asked this minute, or the app was opened and is about to ask (1043, order T; the architect, 6709): no state stands before the answer, an old one is never shown as a new one
//   out — nobody is signed in to Claude on the node · on — the Chrome they have chosen was in the last list · none — the list was empty or nobody ever asked
//   others — the chosen one was not there, or none was ever chosen, and other Chromes are (part V, C): «Не подключён. Откройте Chrome» would be untrue, the person chooses among them
//   unknown — asked, and no answer came · busy — a show or an opening holds the Chrome · plan — the limit is nearly spent, so nobody asks without a press, or spent, then it is asked anew on the next opening: these three are calm, they say the last hour that is known and claim nothing
//   former — nobody on the node gives `chrome-open`: the screens of the older element, as they were · null — not known yet
import { whereTo } from './which.mjs'

/** @typedef {'off' | 'checking' | 'out' | 'on' | 'others' | 'none' | 'unknown' | 'busy' | 'plan' | 'former'} BrowserIs */
/** @typedef {import('./road.mjs').Limit} Limit */
/** @typedef {{ runs: true, ran: number } | { runs: false, word: string, after: number | null, at: number }} Check */
/** @typedef {{ now?: number, here?: boolean, out: boolean, outAt?: number | null, allowed?: boolean | null, list?: { at: number, limit?: Limit | null, chromes?: string[] } | null, mine: { on: boolean } | null, check?: Check | null, busy?: boolean }} Known */

/** So long an answer is shown as it is: a walk between two screens asks nobody again. */
export const FRESH_FOR = 60_000
export const ALMOST = 95
/** What is known of the limit at this instant: a window that has begun anew says nothing. @param {Limit | null | undefined} limit @param {number} now */
export const liveLimit = (limit, now) => (limit && Date.parse(limit.resetsAt) > now ? limit : null)

/** Is «Мой браузер» off? Then neither `chrome/open` nor `chrome/show` is called. @param {boolean | null | undefined} allowed our own record @param {{ here: boolean, allowed?: boolean, checkedAt?: number | null } | null | undefined} gate */
export const isOff = (allowed, gate) => (typeof allowed === 'boolean' ? !allowed : Boolean(gate?.here && gate.allowed === false && gate.checkedAt))

const answeredAt = (/** @type {Known} */ l) => Math.max(l.list?.at ?? 0, l.outAt ?? 0)
/** Is the last answer less than a minute old, by the server's own moment? @param {Known} last */
export const isFresh = (last) => { const age = (last.now ?? 0) - answeredAt(last); return age >= 0 && age < FRESH_FOR }
/** Was the last question without an answer asked less than a minute ago? By the server's own moments. @param {Known} last */
export const askedNow = (last) => Boolean(last.check && !last.check.runs && (last.now ?? 0) - last.check.at < FRESH_FOR)
/** A spent limit holds for a minute alone, never until the hour it named (1043, 17): the account may be another one by now. It is newer than the per cent of the last answer, so that one holds nothing any more. */
const nearlySpent = (/** @type {Known} */ l) => (l.check && !l.check.runs && l.check.word === 'plan_limit' ? askedNow(l) : (liveLimit(l.list?.limit, l.now ?? 0)?.used ?? 0) >= ALMOST)

/** Why nobody is asked by itself when the app is opened; null — it is asked. @param {Known} last @param {boolean} off @returns {'runs' | 'off' | 'fresh' | 'busy' | 'plan' | null} */
export function holdsBack(last, off) {
  if (last.check?.runs) return 'runs'
  if (off) return 'off'
  if (isFresh(last)) return 'fresh'
  return last.busy ? 'busy' : nearlySpent(last) ? 'plan' : null
}

/** @param {Known | null} last @param {{ here: boolean, allowed?: boolean, checkedAt?: number | null } | null | undefined} gate undefined — not answered yet, null — silent: nothing is claimed of the switch
 *  @param {{ asking?: boolean, lost?: boolean }} [how] `asking` — the app was opened or «Проверить сейчас» pressed, and the answer is not here yet; `lost` — our own door did not answer
 *  @returns {BrowserIs | null} */
export function stateOf(last, gate, { asking = false, lost = false } = {}) {
  if (!last) return asking ? 'checking' : lost ? 'unknown' : null
  if (last.here === false) return 'former'
  if (isOff(last.allowed, gate)) return 'off'
  if (asking || last.check?.runs) return 'checking'
  if (gate === undefined && typeof last.allowed !== 'boolean') return null
  // a check newer than what is known brought no answer: then «nobody is signed in» is an old answer too
  if (lost) return 'unknown'
  if (last.check && !last.check.runs) return last.check.word === 'chair_taken' ? 'busy' : last.check.word === 'plan_limit' ? 'plan' : 'unknown'
  if (last.out) return 'out'
  const held = holdsBack(last, false)
  return held === 'busy' || held === 'plan' ? held : /** @type {const} */ ({ mine: 'on', others: 'others', none: 'none' })[whereTo(last)]
}
