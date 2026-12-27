// WHAT AN ACT LOOKS LIKE IN A CHAT (core step 1024, the drawings Roma agreed to on 27 December 2026, cards 8b980b93 and 951a0ec3): a thin card for one matter, a green card for several that moved or came back, a grey
// one for a list, a plain line for whatever is only said. Made by the fact that did it, in the words of that minute, and kept with its row; `acts-face.mjs` draws it beside the matters' covers.
// 🔒 A piece names its matters by their ids (`matter`, `matters`): whatever is erased goes out of it by them (`scrub.mjs`). Pure, no imports but the words of days.
import { dateOf, daysFrom, dayWords } from '../day-words.mjs'

/** So many rows a card shows. */
export const ROWS = 8
const ON = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу']
const COUNT = ['', 'одно', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять'], OF = ['', 'одного', 'двух', 'трёх', 'четырёх', 'пяти', 'шести', 'семи', 'восьми', 'девяти', 'десяти']
const ruMatters = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'дело' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'дела' : 'дел'), enMatters = (n) => (n === 1 ? 'matter' : 'matters')
const near = (day, today) => Math.abs(daysFrom(today, day)) <= 1, monthDay = (day, lang) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long' }).format(dateOf(day))
const up = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s), quoted = (list) => list.map((t) => `«${t}»`).join(', ')
const because = (why) => (why ? ` · ${String(why).replace(/[.\s]+$/, '')}` : '')

const WORDS = {
  ru: {
    to: (d, t, today) => (near(d, today) ? `${dayWords(d, today, 'ru')}${t ? ` в ${t}` : ''}` : `${ON[dateOf(d).getDay()]}, ${monthDay(d, 'ru')}${t ? `, в ${t}` : ''}`), on: (d, today) => (near(d, today) ? dayWords(d, today, 'ru') : ON[dateOf(d).getDay()]),
    closed: (h) => `Закрыто в ${h}`, only: 'Закрыто только на сегодня, дело продолжается', onlyOn: (d) => `Закрыто только на ${d}, дело продолжается`, goOn: (l, n) => `${l} только на ${n.day}, ${n.many ? 'дела продолжаются' : 'дело продолжается'}`,
    dayClosed: (d, n) => `${up(d)} закрыто ${n} ${ruMatters(n)}`, manyClosed: (n) => `Закрыто ${n} ${ruMatters(n)}`, moved: (x) => `Перенесено на ${x}`, movedAll: 'Перенесено', was: (t) => `было ${t}`, sameHours: 'Часы остались прежними', newHours: 'Часы стоят новые',
    again: (x) => `Снова открыто${x ? `, ${x}` : ''}`, laid: (x) => `Вернул как было${x ? `, ${x}` : ''}`, behind: 'прежний час уже прошёл', late: 'час уже прошёл', left: 'не трогал', partly: 'вернул не всё', part: (a, b) => (a ? `Вернул ${COUNT[a] ?? a} из ${OF[b] ?? b}` : 'Ничего не вернул'), all: (n) => `Вернул ${COUNT[n] ?? n} ${ruMatters(n)}`, asWas: 'Всё как было',
    stands: 'Вот что стоит', nothing: 'Дел нет', none: (t) => `Не нашёл дела «${t}»`, did: { close: 'Ничего не закрыл', move: 'Ничего не перенёс', back: 'Ничего не вернул', show: 'Такого дела нет' }, done: 'Закрыто', tail: (a, b) => `Закрыто ${a}, осталось ${b}`, open: (n) => `Осталось ${n}`, more: (n) => `и ещё ${n}`, plan: 'Открыть план',
  },
  en: {
    to: (d, t, today) => (near(d, today) ? `${dayWords(d, today, 'en')}${t ? ` at ${t}` : ''}` : `${new Intl.DateTimeFormat('en', { weekday: 'long' }).format(dateOf(d))}, ${monthDay(d, 'en')}${t ? `, at ${t}` : ''}`), on: (d, today) => (near(d, today) ? dayWords(d, today, 'en') : new Intl.DateTimeFormat('en', { weekday: 'long' }).format(dateOf(d))),
    closed: (h) => `Closed at ${h}`, only: 'Closed for today only, the matter goes on', onlyOn: (d) => `Closed for ${d} only, the matter goes on`, goOn: (l, n) => `${l}: for ${n.day} only, ${n.many ? 'they go on' : 'it goes on'}`,
    dayClosed: (d, n) => `${up(d)}: closed ${n} ${enMatters(n)}`, manyClosed: (n) => `Closed ${n} ${enMatters(n)}`, moved: (x) => `Moved to ${x}`, movedAll: 'Moved', was: (t) => `was ${t}`, sameHours: 'The hours stay as they were', newHours: 'The hours are new',
    again: (x) => `Open again${x ? `, ${x}` : ''}`, laid: (x) => `As it was${x ? `, ${x}` : ''}`, behind: 'its hour is over by now', late: 'its hour is over', left: 'left alone', partly: 'not all of it', part: (a, b) => (a ? `Took back ${a} of ${b}` : 'Took nothing back'), all: (n) => `Took back ${n} ${enMatters(n)}`, asWas: 'All as it was',
    stands: 'This is what stands', nothing: 'No matters', none: (t) => `I found no matter «${t}»`, did: { close: 'I closed nothing', move: 'I moved nothing', back: 'I took nothing back', show: 'There is no such matter' }, done: 'Closed', tail: (a, b) => `Closed ${a}, left ${b}`, open: (n) => `Left ${n}`, more: (n) => `and ${n} more`, plan: 'Open the plan',
  },
}
export const viewWords = (lang) => WORDS[String(lang ?? '').startsWith('ru') ? 'ru' : 'en']
const early = (a, b) => (`${a.on ?? ''} ${a.time ?? '99'}` < `${b.on ?? ''} ${b.time ?? '99'}` ? -1 : 1)
const cut = (rows, w) => (rows.length > ROWS ? [...rows.slice(0, ROWS), { time: '', title: w.more(rows.length - ROWS) }] : rows)

