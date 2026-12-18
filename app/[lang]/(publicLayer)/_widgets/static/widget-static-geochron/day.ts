// The data of screen two, typed. ALL its texts are in day-ru.json: a new version of the texts is that one file swapped (the phone's scenes:
// scenes-ru.json, the same rule).
import raw from "./day-ru.json"
import type { Slide } from "./feed"

export type Tag = [kind: string, label: string, value: string]
export type Place = { name: string; ll: [number, number] }
export type Leg = { from: string; to: string; mode: string; depart: string; min: number; coords: [number, number][] }
// legs: indices into DAY.legs (the trips of the event); a call has no trips but `where` (the place Claire is at) and goes home
export type RawEvent = { t: string; at: string; call?: boolean; where?: Place; leg?: string; legs?: number[]; h: string; p: string; tags: Tag[] }
export type DayEvent = RawEvent & { place: Place }
export type DayData = {
  day: string
  key: string[]
  places: Record<string, Place>
  dayPlaces: string[]
  legs: Leg[]
  phone: { cap: string; q: string; keys: string[]; cls: "old" | "now" }[]
  events: RawEvent[]
  intro: { kicker: string; title: string; text: string }
  ui: Record<string, string> & { scaleLabels: string[]; kbdRows: string[] }
  person: { name: string; line: string; sections: [string, string][]; note: string }
}

export const DAY = raw as unknown as DayData

/** The slide the phone's feed opens with (round 3): the morning card at 06:00 and the reminder's caption — the words of `phone`. */
export const SLIDE: Slide = { morning: { cap: DAY.phone[0].cap, text: DAY.phone[0].q, keys: DAY.phone[0].keys }, reminderCap: DAY.phone[1].cap }

export const EVENTS: DayEvent[] = DAY.events.map((e) => ({ ...e, place: DAY.places[e.at] }))
// the event whose trip(s) each leg is: the trips before it are «behind her», after it «ahead»
export const LEG_OWNER = DAY.legs.map((_, k) => EVENTS.findIndex((e) => (e.legs ?? []).includes(k)))
export const N = EVENTS.length
export const KEY_INDEX = EVENTS.map((e, i) => (DAY.key.includes(e.t) ? i : -1)).filter((i) => i >= 0)

// the scale: 07:00–23:00 on 660 px, the first mark 110 px from the top of the column
export const T0 = 420
export const T1 = 1380
export const TOP = 110
export const H = 660

export const tm = (s: string) => {
  const [h, m] = s.split(":").map(Number)
  return h * 60 + m
}
export const fmt = (t: number) => String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(Math.floor(t % 60)).padStart(2, "0")
export const yAt = (t: number) => Math.max(TOP, TOP + ((t - T0) / (T1 - T0)) * H)

// the anchors: scroll progress → minutes, linear between the events; the centre of event i is (i + 0.5) / N
export const ANCHORS: [number, number][] = [
  [0, T0],
  ...EVENTS.map((e, i) => [(i + 0.5) / N, tm(e.t)] as [number, number]),
  [1, Math.min(T1, tm(EVENTS[N - 1].t) + 150)],
]
export const timeAt = (p: number) => {
  for (let k = 1; k < ANCHORS.length; k++) {
    const [p1, t1] = ANCHORS[k - 1]
    const [p2, t2] = ANCHORS[k]
    if (p <= p2) return t1 + (t2 - t1) * ((p - p1) / (p2 - p1 || 1))
  }
  return ANCHORS[ANCHORS.length - 1][1]
}
