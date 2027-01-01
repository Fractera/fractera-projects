// HOW THE PERSON'S BROWSER STANDS, one word for every screen (core steps 1042, 1043), pure: the card of the home, the line of «Работа в браузере» and the row of «Настройки» all ask `stateOf` and nobody else, so they can never differ
// (the architect, 1 January 2027, Telegram 6670: the home had hidden the plate while «Работа в браузере» said «Не подключён», each by another element's answer).
// `last` — what we know without asking (`browser/api/chrome?last=1`), `gate` — the switch «Мой браузер» as the element that gives `browser-gate` keeps it. 🔒 Of the older element the switch alone is read here, never its `ready` nor its `reason`.
//   off — the switch is off and somebody has looked at the browser at least once (`checkedAt`; a switch nobody ever touched reads «off» too, and that person needs the way to Chrome, 1043). It is their own word and no trouble, so it
//         comes before the rest, a node nobody is signed in to Claude on too: what a person has turned off has a door on the home (the architect, 26 December)
//   out — nobody is signed in to Claude on the node · on — the Chrome they have chosen was in the last list · none — it was not, the list was empty or nobody ever asked
//   former — nobody on the node gives `chrome-open`: the screens of the older element, as they were · null — not known yet
/** @typedef {'off' | 'out' | 'on' | 'none' | 'former'} BrowserIs */
/** @param {{ here: boolean, out: boolean, mine: { on: boolean } | null } | null} last @param {{ here: boolean, allowed?: boolean, checkedAt?: number | null } | null | undefined} gate undefined — not answered yet, null — silent: nothing is claimed of the switch
 *  @returns {BrowserIs | null} */
export function stateOf(last, gate) {
  if (last && !last.here) return 'former'
  if (gate?.here && gate.allowed === false && gate.checkedAt) return 'off'
  if (!last || gate === undefined) return null
  if (last.out) return 'out'
  return last.mine?.on ? 'on' : 'none'
}
