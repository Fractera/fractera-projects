// WHICH PLATE OF THE BROWSER THE HOME SHOWS (core step 1042; the screens 1 and 46), pure. `last` — what we know without asking (`browser/api/chrome?last=1`), `gate` — the switch «Мой браузер» as the element that gives `browser-gate` keeps it.
//   off — «Включить»: the switch is off and somebody has looked at the browser at least once (`checkedAt`; a switch nobody ever touched reads «off» too, and that person needs the way to Chrome, 1043). It is their own word and no trouble, so it comes before everything else, a node nobody is signed in to Claude on too: what a person has turned off has a door on the home (the architect, 26 December)
//   go — «Перейдите в браузер»: no Chrome they have chosen is seen, or none was ever asked for · former — nobody on the node gives `chrome-open`: the plate of the older element · null — nothing: their Chrome is on the line
/** @param {{ here: boolean, out: boolean, mine: { on: boolean } | null } | null} last @param {{ here: boolean, allowed?: boolean, checkedAt?: number | null } | null | undefined} gate undefined — not answered yet, null — silent: nothing is claimed of the switch
 *  @returns {'off' | 'go' | 'former' | null} */
export function plateOf(last, gate) {
  if (gate?.here && gate.allowed === false && gate.checkedAt) return 'off'
  if (!last || gate === undefined) return null
  if (!last.here) return 'former'
  return last.out || last.mine?.on ? null : 'go'
}
