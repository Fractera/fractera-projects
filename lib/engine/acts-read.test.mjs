// Samples of the reading side of the acts (core step 1024; npm run test:acts-read): what the head really answered to 96 phrases on 27 December 2026 (`acts-cases.json`), read by `soundPlan` with no model, value by value;
// the list of matters made from a real base and a real calendar, byte for byte the lines those answers were given to; words that are a press. The red phrases close and move nothing.
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { sqlOnFile } from '../projects/store.mjs'
import { addThread, ensureTables } from '../projects/threads.mjs'
import { actsList, listFor, listHead, LISTED, plainWord, wordShared } from './acts-read.mjs'
import { keysOf } from './desk.mjs'
import { sureIn } from './erase.mjs'
import { wordsOf } from './questions.mjs'
import { plannerInput, soundPlan } from './think.mjs'

const Database = createRequire(import.meta.url)('better-sqlite3')
const CASES = JSON.parse(readFileSync(new URL('./acts-cases.json', import.meta.url), 'utf8'))
const at = (s) => { const [d, t] = s.split(' '), [y, m, dd] = d.split('-').map(Number), [h, mi] = t.split(':').map(Number); return new Date(y, m - 1, dd, h, mi) }
const unix = (d) => Math.floor(d.getTime() / 1000)

/** The matters behind the lines of a case: rows and a calendar that must give the same lines again. */
function behind(lines) {
  const plan = { schedules: [] }, rows = []
  let about = null, n = 0
  for (const line of lines) {
    const [head, ...parts] = line.split('; '), [, title, state, closed, here] = /^\d+\. «(.+?)», (open|closed)(?: (\d{4}-\d{2}-\d{2} \d{2}:\d{2}))?(, this talk is about it)?$/.exec(head), id = `matter${++n}`
    if (here) about = id
    const events = parts.map((p, i) => {
      const [, name, when = ''] = /^\d+[a-z] «(.+?)»(?: (.*))?$/.exec(p) ?? [null, title, p], [, day, hour] = /^(\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2}))?/.exec(when) ?? [], e = { id: `${id}e${i}`, matter: id, title: name, state: /its hour is over/.test(when) ? 'now' : 'open', entry: null, minutes: null, what: when ? 'errand' : 'decide', day: day ?? null, not_before: /not before (\S+?)(?:,|$)/.exec(when)?.[1] ?? null, not_after: /not after (\S+?)(?:,|$)/.exec(when)?.[1] ?? null }
      if (hour) { e.entry = `${e.id}s`; plan.schedules.push({ id: e.entry, thread: id, start: day, time: hour, repeat: 'once', enabled: true, name }) }
      return e
    })
    rows.push({ file: { id, title, state: state === 'open' ? 'open' : 'done' }, events, closed: closed ? unix(at(closed)) : null })
  }
  return { rows, plan, about }
}
const nowOf = (c) => at(c.now.split(',')[0])
const listOf = (c) => { const b = behind(c.lines); return actsList(b.rows, { plan: b.plan, now: nowOf(c), looks: c.looks, about: b.about }) }

const like = (want, got) => (Array.isArray(want) ? want.some((w) => like(w, got)) : typeof want === 'string' && !/^\d{4}-|^\d\d:/.test(want) ? new RegExp(want, 'i').test(got ?? '') : want === got)
/** One act as it was wanted: a value, one of several, a word of the reason. The head never says that it took place, only that it did not. */
const actIs = (w, a, c) => Object.entries(w).every(([k, v]) => (k === 'came' && v ? a.came !== false : k === 'which' || k === 'but' ? a[k].join() === [...v].sort().join() : k === 'do' ? a.do === v : k === 'name' ? new RegExp(v, 'i').test(a.name ?? '') : ['to_day', 'to_hour', 'of_day'].includes(k) ? [v].flat().includes(a[k]) : like(v, a[k])))
function fits(want, p, c) {
  if (want.either) return want.either.some((w) => fits(w, p, c))
  return Object.entries(want).every(([k, v]) => {
    if (k === 'acts') return v === null ? !p.acts : p.acts?.length === v.length && v.every((w, i) => [w].flat().some((x) => actIs(x, p.acts[i], c)))
    if (k === 'count') return p.events.length === v
    if (k === 'some') return p.events.length > 0
    if (k === 'events' || k === 'events_any') return [v].flat().every((w) => p.events.some((e) => Object.entries(w).every(([x, y]) => (x === 'place' ? Boolean(e.place) === y : [y].flat().includes(e[x])))))
    if (k === 'noAsk') return !v.includes(p.ask?.about)
    if (k === 'sure') return Boolean(p.unsure) === !v
    if (k === 'picks' || k === 'people') return JSON.stringify(p[k]) === JSON.stringify(v)
    if (k === 'rest') return new RegExp(v, 'i').test(p.rest ?? '')
    if (k === 'ask') return p.ask === v
    if (k === 'chooses') return p.chooses === v
    return ['finish', 'later', 'other'].includes(k) ? Boolean(p[k]) === v : assert.fail(`an unknown wish: ${k}`)
  })
}

