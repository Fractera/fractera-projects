// A file of the tool phone-film: the scene «every matter has its own time» (node step 980; Roma, Telegram 1836, 1840) — a canvas of many
// matters under a scale of days and hours. They fly past, the ones this message touched flash, their dots and today's tasks come, the rest
// makes room for a new matter that reaches through the night, and time runs to its hour under a line that stands still. Pure.
import type { FilmControls } from "./phone-film"
import type { FilmCard } from "./phone-film"
import { back, both, clamp, mix, out, run, wave } from "./motion"

/** A moment on the tape: the day (0 — today, −3 — three days ago) and its hour. */
export type At = [number, number]
type Task = { title: string; sub: string }
export type Lane = {
  name: string
  color: string
  from: At
  to: At
  dots: At[]
  /** a matter of this message: since when it lives (its name flashes), and today's task at one of its dots */
  hero?: { since: string; dot: number } & Task
}
export type PlanScenario = {
  /** the words of the round button that stops the scene and plays it on; without them there is no button */
  controls?: FilmControls
  /** the names of the days on the tape, from today; the hours drawn of each — the night between them is folded into a narrow band */
  days: string[]
  hours: [number, number]
  /** the hour the scene opens at, and the moment its tape runs to */
  now: number
  till: At
  /** hours are written «2 pm», not «14:00» */
  twelve?: boolean
  lanes: Lane[]
  /** the new matter: its strip spans its two dots */
  fresh: { name: string; color: string; dots: ({ at: At } & Task)[] }
  message: FilmCard
}

/** The first thing that would draw wrong, named — or null. */
export function checkPlan(s: PlanScenario): string | null {
  if (!s?.lanes?.length) return "the plan has no matters"
  if (!(s.hours?.[0] < s.hours?.[1])) return "the plan's hours are [from, to]"
  if (!(s.now >= s.hours[0] && s.now < s.hours[1])) return "the plan opens inside the hours it draws"
  if (!s.days?.[s.till?.[0]]) return "the tape runs to a day that has no name"
  for (const l of s.lanes) {
    if (l.hero && !l.dots[l.hero.dot]) return `«${l.name}»: its task stands at a dot it does not have`
  }
  if (!s.lanes.some((l) => l.hero)) return "no matter of this message on the canvas"
  if (s.fresh?.dots?.length !== 2) return "the new matter has two dots: made, and its hour"
  return null
}

export type PlanLayout = {
  w: number
  h: number
  grow: number
  /** the still line; the scale under its clock; the canvas of matters */
  line: number
  scale: { y: number; h: number }
  canvas: { y: number; pad: number }
  /** a matter's row, how many are seen; an hour and a folded night in px; an hour is named every … hours */
  row: number
  seen: number
  hour: number
  night: number
  every: number
  /** how big a flashing name gets */
  flash: number
  /** callouts: today's tasks from the first and the next hero, the new matter's two: how far their shelf begins from the dot, its length (a
   *  negative one runs left); `under` — the words hang under the shelf, where the line to it would cross them */
  calls: { dx: number; dy: number; length: number; under?: boolean }[]
  /** letters of a callout: its task, its hour */
  type: [number, number]
  message: { x: number; y: number; w: number }
}
export const PLAN_WIDE: PlanLayout = {
  w: 590, h: 656, grow: 1, line: 138, scale: { y: 36, h: 62 }, canvas: { y: 108, pad: 14 }, row: 67, seen: 8, hour: 30, night: 32, every: 2, flash: 2.2,
  calls: [{ dx: 30, dy: 66, length: 236 }, { dx: 14, dy: -78, length: 272 }, { dx: 26, dy: 58, length: 168 }, { dx: -34, dy: 112, length: -150 }], type: [18, 13], message: { x: 118, y: 330, w: 322 },
}
export const PLAN_NARROW: PlanLayout = {
  w: 350, h: 640, grow: 1.15, line: 70, scale: { y: 34, h: 58 }, canvas: { y: 102, pad: 12 }, row: 66, seen: 8, hour: 17.6, night: 24, every: 4, flash: 1.48,
  calls: [{ dx: 20, dy: 66, length: 214 }, { dx: -70, dy: 31, length: 240, under: true }, { dx: 20, dy: 56, length: 146 }, { dx: -26, dy: 112, length: -140 }], type: [16.5, 12.5], message: { x: 22, y: 322, w: 306 },
}

