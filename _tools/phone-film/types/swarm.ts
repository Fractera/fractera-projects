// A file of the tool phone-film: the swarm of notification cards behind a hero — pure (node step 980; Roma, Telegram 1690, 1700, 1703,
// 1707: the 20 % variant; 1758: «как будто это город неоновых огней» — every card lights up by its own script, like a fluorescent tube:
// one snaps on, one after two blinks, one after three, one after a blink and a long half-bright hum; slow fades made the site look frozen).
// Seeded, so a still at `t` is the film at `t`. The ignitions are data here; the component writes them as CSS keyframes — one source.

/** One service's look and its five matters: [title, context, text, time]. */
export type SwarmService = { name: string; color: string; mark: string; cards: [string, string, string, string][] }

/** A place on the layer: x, y in % of the layer, the card's scale, its zone. L — faint behind the title, R — readable under the phone,
 *  F — far (small, a little soft), E — the edge (big, out of focus). */
export type SwarmSlot = { x: number; y: number; scale: number; zone: "L" | "R" | "F" | "E" }

/** A light's script: its length and its levels [time 0…1, brightness 0…1] — close points make the snaps of a fluorescent tube. */
export type Ignition = { ms: number; keys: [number, number][] }
export const IGNITIONS = {
  snap: { ms: 160, keys: [[0, 0], [1, 1]] },
  blink2: { ms: 1000, keys: [[0, 0], [0.05, 1], [0.12, 0], [0.32, 0], [0.37, 1], [0.44, 0.12], [0.6, 0.12], [0.66, 1], [1, 1]] },
  blink3: { ms: 1300, keys: [[0, 0], [0.04, 1], [0.1, 0], [0.24, 0], [0.28, 1], [0.34, 0], [0.48, 0], [0.52, 1], [0.58, 0.15], [0.7, 0.15], [0.75, 1], [1, 1]] },
  hum: { ms: 2600, keys: [[0, 0], [0.04, 1], [0.09, 0], [0.16, 0], [0.19, 0.45], [0.8, 0.5], [0.84, 1], [1, 1]] },
} satisfies Record<string, Ignition>
export type IgnitionName = keyof typeof IGNITIONS
const NAMES = Object.keys(IGNITIONS) as IgnitionName[]
/** Going dark: a short stutter, never a slow fade (1758). */
export const OFF: Ignition = { ms: 300, keys: [[0, 1], [0.25, 0.3], [0.4, 0.85], [0.55, 0.2], [1, 0]] }
const GAP = 2000

export type SwarmPhase = "dark" | "ignite" | "on" | "off"
export type SwarmCardAt = {
  slot: number
  k: number
  service: SwarmService
  card: [string, string, string, string]
  phase: SwarmPhase
  /** ms already spent in the phase, and how long the phase lasts in all */
  elapsed: number
  length: number
  ignition: IgnitionName
  /** the zone's full brightness, and the brightness at this moment (the script × the zone) */
  max: number
  opacity: number
  blur: number
  dx: number
  rotate: number
  scale: number
  x: number
  y: number
}

/** The zones' look (the approved mock, `logs/980-hero/hero-swarm-o0.2.png`): opacity and blur; L's blur grows with the card's size. */
export const ZONES = { L: { o: 0.2, b: -1 }, R: { o: 1, b: 0 }, F: { o: 0.9, b: 0.7 }, E: { o: 0.7, b: 9 } } as const

