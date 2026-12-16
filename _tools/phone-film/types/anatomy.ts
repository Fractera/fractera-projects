// A file of the tool phone-film: the scene «what a matter is made of» (node step 980; Roma, Telegram 1854) — a matter's card turns and opens
// into its layers, every layer gets its name; then its button opens the artifact: a tablet where the person picks, a printed sheet; the
// other button opens its own chat, and a mixed message of the common chat falls apart into the chats it belongs to. Pure.
import type { FilmCard } from "./phone-film"
import { back, both, mix, out, run, wave } from "./motion"

export type AnatomyScenario = {
  /** the matter's own colour: its part of a mixed message */
  color: string
  /** the real card, with its model's line and its two buttons: the chat, the artifacts */
  card: Extract<FilmCard, { kind: "matter" }>
  /** the names of its layers: path, time and step, model, gist, snippet's title, snippet's picture, the two buttons */
  parts: { title: string; sub: string }[]
  /** the page on the tablet: its groups of three options, which of them the person picks (0…2) */
  artifact: { title: string; groups: { title: string; pick: number }[] }
  /** the printed sheet: a line for every group */
  paper: string[]
  chat: { title: string; sub: string }
  /** a picture behind everything, see-through (1856): where the matter takes place */
  backdrop?: string
  /** the common chat's mixed message; the colours of the other matters in it */
  common: { title: string; others: string[] }
}

/** A layer of the card: where it lies in the whole card (318 px wide, two lines of gist) and how far it goes out of it. */
export const CARD = { w: 318, h: 318 }
export const LAYERS = [
  { x: 7, y: 6, w: 304, h: 20, out: 176 },
  { x: 7, y: 25, w: 304, h: 18, out: 150 },
  { x: 7, y: 43, w: 304, h: 18, out: 124 },
  { x: 11, y: 65.5, w: 296, h: 44, out: 98 },
  { x: 3, y: 116.5, w: 187.2, h: 163.8, out: 84 },
  { x: 190.2, y: 116.5, w: 124.8, h: 163.8, out: 46 },
  { x: 0, y: 286, w: 157.5, h: 32, out: 66 },
  { x: 160.5, y: 286, w: 157.5, h: 32, out: 24 },
]

/** The first thing that would draw wrong, named — or null. */
export function checkAnatomy(s: AnatomyScenario): string | null {
  if (s?.card?.kind !== "matter" || !s.card.picture) return "a matter's card with its cover"
  if (!s.card.model) return "the card shows its model"
  if (s.card.buttons.length !== 2) return "the card has two buttons: the chat and the artifacts"
  if (s.parts?.length !== LAYERS.length) return `${LAYERS.length} parts have names: path, time, model, gist, title, picture, two buttons`
  if (!s.artifact?.groups?.length || s.artifact.groups.length > 3) return "the tablet shows 1–3 groups of options"
  if (s.artifact.groups.some((b) => !(b.pick >= 0 && b.pick <= 2))) return "a group has three options, the pick is 0, 1 or 2"
  if (s.paper?.length !== s.artifact.groups.length) return "the sheet has a line for every group"
  if (s.common?.others?.length !== 2) return "a mixed message holds this matter and two others"
  return null
}

/** Where a thing stands: its middle, size and turn. */
export type Pose = { x: number; y: number; s: number; rx: number; ry: number; rz: number }
export type AnatomyLayout = {
  w: number
  h: number
  grow: number
  /** the card: facing, opened, put aside */
  card: [Pose, Pose, Pose]
  /** how far each of its layers goes along the card, so it lies by its name */
  along: number[]
  /** the callouts: where the lines bend, where the shelves end, the first shelf, the step between them, letters of a name and its meaning */
  calls: { knee: number; end: number; top: number; step: number; type: [number, number] }
  tablet: Pose
  paper: Pose
  phone: Pose
  /** the mixed message: its middle; the small chats of the other matters */
  common: { x: number; y: number; s: number }
  homes: { x: number; y: number }[]
}
export const TABLET = { w: 372, h: 536 }
export const PAPER = { w: 292, h: 384 }
export const PHONE = { w: 304, h: 646 }
export const ANATOMY_WIDE: AnatomyLayout = {
  w: 590, h: 656, grow: 1,
  card: [{ x: 295, y: 330, s: 1.12, rx: 0, ry: 0, rz: 0 }, { x: 142, y: 352, s: 1, rx: 20, ry: 30, rz: -7 }, { x: 112, y: 118, s: 0.66, rx: 8, ry: 14, rz: -5 }],
  along: [-104, -74, -44, -18, 8, 24, 62, 74], calls: { knee: 372, end: 590, top: 52, step: 76, type: [17, 13] },
  tablet: { x: 398, y: 384, s: 1, rx: 4, ry: -13, rz: 1.5 }, paper: { x: 186, y: 446, s: 1, rx: 16, ry: 8, rz: -8 }, phone: { x: 330, y: 432, s: 0.66, rx: 4, ry: -8, rz: 3 },
  common: { x: 424, y: 62, s: 1 }, homes: [{ x: 548, y: 250 }, { x: 548, y: 372 }],
}
/** On a phone's page: the card and its names side by side, everything that opens — under the card. */
export const ANATOMY_NARROW: AnatomyLayout = {
  w: 350, h: 640, grow: 1.15,
  card: [{ x: 175, y: 320, s: 1.02, rx: 0, ry: 0, rz: 0 }, { x: 69, y: 336, s: 0.56, rx: 20, ry: 30, rz: -7 }, { x: 92, y: 92, s: 0.52, rx: 8, ry: 14, rz: -5 }],
  along: [-322, -222, -122, -30, 6, 104, 150, 262], calls: { knee: 192, end: 350, top: 56, step: 74, type: [14.5, 11.5] },
  tablet: { x: 188, y: 400, s: 0.84, rx: 4, ry: -10, rz: 1 }, paper: { x: 122, y: 444, s: 0.86, rx: 16, ry: 8, rz: -7 }, phone: { x: 214, y: 440, s: 0.58, rx: 4, ry: -8, rz: 3 },
  common: { x: 258, y: 62, s: 0.82 }, homes: [{ x: 324, y: 262 }, { x: 324, y: 364 }],
}

