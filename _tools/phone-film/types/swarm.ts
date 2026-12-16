// A file of the tool phone-film: the swarm of notification cards behind a hero — pure (node step 980; Roma, Telegram 1690, 1700, 1703,
// 1707: the 20 % variant). Every slot lives its own life: a card stays a random 2–6 s, fades, 2 s of nothing, then a new card appears in
// its place shifted sideways and turned a few degrees, keeping its zone's look. Seeded, so a still at `t` is the film at `t`.

/** One service's look and its five matters: [title, context, text, time]. */
export type SwarmService = { name: string; color: string; mark: string; cards: [string, string, string, string][] }

/** A place on the layer: x, y in % of the layer, the card's scale, its zone. L — faint behind the title, R — readable under the phone,
 *  F — far (small, a little soft), E — the edge (big, out of focus). */
export type SwarmSlot = { x: number; y: number; scale: number; zone: "L" | "R" | "F" | "E" }

export type SwarmCardAt = {
  slot: number
  service: SwarmService
  card: [string, string, string, string]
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
// Roma 1751: «плавную вспыхивающий плавную затухающую чтобы их мерцание не отвлекало» — long, eased fades
const FADE_IN = 1600
const FADE_OUT = 1800
const GAP = 2000

/** A number 0…1 from integers — the same every time (mulberry32 of a mixed seed). */
export function seeded(...n: number[]): number {
  let a = n.reduce((h, x) => Math.imul(h ^ (x + 0x9e3779b9), 0x85ebca6b) >>> 0, 0x2545f491)
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** The life of slot `i`'s k-th card: how long it stays (2–6 s) and its whole cycle with the fades and the gap. */
const lifeOf = (i: number, k: number) => 2000 + Math.round(seeded(i, k, 1) * 4000)
const cycleOf = (i: number, k: number) => FADE_IN + lifeOf(i, k) + FADE_OUT + GAP

/** Every slot's card at `t` ms: which service and matter, how visible, how shifted and turned. Pure. */
export function swarmAt(slots: SwarmSlot[], services: SwarmService[], t: number): SwarmCardAt[] {
  // mixed once, the same way every time: neighbouring slots do not all start with the messengers
  const pool = services.flatMap((s) => s.cards.map((card) => ({ service: s, card }))).map((c, j) => ({ c, r: seeded(j, 9) })).sort((a, b) => a.r - b.r).map((x) => x.c)
  if (!pool.length) return []
  return slots.map((s, i) => {
    let at = t - Math.round(seeded(i, 0, 7) * 3000) // the slots never start together
    let k = 0
    if (at < 0) return { ...base(s, i, 0, pool, slots.length), opacity: 0 }
    while (at >= cycleOf(i, k)) { at -= cycleOf(i, k); k += 1 }
    const life = lifeOf(i, k)
    const zone = ZONES[s.zone]
    const ease = (x: number) => x * x * (3 - 2 * x) // smoothstep: no jump at the start or the end of a fade
    const shown = at < FADE_IN ? ease(at / FADE_IN) : at < FADE_IN + life ? 1 : at < FADE_IN + life + FADE_OUT ? ease(1 - (at - FADE_IN - life) / FADE_OUT) : 0
    return { ...base(s, i, k, pool, slots.length), opacity: Math.round(zone.o * shown * 1000) / 1000 }
  })
}

function base(s: SwarmSlot, i: number, k: number, pool: { service: SwarmService; card: [string, string, string, string] }[], n: number) {
  // each slot owns its own share of the pool (every n-th matter), so two slots never show one matter at once (✗ the first still
  // showed «Пин-магазин» twice); a slot walks its share in turn
  const share = Math.max(1, Math.floor(pool.length / n))
  const pick = pool[(i % pool.length) + n * (k % share) < pool.length ? (i % pool.length) + n * (k % share) : i % pool.length]
  const zone = ZONES[s.zone]
  // the first card stands where the slot is; every next one is shifted sideways and turned a few degrees (Roma 1690)
  const dx = k === 0 ? 0 : Math.round((seeded(i, k, 3) < 0.5 ? -1 : 1) * (8 + seeded(i, k, 4) * 22))
  const rotate = Math.round((seeded(i, k, 5) * 2 - 1) * 5 * 10) / 10
  const blur = zone.b < 0 ? Math.round((1.2 + (s.scale - 1) * 2.2) * 10) / 10 : zone.b
  return { slot: i, service: pick.service, card: pick.card, opacity: 0, blur, dx, rotate, scale: s.scale, x: s.x, y: s.y }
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
