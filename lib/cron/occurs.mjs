// THE CALENDAR'S DAY RULE — one source for the element's server (`due.ts`) and for scripts Next does not start (node step 912-2: the
// Mini App's three numbers and the agent's `npm run projects` count «with tasks» and «today» by the same rule the clock fires by).
// Pure functions over a schedule entry on today's wall (`readSchedule`): `{ time: "HH:MM", repeat, start: "YYYY-MM-DD", until?, enabled }`. The rule itself is
// `fits` of `moment.cjs` (core step 1036-3); what repeats at a place goes by the days of the place, so by moments.
import { fits, onDay } from './moment.cjs'

const pad = (n) => String(n).padStart(2, '0')
/** @param {Date} d */
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
/** @param {Date} d */
export const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

/** One day of a repeating entry that was closed or moved alone (core step 1024): `skip`, days of their wall. The rule of the moment (`moment.cjs`) knows nothing of it, so whoever asks it asks here first.
 *  @param {{ repeat: string, skip?: string[] }} s @param {string} key @returns {boolean} */
export const skipped = (s, key) => s.repeat !== 'once' && Boolean(s.skip?.includes(key))
/** Whether an entry fires on that day (its time aside).
 *  @param {{ repeat: string, start: string, until?: string, skip?: string[] }} s @param {Date} day @returns {boolean} */
export function occursOn(s, day) {
  const key = ymd(day)
  if (skipped(s, key)) return false
  return s.said && s.repeat !== 'once' ? onDay(s, key, s.tz) !== null : fits(s, key)
}

/** Switched off: its own `enabled: false`, or «every repeating entry paused» (a one-time entry still fires).
 *  @param {{ repeatsPaused?: boolean }} plan @param {{ enabled?: boolean, repeat: string }} s */
export const isOff = (plan, s) => !s.enabled || (plan.repeatsPaused === true && s.repeat !== 'once')

/** The two questions the Mini App's numbers ask of an entry id: is it on, and does it fire today.
 *  @param {{ repeatsPaused?: boolean, schedules: { id: string, enabled?: boolean, repeat: string, start: string, until?: string }[] } | null} plan
 *  @param {Date} [now] */
export function entryChecks(plan, now = new Date()) {
  const byId = new Map((plan?.schedules ?? []).map((s) => [s.id, s]))
  const on = (id) => { const s = id ? byId.get(id) : null; return Boolean(plan && s && !isOff(plan, s)) }
  return { active: on, today: (id) => on(id) && occursOn(byId.get(id), now) }
}
