// THE ONE ROAD THAT CONNECTS THE PERSON'S CHROME (core step 1042, plan 12), pure: which screen stands, which keys it has, where each leads, and what an answer of `chrome/list` or
// `chrome/open` makes of it. It knows no words and asks nobody. Always from the welcome, for everybody; no step is skipped by a guess and nothing is ticked beforehand.
// Which computer the page opens on is no screen of this road: `pick` holds the piece every opening has (`_tools/tool-computer-pick`, part V of 1043).
// The one exception: a spent limit stops the road, and it goes on from the step it stopped at (`spentAt`).

import { ALMOST, askedNow, holdsBack, isOff, liveLimit } from './home.mjs'

/** The page of the extension in the store. */
export const STORE = 'https://chromewebstore.google.com/detail/claude/fcoeoabgfenejglbffodgkkbkcdhcgfn'

/** @typedef {'welcome' | 'why1' | 'why2' | 'why3' | 'almost' | 'spent' | 'account' | 'avatar' | 'here' | 'into' | 'menu' | 'create' | 'mail' | 'ext' | 'dots' | 'store' | 'search' | 'install' | 'confirm' | 'authorize' | 'before' | 'next' | 'go' | 'hello' | 'limit' | 'ready' | 'pick' | 'self' | 'done' | 'show'} Screen */
/** @typedef {'start' | 'why' | 'further' | 'goOn' | 'remind' | 'did' | 'unclear' | 'got' | 'notGot' | 'there' | 'inList' | 'absent' | 'right' | 'other' | 'chat' | 'asks' | 'none' | 'link' | 'copy' | 'answered' | 'says' | 'open' | 'recheck' | 'home'} Key */
/** What the window does after a press: `begin`, `look`, `whose` — the list is asked (`begin` may use a fresh answer);
 *  `remind` — an entry of the calendar; `link`, `copy` — the address of the extension; `self` — the switch is kept; `recheck` — is there room again; `home` — out of the window.
 *  @typedef {'begin' | 'look' | 'whose' | 'recheck' | 'remind' | 'link' | 'copy' | 'self' | 'home'} Act */
/** What is told besides the screen. `without` — the browser cannot be led without it · `elsewhere` — the page opens on another computer · `foreign` — Claude answered there under another subscription.
 *  @typedef {'without' | 'elsewhere' | 'foreign'} Told */
/** The limit, as `chrome/list` tells it. @typedef {{ used: number, resetsAt: string, window: 'five_hour' | 'seven_day' }} Limit */
/** `again` — hello was answered and no Chrome is seen: 64 is shown once more, and its «Дальше» asks whether the account is here.
 *  `other` — a name of the list was tried and its mail was not the one: from then on they may say that none is left. `spentAt` — where the limit stopped the road; `until` — when it begins anew, ms, null — nobody knows; `began` — the per cent at the start.
 *  `show` — the node gives `chrome/show`: the road ends with a show (1043, `show.mjs`) in the place of 73.
 *  @typedef {{ at: Screen, show?: boolean, again?: boolean, other?: boolean, spentAt?: Screen, until?: number | null, began?: number | null, limit?: Limit | null }} Place */

/** @type {Partial<Record<Screen, Screen>>} the pictures walked one by one */
const FURTHER = { why1: 'why2', why2: 'why3', avatar: 'here', menu: 'create', create: 'mail', dots: 'store', store: 'search', search: 'install', install: 'confirm', confirm: 'authorize', authorize: 'before', before: 'next', next: 'go', go: 'hello', limit: 'here' }
/** The keys of a screen, in their order; the main one is the first, or the one named in `MAIN`. @type {Record<Screen, Key[]>} */
export const KEYS = {
  welcome: ['start', 'why'], why1: ['further', 'start'], why2: ['further', 'start'], why3: ['start'], almost: ['goOn', 'remind'], spent: ['recheck', 'remind'],
  account: ['did', 'unclear'], avatar: ['further', 'got'], here: ['there', 'inList', 'absent'], into: ['right', 'other'], menu: ['further', 'got'], create: ['further', 'got'], mail: ['got', 'notGot'],
  ext: ['chat', 'asks', 'none'], dots: ['further', 'link', 'copy'], store: ['further'], search: ['further'], install: ['further'], confirm: ['further'], authorize: ['further'], before: ['further'], next: ['further'], go: ['further'],
  hello: ['answered', 'says'], limit: ['further'], ready: ['open'], pick: [], self: ['further'], done: ['home'], show: [], // the choice of the computer and the show have screens and keys of their own
}
/** @type {Partial<Record<Screen, Key>>} */
export const MAIN = { here: 'inList' }
/** A spent limit whose end nobody named offers no reminder: there is no hour to remind at. After the first name that was not the one, «Его нет» joins: how many names their list holds, only they see. @param {Place} p @returns {Key[]} */
export const keysOf = (p) => (p.at === 'spent' && !p.until ? ['recheck', 'home'] : p.at === 'into' && p.other ? [...KEYS.into, 'absent'] : KEYS[p.at])