test('the 96 answers of the head, by value: every act, its numbers, day, hour and reason; where nothing was ordered there is no act', () => {
  const tree = [...new Set(CASES.map((c) => c.answer.project).filter(Boolean))], bad = []
  for (const c of CASES) { const p = soundPlan(c.answer, { tree, list: c.fact ? null : listOf(c) }); if (!p || !fits(c.want, p, c)) bad.push([c.id, JSON.stringify(p)]) }
  assert.equal(CASES.length, 96)
  assert.deepEqual(bad, [])
  // without the list, as the HQ of before: the field is unknown and nothing of it is believed
  assert.ok(CASES.every((c) => !soundPlan(c.answer).acts))
  // his words are never both an act and something born
  assert.ok(CASES.every((c) => { const p = soundPlan(c.answer, { list: listOf(c) }); return !p.acts || (!p.events.length && !p.ask && !p.finish) }))
})

test('the lines are made byte for byte as the head was tried with them', () => {
  for (const c of CASES) assert.deepEqual(listOf(c).lines, c.lines, c.id)
  assert.equal(listHead({ looks: '2026-12-28' }), 'Their matters by number, they look at the plan of 2026-12-28:'); assert.equal(listHead({ looks: null }), 'Their matters by number:')
  const input = plannerInput({ file: { title: 'Барбекю', state: 'open' }, events: [], entries: new Map(), question: null, records: [{ kind: 'said', text: 'x' }], fact: 'the person said: «да»', now: at('2026-12-28 09:00'), list: [listHead({ looks: null }), '1. «Барбекю», open'] }).split('\n')
  assert.deepEqual(input.slice(2), ['Its last records: said: «x»', 'Their matters by number:', '1. «Барбекю», open', 'The new fact: the person said: «да»'])
})

const LIST = listOf(CASES.find((c) => c.id === 'act-ill')), sound = (more, list = LIST) => soundPlan({ events: [], finish: false, sure: true, ...more }, { list })
test('what a head may get wrong: a number nobody gave, the same act twice, the whole day by its numbers, «done» beside a close, a day that is none', () => {
  assert.deepEqual(LIST.day, ['1', '2', '3', '4'])
  assert.equal(sound({ acts: [{ do: 'close', which: ['9', '1z'] }] }).acts, undefined)
  assert.deepEqual(sound({ acts: [{ do: 'close', which: ['9', '1'] }] }).acts[0].which, ['1'])
  assert.equal(sound({ acts: [{ do: 'erase', which: ['1'] }, { do: 'close' }] }).acts, undefined)
  assert.deepEqual(sound({ acts: [{ do: 'close', which: ['1'] }, { do: 'close', which: ['3', '1'], why: 'дождь' }] }).acts.map((a) => [a.do, a.which, a.why]), [['close', ['1', '3'], 'дождь']])
  assert.deepEqual(sound({ acts: [{ do: 'close', which: ['1'] }, { do: 'close', which: ['3'], came: false }] }).acts.length, 2)
  assert.deepEqual([undefined, true, false, 'no'].map((came) => sound({ acts: [{ do: 'close', which: ['1'], came }] }).acts[0].came), [null, true, false, null], 'not a word of it is not «it was»')
  assert.deepEqual(sound({ acts: [{ do: 'close', which: ['4', '3', '2', '1'] }] }).acts.map((a) => [a.every, a.which]), [[true, []]])
  assert.deepEqual([{ which: ['4', '3', '2', '1'] }, { every: true }].map((x) => sound({ acts: [{ do: 'back', ...x }] }).acts.map((a) => [a.every, a.which])), [[[false, ['1', '2', '3', '4']]], [[true, []]]], '«верни всё» is said, never counted')
  assert.deepEqual(sound({ acts: [{ do: 'close', which: ['1', '2', '3'] }] }).acts.map((a) => a.every), [false], 'one of the day is left: it is no whole day')
  assert.deepEqual(sound({ acts: [{ do: 'close', which: ['1', '2', '3', '4', '5'] }] }).acts.map((a) => a.every), [false], 'the fifth is of another day: said by its number, it is not lost')
  const both = sound({ finish: true, acts: [{ do: 'close', which: ['1'] }], events: [{ title: 'Закрыть барбекю' }] })
  assert.deepEqual([both.finish, both.events, both.acts.length, both.rest], [false, [], 1, 'Закрыть барбекю'])
  // something new beside an act that came as events is planned from its words; the head's own `rest` goes first
  const doctor = { title: 'Позвонить врачу', day: '2026-12-29', at: '10:00' }, act = [{ do: 'close', which: ['1'] }]
  assert.deepEqual([sound({ acts: act, events: [doctor, { title: 'Купить хлеб' }] }).rest, sound({ acts: act, events: [doctor], rest: 'напомни позвонить врачу' }).rest], ['Позвонить врачу 2026-12-29 10:00; Купить хлеб', 'напомни позвонить врачу'])
  assert.deepEqual(sound({ acts: [{ do: 'move', which: ['1'], to_day: 'завтра', to_hour: '25:00' }] }).acts.map((a) => [a.to_day, a.to_hour]), [[null, null]])
  assert.equal(sound({ sure: false, acts: [{ do: 'close', which: ['1', '2'] }] }).unsure, true)
  for (const acts of [[{ do: 'close', which: ['1'] }], [{ do: 'show', which: ['1', '2'] }]]) assert.equal(sound({ sure: false, acts }).unsure, undefined)
})

