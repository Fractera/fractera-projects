// THE ONE ROAD THAT CONNECTS THE PERSON'S CHROME (core step 1042, plan 12), pure: which screen stands, which keys it has, where each leads, and what an answer of `chrome/list` or
// `chrome/open` makes of it. It knows no words and asks nobody. Always from the welcome, for everybody; no step is skipped by a guess and nothing is ticked beforehand.
// The one exception: a spent limit stops the road, and it goes on from the step it stopped at (`spentAt`).

/** The page of the extension in the store. */
export const STORE = 'https://chromewebstore.google.com/detail/claude/fcoeoabgfenejglbffodgkkbkcdhcgfn'

/** @typedef {'welcome' | 'why1' | 'why2' | 'why3' | 'almost' | 'spent' | 'account' | 'avatar' | 'menu' | 'create' | 'mail' | 'ext' | 'dots' | 'store' | 'search' | 'install' | 'confirm' | 'authorize' | 'before' | 'next' | 'go' | 'hello' | 'limit' | 'ready' | 'seen' | 'self' | 'done'} Screen */
/** @typedef {'start' | 'why' | 'further' | 'goOn' | 'remind' | 'did' | 'unclear' | 'got' | 'notGot' | 'chat' | 'asks' | 'none' | 'link' | 'copy' | 'answered' | 'says' | 'open' | 'yes' | 'no' | 'home'} Key */
/** What the window does after a press: `begin`, `look`, `whose` — the list is asked (`begin` may use a fresh answer); `open` — one page in `chromes[0]`; `mine` — that Chrome is the chosen one;
 *  `remind` — an entry of the calendar; `link`, `copy` — the address of the extension; `self` — the switch is kept; `home` — out of the window.
 *  @typedef {'begin' | 'look' | 'whose' | 'open' | 'mine' | 'remind' | 'link' | 'copy' | 'self' | 'home'} Act */
/** What is told besides the screen. `without` — the browser cannot be led without it · `elsewhere` — the page opens on another computer · `foreign` — Claude answered there under another subscription.
 *  @typedef {'without' | 'elsewhere' | 'foreign'} Told */
/** The limit, as `chrome/list` tells it. @typedef {{ used: number, resetsAt: string, window: 'five_hour' | 'seven_day' }} Limit */
/** `again` — hello was answered and no Chrome is seen: 64 and 55 are walked once more on the way back to hello. `chromes` — the connected ones, the newest first; the first is tried now.
 *  `missed` — how many times its page was not seen. `spentAt` — where the limit stopped the road; `until` — when it begins anew, ms, null — nobody knows; `began` — the per cent at the start.
 *  @typedef {{ at: Screen, again?: boolean, chromes?: string[], missed?: number, spentAt?: Screen, until?: number | null, began?: number | null, limit?: Limit | null }} Place */

/** @type {Partial<Record<Screen, Screen>>} the pictures walked one by one */
const FURTHER = { why1: 'why2', why2: 'why3', avatar: 'menu', menu: 'create', create: 'mail', dots: 'store', store: 'search', search: 'install', install: 'confirm', confirm: 'authorize', authorize: 'before', before: 'next', next: 'go', go: 'hello', limit: 'menu' }
/** The keys of a screen, the main one first. @type {Record<Screen, Key[]>} */
export const KEYS = {
  welcome: ['start', 'why'], why1: ['further', 'start'], why2: ['further', 'start'], why3: ['start'], almost: ['goOn', 'remind'], spent: ['remind'],
  account: ['did', 'unclear'], avatar: ['further', 'got'], menu: ['further', 'got'], create: ['further', 'got'], mail: ['got', 'notGot'],
  ext: ['chat', 'asks', 'none'], dots: ['further', 'link', 'copy'], store: ['further'], search: ['further'], install: ['further'], confirm: ['further'], authorize: ['further'], before: ['further'], next: ['further'], go: ['further'],
  hello: ['answered', 'says'], limit: ['further'], ready: ['open'], seen: ['yes', 'no'], self: ['further'], done: ['home'],
}
/** A spent limit whose end nobody named offers no reminder: there is no hour to remind at. @param {Place} p @returns {Key[]} */
export const keysOf = (p) => (p.at === 'spent' && !p.until ? ['home'] : KEYS[p.at])

const go = (/** @type {Place} */ p, /** @type {Screen} */ at, more = {}) => ({ ...p, at, ...more })

