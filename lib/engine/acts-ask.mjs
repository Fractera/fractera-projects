// THE ACTS OF THE PERSON'S WORDS — WHAT IS ASKED FIRST (core step 1024; Roma, 2026-12-27, Telegram 5164: «сегодня все дела отменяются» — «или все вместе просто перенести на завтра или по каждому пройтись»).
// Five questions: `day` — what becomes of a day's matters · `each` — of one of them, one after another · `shift` — to when · `alike` — which of several · `tell` — whether whoever waits is told.
// 🔒 They stand ASIDE of the matter they hang on: no hour of the calendar is theirs, they never close its own question and none of its words are led to it, and they are over with the day they were asked on.
// 🔒 Nothing is done of the words that asked: the question keeps all their acts, its answer fills the one that lacked a day or a name and does the whole. A key and words go one road (`actOrAsk`).
import { ymd } from '../cron/occurs.mjs'
import { dateOf, daysFrom, dayWords } from '../day-words.mjs'
import { fitFor } from '../day/fit.mjs'
import { newId } from '../projects/threads.mjs'
import { TOOLS } from './actions.mjs'
import { hourOf, wordShared } from './acts-read.mjs'
import { actsIn, lineIn, restOut, Taken, Unsaid, whenIs } from './acts-hand.mjs'
import { dayOfEvent } from './day-of.mjs'
import { LIVE, MIND, takeIn } from './events.mjs'
import { sameName, wordsIn } from './guests.mjs'
import { ASIDE, ASIDES, placeKey, questionRow, tell } from './hand.mjs'
import { lengthWord } from './lasts.mjs'
import { scrubbed } from './scrub.mjs'

const CLOSED = new Set(['done', 'cancelled'])
/** So many rows a card shows, so many names a key and a question. */
const ROWS = 8, NAMED = 6
/** The engine of hours is waited for so long; silent — the end of what stands there. */
const PATIENCE = 9000
const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t }
const clone = (v) => JSON.parse(JSON.stringify(v))
const up = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)
const after = (day, n) => { const d = dateOf(day); d.setDate(d.getDate() + n); return ymd(d) }
/** An act as `soundActs` gives it, about nobody yet. */
const ACT = { which: [], every: false, but: [], of_day: null, to_day: null, to_hour: null, came: null, each: false, why: null, name: null }