/** A number 0…1 from integers — the same every time. */
export function seeded(...n: number[]): number {
  let a = n.reduce((h, x) => Math.imul(h ^ (x + 0x9e3779b9), 0x85ebca6b) >>> 0, 0x2545f491)
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** The script's brightness at a fraction of it: straight lines between its points. */
export function levelAt(keys: [number, number][], f: number): number {
  if (f <= keys[0][0]) return keys[0][1]
  for (let j = 1; j < keys.length; j++) {
    const [t1, v1] = keys[j]
    const [t0, v0] = keys[j - 1]
    if (f <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (f - t0)) / (t1 - t0)
  }
  return keys[keys.length - 1][1]
}

const ignitionOf = (i: number, k: number): IgnitionName => NAMES[Math.floor(seeded(i, k, 6) * NAMES.length)]
const lifeOf = (i: number, k: number) => 2000 + Math.round(seeded(i, k, 1) * 4000)
/** Roma 1766: «по мере того как идёт переписка в нашем телефоне порядка в нашей жизни становится все больше» — the first round every
 *  card lights, the second half of them, the third a quarter, the fourth a rare one, the fifth one single card somewhere, then the
 *  screen stays clean and calm. A round = a slot's k-th card. */
export const CALM_AFTER = 5
const SHARE = [1, 0.5, 0.25, 0.1]
let LAST = -1 // the one slot of the fifth round, set per call by the number of slots
export function litIn(i: number, k: number, n: number): boolean {
  if (k < SHARE.length) return k === 0 || seeded(i, k, 8) < SHARE[k]
  if (k === CALM_AFTER - 1) return i === (LAST >= 0 ? LAST : Math.floor(seeded(n, 11) * n))
  return false
}
const phasesOf = (i: number, k: number, n: number): [SwarmPhase, number][] => {
  const lit = litIn(i, k, n)
  const ign = IGNITIONS[ignitionOf(i, k)].ms
  // a round without light keeps its length in the dark, so the rounds stay in step
  return lit ? [["ignite", ign], ["on", lifeOf(i, k)], ["off", OFF.ms], ["dark", GAP]] : [["dark", ign + lifeOf(i, k) + OFF.ms + GAP]]
}

/** Every slot's card at `t` ms: which matter, which phase of its light, how bright, how shifted and turned. Pure. */
export function swarmAt(slots: SwarmSlot[], services: SwarmService[], t: number): SwarmCardAt[] {
  // mixed once, the same way every time: neighbouring slots do not all start with the messengers
  const pool = services.flatMap((s) => s.cards.map((card) => ({ service: s, card }))).map((c, j) => ({ c, r: seeded(j, 9) })).sort((a, b) => a.r - b.r).map((x) => x.c)
  if (!pool.length) return []
  return slots.map((s, i) => {
    const wait = Math.round(seeded(i, 0, 7) * 3000) // the slots never light together
    if (t < wait) return card(s, i, 0, pool, slots.length, "dark", t, wait)
    let at = t - wait
    LAST = Math.floor(seeded(slots.length, 11) * slots.length)
    for (let k = 0; ; k++) {
      // after the fifth round the slot is dark for good: no more steps, no more timers
      if (k >= CALM_AFTER) return card(s, i, k, pool, slots.length, "dark", at, Infinity)
      for (const [phase, length] of phasesOf(i, k, slots.length)) {
        if (at < length) return card(s, i, k, pool, slots.length, phase, at, length)
        at -= length
      }
    }
  })
}

function card(s: SwarmSlot, i: number, k: number, pool: { service: SwarmService; card: [string, string, string, string] }[], n: number, phase: SwarmPhase, elapsed: number, length: number): SwarmCardAt {
  // each slot owns its own share of the pool (every n-th matter): two slots never show one matter at once; a slot walks its share in turn
  const share = Math.max(1, Math.floor(pool.length / n))
  const idx = (i % pool.length) + n * (k % share)
  const pick = pool[idx < pool.length ? idx : i % pool.length]
  const zone = ZONES[s.zone]
  const ignition = ignitionOf(i, k)
  const f = length && Number.isFinite(length) ? elapsed / length : 1
  const level = phase === "ignite" ? levelAt(IGNITIONS[ignition].keys, f) : phase === "on" ? 1 : phase === "off" ? levelAt(OFF.keys, f) : 0
  // the first card stands where the slot is; every next one is shifted sideways and turned a few degrees (Roma 1690)
  const dx = k === 0 ? 0 : Math.round((seeded(i, k, 3) < 0.5 ? -1 : 1) * (8 + seeded(i, k, 4) * 22))
  const rotate = Math.round((seeded(i, k, 5) * 2 - 1) * 5 * 10) / 10
  const blur = zone.b < 0 ? Math.round((1.2 + (s.scale - 1) * 2.2) * 10) / 10 : zone.b
  return { slot: i, k, service: pick.service, card: pick.card, phase, elapsed, length, ignition, max: zone.o, opacity: Math.round(zone.o * level * 1000) / 1000, blur, dx, rotate, scale: s.scale, x: s.x, y: s.y }
}

/** The ignitions and the going-dark as CSS keyframes (`pf-<name>`), the brightness × the card's `--o`. */
export function swarmKeyframes(): string {
  const kf = (name: string, g: Ignition) => `@keyframes pf-${name}{${g.keys.map(([f, v]) => `${Math.round(f * 1000) / 10}%{opacity:calc(var(--o) * ${v})}`).join("")}}`
  return [...NAMES.map((n) => kf(n, IGNITIONS[n])), kf("off", OFF)].join("")
}

/** The approved mock's places (1440 × 1075 hero, `logs/980-hero/mock.mjs`) in % — left faint and growing to the edge, right readable. */
export const HERO_SLOTS: SwarmSlot[] = [
  [-52.8, 10.2, 3.2, "L"], [-44.4, 43.7, 2.9, "L"], [-50, 74.4, 3.1, "L"], [-13.9, 3.7, 2.1, "L"], [-10.4, 30.7, 1.9, "L"],
  [-8.3, 59.5, 2.0, "L"], [11.8, 19.5, 1.55, "L"], [13.9, 48.4, 1.5, "L"], [12.5, 76.3, 1.6, "L"], [27.1, 8.4, 1.25, "L"],
  [29.2, 36.3, 1.2, "L"], [30.6, 64.2, 1.15, "L"], [36.8, 23.3, 1.0, "L"], [37.5, 52.1, 1.0, "L"],
  [44.4, 11.9, 0.95, "R"], [69.4, 11.9, 0.9, "R"], [45.8, 27.9, 0.92, "R"], [72.9, 27.9, 0.95, "R"], [47.9, 43.7, 0.95, "R"],
  [71.5, 43.7, 0.9, "R"], [45.1, 59.5, 0.92, "R"], [73.6, 60, 0.95, "R"], [48.6, 75.3, 0.95, "R"], [70.8, 76.3, 0.9, "R"],
  [62.5, 6.5, 0.72, "F"], [81.9, 19.5, 0.7, "F"], [83.3, 52.1, 0.7, "F"], [44.4, 52.1, 0.7, "F"],
  [86.8, 3.7, 1.35, "E"], [88.2, 33.5, 1.45, "E"], [86.1, 65.1, 1.4, "E"],
].map(([x, y, scale, zone]) => ({ x: x as number, y: y as number, scale: scale as number, zone: zone as SwarmSlot["zone"] }))
