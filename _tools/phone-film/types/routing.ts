// A file of the tool phone-film: the scene «one message, several matters» (node step 980; Roma, Telegram 1817) — a person types a message,
// a marker finds the words of every matter, its card falls on the table, and each card shows what became of it. Pure: the scenario, its
// check, the beats, and what every layer does at a moment. The same scenario feeds the second scene, the fork of models (types/fork.ts).
import type { FilmControls } from "./phone-film"
import type { FilmCard } from "./phone-film"
import { back, both, clamp, into, mix, out, run, settle, wave } from "./motion"

export type Matter = {
  /** the matter's own colour: from its words to its card and its model */
  color: string
  /** its words, exactly as they stand in the phrase */
  words: string
  title: string
  topic: string
  /** what it is now — «Шаг 1 из 1»; `steps` — [lit before this phrase, all]: notches; without them a striped bar (a build) */
  stage: string
  steps?: [number, number]
  done: string
  card: FilmCard
  /** the card as it was before this phrase reached it: it turns into `card` before the eyes */
  was?: FilmCard
  /** a part of its cover that grows: a picture over the cover, the point it grows from (0…1 of the cover), its size at first */
  grows?: { picture: string; x: number; y: number; from: number }
  /** the model this matter gets: its name, its effort and the effort's step (1…5), how strong it is (1…5 — the size and the light of its
   *  name), the card's own line */
  model?: { name: string; effort: string; step: number; power: number; line: string }
}
export type RoutingScenario = {
  /** the words of the round button that stops the scene and plays it on; without them there is no button */
  controls?: FilmControls
  chat: { name: string; sub: string; mark: string; day: string; earlier: string; time: string }
  placeholder: string
  phrase: string
  matters: Matter[]
}

/** The first thing that would draw wrong, named — or null. */
export function checkRouting(s: RoutingScenario): string | null {
  if (!s?.phrase) return "the scene has no phrase"
  if (!s.matters?.length || s.matters.length > 4) return "a scene holds 1–4 matters"
  let at = 0
  for (const [i, m] of s.matters.entries()) {
    const j = s.phrase.indexOf(m.words, at)
    if (!m.words || j < 0) return `matter ${i + 1}: its words are not in the phrase after the words before it`
    at = j + m.words.length
    if (m.steps && !(m.steps[0] >= 0 && m.steps[0] < m.steps[1] && m.steps[1] <= 12)) return `matter ${i + 1}: steps are [lit before, all], at most 12`
    if (m.card.kind !== "matter" || !m.card.picture) return `matter ${i + 1}: a matter's card with its cover`
  }
  return null
}

/** The phrase cut into words and the gaps between them, each with its matter (−1 — nobody's) and its place among the matter's pieces. */
export type Piece = { text: string; matter: number; from: number; to: number }
export function piecesOf(s: RoutingScenario): Piece[] {
  const pieces: Piece[] = []
  const cut = (text: string, matter: number) => {
    const parts = text.split(/(\s+)/).filter(Boolean)
    const all = parts.reduce((a, x) => a + x.length, 0)
    let n = 0
    for (const x of parts) { pieces.push({ text: x, matter, from: n / all, to: (n + x.length) / all }); n += x.length }
  }
  let at = 0
  s.matters.forEach((m, i) => {
    const j = s.phrase.indexOf(m.words, at)
    cut(s.phrase.slice(at, j), -1)
    cut(m.words, i)
    at = j + m.words.length
  })
  cut(s.phrase.slice(at), -1)
  return pieces
}

/** How many letters are typed at `p` of the typing: a hand rests after a word and longer after a full stop. */
export function typedCount(text: string, p: number): number {
  const weight = [...text].map((c) => (c === " " ? 1.7 : /[.,!?]/.test(c) ? 4 : 1))
  let left = clamp(p) * weight.reduce((a, w) => a + w, 0)
  let n = 0
  for (const w of weight) { if (left < w) break; left -= w; n += 1 }
  return p >= 1 ? weight.length : n
}

