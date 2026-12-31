// «НАПОМНИ» OF THE CONNECTION (core step 1042, plan 12): one entry of this element's own calendar at the moment the limit of the subscription begins anew. It is a moment and no hour, so it holds with no clock kept too.
// At its minute `lib/cron/events/browser-reminder.ts` writes to them with the key back to the road. No timer and no question to anybody stands behind it.
import { catalogOf, newEntry } from '../cron/pen.mjs'
import { editCalendar } from '../engine/hand.mjs'

export const BROWSER_REMINDER = 'browser-reminder', MOST = 8 * 86_400_000
const NAME = { ru: 'Лимит обновился: продолжить подключение браузера', en: 'The limit is renewed: go on connecting the browser' }
/** One road has one reminder: a second press moves it. @param {string} dir @param {{ at: number, lang: string, now?: Date }} p @returns {Promise<boolean>} false — a moment behind, or too far ahead for a limit */
export async function remindOfRoad(dir, { at, lang, now = new Date() }) {
  if (!Number.isFinite(at) || at <= now.getTime() || at > now.getTime() + MOST) return false
  await editCalendar(dir, (plan) => {
    plan.schedules = plan.schedules.filter((s) => s.id !== BROWSER_REMINDER)
    plan.schedules.push(newEntry(plan, { event: BROWSER_REMINDER, id: BROWSER_REMINDER, name: lang === 'ru' ? NAME.ru : NAME.en, repeat: 'once', at: Math.ceil(at / 60_000) * 60_000 + (at - now.getTime() < 60_000 ? 60_000 : 0) }, { events: catalogOf(dir), now }))
  })
  return true
}