const go = (/** @type {Place} */ p, /** @type {Screen} */ at, more = {}) => ({ ...p, at, ...more })

/** One press. @param {Place} p @param {Key} key @returns {{ place: Place, act?: Act, told?: Told }} */
export function press(p, key) {
  if (key === 'start') return { place: p, act: 'begin' }
  if (key === 'why') return { place: go(p, 'why1') }
  if (key === 'goOn') return { place: go(p, 'account') }
  if (key === 'did') return { place: go(p, 'ext') }
  if (key === 'unclear') return { place: go(p, 'avatar') }
  if (key === 'got') return { place: go(p, 'ext') }
  if (key === 'notGot') return { place: go(p, 'avatar'), told: 'without' }
  // is the account among the profiles of this Chrome: open already, a name in the list (its mail is seen only after the switch), or none
  if (key === 'there' || key === 'right') return { place: go(p, 'ext') }
  if (key === 'inList') return { place: go(p, 'into', { other: false }) }
  if (key === 'other') return { place: go(p, 'into', { other: true }) }
  if (key === 'absent') return { place: go(p, 'menu') }
  if (key === 'chat') return { place: go(p, 'hello') }
  if (key === 'asks') return { place: go(p, 'authorize') }
  if (key === 'none') return { place: go(p, 'dots') }
  if (key === 'answered') return { place: p, act: 'look' }
  if (key === 'says') return { place: p, act: 'whose' }
  // on which computer: the piece every opening has (1043, part V); it asks, opens and waits for the press made there
  if (key === 'open') return { place: go(p, 'pick') }
  if (key === 'link' || key === 'copy' || key === 'home' || key === 'remind' || key === 'recheck') return { place: p, act: key }
  if (p.at === 'self') return { place: go(p, p.show ? 'show' : 'done'), act: 'self' }
  // the mail was wrong: first is their account among the profiles here (1043, part W), from 69 too; whichever profile it is, 58 asks how the extension stands in it
  if (p.at === 'authorize' && p.again) return { place: go(p, 'here', { again: false }) }
  return { place: go(p, FURTHER[p.at] ?? p.at) }
}

/** @typedef {{ ok: true, chromes: string[], limit: Limit | null } | { ok: false, error: string, after?: number | null }} List */
/** The refusals that end the road before its first step: nobody here can cure them by pressing on. */
const SHUT = ['not_signed_in', 'no_claude', 'app_foreign', 'asker_unknown', 'none']
/** `spent` — 53, kept with the step and the per cent of the start. @param {Place} p @param {number | null | undefined} after seconds @param {number} now */
const spent = (p, after, now) => go(p, 'spent', { spentAt: p.at, until: after ? Math.round(now + after * 1000) : null })

/** The list has answered «Начать подключение». `line` — its refusal is to be said. @param {Place} p @param {List} a @param {number} now @returns {{ place: Place, line?: boolean }} */
export function begun(p, a, now) {
  if (!a.ok) return a.error === 'plan_limit' ? { place: spent({ ...p, began: null }, a.after, now) } : SHUT.includes(a.error) ? { place: p, line: true } : { place: go(p, 'account', { began: null, limit: null }) }
  const limit = liveLimit(a.limit, now)
  return { place: go(p, limit && limit.used >= ALMOST ? 'almost' : 'account', { limit, began: limit?.used ?? null, again: false }) }
}
/** …and «Ответил». @param {Place} p @param {List} a @param {number} now @returns {{ place: Place, line?: boolean, told?: Told }} */
export function looked(p, a, now) {
  if (!a.ok) return a.error === 'plan_limit' ? { place: spent(p, a.after, now) } : { place: p, line: true }
  return a.chromes.length ? { place: go(p, 'ready', { again: false }) } : { place: go(p, 'authorize', { again: true }), told: 'foreign' }
}
/** …and «Пишет про лимит»: the node's own limit is spent — 53, else it is another subscription — 69. @param {Place} p @param {List} a @param {number} now @returns {{ place: Place }} */
export const whose = (p, a, now) => ({ place: !a.ok && a.error === 'plan_limit' ? spent(p, a.after, now) : go(p, 'limit', { again: false }) })
/** Is the node's own limit surely not spent, without asking? @param {Limit | null | undefined} limit @param {number} now */
export const enough = (limit, now) => { const l = liveLimit(limit, now); return Boolean(l && l.used < ALMOST) }