const SHOW = 3900
const SHOW_GROWS = 4700
/** The moments of the scene, ms. */
export function beatsOf(s: RoutingScenario) {
  const n = s.matters.length
  const type = 500
  const sent = type + 3000 + 250 // Roma: the message types itself in three seconds
  const mark = sent + 450 + 1000 + 250 // it stands in the chat for a second
  const call = mark + n * 700 + 150
  const off = call + (n - 1) * 380 + 900 + 1150
  const shrink = off + 250
  const fall = shrink + 1100
  const pile = fall + (n - 1) * 430 + 900 + 550
  const show: number[] = []
  let t = pile + (n - 1) * 200 + 780
  for (const m of s.matters) { show.push(t); t += m.grows ? SHOW_GROWS : SHOW }
  const home = t + 900
  return { type, sent, lift: mark - 400, mark, call, off, shrink, fall, pile, show, end: t, home, total: home + 1500, /** a still for a person who asked for no motion */ still: off - 100 }
}

export type Place = { x: number; y: number; s: number; r: number }
export type RoutingLayout = {
  w: number
  h: number
  /** the most it may grow over its own measure when the room is wider */
  grow: number
  /** the phone's top-left corner and size: talking, beside its callouts, put aside */
  phone: [Place, Place, Place]
  /** how much the message grows while the marker works on it, out of the glass */
  lift: number
  /** how high over its place a card starts to fall */
  drop: number
  /** centres of the cards: fallen, put aside, shown */
  deck: Place[]
  pile: Place[]
  show: Place
  text: { x: number; title: number; stage: number; check: number }
  /** when a shown card's story comes, ms after the card left the pile: its name, its step, the notch, the check, the word */
  story: [number, number, number, number, number]
  calls: { side: "left" | "right"; knee: number; end: number; dy: number }[]
  /** letters: a matter's name, its step, the word of the check, a callout's name and topic */
  type: [number, number, number, number, number]
}
const TALK = { x: 143, y: 4, s: 1, r: -14 }
/** Beside a column of text: the phone and the pile on the left, the show on the right. */
export const WIDE: RoutingLayout = {
  w: 590, h: 656, grow: 1,
  phone: [TALK, TALK, { x: 4, y: 6, s: 0.5, r: -20 }], lift: 0.13, drop: 470,
  deck: [{ x: 352, y: 262, s: 1, r: -9 }, { x: 384, y: 312, s: 1, r: 1.5 }, { x: 414, y: 366, s: 1, r: 9 }, { x: 396, y: 400, s: 1, r: -3 }],
  pile: [{ x: 84, y: 424, s: 0.46, r: -4 }, { x: 88, y: 486, s: 0.46, r: 2 }, { x: 82, y: 548, s: 0.46, r: -1.5 }, { x: 88, y: 590, s: 0.46, r: 3 }],
  show: { x: 392, y: 342, s: 1.05, r: 0 },
  text: { x: 226, title: 64, stage: 122, check: 540 }, story: [380, 680, 1080, 1480, 1760],
  calls: [{ side: "left", knee: 122, end: 0, dy: -46 }, { side: "right", knee: 468, end: 590, dy: -14 }, { side: "left", knee: 122, end: 0, dy: 42 }, { side: "right", knee: 468, end: 590, dy: 46 }],
  type: [46, 18, 27, 21, 14.5],
}
/** On a phone's page: what stood on the left stands at the top — the small phone with the pile beside it, the show under them at full
 *  width; before its callouts the phone steps to the edge, and all of them stand on its right. */
export const NARROW: RoutingLayout = {
  w: 350, h: 640, grow: 1.15,
  phone: [{ x: 46, y: 44, s: 0.84, r: -14 }, { x: -10, y: 66, s: 0.76, r: -12 }, { x: 4, y: 0, s: 0.325, r: -20 }], lift: 0.22, drop: 330,
  deck: [{ x: 158, y: 378, s: 0.84, r: -8 }, { x: 176, y: 420, s: 0.84, r: 1.5 }, { x: 194, y: 464, s: 0.84, r: 8 }, { x: 180, y: 480, s: 0.84, r: -3 }],
  pile: [{ x: 170, y: 62, s: 0.36, r: -4 }, { x: 227, y: 95, s: 0.36, r: 2 }, { x: 286, y: 128, s: 0.36, r: -1.5 }, { x: 290, y: 146, s: 0.36, r: 3 }],
  show: { x: 175, y: 448, s: 0.9, r: 0 },
  text: { x: 32, title: 227, stage: 275, check: 597 }, story: [620, 860, 1200, 1550, 1820], // the card passes over the place of its name first
  calls: [{ side: "right", knee: 246, end: 352, dy: -50 }, { side: "right", knee: 246, end: 352, dy: 0 }, { side: "right", knee: 246, end: 352, dy: 50 }, { side: "right", knee: 246, end: 352, dy: 96 }],
  type: [38, 16.5, 24, 19, 13],
}

