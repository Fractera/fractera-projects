// A file of the tool phone-film: the scene «a model for every matter» (node step 980; Roma, Telegram 1822) — the matters stand at the top,
// go down a track one by one, the points turn each to its own way, it opens into its card, and under the cards the models light up. Pure.
import { IGNITIONS, type IgnitionName } from "./swarm"
import { back, both, clamp, mix, out, run, settle, wave } from "./motion"
import type { RoutingScenario } from "./routing"

export type ForkLayout = {
  w: number
  h: number
  /** the most it may grow over its own measure when the room is wider */
  grow: number
  /** the row of matters at the top; the track's first point, its points, its ends */
  row: { y: number; step: number }
  start: { x: number; y: number }
  points: number
  ends: { x: number; y: number }[]
  card: number
  pill: { w: number; h: number }
  /** the models' words: their centres and their line */
  names: { x: number[]; y: number }
}
export const FORK_WIDE: ForkLayout = {
  w: 590, h: 656, grow: 1,
  row: { y: 24, step: 122 }, start: { x: 295, y: 68 }, points: 124,
  ends: [{ x: 148, y: 232 }, { x: 295, y: 232 }, { x: 442, y: 232 }],
  card: 292, pill: { w: 106, h: 38 },
  names: { x: [75, 222, 442], y: 567 },
}
/** On a phone's page the cards go down like steps: each opens lower than the one before it, so the first lines of all of them are seen. */
export const FORK_NARROW: ForkLayout = {
  w: 350, h: 640, grow: 1.15,
  row: { y: 20, step: 112 }, start: { x: 175, y: 60 }, points: 98,
  ends: [{ x: 124, y: 166 }, { x: 175, y: 208 }, { x: 226, y: 250 }],
  card: 244, pill: { w: 102, h: 38 },
  names: { x: [60, 175, 290], y: 560 },
}

/** The way of matter `i`: down to the points, then its own curve. */
export function wayOf(L: ForkLayout, i: number): string {
  const { x, y } = L.start
  const e = L.ends[i]
  const mid = (L.points + e.y) / 2
  return `M${x} ${y} V${L.points} C${x} ${mid + 12} ${e.x} ${mid - 22} ${e.x} ${e.y}`
}
/** A point of that way at `p`, the same curve counted by hand (a still and the film need no DOM for it). */
export function pointOf(L: ForkLayout, i: number, p: number) {
  const { x, y } = L.start
  const e = L.ends[i]
  const down = L.points - y
  const curve = Math.hypot(e.x - x, e.y - L.points) * 1.06
  const d = p * (down + curve)
  if (d <= down) return { x, y: y + d }
  const q = clamp((d - down) / curve)
  const mid = (L.points + e.y) / 2
  const B = (a: number, b: number, c: number, f: number) => (1 - q) ** 3 * a + 3 * (1 - q) ** 2 * q * b + 3 * (1 - q) * q * q * c + q ** 3 * f
  return { x: B(x, x, e.x, e.x), y: B(L.points, mid + 12, mid - 22, e.y) }
}

const TRIP = 1860
export function forkBeats(s: RoutingScenario) {
  const n = s.matters.length
  const pills = 350
  const track = 900
  const trips = s.matters.map((_, i) => 1900 + i * TRIP)
  const names = s.matters.map((_, i) => 1900 + n * TRIP + 350 + i * 750)
  const end = names[n - 1] + 5000
  return { pills, track, trips, names, end, total: end + 900, still: end - 200 }
}

/** The stronger the model, the longer it takes to light: the quick one snaps on, the strongest hums first and then shines the brightest. */
const scriptOf = (power: number): IgnitionName => (power <= 2 ? "snap" : power === 3 ? "blink2" : "hum")
/** A neon tube's brightness by its script (types/swarm.ts) — the models light like the hero's swarm. */
export function neon(name: IgnitionName, t: number): number {
  const { ms, keys } = IGNITIONS[name]
  const q = t / ms
  if (q <= 0) return 0
  if (q >= 1) return 1
  const j = keys.findIndex(([k]) => k > q)
  const [a, va] = keys[j - 1]
  const [c, vc] = keys[j]
  return mix(va, vc, (q - a) / (c - a || 1))
}

export function forkAt(s: RoutingScenario, t: number, L: ForkLayout = FORK_WIDE) {
  const b = forkBeats(s)
  const n = s.matters.length
  const gone = both(run(t, b.end, 700))
  const turn = (i: number) => (L.ends[i].x < L.start.x - 5 ? 38 : L.ends[i].x > L.start.x + 5 ? -38 : 0)
  // the points stand straight, then turn with a click to every next way
  let lever = 0
  b.trips.forEach((at, i) => { lever = mix(lever, turn(i), back(run(t, at + 40, 260), 2.4)) })
  const pills = s.matters.map((_, i) => {
    const u = t - b.trips[i]
    const x0 = L.start.x + (i - (n - 1) / 2) * L.row.step
    const hop = both(run(u, 0, 320))
    const ride = both(run(u, 300, 900))
    const way = pointOf(L, i, ride)
    return { x: mix(x0, way.x, hop), y: mix(L.row.y, way.y, hop), s: back(run(t, b.pills + i * 190, 380)), o: run(t, b.pills + i * 190, 120) * (1 - gone), open: both(run(u, 1160, 620)), ride }
  })
  const land = pills.map((p, i) => settle(run(t, b.trips[i] + 1640, 700), 1))
  const cards = pills.map((p, i) => ({
    x: p.x, y: p.y + (i < n - 1 ? pills.slice(i + 1).reduce((a, q, j) => a + land[i + 1 + j] * 3, 0) : 0) + land[i] * 4 - wave(run(t, b.names[i], 620)) * 12,
    open: p.open, o: p.o, veil: 1 - run(p.open, 0.25, 0.5),
  }))
  const names = s.matters.map((m, i) => ({ o: neon(scriptOf(m.model?.power ?? 1), t - b.names[i]) * (1 - gone), bars: out(run(t, b.names[i] + 500, 700)) * (m.model?.step ?? 0), line: run(t, b.names[i] + 250, 300) }))
  return { lever, track: both(run(t, b.track, 900)), trackOff: gone, pills, cards, names, ways: pills.map((p) => p.ride) }
}
export type ForkState = ReturnType<typeof forkAt>