/** The day a list is of: «Сегодня, 27 декабря», «Сб, 2 января». */
export const dayTitle = (day, today, lang) => (near(day, today) ? `${up(dayWords(day, today, lang))}, ${monthDay(day, lang)}` : up(dayWords(day, today, lang)))
/** The list of a day as a grey card. `none` — what they named and nobody found: the list is given in its place. Pure.
 *  @param {{ day: string, today: string, rows: { matter: string, title: string, time: string | null, shut: boolean }[], none?: { name: string, do: string } | null }} q @param {string} lang */
export function listView({ day, today, rows, none = null }, lang) {
  const w = viewWords(lang), closed = rows.filter((r) => r.shut).length, date = dayTitle(day, today, lang), said = near(day, today) ? dayWords(day, today, lang) : monthDay(day, lang)
  const list = cut(rows.map((r) => (r.shut ? { matter: r.matter, time: w.done, title: r.title, aside: r.time, done: true } : { matter: r.matter, time: r.time ?? '', title: r.title })), w)
  return { form: { do: 'show', strip: 'list', from: none ? w.none(none.name) : date, ...(none || !rows.length ? { title: rows.length ? `${w.stands} ${said}` : `${w.nothing} ${said}` } : {}), rows: list, foot: none ? w.did[none.do] ?? w.did.show : closed ? w.tail(closed, rows.length - closed) : rows.length ? w.open(rows.length) : '', plan: w.plan, ...(day === today ? {} : { day }) } }
}

/**
 * Everything one act did and said, as the pieces of its answer, in their order. Pure.
 * @param {{ closed: { matter: string, title: string, why?: string | null, only?: string }[], day: string | null, moved: { matter: string, title: string, on: string | null, time: string | null, from: string | null, day: string | null }[],
 *   back: { matter: string, title: string, on: string | null, time: string | null, shut: boolean, late?: string | null, partly?: boolean }[], left: { matter: string, title: string, why: string }[], cards: any[], notes: { text: string, short?: string, of?: string }[], hour: string, today: string, keys: { back: string, all: string, undo: string } | null, only: boolean }} q
 *   `closed.only` — that day alone, `day` — all of this day was closed, `moved.from` — the hour it stood at, `back.late` — its old hour that is behind, `left` — what was not laid back, `cards` — what was said besides, `keys` — its key's words, null: nothing to take back, `only` — the act only brought back
 * @param {string} lang
 */
