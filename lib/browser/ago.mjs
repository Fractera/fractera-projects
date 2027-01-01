// When the browser was last really asked, in words a person reads at a glance (core step 1015; Roma, 2026-12-26, Telegram 4868, 4873: a white card is worth its hour). Pure.
import { hourOf } from '../chat/small-card.mjs'
import { theClock } from '../clock-window.mjs'
import { daysFrom } from '../day-words.mjs'

const NOW = { ru: 'только что', en: 'just now' }
/** «только что» · «3 минуты назад» · after an hour — the day and the hour themselves. @param {number} sec unix seconds @param {{ lang?: string, now?: number, zone?: string }} [how] */
export function agoOf(sec, { lang = 'ru', now = theClock().now(), zone } = {}) {
  const min = Math.floor((now - sec * 1000) / 60_000), l = lang === 'ru' ? 'ru' : 'en'
  if (min < 1) return NOW[l]
  return min < 60 ? new Intl.RelativeTimeFormat(l).format(-min, 'minute') : hourOf(sec * 1000, { lang: l, now, zone })
}

const AT = { ru: '{day} в {hour}', en: '{day} at {hour}' }
/** «сегодня в 18:28» · «вчера в 18:28» · «28 дек в 18:28», of more than half a year ago with its year: when the last answer came, on the wall of this element's person and never of the device (core step 1043, part W). @param {number} ms @param {string} lang */
export function dayAndHour(ms, lang, clock = theClock()) {
  const l = lang === 'ru' ? 'ru' : 'en', n = daysFrom(clock.today(), clock.dayAt(ms))
  const day = n === 0 || n === -1 ? new Intl.RelativeTimeFormat(l, { numeric: 'auto' }).format(n, 'day') : clock.say(ms, l, { day: 'numeric', month: 'short', ...(Math.abs(n) > 183 ? { year: 'numeric' } : {}) }).replace(/\s?г\.$/u, '').replace('.', '')
  return AT[l].replace('{day}', day).replace('{hour}', clock.timeAt(ms))
}