export type CardState = { x: number; y: number; s: number; r: number; o: number; z: number; /** how high it is above the table */ air: number; badge: number; turn: number; grow: number }
export type ShowState = { title: number; stage: number; notch: number; check: number; word: number; off: number }

const place = (a: Place, b: Place, p: number) => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), s: mix(a.s, b.s, p), r: mix(a.r, b.r, p) })
const HIT = 0.42

/** Everything that moves, at `t`. */
export function routingAt(s: RoutingScenario, t: number, L: RoutingLayout = WIDE) {
  const b = beatsOf(s)
  const aside = both(run(t, b.shrink, 1050)) - both(run(t, b.home, 1150))
  const talk = t < b.home ? place(L.phone[0], L.phone[1], both(run(t, b.call - 480, 600))) : L.phone[0]
  const phone = place(talk, L.phone[2], aside)
  const fell = s.matters.map((_, i) => run(t, b.fall + i * 430, 900))
  const shake = fell.map((p) => settle((p - HIT) / (1 - HIT)))
  const shows: ShowState[] = s.matters.map((m, i) => {
    const u = t - b.show[i]
    const long = m.grows ? SHOW_GROWS : SHOW
    const late = m.grows ? 800 : 0
    const [title, stage, notch, check, word] = L.story
    return { title: run(u, title, 450), stage: run(u, stage, 360), notch: run(u, notch, 420), check: run(u, check + late, 420), word: run(u, word + late, 320), off: run(u, long - 980, 280) }
  })
  const cards: CardState[] = s.matters.map((m, i) => {
    const u = t - b.show[i]
    const long = m.grows ? SHOW_GROWS : SHOW
    const f = into(clamp(fell[i] / HIT))
    const w = shake[i]
    const d = L.deck[i]
    // thrown on the table from above: bigger and turned in the air, it lands, trembles, and the cards under it feel every next one
    const under = shake.slice(i + 1).reduce((a, x) => a + x, 0)
    let c = { x: d.x + mix(40, 0, f) + under * 1.5, y: d.y + mix(-L.drop, 0, f) + w * 8 + under * 4, s: d.s * mix(1.3, 1, f) - w * 0.02, r: d.r + mix(-20, 0, f) + w * 2.4 + under * 0.8 }
    const p = both(run(t, b.pile + i * 200, 780))
    c = place(c, L.pile[i], p)
    const k = both(run(u, 0, 800)) - both(run(u, long - 780, 780))
    c = place(c, L.show, k)
    c.y -= wave(k) * 34
    // at the end the cards go home, into the phone
    const home = into(run(t, b.home + i * 130, 620))
    const at = { x: phone.x + 152 * phone.s, y: phone.y + 400 * phone.s, s: 0.16, r: 0 }
    c = place(c, at, home)
    const done = run(u, long - 300, 300)
    return {
      ...c, o: clamp(f * 6) * (1 - run(home, 0.75, 0.25)), z: k > 0.35 ? 20 : 8 + i, air: Math.max(1 - f, wave(p) * 0.4, wave(k) * 0.7, k * 0.5),
      badge: back(done) * (done > 0 ? 1 : 0), turn: run(u, L.story[2] + 40, 380), grow: back(run(u, L.story[2] + 70, 950), 1.1),
    }
  })
  const marks = s.matters.map((_, i) => run(t, b.mark + i * 700, 650) * (1 - run(t, b.home + 500, 400)))
  const calls = s.matters.map((_, i) => run(t, b.call + i * 380, 900) - out(run(t, b.off + i * 60, 320)))
  const flash = fell.map((p) => wave(run(p, HIT, 0.5)))
  const keys = out(run(t, 60, 380)) - both(run(t, b.sent + 330, 420))
  const gone = run(t, b.home + 500, 400)
  return {
    typed: typedCount(s.phrase, run(t, b.type, 3000)), sent: t >= b.sent, press: wave(run(t, b.sent - 170, 300)), keys,
    bubble: { o: run(t, b.sent, 90) * (1 - gone), rise: out(run(t, b.sent, 360)), fall: both(run(t, b.sent + 330, 420)), lift: both(run(t, b.lift, 420)) - both(run(t, b.off, 420)) },
    dots: run(t, b.sent + 800, 250) * (1 - gone), phone, aside, marks, calls, flash, cards, shows, jolt: shake.reduce((a, x) => a + x, 0) * 1.6,
  }
}
export type RoutingState = ReturnType<typeof routingAt>