export function viewOf({ closed, day, moved, back, left, cards, notes, hour, today, keys, only }, lang) {
  const w = viewWords(lang), out = [], small = (x, line, more = {}) => out.push({ small: { matter: x.matter, title: x.title, line, key: only ? 'undo' : 'back', ...more } }), told = new Set()
  if (closed.length === 1) { const [x] = closed; small(x, `${x.only ? (x.only === today ? w.only : w.onlyOn(w.on(x.only, today))) : w.closed(hour)}${because(x.why)}`, { do: 'close' }) } else if (closed.length) {
    const goOn = closed.filter((x) => x.only), n = closed.length
    out.push({ small: { do: 'close', matters: closed.map((x) => x.matter), title: day ? w.dayClosed(near(day, today) ? dayWords(day, today, lang) : w.on(day, today), n) : w.manyClosed(n), line: `${goOn.length ? w.goOn(quoted(goOn.map((x) => x.title)), { day: w.on(goOn[0].only, today), many: goOn.length > 1 }) : quoted(closed.map((x) => x.title))}${because(closed[0].why)}`, sign: '🗓', key: 'back' } })
  }
  // «верни, сделаем завтра»: it is open again and stands there
  const opened = new Map(back.map((x) => [x.matter, x])), gone = moved.filter((m) => { const b = opened.get(m.matter); if (b) { small(m, w.again(m.on ? w.to(m.on, m.time, today) : null), { do: 'move', on: m.on }); opened.delete(m.matter) } return !b })
  if (gone.length === 1) small(gone[0], gone[0].on ? w.moved(w.to(gone[0].on, gone[0].time, today)) : w.movedAll, { do: 'move', on: gone[0].on }); else if (gone.length) {
    const one = gone[0].day && gone.every((m) => m.day === gone[0].day) ? gone[0].day : null, changed = gone.some((m) => m.from && m.time && m.from !== m.time), short = notes.filter((n) => n.of === 'taken')
    for (const n of short) told.add(n)
    out.push({ form: { do: 'move', strip: 'done', from: one ? w.moved(near(one, today) ? dayWords(one, today, lang) : w.to(one, null, today)) : w.movedAll, foot: short.map((n) => n.short).join('. ') || (changed ? w.newHours : w.sameHours), key: 'all',
      rows: cut([...gone].sort(early).map((m) => ({ matter: m.matter, time: m.time ?? '', title: m.title, on: m.on, ...(one ? (m.from && m.time && m.from !== m.time ? { aside: w.was(m.from) } : {}) : m.on ? { aside: w.on(m.on, today) } : {}) })), w) } })
  }
  const laid = [...opened.values()], all = laid.length + left.length
  if (all > 1) {
    const whole = !left.length && !laid.some((x) => x.partly)
    for (const n of notes) if (['late', 'changed'].includes(n.of)) told.add(n)
    out.push({ form: { do: 'back', strip: 'done', from: left.length ? w.part(laid.length, all) : w.all(all), foot: [...left, ...laid.filter((x) => x.partly)].map((x) => x.why).filter(Boolean).join('. ') || (whole ? w.asWas : ''), ...(whole ? { key: 'undo' } : {}),
      rows: cut([...[...laid.filter((x) => x.late).sort((a, b) => (a.late < b.late ? -1 : 1)), ...laid.filter((x) => !x.late).sort(early)].map((x) => ({ matter: x.matter, time: x.late ?? x.time ?? '', title: x.title, ...(x.late ? { aside: w.late } : x.partly ? { aside: w.partly } : {}) })), ...left.map((x) => ({ matter: x.matter, time: '', title: x.title, aside: w.left }))], w) } })
  } else if (laid.length) {
    const [x] = laid, when = x.late ? w.behind : x.on ? (near(x.on, today) ? w.to(x.on, x.time, today) : `${monthDay(x.on, lang)}${x.time ? `, ${x.time}` : ''}`) : null
    if (x.late) for (const n of notes) if (n.of === 'late') told.add(n)
    small(x, (x.shut ? w.again : w.laid)(when), { do: 'back' })
  }
  // one key takes all of it back: it stands on the last card and says so when there are several
  const done = out.map((x) => x.small ?? x.form)
  for (const [i, x] of done.entries()) { const k = x.key; delete x.key; if (keys && k && i === done.length - 1) x.key = done.length > 1 ? keys.all : keys[k] }
  const rest = notes.filter((n) => !told.has(n)).map((n) => n.text)
  return [...out, ...cards, ...(rest.length ? [{ line: rest.join('\n') }] : [])]
}
/** The cards beside the plain words of a kept message; nothing but one plain line — the words are enough. Pure. */
export const viewPart = (view) => (view?.some((x) => x.small || x.form) || view?.length > 1 ? [{ type: 'data-acts-view', data: { view } }] : [])