/** One press. @param {Place} p @param {Key} key @returns {{ place: Place, act?: Act, told?: Told }} */
export function press(p, key) {
  if (key === 'start') return { place: p, act: 'begin' }
  if (key === 'why') return { place: go(p, 'why1') }
  if (key === 'goOn') return { place: go(p, 'account') }
  if (key === 'did') return { place: go(p, 'ext') }
  if (key === 'unclear') return { place: go(p, 'avatar') }
  if (key === 'got') return { place: p.at === 'menu' && p.again ? go(p, 'hello') : go(p, 'ext', { again: false }) }
  if (key === 'notGot') return { place: go(p, 'avatar'), told: 'without' }
  if (key === 'chat') return { place: go(p, 'hello') }
  if (key === 'asks') return { place: go(p, 'authorize') }
  if (key === 'none') return { place: go(p, 'dots') }
  if (key === 'answered') return { place: p, act: 'look' }
  if (key === 'says') return { place: p, act: 'whose' }
  if (key === 'yes') return { place: go(p, 'self'), act: 'mine' }
  if (key === 'no') {
    if (!p.missed) return { place: go(p, 'ready', { missed: 1 }) }
    const rest = (p.chromes ?? []).slice(1)
    return rest.length ? { place: go(p, 'ready', { chromes: rest, missed: 0 }) } : { place: go(p, 'account', { chromes: [], missed: 0 }), told: 'elsewhere' }
  }
  if (key === 'link' || key === 'copy' || key === 'open' || key === 'home' || key === 'remind') return { place: p, act: key }
  if (p.at === 'self') return { place: go(p, 'done'), act: 'self' }
  // the mail was wrong in a profile that has the extension: back to hello by 55; a new profile has none, and its road leads through 58
  if (p.at === 'authorize' && p.again) return { place: go(p, 'menu') }
  if (p.at === 'menu') return { place: go(p, 'create', { again: false }) }
  return { place: go(p, FURTHER[p.at] ?? p.at) }
}

export const ALMOST = 95
/** What is known of the limit at this instant: a window that has begun anew says nothing. @param {Limit | null | undefined} limit @param {number} now */
export const liveLimit = (limit, now) => (limit && Date.parse(limit.resetsAt) > now ? limit : null)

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
  return a.chromes.length ? { place: go(p, 'ready', { chromes: a.chromes, missed: 0, again: false }) } : { place: go(p, 'authorize', { again: true }), told: 'foreign' }
}
/** …and «Пишет про лимит»: the node's own limit is spent — 53, else it is another subscription — 69. @param {Place} p @param {List} a @param {number} now @returns {{ place: Place }} */
export const whose = (p, a, now) => ({ place: !a.ok && a.error === 'plan_limit' ? spent(p, a.after, now) : go(p, 'limit', { again: false }) })
/** Is the node's own limit surely not spent, without asking? @param {Limit | null | undefined} limit @param {number} now */
export const enough = (limit, now) => { const l = liveLimit(limit, now); return Boolean(l && l.used < ALMOST) }

/** The page of ours was opened, or not. A break may have come after it opened, so the person is asked what they see. @param {Place} p @param {{ ok: true } | { ok: false, error: string, after?: number | null }} a @param {number} now @returns {{ place: Place, line?: boolean }} */
export function opened(p, a, now) {
  if (a.ok) return { place: go(p, 'seen') }
  return a.error === 'plan_limit' ? { place: spent(p, a.after, now) } : { place: go(p, a.error === 'cut_short' ? 'seen' : 'ready'), line: true }
}

/** The person came back to a road a spent limit had stopped: until it begins anew — 53, after it — the very step. Its Chromes are asked anew, so a road stopped at 70 goes on from hello.
 *  @param {{ at?: string, until?: number | null, began?: number | null } | null | undefined} kept @param {number} now @returns {Place} */
export function returned(kept, now) {
  const at = /** @type {Screen} */ (kept?.at === 'ready' ? 'hello' : kept?.at)
  if (!kept || at === 'welcome' || !(at in KEYS)) return kept?.until && kept.until > now ? { at: 'spent', spentAt: 'welcome', until: kept.until, began: kept.began ?? null } : { at: 'welcome' }
  return kept.until && kept.until > now ? { at: 'spent', spentAt: at, until: kept.until, began: kept.began ?? null } : { at, began: kept.began ?? null }
}
