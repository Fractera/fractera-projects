// A file of the tool phone-film: the few motions its scenes are made of — pure numbers of time, no DOM (node step 980; Roma 1817, 1822).

export const clamp = (x: number, lo = 0, hi = 1) => (x < lo ? lo : x > hi ? hi : x)
/** 0…1 while `t` runs `ms` from `from`. */
export const run = (t: number, from: number, ms: number) => clamp((t - from) / ms)
export const mix = (a: number, b: number, p: number) => a + (b - a) * p
/** comes in fast and stops softly */
export const out = (p: number) => 1 - (1 - p) ** 3
/** falls: slow, then faster and faster */
export const into = (p: number) => p * p
/** leaves softly and arrives softly — a thing carried from place to place */
export const both = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2)
/** comes in a little past its place and back */
export const back = (p: number, s = 1.5) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2
/** what has landed trembles and comes to rest: 0 → ±1 → 0 */
export const settle = (p: number, turns = 1.5) => (p <= 0 || p >= 1 ? 0 : Math.exp(-4.5 * p) * Math.sin(p * Math.PI * 2 * turns))
/** up and down once: 0 → 1 → 0 */
export const wave = (p: number) => (p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI))
