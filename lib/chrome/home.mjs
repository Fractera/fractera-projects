// HOW THE PERSON'S BROWSER STANDS, one word for every screen (core steps 1042, 1043), pure: the card of the home, the line of «Работа в браузере» and the row of «Настройки» all ask `stateOf` and nobody else, so they can never differ
// (the architect, 1 January 2027, Telegram 6670: the home had hidden the plate while «Работа в браузере» said «Не подключён», each by another element's answer).
// `last` — what we know without asking (`browser/api/chrome?last=1`), `gate` — what the element that gives `browser-gate` says. 🔒 Of the older element the switch alone is read here, never its `ready` nor its `reason`.
// 🔒 The switch «Мой браузер» is our own record (`last.allowed`) wherever somebody gives `chrome-open`: it turns both ways at once, the older element is told and its refusal changes nothing (1043: while it said «choose», a switch turned off
//    could not be turned on again). Until the person has moved it here, the older element's word holds (`isOff`).
//   off — the switch is off and somebody has looked at the browser at least once (`checkedAt`; a switch nobody ever touched reads «off» too, and that person needs the way to Chrome, 1043). It is their own word and no trouble, so it
//         comes before the rest, a node nobody is signed in to Claude on too: what a person has turned off has a door on the home (the architect, 26 December)
//   out — nobody is signed in to Claude on the node · on — the Chrome they have chosen was in the last list · none — it was not, the list was empty or nobody ever asked
//   former — nobody on the node gives `chrome-open`: the screens of the older element, as they were · null — not known yet
/** @typedef {'off' | 'out' | 'on' | 'none' | 'former'} BrowserIs */
/** Is «Мой браузер» off? Then neither `chrome/open` nor `chrome/show` is called. @param {boolean | null | undefined} allowed our own record @param {{ here: boolean, allowed?: boolean, checkedAt?: number | null } | null | undefined} gate */
export const isOff = (allowed, gate) => (typeof allowed === 'boolean' ? !allowed : Boolean(gate?.here && gate.allowed === false && gate.checkedAt))

/** @param {{ here: boolean, out: boolean, allowed?: boolean | null, mine: { on: boolean } | null } | null} last @param {{ here: boolean, allowed?: boolean, checkedAt?: number | null } | null | undefined} gate undefined — not answered yet, null — silent: nothing is claimed of the switch
 *  @returns {BrowserIs | null} */
export function stateOf(last, gate) {
  if (!last) return null
  if (!last.here) return 'former'
  if (isOff(last.allowed, gate)) return 'off'
  if (gate === undefined && typeof last.allowed !== 'boolean') return null
  if (last.out) return 'out'
  return last.mine?.on ? 'on' : 'none'
}
