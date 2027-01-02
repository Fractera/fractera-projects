// THERE IS ROOM IN THE LIMIT OF THE SUBSCRIPTION AGAIN (core step 1043, 17; the architect, 2 January 2027, 6983: «я уже лимит обновил но избавиться от этого баннера не могу»). One function for every road the news comes by:
// a good answer of `chrome/list` or `chrome/open` (`check.mjs`, `browser/api/chrome`), and the core's word that the Claude account of the node is another one (`POST /api/hq { do: "account" }`).
// 🔒 The hour a refusal named is believed until that moment and no longer. Lifted too early, it costs one refused press; held too long, a whole evening.
import { readSchedule } from '../cron/pen.mjs'
import { editCalendar, freeFacts } from '../engine/hand.mjs'
import { BROWSER_REMINDER } from './remind.mjs'
import { lastOf, liftStop } from './store.mjs'

/** @param {{ sql: import('./store.mjs').Sql, dir?: string }} io `dir` — this element's folder, where the calendar lives; none — the store alone is moved @param {'list' | 'open' | null} [what] the answer that has just been kept; none — the word of the core */
export async function roomCame({ sql, dir }, what = null) {
  await liftStop(sql, what)
  const dared = (/** @type {Promise<unknown>} */ act) => act.catch((e) => console.error('[chrome/room]', e instanceof Error ? e.message : e))
  // what the person said while the planner's head had no limit waits by the same old hour: it is thought over within a minute (`limit` — the reason `lib/engine/loop.mjs` keeps)
  if (dir) await dared(freeFacts(sql, dir, 'limit'))
  // their Chrome is connected: there is nothing to go on with, so the reminder would call for nothing. Else it stays, for it was promised
  if (dir && what && (await lastOf(sql)).mine?.on) await dared(forgetRoad(dir))
}
/** «Напомни» goes: they went on with the road, or their Chrome is connected. The calendar is written only when the entry is there. @param {string} dir */
export async function forgetRoad(dir) {
  if (readSchedule(dir).schedules.some((s) => s.id === BROWSER_REMINDER)) await editCalendar(dir, (plan) => { plan.schedules = plan.schedules.filter((s) => s.id !== BROWSER_REMINDER) })
}
