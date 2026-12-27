// A LETTER THAT DID NOT REACH EVERYBODY, AND ONE THAT MAY HAVE GONE (core step 1015, the drawing 3a Roma agreed to on 27 December 2026): «Ушло двоим из трёх», each by name with the hour or «не ушло», and one key for those alone. Counted over every action of this one
// letter: whoever it did not reach has an action of their own (`tookIn` of `tools.mjs`), and a second try may part them again. 🔒 It tells of those the letter surely reached and surely did not: one it MAY have reached is no row, is not counted and is never said to have got it or not (the core, 27 December). The words are made when it is asked and stand with the question (`about.card`): a talk read a week later shows what was asked then. Pure.
import { matesOf } from './actions.mjs'

const short = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trim()}…` : t }
/** A reason after a colon: a common word begins small, a name (Google, Gmail) does not. */
const low = (s) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim().replace(/[.\s]+$/, ''); return /^\p{Script=Cyrillic}[\p{Ll}\s]/u.test(t) ? t[0].toLowerCase() + t.slice(1) : t }
/** Up to three by name, of more the first two and how many are left. */
const listed = (names, lang, more) => new Intl.ListFormat(lang).format(names.length > 3 ? [...names.slice(0, 2), more(names.length - 2)] : names)
const TO = ['', 'одному', 'двоим', 'троим', 'четверым', 'пятерым', 'шестерым', 'семерым', 'восьмерым', 'девятерым', 'десятерым'], OF = ['', 'одного', 'двух', 'трёх', 'четырёх', 'пяти', 'шести', 'семи', 'восьми', 'девяти', 'десяти']
/** A firm stands in quotes of its own. */
const FIRM = /^«.+»$/
const NUMBER = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const WORDS = {
  ru: {
    title: (n, all) => (OF[all] ? `Ушло ${TO[n]} из ${OF[all]}` : `Ушло ${n} из ${all}`),
    // a firm stands in quotes of its own and is «она»; whether anybody else is «он» or «она» nobody told us, and it is never guessed
    missed: (names, why) => (names.length > 1 ? `${listed(names, 'ru', (n) => `ещё ${n}`)} письмо не получили${why ? `: ${low(why)}` : ''}.` : FIRM.test(names[0]) ? `${names[0]} письмо не получила${why ? `: ${low(why)}` : ''}.` : `${names[0]}: письмо не дошло${why ? `, ${low(why)}` : ''}.`),
    again: (names) => `Ещё раз, только ${names.length > 2 ? `этим ${TO[names.length] ?? names.length}` : listed(names.map((x) => short(x, 28)), 'ru')}`, drop: 'Не отправлять',
    unsure: 'Не знаю, ушло ли письмо', cut: (who) => `Связь оборвалась в последний миг, в «Отправленных» его нет. Второй раз сам не отправлю, чтобы ${FIRM.test(who) ? `${who} не получила два` : 'не пришло два одинаковых'}.`, wait: 'Подождать ответа', resend: 'Отправить ещё раз',
  },
  en: {
    title: (n, all) => (NUMBER[all] ? `Sent to ${NUMBER[n]} of ${NUMBER[all]}` : `Sent to ${n} of ${all}`),
    missed: (names, why) => `${listed(names, 'en', (n) => `${n} more`)} did not get the letter${why ? `: ${low(why)}` : ''}.`,
    again: (names) => `Once more, only ${names.length > 2 ? `these ${NUMBER[names.length] ?? names.length}` : listed(names.map((x) => short(x, 28)), 'en')}`, drop: 'Do not send',
    unsure: 'I do not know whether the letter went', cut: (who) => `The connection broke at the last moment, and it is not in «Sent». I will not send it again by myself, so that ${who} does not get two.`, wait: 'Wait for an answer', resend: 'Send it again',
  },
}

/** How the history says to whom one letter went (the drawing 1b): «Письмо троим: Педро, Басилио, «Мебель Юг»». */
export function letterTo(names, lang) {
  const n = names.length, ru = String(lang ?? '').startsWith('ru')
  if (n === 1) return ru ? `Письмо: ${names[0]}` : `A letter to ${names[0]}`
  return `${ru ? `Письмо ${TO[n] ?? `${n} адресатам`}` : `A letter to ${NUMBER[n] ?? n}`}: ${names.join(', ')}`
}

/** What is asked about one the letter MAY have reached, once the box was read again and it is not there (the drawing 56). The card names whom by the address, the words outside of the card by the name. @param {{ address: string, name?: string }} to */
export function unsureOf(to, { lang }) {
  const w = WORDS[String(lang ?? '').startsWith('ru') ? 'ru' : 'en'], who = short(to.name ?? to.address, 60), sub = w.cut(who)
  return { text: `${who}: ${low(w.unsure)}. ${sub}`, buttons: [['wait', w.wait], ['resend', w.resend]], card: { from: to.address, title: w.unsure, sub, who } }
}

/** What is asked about an action whose letter did not go, when others got the very same one. @param {any[]} actions the matter's own @param {any} a the one that failed @param {string} why
 *  @returns {{ buttons: [string, string][], card: { from: string | null, title: string, sub: string, rows: { name: string, state: 'sent' | 'failed', at: number | null }[] } } | null} null — nobody got it: the letter failed as a whole */
export function partlyOf(actions, a, why, { lang }) {
  const w = WORDS[String(lang ?? '').startsWith('ru') ? 'ru' : 'en'], all = matesOf(actions, a).filter((x) => x.tool === a.tool && (x.branch ?? null) === (a.branch ?? null) && x.input?.text === a.input?.text && x.input?.subject === a.input?.subject), people = new Map()
  for (const x of all) for (const t of x.input.to ?? []) if (!people.has(t.address)) people.set(t.address, { name: short(t.name ?? t.address, 60), state: 'failed', at: null })
  const mark = (address, how) => { if (people.has(address)) Object.assign(people.get(address), how) }
  for (const x of all) for (const y of x.result?.maybe ?? []) mark(y.address, { state: 'maybe' })
  for (const t of a.input.to ?? []) mark(t.address, { state: 'failed' })
  for (const x of all) for (const y of x.result?.sent ?? []) mark(y.address, { state: 'sent', at: y.at ?? null })
  const of = (state) => [...people.values()].filter((r) => r.state === state), rows = [...of('sent'), ...of('failed')], n = of('sent').length, lost = (a.input.to ?? []).map((t) => people.get(t.address)?.name).filter(Boolean)
  if (!n || !lost.length) return null
  return { buttons: [['again', w.again(lost)], ['drop', w.drop]], card: { from: all.map((x) => x.result?.from).find(Boolean) ?? null, title: w.title(n, rows.length), sub: w.missed(lost, why), rows } }
}
