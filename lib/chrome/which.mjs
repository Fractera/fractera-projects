// WHICH CHROME A PAGE OPENS IN, one rule for every opening from any place of the HQ (core step 1043, part V; the architect, 6807: «Это должно касаться … любого управления любым сайтом»), pure: the road, «Открыть браузер», the show, and the word of the three screens (`home.mjs`).
//   whereTo — the chosen one while it is connected, never the one that joined last · others — it is not there and others are: the person chooses (`_tools/tool-computer-pick`) · none — there is nobody to open it in
//   askOf — how the choice begins: no computer is known by its signs yet — open the house on all of them; else the list
/** @typedef {import('./signs.mjs').Computer} Computer */

/** @param {{ list?: { chromes?: string[] } | null, mine?: { chrome?: string, on: boolean } | null } | null | undefined} last what is known of the last list @returns {'mine' | 'others' | 'none'} */
export const whereTo = (last) => (last?.mine?.on ? 'mine' : last?.list?.chromes?.length ? 'others' : 'none')

/** @param {{ known: boolean }[]} computers @returns {'none' | 'all' | 'list'} */
export const askOf = (computers) => (!computers.length ? 'none' : computers.length > 1 && !computers.some((c) => c.known) ? 'all' : 'list')