/** A moment's place on the tape, px from the first hour of today. */
export function tapeOf(s: PlanScenario, L: PlanLayout, [day, hour]: At): number {
  const [a, b] = s.hours
  return day * ((b - a) * L.hour + L.night) + (clamp(hour, a, b) - a) * L.hour
}
/** The moment under a place of the tape: the folded night runs by in its few px. */
export function timeOf(s: PlanScenario, L: PlanLayout, x: number): At {
  const [a, b] = s.hours
  const day = (b - a) * L.hour + L.night
  const d = Math.floor(x / day)
  const rest = x - d * day
  if (rest <= (b - a) * L.hour) return [d, a + rest / L.hour]
  const h = b + ((rest - (b - a) * L.hour) / L.night) * (24 - b + a)
  return h >= 24 ? [d + 1, h - 24] : [d, h]
}

export function planBeats(s: PlanScenario) {
  const heroes = s.lanes.map((l, i) => (l.hero ? i : -1)).filter((i) => i >= 0)
  const n = heroes.length
  const reel = 350
  const flash = heroes.map((_, k) => reel + 2300 + 200 + k * 950)
  const normal = flash[n - 1] + 1500 // a name that flashed stays big until the last one has been read, then all go back
  const dots = normal + 520
  const calls = dots + 1150
  const off = calls + (n - 1) * 450 + 900 + 1500
  const down = off + 250
  const holder = down + 550
  const strip = holder + 1700
  const told = strip + 1050
  const quiet = told + 450 + 900 + 1500
  const ride = quiet + 250
  const hit = ride + 2900
  const end = hit + 4200
  return { heroes, reel, flash, normal, dots, calls, off, down, holder, strip, told, quiet, ride, hit, end, total: end + 900, still: quiet - 100 }
}

export function planAt(s: PlanScenario, t: number, L: PlanLayout = PLAN_WIDE) {
  const b = planBeats(s)
  const n = s.lanes.length
  const gone = both(run(t, b.end, 600))
  const now = tapeOf(s, L, [0, s.now])
  // time goes by unseen while the canvas is shown, then runs to the new matter's hour
  const tape = mix(now, tapeOf(s, L, s.till), both(run(t, b.ride, 2900)))
  const heroOf = (i: number) => b.heroes.indexOf(i)
  const told = run(t, b.calls - 250, 450) - run(t, b.off, 400)
  const lanes = s.lanes.map((l, i) => {
    const k = heroOf(i)
    const u = k < 0 ? -1 : t - b.flash[k]
    const big = k < 0 ? 0 : back(run(u, 0, 420), 2) - both(run(t, b.normal, 420))
    const quietly = Math.max(told, run(t, b.told - 200, 450) - run(t, b.quiet, 400), run(t, b.hit - 300, 500))
    // while the names of this message's matters are big, and while their tasks are told, the other matters stand back
    const named = run(t, b.flash[0], 300) - run(t, b.normal, 420)
    const dim = k < 0 ? Math.max(named * 0.74, quietly * 0.84) : t > b.off ? quietly * 0.84 : 0
    return {
      big, light: k < 0 ? 0 : wave(run(u, 0, 900)) ** 0.7, since: k < 0 ? 0 : out(run(u, 320, 260)) * (1 - run(t, b.normal - 60, 260)), o: 1 - dim,
      dots: l.dots.map((_, j) => (k < 0 ? 1 : back(run(t, b.dots + k * 140 + j * 130, 380), 2.2))),
    }
  })
  const calls = b.heroes.map((_, k) => run(t, b.calls + k * 450, 900) - out(run(t, b.off + k * 60, 320)))
  const ready = run(t, b.strip, 350)
  return {
    open: out(run(t, 0, 500)) * (1 - gone), gone, tape, time: timeOf(s, L, tape),
    line: out(run(t, 120, 650)),
    // the list comes from above and flies down until its first matter stands at the top; then everything goes one row lower
    scroll: -(1 - (1 - (1 - run(t, b.reel, 2300)) ** 3.2)) * n * L.row, shift: both(run(t, b.down, 700)) * L.row,
    lanes, calls,
    holder: { o: run(t, b.holder, 300) * (1 - ready), shine: ((t - b.holder) % 950) / 950 },
    fresh: {
      name: out(run(t, b.strip + 80, 420)), grow: both(run(t, b.strip + 120, 950)),
      dots: [back(run(t, b.strip + 160, 380), 2.2), back(run(t, b.strip + 900, 400), 2.2)],
      calls: [0, 1].map((j) => run(t, b.told + j * 450, 900) - out(run(t, b.quiet + j * 60, 320))),
      hit: wave(run(t, b.hit - 80, 900)), lit: run(t, b.hit - 80, 160),
    },
    spark: run(t, b.hit + 60, 340), message: back(run(t, b.hit + 360, 520), 1.2) * (1 - gone),
  }
}
export type PlanState = ReturnType<typeof planAt>
