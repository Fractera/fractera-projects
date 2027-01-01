// The choice of the computer a page opens on (core step 1043, part V): what it is given and what it gives back. It knows no address, no Chrome and no page it stands on.

/** A connected computer as a row: `title` — its system, `line` — its signs or the hour it connected, `short` — the few words of «You chose», `known` — its signs were read once, `mine` — the chosen one. */
export type PickComputer = { id: string; title: string; line: string; short: string; known: boolean; mine: boolean }
/** `number` — what the opening is called from now on; a refusal has one too when the page may stand open all the same (`cut_short`). */
export type PickOpened = { ok: true; number: string } | { ok: false; error: string; line: string; after?: number; number?: string }
export type PickDoors = {
  /** null — no answer */
  computers: () => Promise<PickComputer[] | null>
  /** one page on one computer, by a press signed anew; `round` — one number for all the openings of one press here */
  open: (id: string, round: string) => Promise<PickOpened>
  /** held until the button is pressed on a computer of that round; `live` — somebody may still press; null — no answer */
  wait: (number: string) => Promise<{ chosen: string | null; live: boolean } | null>
}
export type PickWords = {
  /** the first time: none is known by its signs yet; `title` — by the number of computers, as Intl.PluralRules names it */
  all: { title: Record<string, string>; text: string; quiet: string; key: string }
  list: { title: string; other: string; head: string; key: string }
  /** one page is being opened · on each of them, one after another: `chosen` — the button was pressed meanwhile, `left` — how many are still to be written down */
  opening: { title: string; quiet: string }; walk: { title: string; text: string; chosen: string; left: string }
  /** the page stands open and its button is waited for; `cannot` — the one key: they do not see it */
  wait: { title: string; text: string; cannot: string }
  /** the page as it stands there, in small: its tab, its heading, its button */
  page: { tab: string; title: string; key: string; alt: string }
  late: string; missed: string; lost: string; again: string
}
