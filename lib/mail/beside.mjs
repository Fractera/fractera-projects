// WHAT THE HQ HOLDS BESIDE A LETTER (core step 1015, part 3; the agreed screen 11: «к какому делу и плану относится»): the matters that go on and the plan of the next two weeks, one line each. They leave with one request for a draft
// and are kept nowhere there; the numbers that come back name the rows «Дело» and «План», which lead into this element. Read by code, no model.
import { elementDirOf, readSchedule } from '../cron/pen.mjs'
import { dayOf } from '../day/day.mjs'
import { MAIL_REMINDER } from './remind.mjs'

/** The door takes at most twenty lines of two hundred characters. */
const MATTERS = 10, PLANS = 10, AHEAD = 14 * 86_400
const WORDS = { ru: { matter: 'Дело', plan: 'План' }, en: { matter: 'Matter', plan: 'Plan' } }
const clean = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

/** «в четверг», as the drawing lang-1 says it; by the day of the week, Sunday first. */
const ON = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу']
/** The day of a moment in the words of the row «План». Pure. @param {number} ms @param {{ lang: string, zone: string }} how */
export function onDay(ms, { lang, zone }) {
  const day = (o) => new Intl.DateTimeFormat(lang === 'ru' ? 'ru' : 'en-GB', { timeZone: zone, ...o }).format(ms)
  return lang === 'ru' ? ON[new Date(`${new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(ms)}T00:00:00Z`).getUTCDay()] : day({ weekday: 'long' })
}
/** «Звонок, во вторник» on one line of a phone: a long name gives way, the day never does. Pure. */
export function planRow(name, day, short) {
  const ROW = 21, whole = `${name}, ${day}`
  if (whole.length <= ROW) return whole
  const left = ROW - short.length - 2
  return `${name.length > left ? `${name.slice(0, left - 1).trim()}…` : name}, ${short}`
}

/** The row «План» of one event: its name with the day, and the way to that day. Beyond these two weeks a day of the week says nothing, the date stands there. Pure. @param {string} name @param {number} at ms @param {{ lang: string, zone: string, now?: number, href?: string }} how */
export function planTo(name, at, { lang, zone, now = Date.now(), href = lang }) {
  const say = (o, l = lang === 'ru' ? 'ru' : 'en-GB') => new Intl.DateTimeFormat(l, { timeZone: zone, ...o }).format(at), date = say({ day: 'numeric', month: 'short' }).replace('.', '')
  return { kind: /** @type {const} */ ('plan'), title: at - now > AHEAD * 1000 ? planRow(name, date, date) : planRow(name, onDay(at, { lang, zone }), say({ weekday: 'short' })), href: `/${href}/tg/plan?day=${say({ year: 'numeric', month: '2-digit', day: '2-digit' }, 'en-CA')}` }
}

/** @param {any} sql @param {{ lang: string, zone: string, now?: number, dir?: string }} how @returns {Promise<{ line: string, kind: 'matter' | 'plan', title: string, href: string }[]>} */
export async function besideLetter(sql, { lang, zone, now = Date.now(), dir = elementDirOf() }) {
  const l = lang === 'ru' ? 'ru' : 'en', w = WORDS[l], from = Math.floor(now / 1000), say = (o) => new Intl.DateTimeFormat(l === 'ru' ? 'ru' : 'en-GB', { timeZone: zone, ...o })
  const open = await sql("SELECT id, title, project FROM tg_nodes WHERE kind = 'file' AND state IN ('open', 'waiting') ORDER BY last_event DESC, rowid DESC LIMIT ?", [MATTERS])
  // a reminder of a letter is no plan of theirs
  const plan = readSchedule(dir), { matters } = await dayOf(sql, { ...plan, schedules: plan.schedules.filter((s) => s.event !== MAIL_REMINDER) }, { from, to: from + AHEAD, now: from })
  const plans = matters.filter((m) => !m.itself && !m.done && m.from >= from).slice(0, PLANS)
  return [
    ...open.map((n) => ({ line: `${w.matter}: ${clean(n.title, 180)}`, kind: /** @type {const} */ ('matter'), title: clean(n.title, 80), href: `/${l}/tg/projects/${n.project}/${n.id}` })),
    ...plans.map((m) => {
      const at = m.from * 1000, name = clean(m.title || m.matter, 100)
      return { line: `${w.plan}: ${say({ weekday: 'long', day: 'numeric', month: 'long' }).format(at)}, ${say({ hour: '2-digit', minute: '2-digit' }).format(at)}, ${name}`, ...planTo(name, at, { lang: l, zone, now }) }
    }),
  ]
}