const CALL = 340
const GROUP = 2300
export function anatomyBeats(s: AnatomyScenario) {
  const turn = 1100
  const split = 1600
  const calls = 2850
  const off = calls + (LAYERS.length - 1) * CALL + 900 + 1700
  const fold = off + 200
  const press = fold + 1200 // Roma: the button lights as if pressed, and stays lit while its page is open
  const sheets = press + 320
  const tablet = sheets + 620
  const groups = s.artifact.groups.map((_, i) => tablet + 1100 + i * GROUP)
  const paper = groups[groups.length - 1] + 1500 + 600
  const swap = paper + 900 + 1900
  const phone = swap + 480
  const common = phone + 900 + 1300
  const split2 = common + 1300
  const land = split2 + 950
  const end = land + 2600
  return { rise: 100, turn, split, calls, off, fold, press, sheets, tablet, groups, paper, swap, phone, common, part: split2, land, end, total: end + 900, still: off - 100 }
}

const between = (a: Pose, b: Pose, p: number): Pose => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), s: mix(a.s, b.s, p), rx: mix(a.rx, b.rx, p), ry: mix(a.ry, b.ry, p), rz: mix(a.rz, b.rz, p) })

export function anatomyAt(s: AnatomyScenario, t: number, L: AnatomyLayout = ANATOMY_WIDE) {
  const b = anatomyBeats(s)
  const gone = both(run(t, b.end, 600))
  const pose = between(between(L.card[0], L.card[1], both(run(t, b.turn, 1200))), L.card[2], both(run(t, b.fold, 1050)))
  // the layers part one after another, the top one first, and come back together at once
  const layers = LAYERS.map((l, k) => {
    const e = both(run(t, b.split + k * 45, 900)) - both(run(t, b.fold, 720))
    return { e, along: L.along[k] * e, out: l.out * e }
  })
  const n = s.artifact.groups.length
  const open = run(t, b.tablet, 850)
  const fall = run(t, b.paper, 950)
  const up = run(t, b.phone, 850)
  const apart = run(t, b.part, 950)
  return {
    gone, rise: out(run(t, b.rise, 750)), pose, layers,
    calls: LAYERS.map((_, k) => run(t, b.calls + k * CALL, 900) - out(run(t, b.off + k * 35, 300))),
    // [chat, artifacts]: how brightly a button is lit, how deep it is pressed
    keys: [{ lit: run(t, b.swap + 250, 150), dip: wave(run(t, b.swap + 200, 320)) }, { lit: run(t, b.press, 150) - run(t, b.swap, 240), dip: wave(run(t, b.press - 50, 320)) }],
    sheets: [0, 1, 2].map((j) => ({ p: both(run(t, b.sheets + j * 110, 760)), o: run(t, b.sheets + j * 110, 120) * (1 - run(t, b.tablet + 340, 320)) })),
    tablet: { p: out(open), o: run(open, 0, 0.3) },
    /** which group stands before the eyes: 0 … n−1, between two while it scrolls */
    view: b.groups.slice(1).reduce((a, at) => a + both(run(t, at - 780, 720)), 0),
    groups: b.groups.map((at) => ({ check: back(run(t, at + 380, 400), 2.2), fill: [0, 1, 2].map((j) => out(run(t, at + 560 + j * 120, 460))), lit: run(t, at + 480, 400) })),
    paper: { p: out(fall), o: run(fall, 0, 0.18), settle: wave(run(t, b.paper + 620, 520)) },
    phone: { p: back(up, 1.1), o: run(up, 0, 0.22) },
    chat: [0, 1, 2, 3].map((j) => out(run(t, b.phone + 620 + j * 260, 420))),
    common: { o: run(t, b.common, 260) * (1 - run(t, b.part + 180, 320)), p: back(run(t, b.common, 420), 1.4), words: [0, 1, 2].map((j) => out(run(t, b.common + 260 + j * 240, 320))) },
    fly: { p: both(apart), o: (t > b.part ? 1 : 0) * (1 - run(t, b.land - 60, 160)) },
    landed: back(run(t, b.land - 40, 420), 1.6),
    homes: out(run(t, b.part - 120, 420)) * (n > 0 ? 1 : 0),
  }
}
export type AnatomyState = ReturnType<typeof anatomyAt>