/** «Управлять этим компьютером» was pressed there. @param {Place} p @returns {Place} */
export const picked = (p) => go(p, 'self')
/** No computer is left to open it on: it opens on one they do not sit at, and the road begins at theirs. @param {Place} p @returns {{ place: Place, told: Told }} */
export const nowhere = (p) => ({ place: go(p, 'account'), told: 'elsewhere' })
/** The limit ended the opening. @param {Place} p @param {number | null | undefined} after seconds @param {number} now @returns {Place} */
export const cutShort = (p, after, now) => spent(go(p, 'ready'), after, now)

/** The person came back to a road a spent limit had stopped: until it begins anew — 53, after it — the very step. Its Chromes are asked anew, so a road stopped at 70 goes on from hello.
 *  @param {{ at?: string, until?: number | null, began?: number | null } | null | undefined} kept @param {number} now @returns {Place} */
export function returned(kept, now) {
  const at = /** @type {Screen} */ (kept?.at === 'ready' || kept?.at === 'pick' ? 'hello' : kept?.at)
  if (!kept || at === 'welcome' || !(at in KEYS)) return kept?.until && kept.until > now ? { at: 'spent', spentAt: 'welcome', until: kept.until, began: kept.began ?? null } : { at: 'welcome' }
  return kept.until && kept.until > now ? { at: 'spent', spentAt: at, until: kept.until, began: kept.began ?? null } : { at, began: kept.began ?? null }
}

/** The step a stopped road goes on from, by the rule of `returned`. @param {Place} p the screen of the spent limit @returns {Place} */
export const goneOn = (p) => { const { at } = returned({ at: p.spentAt, until: null }, 0); return { ...p, at: at === 'show' && !p.show ? 'done' : at, spentAt: undefined, until: undefined } }

/** @typedef {{ at: string, until: number | null, began: number | null, free?: boolean }} Stop */
/** 🔒 1043, 17: the hour a refusal has named is never believed by itself. They open the window or come back to it: does the stop hold still, and is the list asked before its card is drawn? Once a minute at most, and never while nobody may ask (`holdsBack`); the plan at 95 % is no reason here, for the limit is the very question.
 *  null — nothing holds: the road stands by `returned`. `ask` — the answer decides (`renewed`), else `place` stands as it is. Not asked and no hour named: the card only while its refusal is a minute old, then the step, as ever.
 *  @param {import('./home.mjs').Known & { stop: Stop | null }} last @param {number} now @returns {{ ask: boolean, place: Place } | null} */
export function heldBy(last, now) {
  const stop = last.stop
  if (!stop || stop.free || (stop.until && stop.until <= now)) return null
  const card = /** @type {Place} */ ({ at: 'spent', spentAt: returned({ at: stop.at, until: null }, now).at, until: stop.until ?? null, began: stop.began ?? null })
  const just = askedNow(last), why = holdsBack(last, isOff(last.allowed, null))
  if (last.here !== false && !just && (why === null || why === 'plan' || why === 'runs')) return { ask: true, place: card }
  return { ask: false, place: stop.until || (just && last.check && !last.check.runs && last.check.word === 'plan_limit') ? card : returned(stop, now) }
}
/** The list has answered whether there is room: `room` — the road goes on from its step; `still` — spent, with the hour of this very refusal; `line` — nobody could say, so the card stands as it stood. @param {Place} p the screen of the spent limit @param {List} a @param {number} now @returns {{ place: Place, room?: boolean, still?: boolean, line?: boolean }} */
export function renewed(p, a, now) {
  if (a.ok) return { place: goneOn(p), room: true }
  return a.error === 'plan_limit' ? { place: { ...spent(p, a.after, now), spentAt: p.spentAt }, still: true } : { place: p, line: true }
}