async function base(now) {
  const sql = sqlOnFile(new Database(':memory:')), plan = { schedules: [] }
  await ensureTables(sql)
  const born = async (title, { days = null, time = null, state = 'open', ended = null, own = true, more = [] } = {}) => {
    const { id } = await addThread(sql, { project: 'home/repairs', title, text: title, at: unix(now) - 90 * 86_400 })
    for (const [i, e] of [...(own ? [{ title, day: days, time }] : []), ...more].entries()) {
      const key = `${id}e${i}`
      if (e.time) plan.schedules.push({ id: `${key}s`, thread: id, start: e.day, time: e.time, repeat: 'once', enabled: true, name: e.title })
      await sql('INSERT INTO tg_events (id, matter, title, state, what, day, entry, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [key, id, e.title, ended ? 'cancelled' : 'open', e.what ?? 'errand', e.day ?? null, e.time ? `${key}s` : null, i, i])
    }
    if (ended) { await sql('UPDATE tg_nodes SET state = ? WHERE id = ?', [state, id]); await sql("INSERT INTO tg_thread_events (id, thread, at, kind, text) VALUES (?, ?, ?, ?, 'x')", [`${id}end`, id, unix(ended), state]) }
    return id
  }
  return { sql, plan, born, list: (q) => listFor(sql, plan, { now, ...q }) }
}
const titles = (l) => l.lines.map((x) => /«(.+?)»/.exec(x)[1])

test('which matters stand in it: the talk\'s own, the day\'s by their hour, a shared word, closed ones of thirty days by their name, those closed today — fourteen at most', async () => {
  const now = at('2026-12-28 09:00'), w = await base(now)
  await w.born('Стрижка', { days: '2026-12-28', time: '18:00' })
  await w.born('Помыть машину', { days: '2026-12-28' })
  await w.born('Барбекю', { days: '2026-12-28', time: '14:00', more: [{ title: 'Закупить продукты', day: '2026-12-28', time: '11:00' }] })
  const chest = await w.born('Ремонт комода', { own: false, more: [{ title: 'Педро чинит комод', day: '2026-12-29', time: '10:00' }] })
  await w.born('Купить лыжи', { days: '2027-01-20', time: '12:00' })
  await w.born('Анализы', { days: '2026-12-28', time: '08:00', state: 'cancelled', ended: at('2026-12-28 08:30') })
  await w.born('Настольный теннис', { state: 'done', ended: at('2026-12-10 12:00') })
  await w.born('Теннис прошлым летом', { state: 'done', ended: at('2026-10-10 12:00') })
  const day = await w.list({ text: 'Я заболел, сегодня всё отменяется', looks: '2026-12-28' })
  assert.deepEqual(day.lines, ['1. «Барбекю», open; 2026-12-28 14:00; 1a «Закупить продукты» 2026-12-28 11:00', '2. «Стрижка», open; 2026-12-28 18:00', '3. «Помыть машину», open; 2026-12-28, waits for an hour', '4. «Анализы», closed 2026-12-28 08:30'])
  assert.deepEqual([day.day, day.refs['1a'].event.startsWith(day.refs['1'].matter)], [['1', '2', '3'], true])
  // by a shared word: another day, an event's own name, a closed one of this month, never an older one
  assert.deepEqual(titles(await w.list({ text: 'Закрой теннис', looks: '2026-12-28' })).slice(3), ['Настольный теннис', 'Анализы'])
  assert.deepEqual(titles(await w.list({ text: 'Педро не приедет' })), ['Ремонт комода', 'Анализы'])
  const own = await w.list({ text: 'Закрывай', about: chest })
  assert.deepEqual(own.lines, ['1. «Ремонт комода», open, this talk is about it; 1a «Педро чинит комод» 2026-12-29 10:00', '2. «Анализы», closed 2026-12-28 08:30'])
  for (let i = 0; i < 20; i++) await w.born(`Дело ${i}`, { days: '2026-12-28', time: '20:00' })
  const many = await w.list({ text: 'x', looks: '2026-12-28', about: chest })
  assert.deepEqual([many.lines.length, titles(many)[0]], [LISTED, 'Ремонт комода'])
})
test('a shared word of four letters or more, in another form too; a short or a foreign one is none', () => {
  for (const [said, title] of [['Закрой барбекю', 'Барбекю в субботу'], ['Стрижку на семь', 'Стрижка'], ['Закрой кулинарный мастер', 'Кулинарный мастер-класс']]) assert.ok(wordShared(said, title), said)
  for (const [said, title] of [['Закрой сад', 'Сад'], ['Спасибо, супер!', 'Стрижка']]) assert.ok(!wordShared(said, title), said)
})

test('a word is a press: a yes and a no for the question that stands open; anything more is read by a head', () => {
  const w = wordsOf('ru'), q = (kind, args = []) => ({ kind, buttons: w[kind](...args)[1] })
  const is = (kind, yes, no, none) => { for (const [v, list] of [['yes', yes], ['no', no], [null, none]]) for (const t of list) assert.equal(plainWord(q(kind, ['Барбекю', 'x']), t), v, `${kind}: ${t}`) }
  is('close', ['да', 'Да, закрывай', 'Закрой', 'да закрыть', 'ок', 'yes, close it'], ['нет', 'Ещё нет', 'не надо', 'не закрывай', 'Рано'], ['Да, закрыть мастер-класс', 'Закрой барбекю', 'да нет', 'закрыть?', 'покажи дела', 'да, но сначала перенеси стрижку на среду', 'всё'])
  is('done', ['да', 'Готово!', 'Да, получилось', 'сделал'], ['нет', 'не получилось', 'Ещё нет', 'не сделал'], ['готово, ящик как новый', 'никто не пришёл'])
  is('cap', ['да', 'продолжай'], ['нет', 'завтра'], ['завтра в десять'])
  is('permit', ['да', 'Отправляй', 'да, отправь'], ['нет', 'не отправляй'], ['ок', 'хорошо', 'отправь, но без цены'])
  // «отправь на испанском» is the word of the key of a Spanish text, of no other one
  const spanish = (text, language = 'es') => plainWord({ kind: 'permit', buttons: [['yes', 'a'], ['no', 'b']], about: { card: { language } } }, text)
  assert.deepEqual(['отправь на испанском', 'Да, на испанском', 'send it in Spanish', 'не отправляй на испанском'].map((t) => spanish(t)), ['yes', 'yes', 'yes', 'no'])
  assert.deepEqual([spanish('отправь на английском'), spanish('на испанском'), spanish('отправь на испанском', null), spanish('отправь на испанском', 'fr')], [null, null, null, null])
  assert.equal(plainWord({ kind: 'when', buttons: [['yes', 'x']] }, 'да'), null); assert.equal(plainWord(null, 'да'), null)
  assert.equal(plainWord(q('close', ['x']), `да${' да'.repeat(20)}`), null, 'more than forty letters')
})
test('a no to erasing is nothing but a no: words about another thing go on', () => {
  for (const t of ['нет', 'нет, не надо', 'Оставь его', 'не стирай', 'no, keep it']) assert.equal(sureIn(t), false, t)
  for (const t of ['Cancel the haircut', 'Отмена стрижки', 'Оставь барбекю на субботу', 'нет, закрой барбекю']) assert.equal(sureIn(t), null, t)
})
test('the questions say whose they are, and a better head is offered only where there is something to plan', () => {
  for (const lang of ['ru', 'en']) for (const [kind, args] of [['close', ['Комод']], ['next', ['Комод']], ['cap', [20, 'Комод']], ['whom', ['Комод']]]) assert.match(wordsOf(lang)[kind](...args)[0], /«Комод»/, `${lang} ${kind}`)
  const models = (kind) => keysOf({ kind, about: {}, buttons: [['yes', 'Да'], ['later', 'Позже']] }).flat().some((k) => k.to)
  assert.deepEqual(['where', 'when', 'long', 'guests', 'near', 'here', 'spot'].filter((k) => !models(k)), [])
  assert.deepEqual(['close', 'next', 'cap', 'whom', 'done', 'permit', 'lost', 'which', 'failed', 'decide', 'route'].filter(models), [])
})