// ── the words ──
const ON = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу'], COUNT = ['', 'одно', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять'], WAIT = ['', 'один человек', 'двое', 'трое', 'четверо', 'пятеро', 'шестеро']
const matters = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'дело' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'дела' : 'дел')
const ruDay = (day, today) => { const n = daysFrom(today, day); return `${ON[dateOf(day).getDay()]}${n > 0 && n < 7 ? '' : `, ${new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' }).format(dateOf(day))}`}` }
const enDay = (day, today) => { const n = daysFrom(today, day); return new Intl.DateTimeFormat('en', { weekday: 'long', ...(n > 0 && n < 7 ? {} : { day: 'numeric', month: 'long' }) }).format(dateOf(day)) }
const isRu = (lang) => String(lang ?? '').startsWith('ru')
const near = (day, today) => Math.abs(daysFrom(today, day)) <= 1
/** «завтра», «в среду», «во вторник, 14 января». */
export const dayIn = (day, today, lang) => (near(day, today) ? dayWords(day, today, isRu(lang) ? 'ru' : 'en') : isRu(lang) ? `${dateOf(day).getDay() === 2 ? 'во' : 'в'} ${ruDay(day, today)}` : `on ${enDay(day, today)}`)
/** «завтра», «среду»: what stands after «на». */
export const dayTo = (day, today, lang) => (near(day, today) ? dayWords(day, today, isRu(lang) ? 'ru' : 'en') : (isRu(lang) ? ruDay : enDay)(day, today))
const WORDS = {
  ru: {
    dayStrip: (d) => `План на ${d}`, dayHead: (d, n) => `${up(d)} ${COUNT[n] ?? n} ${matters(n)}.`, dayWhat: (n) => (n === 1 ? 'Что с ним сделать?' : 'Что с ними сделать?'), closeAll: (n) => (n === 1 ? 'Завершить' : 'Завершить все'), moveAll: (d) => `Перенести на ${d}`, walk: 'Пройти по каждому',
    ill: 'Поправляйтесь. ', why: 'Причину запишу в каждое дело.', free: 'Можно ответить словами или голосом', of: (n, all) => `${n} из ${all}`, eachWhat: (t) => `Что делать с делом «${t}»?`, lasts: (m, w) => (m === 30 ? 'на полчаса' : `на ${w}`), close: 'Закрыть', to: (d) => `На ${d}`, other: 'Другой день', keep: 'Оставить',
    eachFoot: 'Или словами: «в среду утром»', when: 'На когда перенести?', now: (x) => `Сейчас стоит ${x}.`, whenFoot: 'Или словами: «в субботу утром»', several: (n) => `${up(COUNT[n] ?? String(n))} ${matters(n)}`, alike: (n) => `${up(COUNT[n] ?? String(n))} ${n < 5 ? (n === 1 ? 'похожее' : 'похожих') : 'похожих'} ${matters(n)}`,
    which: { close: 'Какое закрыть?', move: 'Какое перенести?', back: 'Какое вернуть?' }, all: (n) => (n === 2 ? 'Оба' : 'Все'), whichFoot: 'Или словами: «первое»', shut: (x) => `закрыто ${x}`,
    waits: (n) => (n === 1 ? 'Вас ждёт один человек' : `Вас ждут ${WAIT[n] ?? `${n} человек`}`), warn: (l) => `Предупредить ${l}?`, warnPlain: (l) => `Предупредить: ${l}?`, going: (n, l) => `${n === 1 ? 'Собирались вместе' : 'Они собирались'}: ${l}.`, show: 'Покажи, что напишешь', no: 'Не нужно', more: (n) => `и ещё ${n}`,
    letter: (l, t, x) => `Предупреди: ${l}. ${x.do === 'move' ? `«${t}» переносится${x.to ? `: ${x.to}` : ''}` : `«${t}» отменяется`}${x.why ? `, причина: ${x.why}` : ''}. Напиши каждому и покажи мне текст до отправки.`, letterTitle: (t) => `Предупредить: ${t}`,
    kept: 'Хорошо, оставил как есть.', silent: 'Хорошо, писать не буду.', same: 'Ничего не изменилось.',
  },
  en: {
    dayStrip: (d) => `The plan: ${d}`, dayHead: (d, n) => `${up(d)}: ${n} ${n === 1 ? 'matter' : 'matters'}.`, dayWhat: (n) => (n === 1 ? 'What shall I do with it?' : 'What shall I do with them?'), closeAll: (n) => (n === 1 ? 'Close it' : 'Close them all'), moveAll: (d) => `Move to ${d}`, walk: 'Go through each',
    ill: 'Get well. ', why: 'I will write the reason into every matter.', free: 'You can answer in words or by voice', of: (n, all) => `${n} of ${all}`, eachWhat: (t) => `What shall I do with «${t}»?`, lasts: (m, w) => `for ${w}`, close: 'Close', to: (d) => `To ${d}`, other: 'Another day', keep: 'Leave it',
    eachFoot: 'Or in words: «on Wednesday morning»', when: 'Move it to when?', now: (x) => `It stands ${x} now.`, whenFoot: 'Or in words: «on Saturday morning»', several: (n) => `${n} ${n === 1 ? 'matter' : 'matters'}`, alike: (n) => `${n} matters alike`,
    which: { close: 'Which one shall I close?', move: 'Which one shall I move?', back: 'Which one shall I take back?' }, all: (n) => (n === 2 ? 'Both' : 'All'), whichFoot: 'Or in words: «the first»', shut: (x) => `closed ${x}`,
    waits: (n) => (n === 1 ? 'One person waits for you' : `${n} people wait for you`), warn: (l) => `Tell ${l}?`, warnPlain: (l) => `Tell ${l}?`, going: (n, l) => `You were to meet: ${l}.`, show: 'Show me what you will write', no: 'No need', more: (n) => `and ${n} more`,
    letter: (l, t, x) => `Tell ${l}: ${x.do === 'move' ? `«${t}» is moved${x.to ? `: ${x.to}` : ''}` : `«${t}» is called off`}${x.why ? `, the reason: ${x.why}` : ''}. Write to each and show me the text before it is sent.`, letterTitle: (t) => `Tell them: ${t}`,
    kept: 'All right, I left it as it is.', silent: 'All right, I will write to nobody.', same: 'Nothing has changed.',
  },
}
const wordsOf = (lang) => WORDS[isRu(lang) ? 'ru' : 'en']
/** «Хорошо, оставил как есть.» */
export const keptLine = (lang) => wordsOf(lang).kept
const ILL = /(?:^|[^\p{L}])(?:забол\p{L}*|приболе\p{L}*|болею|болеем|болен|больна|простуд\p{L}*|температур\p{L}*|грипп\p{L}*|ангин\p{L}*|sick|ill|flu|fever)(?=$|[^\p{L}])/iu

/** The men whose names end in a consonant and are told in the accusative for sure. */
const MEN = new Set('александр антон артём артем артур богдан борис вадим валентин виктор влад владимир владислав глеб давид даниил денис егор иван игнат илларион кирилл константин макар максим марат марк матвей михаил назар никита олег пётр роберт родион роман руслан семён семен степан тарас тимур фёдор федор филипп эдуард ян'.split(' '))
/** A name in the accusative — «Марту», «Педро», «Ивана» — or null: the rule is not sure of it. Pure. */
export function calledRu(name) {
  const [first, ...rest] = String(name ?? '').trim().split(/\s+/), low = first?.toLowerCase() ?? ''
  if (!low || (rest.length && !/^(?:с|со|и)$/iu.test(rest[0]))) return null
  const with_ = rest.length ? ` ${rest.join(' ')}` : ''
  if (!/^[а-яё-]+$/iu.test(first)) return rest.length ? null : first // another alphabet is not declined
  if (low.endsWith('а')) return `${first.slice(0, -1)}у${with_}`
  if (low.endsWith('я')) return `${first.slice(0, -1)}ю${with_}`
  if (/[оеиуюэы]$/u.test(low)) return first + with_
  if (['пётр', 'петр'].includes(low)) return `Петра${with_}`
  if (low === 'павел') return `Павла${with_}`
  if (low === 'лев') return `Льва${with_}`
  if (low.endsWith('й') || low === 'игорь') return `${first.slice(0, -1)}я${with_}`
  return MEN.has(low) ? `${first}а${with_}` : null
}
const listed = (list, lang) => new Intl.ListFormat(isRu(lang) ? 'ru' : 'en', { type: 'conjunction' }).format(list)

// ── the rows ──
const mainOf = async (h, file, day = null) => { const today = ymd(h.now), list = (await h.events(file.id)).filter((e) => LIVE.has(e.state) && !MIND.has(e.what) && (!day || dayOfEvent(h.plan, e, day) === day)); return list.sort((a, b) => { const k = (e) => `${dayOfEvent(h.plan, e, today) ?? '9'} ${hourOf(h.plan, e)?.time ?? '99'}`; return k(a) < k(b) ? -1 : 1 })[0] ?? null }
/** Is anything of that day left in this matter. → the file or null */
async function standsOn(h, id, day) { const file = await h.file(id); return file && !CLOSED.has(file.state) && (await mainOf(h, file, day)) ? file : null }
const same = (q, on, f) => placeKey(q.about) === placeKey({ on, where: f.data.where })
/** The common part of every one of them. `said` — the words that asked, the record of the act quotes them. */
const base = (h, f, { on, person, walk }) => ({ today: ymd(h.now), said: f.data.text, ...(on ? { on } : {}), ...(f.data.desk ? { desk: f.data.desk } : {}), ...(f.data.where ? { where: f.data.where } : {}), ...(person ? { person } : {}), ...(walk ? { walk } : {}) })
const over = (h, q, state, answer = null, more = {}) => h.questionIs(q, { state, answer, done_at: h.at, ...more })
/** Answered by words: what they wrote stands in the talk already. */
const byWord = (h, q) => over(h, q, 'answered', 'words', { about: { ...q.about, byWords: true } })

async function dayRows(h, ids, day, lang) {
  const all = []
  for (const id of ids) { const file = await h.file(id), e = await mainOf(h, file, day); all.push({ time: hourOf(h.plan, e)?.time ?? null, title: file.title }) }
  return { rows: all.slice(0, ROWS), ...(all.length > ROWS ? { more: wordsOf(lang).more(all.length - ROWS) } : {}) }
}
/** What the day's question says about these matters. */
async function dayAsked(h, ids, { day, why }, lang) {
  const w = wordsOf(lang), today = ymd(h.now), next = after(day, 1), n = ids.length, head = w.dayHead(dayIn(day, today, lang), n)
  return {
    text: `${head} ${w.dayWhat(n)}`, buttons: [['close', w.closeAll(n)], ['tomorrow', w.moveAll(dayTo(next, today, lang))], ...(n > 1 ? [['each', w.walk]] : [])],
    about: { day, next, ids, why, strip: w.dayStrip(dayTo(day, today, lang)), title: `${head}\n${w.dayWhat(n)}`, ...(why ? { sub: `${ILL.test(why) ? w.ill : ''}${w.why}` } : {}), ...(await dayRows(h, ids, day, lang)), foot: w.free },
  }
}

/**
 * These words are asked about first. Inside the hand; nothing else of them is done, a thing of its own beside them goes on at once. → { road: 'acts', did: [], ask }
 * @param {any} h @param {{ id: string, data: any, matter: string }} f @param {any} plan @param {{ kind: string, act: number, whom?: any[], ids?: string[], day?: string }} q @param {{ lang: string, on?: string | null, person?: string | null, walk?: any }} opts
 */
export async function askIn(h, f, plan, q, { lang, write, on = null, person = null, walk = null, hours = null }) {
  const w = wordsOf(lang), today = ymd(h.now), acts = clone(plan.acts), hole = acts[q.act], out = { road: 'acts', did: [], text: null, ask: q.kind }
  restOut(h, f, plan, person)
  if (q.kind === 'each') { // they asked for the walk at once: what else they ordered is done beside it
    const [others, step] = [acts.filter((a) => a !== hole), { id: f.id, day: q.day, ids: q.ids, n: -1, why: hole.why, people: [] }]
    // one of them must be asked about itself: that question keeps the walk with the rest
    const r = others.length ? await actsIn(h, f, { ...plan, acts: others, rest: null }, { lang, write, on, person, walk: step, byKey: true, hours }).catch((e) => { throw e instanceof Unsaid && e.ask ? new Unsaid(e.message, { ...e.ask, act: acts.indexOf(others[e.ask.act]) }) : e }) : null
    if (!r) await walkOn(h, step, { lang, on, person, f })
    return r ? { ...out, did: r.did, text: r.text } : out
  }
  // a question of the same kind gives way to the newer one; a walk it was a step of goes on after it
  for (const old of await h.asides()) if (same(old, on, f) && (old.kind === q.kind || (q.kind === 'day' && (old.kind === 'each' || old.about.walk)))) {
    if (q.kind === 'shift' && old.about.walk && !walk) walk = { ...old.about.walk, n: old.about.walk.n - 1 }
    over(h, old, 'gone')
  }
  const kept = { ...base(h, f, { on, person, walk }), plan: { acts, refs: plan.refs }, hole: q.act }, whom = q.whom ?? []
  if (q.kind === 'day') {
    const x = await dayAsked(h, q.ids, { day: q.day, why: hole.why }, lang)
    Object.assign(hole, { of_day: q.day })
    await h.aside(await h.file(q.ids[0]), { kind: 'day', text: x.text, buttons: x.buttons, about: { ...kept, ...x.about } })
    return out
  }
  const files = []
  for (const x of whom) { const file = await h.file(x.id); if (file) { await takeIn(h, [file]); files.push({ x, file, e: x.event ? (await h.events(file.id)).find((e) => e.id === x.event) ?? null : await mainOf(h, file, x.day ?? null) }) } }
  if (q.kind === 'shift') {
    const [one] = files, stood = files.map(({ e }) => (e ? dayOfEvent(h.plan, e, today) : null)), now = files.length === 1 && one.e && !CLOSED.has(one.file.state) ? whenIs(h, one.e, lang) : null, days = []
    for (let i = 1; days.length < 4; i++) { const d = after(today, i); if (!stood.every((s) => s === d)) days.push(d) }
    Object.assign(hole, { to_day: null, ...(hole.every ? { of_day: q.day } : { whom }) })
    await h.aside(one.file, { kind: 'shift', text: w.when, buttons: days.map((d) => [`to:${d}`, w.to(dayTo(d, today, lang))]),
      about: { ...kept, whom, names: files.map(({ x, file, e }) => (x.event && e ? e.title : file.title)), strip: files.length === 1 ? clip(one.x.event ? one.e?.title ?? one.file.title : one.file.title, 60) : hole.every ? w.dayStrip(dayTo(q.day, today, lang)) : w.several(files.length), title: w.when, ...(now ? { sub: w.now(now) } : {}), foot: w.whenFoot } })
    return out
  }
  const name = ({ x, file, e }) => (x.event && e ? e.title : file.title), day = ({ e, file }) => (CLOSED.has(file.state) ? null : e && dayOfEvent(h.plan, e, today))
  const brief = (y) => { const d = day(y); return !d ? null : near(d, today) ? whenIs(h, y.e, lang) : new Intl.DateTimeFormat(isRu(lang) ? 'ru' : 'en', { day: 'numeric', month: 'long' }).format(dateOf(d)) }, full = (y) => (y.e && day(y) ? whenIs(h, y.e, lang) : null)
  const list = files.slice(0, NAMED), label = (y, when) => [clip(name(y), 60), when(y)].filter(Boolean).join(', '), short = list.map((y) => label(y, brief))
  await h.aside(files[0].file, { kind: 'alike', text: w.which[hole.do] ?? w.which.close, buttons: [...list.map((y, i) => [`one:${i}`, short.filter((s) => s === short[i]).length > 1 ? label(y, full) : short[i]]), ['all', w.all(files.length)]],
    about: { ...kept, whom: files.map(({ x }) => x), names: list.map(name), strip: w.alike(files.length), title: w.which[hole.do] ?? w.which.close, foot: w.whichFoot } })
  return out
}

// ── the walk through a day ──
/** The next matter of the walk that still has something of that day is asked about; none is left — whoever waits is told of. `walk.n` — the one that is behind. → what was asked, or null */
async function walkOn(h, walk, { lang, on, person, f }) {
  const w = wordsOf(lang), today = ymd(h.now)
  for (let n = walk.n + 1; n < walk.ids.length; n++) {
    const file = await standsOn(h, walk.ids[n], walk.day)
    if (!file) continue
    const e = await mainOf(h, file, walk.day), title = clip(file.title, 80), next = after(walk.day, 1), when = up(whenIs(h, e, lang) ?? '')
    await h.aside(file, { kind: 'each', text: w.eachWhat(title), buttons: [['close', w.close], ['tomorrow', w.to(dayTo(next, today, lang))], ['other', w.other], ['keep', w.keep]],
      about: { ...base(h, f, { on, person, walk: { ...walk, n } }), next, strip: w.of(n + 1, walk.ids.length), title, sub: `${when}${e.minutes ? `, ${w.lasts(e.minutes, lengthWord(e.minutes, lang))}` : ''}.`, foot: w.eachFoot } })
    return 'each'
  }
  return tellAsk(h, walk.people, { lang, on, person, f })
}

/** The question of a walk that stands open in this chat, or null. */
export const walkAt = async (h, on, f) => (await h.asides()).find((q) => q.about?.walk && same(q, on, f)) ?? null
/** What an act goes back together with (`acts-hand.mjs` roundOf): the walk it is a step of, or the one that stands open in this chat meanwhile. → its id or null @param {any} h @param {{ walk?: any, gone: any[], on?: string | null, f: any }} q */
export async function roundIn(h, { walk = null, gone, on = null, f }) {
  const touched = new Set(gone.map((g) => g.id)), step = walk ? null : (await h.asides()).find((q) => q.about?.walk && (q.kind === 'each' ? [q.matter] : (q.about.whom ?? []).map((x) => x.id)).some((id) => touched.has(id)))
  return (walk ?? (step ?? await walkAt(h, on, f))?.about.walk)?.id ?? null
}

// ── whoever waits ──
/** Whom an act leaves waiting: those who were called to the matter, and whoever got a letter about it. `gone` — what the act did, a matter each; `waits` — is anybody left waiting by it: another hour of the same day leaves nobody. → [{ name, matter, title, do, why, to }] */
async function waiting(h, gone) {
  const out = []
  for (const g of gone.filter((x) => x.waits)) {
    const [guests] = g.event ? [] : (await h.sql("SELECT * FROM tg_questions WHERE matter = ? AND kind = 'guests' AND state = 'answered' ORDER BY rowid DESC LIMIT 1", [g.id])).map(questionRow)
    const to = (await h.actions(g.id)).filter((a) => TOOLS[a.tool]?.yes && ['starting', 'running', 'stopping', 'done'].includes(a.state) && (!g.event || a.event === g.event)).flatMap((a) => a.input.to ?? []), names = [...(guests?.about?.called ?? [])]
    for (const t of to) names.push((await h.sql('SELECT name FROM tg_people WHERE id = ?', [t.person ?? '']))[0]?.name ?? t.address)
    for (const name of names) if (name && !out.some((x) => x.matter === g.id && called(x.name, name))) out.push({ name: clip(name, 60), matter: g.id, title: g.title, do: g.do, why: g.why ?? null, to: g.to ?? null })
  }
  return out
}
const called = (a, b) => { const x = wordsIn(a), y = wordsIn(b); return x.length === y.length && x.every((v, i) => sameName(v, y[i])) }
/** «Предупредить Педро и Марту?» → 'tell' or null */
async function tellAsk(h, people, { lang, on, person, f }) {
  const w = wordsOf(lang), before = (await h.asides()).filter((q) => q.kind === 'tell' && same(q, on, f)), all = []
  if (!people.length) return null
  // the newest word about a matter is the one they are told
  for (const p of [...people, ...before.flatMap((q) => q.about.people)]) if (!all.some((x) => x.matter === p.matter && called(x.name, p.name))) all.push(p)
  for (const q of before) over(h, q, 'gone')
  const file = (await Promise.all([...new Set(all.map((p) => p.matter))].map((id) => h.file(id)))).find(Boolean)
  if (!file) return null
  const names = all.reduce((l, p) => (l.some((n) => called(n, p.name)) ? l : [...l, p.name]), []), some = names.slice(0, NAMED), rest = names.length > NAMED ? [w.more(names.length - NAMED)] : [], forms = some.map((n) => (isRu(lang) ? calledRu(n) : n))
  const text = forms.every(Boolean) ? w.warn(rest.length ? `${forms.join(', ')} ${rest[0]}` : listed(forms, lang)) : w.warnPlain([...some, ...rest].join(', '))
  await h.aside(file, { kind: 'tell', text, buttons: [['show', w.show], ['no', w.no]], about: { ...base(h, f, { on, person }), people: all, strip: w.waits(names.length), title: text, sub: w.going(names.length, [...new Set(all.map((p) => `«${clip(p.title, 60)}»`))].join(', ')) } })
  return 'tell'
}
/** «Покажи, что напишешь»: a thought of the matter, or of a new one when it is closed and can hold no draft. Its letters ask for their own yes. */
async function letters(h, q, { lang }) {
  const w = wordsOf(lang), { people, desk, person } = q.about, by = new Map()
  for (const p of people) by.set(p.matter, [...(by.get(p.matter) ?? []), p])
  for (const [matter, list] of by) {
    const file = await h.file(matter), [{ title, ...x }] = list, known = []
    for (const p of list) for (const a of await h.sql('SELECT p.name, a.address FROM tg_people p JOIN tg_addresses a ON a.person = p.id ORDER BY a.created_at DESC LIMIT 400', [])) if (called(a.name, p.name) && a.address !== p.name) known.push(`${p.name}: ${a.address}`)
    // 🔒 `rest`, `change`: these words order nothing about the matters that are there, and belong to this one
    const text = [w.letter(list.map((p) => p.name).join(', '), title, x), ...known].join('\n'), data = { text, live: true, ...(desk ? { desk } : {}), rest: true, change: true }
    if (file && !CLOSED.has(file.state)) h.later(file, { id: `tell:${q.id}:${matter}`, kind: 'said', data })
    else h.also('facts', { id: `tell:${q.id}:${matter}`, matter: newId(), kind: 'new', data: { ...data, title: clip(w.letterTitle(title), 200), tg: person ?? null }, at: h.at })
  }
}

/**
 * After every act, inside its fact: whatever was asked about these matters is answered by it or goes on with the others, then whoever waits is asked about. → what is asked now, or null
 * @param {any} h @param {{ gone: any[], back: string[], walk?: any, lang: string, on?: string | null, person?: string | null, f: any }} q `gone` — what was closed and moved, `back` — the matters that were taken back, `walk` — the walk this act was a step of, `stop` — «верни всё»: a walk that stands open here is over with it
 */
export async function onward(h, { gone, back, walk = null, lang, on = null, person = null, f, stop = false }) {
  const touched = new Set(gone.map((g) => g.id)), opts = { lang, on, person, f }
  let people = await waiting(h, gone)
  if (stop) { const q = await walkAt(h, on, f); if (q) byWord(h, q) } // nothing of it is left to be told of either
  for (const q of await h.asides()) {
    if (q.state !== 'open') continue
    const a = q.about ?? {}, of = (a.whom ?? []).map((x) => x.id)
    if (['shift', 'alike'].includes(q.kind) && of.some((id) => touched.has(id))) { byWord(h, q); if (a.walk) walk ??= a.walk }
    else if (q.kind === 'each' && touched.has(q.matter)) { byWord(h, q); walk ??= a.walk }
    else if (q.kind === 'day' && a.ids.some((id) => touched.has(id))) await dayLess(h, q, a.ids.filter((id) => !touched.has(id)), lang)
    else if (q.kind === 'tell' && back.length) { const left = a.people.filter((p) => !back.includes(p.matter)); if (left.length < a.people.length) { over(h, q, 'gone'); people = [...people, ...left] } }
  }
  if (walk) return walkOn(h, { ...walk, people: [...people, ...walk.people.filter((p) => !back.includes(p.matter) && !people.some((x) => x.matter === p.matter))] }, opts)
  // they closed another one in the middle of a walk: whoever waits is asked about once, after the last
  const going = people.length ? await walkAt(h, on, f) : null
  if (going) { h.questionIs(going, { about: { ...going.about, walk: { ...going.about.walk, people: [...people, ...going.about.walk.people] } } }); return null }
  return tellAsk(h, people, opts)
}
/** The day's question is about fewer matters now: in silence, or answered when none is left. */
async function dayLess(h, q, ids, lang) {
  const left = []
  for (const id of ids) if (await standsOn(h, id, q.about.day)) left.push(id)
  if (!left.length) return byWord(h, q)
  const { rows, more, sub, ...a } = q.about, x = await dayAsked(h, left, a, lang)
  h.questionIs(q, { matter: left[0], text: x.text, buttons: x.buttons, about: { ...a, ...x.about } })
}

// ── one road for words and keys ──
const inTime = (p, ms = PATIENCE) => { let t; return Promise.race([p.catch(() => null), new Promise((r) => { t = setTimeout(() => r(null), ms) })]).finally(() => clearTimeout(t)) }
/** Free hours by the node's engine of time and place, as an hour is chosen anywhere here. @returns {(need: any) => Promise<number[]>} */
export const freeBy = ({ sql, dir, person, zone = null, now = new Date(), day }) => async (n) => (await fitFor(sql, dir, { at: n.at, minutes: n.minutes, place: n.place, what: n.what, wait: n.wait, except: [n.entry], ...(person ? { person } : {}), zone, now: Math.floor(now.getTime() / 1000) }, day ? { day } : {}))?.free ?? []
/**
 * The words are done, or asked about first. `settle` keeps one decision by one fact: a throw kept nothing, so the same fact is good again. → what `actsIn` or `askIn` gave, null — somebody ended the fact, or the plain `Unsaid`: no question fits
 * @param {(decide: (h: any) => Promise<any>) => Promise<any>} settle @param {any} f @param {any} plan @param {any} opts of `actsIn` @param {((need: any) => Promise<number[]>) | null} free
 */
export async function actOrAsk(settle, f, plan, opts, free = null) {
  for (let hours = null, ask = null; ;) {
    try { return await settle((h) => (ask ? askIn(h, f, plan, ask, { ...opts, hours }) : actsIn(h, f, plan, { ...opts, hours }))) } catch (e) {
      if (e instanceof Taken && !hours) { hours = new Map(await Promise.all(e.needs.map(async (n) => [n.key, free ? await inTime((async () => free(n))()) ?? [] : []]))); continue }
      if (!(e instanceof Unsaid)) throw e
      if (!e.ask) return e
      ask = e.ask
    }
  }
}

/** The acts a key or words make whole, or null — this key orders nothing. Pure. @param {any} q the question @param {string} value */
export function filled(q, value) {
  const a = q.about ?? {}, day = /^to:(\d{4}-\d{2}-\d{2})$/.exec(value)?.[1], one = /^one:(\d+)$/.exec(value)?.[1]
  if (q.kind === 'each') { const whom = [{ id: q.matter, day: a.walk.day }], act = value === 'close' ? { do: 'close', came: false } : value === 'tomorrow' ? { do: 'move', to_day: a.next } : value === 'other' ? { do: 'move' } : null; return act && { refs: {}, acts: [{ ...ACT, ...act, whom, why: a.walk.why ?? null }] } }
  if (!a.plan) return null
  const plan = clone(a.plan), x = plan.acts[a.hole]
  if (q.kind === 'day' && value === 'each') return { ...plan, acts: plan.acts.filter((y) => y !== x) }
  if (q.kind === 'day') Object.assign(x, { every: true, whom: a.ids.map((id) => ({ id })), which: [], but: [], of_day: a.day, came: false }, value === 'close' ? { do: 'close' } : { do: 'move', to_day: a.next })
  if (q.kind === 'shift') x.to_day = day
  if (q.kind === 'alike') Object.assign(x, { which: [], name: null, whom: value === 'all' ? a.whom : [a.whom[Number(one)]] })
  return plan
}
/**
 * A key of one of these, or the words that say it. → { ok, held? } | { ok: false, why }
 * @param {import('./hand.mjs').Sql} sql @param {string} dir @param {{ question: string, value: string, now?: Date, lang?: string, byWords?: boolean, free?: any, write: Function }} press `value` — a key's own, or `stop`: nothing of it is to be done
 */
export async function pressAsk(sql, dir, { question, value, now = new Date(), lang = 'ru', byWords = false, free = null, write }) {
  const q = questionRow((await sql('SELECT * FROM tg_questions WHERE id = ?', [question]))[0]), a = q?.about ?? {}, id = `press:${question}`, w = wordsOf(lang)
  if (q?.state !== 'open') return { ok: false, why: 'answered' }
  if (value !== 'stop' && !q.buttons.some(([v]) => v === value)) return { ok: false, why: 'no-button' }
  const f = { id, matter: q.matter, data: { text: a.said ?? '', ...(a.desk ? { desk: a.desk } : {}), ...(a.where ? { where: a.where } : {}) } }, opts = { lang, write, on: a.on ?? null, person: a.person ?? null, byKey: true, walk: a.walk ?? null }
  const settle = (decide) => tell(sql, dir, { id, kind: 'press', matter: q.matter, data: { question, value }, now }, async (h) => {
    const mine = (await h.asides()).find((x) => x.id === question)
    if (!mine) return { gone: true }
    over(h, mine, 'answered', value, byWords ? { about: { ...a, byWords: true } } : {})
    return decide(h, mine)
  })
  // a key that does nothing by itself is answered with a line, unless another question comes after it
  const quiet = (text, next) => async (h) => { const more = await next(h); if (!more) await lineIn(h, await h.file(q.matter), text, { act: id, on: opts.on, where: a.where }); return { road: 'acts', did: [], text, ask: more } }, end = (h) => (a.walk ? tellAsk(h, a.walk.people, { ...opts, f }) : null)
  const plan = value === 'stop' ? null : filled(q, value), go = value === 'each' ? { ...opts, walk: { id, day: a.day, ids: a.ids, n: -1, why: a.why ?? null, people: [] } } : opts
  let r
  if (value === 'stop') r = await settle(quiet(q.kind === 'tell' ? w.silent : w.kept, end))
  else if (q.kind === 'tell') r = await settle(value === 'show' ? async (h, mine) => { await letters(h, mine, { lang }); return { road: 'acts', did: [], text: null } } : quiet(w.silent, () => null))
  else if (value === 'keep') r = await settle(quiet(w.kept, (h) => walkOn(h, a.walk, { ...opts, f })))
  else if (value === 'each' && !plan.acts.length) r = await settle(async (h) => ({ road: 'acts', did: [], text: null, ask: await walkOn(h, go.walk, { ...opts, f }) }))
  else r = await actOrAsk(settle, f, plan, go, free)
  // the matter has nothing left to move: said, and the walk goes on
  if (r instanceof Unsaid) r = await settle(quiet(w.same, (h) => (a.walk ? walkOn(h, a.walk, { ...opts, f }) : null)))
  return r.gone || r.again ? { ok: false, why: 'answered' } : { ok: true, held: null, ...(r.ask ? { asks: r.ask } : {}) }
}

// ── words under them ──
const set = (s) => new Set(s.split('|'))
const SOFT = set('пожалуйста|ну|давай|давайте|тогда|уж|лучше|просто|их|его|её|ее|это|а|please|it|them|just|then|let|lets|s'), ALL = set('все|всё|дела|дело|вместе|all|everything|of'), TO = set('на|в|во|to|on|перенеси|перенести|переноси|переносим|перенесём|перенесем|отложи|отложить|move|put|off')
const SHUT = set('закрой|закрыть|закрывай|закрываем|закроем|заверши|завершить|завершай|завершаем|отмени|отменить|отменяй|отменяем|close|cancel|finish'), KEEP = set('оставь|оставить|оставляй|оставляем|оставим|пусть|как|есть|будет|keep|leave|is|as'), EACH = set('пройти|пройдём|пройдем|пройдёмся|пройдемся|пройдись|по|каждому|каждое|одному|очереди|отдельно|go|through|each|one|by')
const YES = set('да|ага|угу|конечно|покажи|показывай|покажите|что|напишешь|предупреди|предупредить|напиши|yes|sure|show|me|what|you|will|write|tell'), NO = set('нет|не|неа|нужно|надо|стоит|no|not|need|don|t'), HALT = /^[\s.!«"]*(?:стоп|остановись|хватит|отбой|ничего не (?:надо|нужно|делай|меняй|трогай)|stop|never mind)[\s.!»"]*$/iu
const FIRST = [set('первое|первый|первую|1|first'), set('второе|второй|вторую|2|second'), set('третье|третий|третью|3|third'), set('четвёртое|четвертое|четвёртый|четвертый|4|fourth')]
/** The day these words name and nothing else, or null: «завтра», «на среду». */
function dayOnly(all, today) {
  const left = all.filter((v) => !TO.has(v) && !ALL.has(v))
  if (left.length !== 1) return null
  const [v] = left
  if (['завтра', 'tomorrow'].includes(v)) return after(today, 1)
  if (v === 'послезавтра') return after(today, 2)
  for (let i = 1; i <= 7; i++) { const d = after(today, i), n = dateOf(d); if (v === ON[n.getDay()] || (v === 'среда' && n.getDay() === 3) || (v === 'суббота' && n.getDay() === 6) || (v === 'пятница' && n.getDay() === 5) || v === new Intl.DateTimeFormat('en', { weekday: 'long' }).format(n).toLowerCase()) return d }
  return null
}
/** Words that say nothing but one of its keys → that key, `stop`, or null: a head reads them. Pure. @param {{ kind: string, buttons: [string, string][], about: any }} q */
export function plainAsk(q, text, today) {
  const t = String(text ?? '').trim(), words = wordsIn(t), a = q?.about ?? {}
  if (!ASIDE.has(q?.kind) || !words.length || t.length > 60 || t.includes('?')) return null
  if (HALT.test(t)) return 'stop'
  const has = (v) => (v && q.buttons.some(([x]) => x === v) ? v : null), said = words.join(' '), label = q.buttons.find(([, l]) => wordsIn(l).join(' ') === said)
  if (label) return label[0]
  const all = words.filter((v) => !SOFT.has(v)), only = (...sets) => all.length > 0 && all.every((v) => sets.some((s) => s.has(v))), some = (s) => all.some((v) => s.has(v)), day = dayOnly(all, today)
  if (q.kind === 'day') return only(SHUT, ALL) && some(SHUT) ? has('close') : day === a.next ? has('tomorrow') : only(EACH, ALL) && all.some((v) => ['каждому', 'каждое', 'одному', 'очереди', 'отдельно', 'each'].includes(v) || said.endsWith('one by one')) ? has('each') : null
  if (q.kind === 'each') return only(SHUT) ? has('close') : day === a.next ? has('tomorrow') : only(KEEP) && all.some((v) => /^(?:остав|пусть|keep|leave)/u.test(v)) ? has('keep') : null
  if (q.kind === 'shift') return has(day && `to:${day}`)
  if (q.kind === 'tell') return !all.length ? (words.some((v) => ['давай', 'давайте'].includes(v)) ? has('show') : null) : only(NO) && all.some((v) => ['нет', 'не', 'неа', 'no', 'not', 'don'].includes(v)) ? has('no') : only(YES) && !only(set('что|what|me|you|will')) ? has('show') : null
  const n = all.filter((v) => !SHUT.has(v) && !TO.has(v) && !['верни', 'вернуть', 'у', 'the', 'one'].includes(v)), names = a.names ?? []
  if (!n.length) return null
  if (n.every((v) => ['оба', 'обе', 'все', 'всё', 'both', 'all'].includes(v))) return has('all')
  if (n.length === 1) { const i = ['последнее', 'последний', 'last'].includes(n[0]) ? names.length - 1 : FIRST.findIndex((s) => s.has(n[0])); if (i >= 0) return has(`one:${i}`) }
  const fit = names.flatMap((title, i) => { const its = wordsIn(title); return n.every((v) => its.some((x) => sameName(v, x))) ? [i] : [] })
  return fit.length === 1 ? has(`one:${fit[0]}`) : null
}
/** What the head heard under one of these: a key of it, or its acts made whole. Null — the words are what the head says they are. Pure. @returns {{ press: string } | { plan: any } | null} */
export function underAsk(q, plan, today) {
  const a = q.about ?? {}, hole = a.plan?.acts[a.hole], x = plan.acts?.length === 1 ? plan.acts[0] : null, ev = !plan.acts && !plan.other && plan.events?.length === 1 ? plan.events[0] : null, of = new Set((a.whom ?? []).map((v) => v.id)), rest = plan.rest ? { rest: plan.rest } : {}
  if (!plan.acts && !plan.events?.length) {
    const picks = (plan.picks ?? []).filter((n) => q.buttons[n - 1]), v = picks.length === 1 ? q.buttons[picks[0] - 1][0] : picks.length > 1 && picks.length === (a.whom ?? []).length ? 'all' : plan.chooses ? plainAsk(q, plan.chooses, today) : null
    return v ? { press: v } : plan.later ? { press: 'stop' } : null
  }
  // an event of another name is a thing of its own, never an answer
  const its = a.names ?? [a.title], e = ev && its.some((t) => t && (wordShared(ev.title, t) || wordsIn(ev.title).some((v) => wordsIn(t).includes(v)))) ? ev : null
  const to = e && (e.day || e.at) ? { to_day: e.day ?? null, to_hour: e.at ?? null } : x?.do === 'move' && (x.to_day || x.to_hour) ? { to_day: x.to_day, to_hour: x.to_hour } : null, ids = x ? x.which.map((n) => plan.refs[n]).filter(Boolean) : []
  if (q.kind === 'shift' && to && (e || (x.every && hole.every) || (ids.length && ids.every((r) => of.has(r.matter))))) { const p = clone(a.plan); Object.assign(p.acts[a.hole], { to_day: to.to_day, to_hour: to.to_hour ?? hole.to_hour }); return { plan: { ...p, ...rest } } }
  if (q.kind === 'each' && e && to) { const p = filled(q, 'other'); Object.assign(p.acts[0], to); return { plan: p } }
  if (q.kind === 'alike' && x?.do === hole.do && ids.length && ids.every((r) => of.has(r.matter))) { const p = clone(a.plan); Object.assign(p.acts[a.hole], { which: [], name: null, whom: a.whom.filter((v) => ids.some((r) => r.matter === v.id && (!r.event || !v.event || r.event === v.event))) }); return { plan: { ...p, ...rest } } }
  return null
}
/** The question of this kind that their words in the day's chat stand under, or null. */
export const askedOver = async (sql, matter) => { const q = (await sql("SELECT * FROM tg_questions WHERE matter = ? AND state = 'open' AND live = 1 AND shown > 0 AND kind != 'erase' ORDER BY shown DESC, rowid DESC", [matter])).map(questionRow).find((x) => !x.about?.where); return q && ASIDE.has(q.kind) ? q : null }
/** The same in a matter's own chat and in the bot: whichever matter it hangs on, it was asked in this very place. */
export const askedAt = async (sql, where) => (await sql(`SELECT * FROM tg_questions WHERE state = 'open' AND live = 1 AND shown > 0 AND kind IN (${ASIDES}) ORDER BY shown DESC, rowid DESC`, [])).map(questionRow).find((q) => q.about?.where && placeKey(q.about) === placeKey({ where })) ?? null

/** The element's minute: they are over with their day; what was closed elsewhere is not asked about. → how many changed */
export async function sweepAsks(sql, dir, { now = new Date(), lang = 'ru' } = {}) {
  const today = ymd(now), rows = (await sql(`SELECT q.id, q.kind, q.about, n.state FROM tg_questions q LEFT JOIN tg_nodes n ON n.id = q.matter WHERE q.state = 'open' AND q.kind IN (${ASIDES})`, [])).map((r) => ({ ...r, about: JSON.parse(r.about ?? '{}') }))
  if (!rows.some((r) => r.about.today !== today || (r.kind !== 'tell' && CLOSED.has(r.state)))) return 0
  return tell(sql, dir, { kind: 'asides', now }, async (h) => {
    let n = 0
    for (const q of await h.asides()) {
      const a = q.about ?? {}, file = await h.file(q.matter), opts = { lang, on: a.on ?? null, person: a.person ?? null, f: { data: { text: a.said ?? '', desk: a.desk, where: a.where } } }
      if (a.today !== today) over(h, q, 'gone')
      else if (q.kind === 'tell' || (file && !CLOSED.has(file.state)) || (q.kind === 'alike' && a.plan.acts[a.hole].do === 'back')) continue
      else if (q.kind === 'day') await dayLess(h, q, a.ids, lang)
      else { over(h, q, 'gone'); if (a.walk) await walkOn(h, a.walk, opts) }
      n += 1
    }
    return n
  })
}

/** A matter is erased (`erase.mjs`): the open questions go on without it, one that hung on it is asked again beside another. Its name goes everywhere else by `scrub.mjs`. @param {any} h @param {any} scrub `scrub.mjs` namesOf */
export async function forgetIn(h, scrub, lang) {
  const { matter } = scrub, gone = (list) => (list ?? []).some((x) => x === matter || x.id === matter || x.matter === matter)
  for (const q of await h.asides()) {
    const was = q.about ?? {}, a = scrubbed(was, scrub)
    if (was.where?.matter === matter) { over(h, q, 'gone', null, { about: a }); continue } // it was asked in the chat that goes
    const opts = { lang, on: a.on ?? null, person: a.person ?? null, f: { data: { text: a.said ?? '', desk: a.desk, where: a.where } } }
    if (was.walk) { const at = was.walk.ids.indexOf(matter); if (at >= 0 && at <= was.walk.n) a.walk.n -= 1 }
    if (q.kind === 'day' && gone(was.ids)) {
      const left = []
      for (const id of a.ids) if (await standsOn(h, id, a.day)) left.push(id)
      over(h, q, 'gone', null, { about: a })
      if (left.length) { const { rows, more, sub, ...b } = a, x = await dayAsked(h, left, a, lang); await h.aside(await h.file(left[0]), { kind: 'day', text: x.text, buttons: x.buttons, about: { ...b, ...x.about } }) }
    } else if (q.kind === 'tell' && gone(was.people)) { over(h, q, 'gone', null, { about: a }); await tellAsk(h, a.people, opts) }
    else if (q.matter === matter || gone(was.whom)) { over(h, q, 'gone', null, { about: a }); if (a.walk) await walkOn(h, a.walk, opts) }
    else if (was.walk && (gone(was.walk.ids) || gone(was.walk.people))) h.questionIs(q, { about: a })
  }
}
