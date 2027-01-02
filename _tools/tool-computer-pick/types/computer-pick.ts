// The choice of the computer a page opens on (core step 1043, part V): what it is given and what it gives back. It knows no address, no Chrome and no page it stands on.

/** A connected computer as a row: `title` — its system, `line` — its signs or the hour it connected, `short` — the few words of «You chose», `known` — its signs were read once, `mine` — the chosen one. */
export type PickComputer = { id: string; title: string; line: string; short: string; known: boolean; mine: boolean }
/** `number` — what the opening is called from now on; `front` — the tab came forward; a refusal has one too when the page may stand open all the same (`cut_short`). */
export type PickOpened = { ok: true; number: string; front?: boolean } | { ok: false; error: string; line: string; after?: number; number?: string }
/** All of them, opened one after another behind the screen: `i` of `n` is being opened, `number` — of the first page that stands open, `missed` — not opened, `front` — every tab came forward, `stop` — what ended it, `step` — grows with each change. */
export type PickRound = { round: string; step: number; i: number; n: number; number: string | null; missed: number; front: boolean; stop: Extract<PickOpened, { ok: false }> | null; ended: boolean }
export type PickDoors = {
  /** null — no answer */
  computers: () => Promise<PickComputer[] | null>
  /** one page on one computer, by a press signed anew; `round` — the number of that press; `tab` — told when the tab stands open, before the whole answer */
  open: (id: string, round: string, tab: (number: string) => void) => Promise<PickOpened>
  /** the page on all of them: begun, or the round that goes on is joined; it goes on without this screen. null — no answer, `where` knows */
  all: (round: string) => Promise<PickRound | Extract<PickOpened, { ok: false }> | null>
  /** how that round stands, held until it changes after `seen`; an empty `round` — the one that goes on; "gone" — there is none, it was broken off; null — no answer */
  where: (round: string, seen: number) => Promise<PickRound | "gone" | null>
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
  /** the tab is not seen: where it stands; `behind` — the heading when it is known that it did not come forward; `others` — the tabs before it in the picture */
  hint: { title: string; behind: string; text: string; seen: string; none: string; alt: string; others: string }
  /** the page as it stands there, in small: its tab, its heading, its button */
  page: { tab: string; title: string; key: string; alt: string; /** a line under the drawing: it is no live key */ picture: string }
  late: string; missed: string; /** the round was broken off */ gone: string; lost: string; again: string
}
