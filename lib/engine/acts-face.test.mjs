// Samples of the cards of the acts (core step 1024; npm run test:acts-face) on the bench `acts-world.test.mjs`: his phrases of the nine drawings go through the very doors of both chats, and what the screen is given is laid
// beside the drawings themselves (`acts-cards.json`, the core's data of the pictures Roma agreed to), field by field.
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { actsAt, drawActs } from './acts-face.mjs'
import { heardActs } from './acts.mjs'
import { act, close, ev, world } from './acts-world.test.mjs'
import { answer } from './answer.mjs'
import { dayChat } from './day-chat.mjs'
import { stateOf } from './desk.mjs'
import { press } from './desk-door.mjs'
import { leadAt } from './moves.mjs'
import { loadChat, saveMessage } from '../chat/store.mjs'

const CARDS = JSON.parse(readFileSync(new URL('./acts-cards.json', import.meta.url), 'utf8')), ILL = 'Я заболел, сегодня все дела отменяются'
const T = (h, m, d = 27) => new Date(2026, 11, d, h, m), DAY = (d) => (d > 31 ? `2027-01-${String(d - 31).padStart(2, '0')}` : `2026-12-${d}`)
const LESSON = ['Кулинарный мастер-класс', '11:00'], BBQ = ['Барбекю в субботу', '14:00'], CALL = ['Созвон со школой', '18:00'], CUT = ['Стрижка', '18:00']
/** A day of the drawings: matters of thirty minutes, whole at once. */
async function drawing(matters, start = T(8, 0)) {
  const w = await world([], { now: start })
  for (const [title, at, d = 27, more = {}, others = []] of matters) await w.say(`Запланируй: ${title}, на ${more.minutes ?? 30} минут`, { title, project: 'food/shopping', events: [ev(title, { day: d && DAY(d), ...(at ? { at } : {}), ...more }), ...others], finish: false, ...(at ? {} : { later: true }) })
  if (matters.some((m) => !m[1])) await w.say('Пока не решил, потом скажу', { events: [], finish: false, later: true })
  const heard = () => { w.now = new Date(w.now.getTime() + 1000) } // the answer comes after the words, never in their very millisecond
  w.at_ = async (h, m, text, form) => { w.now = T(h, m - 1); if (form) w.forms[text] = typeof form === 'function' ? (n) => { const a = form(n); return Array.isArray(a) ? { events: [], finish: false, acts: a } : a } : Array.isArray(form) ? { events: [], finish: false, acts: form } : form; await w.put(text); heard(); await w.turn() }
  let n = 0
  w.in_ = async (h, m, title, text, form) => {
    w.now = new Date(+T(h, m) + 5000 * n++); if (form) w.forms[text] = (n) => ({ events: [], finish: false, acts: form(n) }); const { id: matter } = await w.file(title), id = `c${h}${m}${text.length}`
    await saveMessage(w.plain, matter, { id, role: 'user', parts: [{ type: 'text', text }], metadata: { at: w.now.getTime(), via: 'miniapp', author: 'person:me' } }); await heardActs({ sql: w.sql, dir: w.dir, env: w.env, lang: 'ru', now: w.now, person: { who: '77', alone: true }, day: w.at.day }, { id, text, where: { matter } }); heard(); await w.turn()
  }
  w.day_ = async (more = {}) => (await dayChat(w.plain, { dir: w.dir, lang: 'ru', zone: w.at.zone, now: w.now, ...more })).messages
  w.chat_ = async (title) => { const { id } = await w.file(title); return drawActs(w.plain, (await loadChat(w.plain, id, { limit: 60 })).messages, { dir: w.dir, lang: 'ru', href: 'ru', zone: w.at.zone, now: w.now, chat: id }) }
  return w
}
/** What the screen draws of the acts, without what differs from life to life: addresses, covers, the ids of the presses. */
const seen = (messages) => messages.filter((m) => m.metadata.small || m.metadata.form || m.metadata.author.startsWith('person:') || /^plain-|^ask-/.test(m.id)).filter((m) => !/^(?:card|moved)-/.test(m.id) && !m.metadata.note).map((m) => {
  const { small, form } = m.metadata, key = (k) => k && { label: k.label, ...(k.press ? { press: 'key' } : { href: 'way' }) }
  return small ? { small: { title: small.title, line: small.line, ...(small.act ? { act: key(small.act) } : {}) } } : form ? { form: { ...form, ...(form.keys ? { keys: form.keys.map(key) } : {}), ...(form.foot ? { foot: { text: form.foot.text, ...(form.foot.act ? { act: key(form.foot.act) } : {}) } } : {}) } } : { [m.role === 'user' ? 'he' : 'hq']: m.parts[0].text }
})
/** The same of a drawing. `but` — its words that are data of the picture or were decided otherwise since: each is named. */
const drawn = (name, but = {}) => CARDS[name].map((x) => JSON.parse(Object.entries(but).reduce((s, [a, b]) => s.replaceAll(a, b), JSON.stringify(x)))).map((x) => (x.small ? { small: { title: x.small.title, line: x.small.line, ...(x.small.act ? { act: { label: x.small.act.label, press: 'key' } } : {}) } } : x.form ? { form: { ...x.form, ...(x.form.keys ? { keys: x.form.keys.map((k) => ({ label: k.label, press: 'key' })) } : {}), ...(x.form.foot ? { foot: { text: x.form.foot.text, ...(x.form.foot.act ? { act: { label: x.form.foot.act.label, ...(x.form.foot.act.press ? { press: 'key' } : { href: 'way' }) } } : {}) } } : {}) } } : x.he ? { he: x.he } : { hq: x.hq }))
/** The end of a talk beside a whole drawing. */
const same = (talk, name, but) => { const want = drawn(name, but); assert.deepEqual(seen(talk).slice(-want.length), want, name) }
const guests = (w, id, called) => w.plain("INSERT INTO tg_questions (id, matter, kind, text, about, buttons, state, answer, show_at, created_at) VALUES ('gx', ?, 'guests', 'x', ?, '[]', 'answered', 'x', 1, 1)", [id, JSON.stringify({ called })])
const second = async (w, title, day) => JSON.stringify((await w.day_()).filter((m) => /^(?:card|moved)-/.test(m.id) && m.metadata.small?.title.startsWith(title)).map((m) => m.metadata.small.line))
const cancelled = (why) => (n) => [act('close', { which: [n(LESSON[0])], came: false, why })]

test('own.png: three acts and the list, in the chat of the day; a matter whose thin card stands there has no second one', async () => {
  const w = await drawing([LESSON, BBQ, CALL]), he = CARDS.own.filter((x) => x.he).map((x) => x.he)
  await w.at_(12, 7, he[0], cancelled('никто не пришёл')); await w.at_(12, 10, he[1], close(BBQ[0])); await w.at_(12, 11, he[2], close(LESSON[0])); await w.at_(12, 12, he[3], [act('show')])
  const talk = await w.day_(); same(talk, 'own', { 'Он уже закрыт, в 12:07: никто не пришёл.': 'Дело «Кулинарный мастер-класс» уже закрыто, в 12:07: никто не пришёл.' })
  assert.deepEqual([await second(w, 'Кулинарный'), await second(w, 'Барбекю')], ['[]', '[]'])
  const small = talk.find((m) => m.metadata.small?.title === LESSON[0]).metadata.small; assert.deepEqual([small.href, small.sign], [`/ru/tg/projects/food/shopping/${(await w.file(LESSON[0])).id}`, '📁'])
  // closed by its own key of old: nothing in the talk said it, so its thin card stands
  await w.plain("UPDATE tg_questions SET state = 'answered' WHERE kind = 'acted' AND matter = ?", [(await w.file(BBQ[0])).id]); assert.notEqual(await second(w, 'Барбекю'), '[]', 'control: an act that holds no more hides nothing')
})

test('ill.png, moved.png: the question about a day; answered by words it is thin; the green card, whoever waits; every key is its own number', async () => {
  const w = await drawing([LESSON, BBQ, CALL, ['врач', '18:00', 28, { minutes: 60 }]]); await guests(w, (await w.file(BBQ[0])).id, ['Педро', 'Марта'])
  await w.at_(9, 10, ILL, [act('day_off', { why: 'заболел' })]); same(await w.day_(), 'ill')
  const [q] = await w.asks(), at = (await w.day_()).at(-1); assert.deepEqual(at.metadata.form.keys.map((k) => k.press), [0, 1, 2].map((v) => `act:${q.id}:${v}`))
  assert.deepEqual([(await stateOf(w.plain, { day: DAY(27) })).question, (await stateOf(w.plain, { day: DAY(27) })).thinking], [null, false], 'no second set of keys under it')
  await w.at_(9, 11, 'На завтра'); same(await w.day_(), 'moved', { 'Они собирались на барбекю.': 'Они собирались: «Барбекю в субботу».' })
  const thin = (await w.day_()).find((m) => m.metadata.small?.title === 'Сегодня три дела').metadata.small; assert.deepEqual([thin.sign, thin.href, thin.act], ['🗓', `/ru/tg/plan?day=${DAY(27)}`, undefined])
  assert.deepEqual([await second(w, 'Кулинарный'), await second(w, 'Созвон')], ['[]', '[]'], 'the green card says where they went')
  // «Вернуть всё» at the very door of the screen: the key goes, what came back is said
  const green = (await w.day_()).find((m) => m.metadata.form?.strip === 'done'), [, id, v] = green.metadata.form.foot.act.press.split(':'); w.now = T(9, 20)
  assert.equal((await answer({ sql: w.sql, dir: w.dir, env: w.env, lang: 'ru', now: w.now, day: w.at.day }, { question: id, v: Number(v) })).ok, true); await w.turn()
  const after = await w.day_(); assert.equal(after.find((m) => m.id === green.id).metadata.form.foot.act, undefined, 'pressed once')
  assert.deepEqual(seen(after).at(-1), { form: { strip: 'done', from: 'Вернул три дела', rows: [['11:00', LESSON[0]], ['14:00', BBQ[0]], ['18:00', CALL[0]]].map(([label, value]) => ({ label, value })), foot: { text: 'Всё как было', act: { label: 'Отменить', press: 'key' } } } })
})

test('each.png: the walk by words; a step that is behind leaves only what came of it', async () => {
  const w = await drawing([LESSON, BBQ, CALL]); await w.at_(9, 10, ILL, [act('day_off', { why: 'заболел' })]); await w.at_(9, 11, 'Давай по каждому'); w.now = new Date(+T(9, 10) + 30_000); await w.press('Закрыть')
  await w.at_(9, 12, 'Перенеси на субботу', (n) => [act('move', { which: [n(BBQ[0])], to_day: DAY(33) })])
  const talk = await w.day_(), want = drawn('each', { 'вы заболели': 'заболел' }); assert.deepEqual(seen(talk).slice(-want.length), want)
  assert.equal(talk.filter((m) => /^2 из 3|^1 из 3/.test(m.metadata.form?.from ?? '')).length, 0)
  // «верни всё» in the middle of it: both steps in one green card, the question about the third is gone
  await w.at_(9, 14, 'Верни всё', [act('back', { every: true })]); const after = await w.day_(); assert.equal(after.filter((m) => /из 3$/.test(m.metadata.form?.from ?? '')).length, 0)
  assert.deepEqual(seen(after).slice(-2), [{ he: 'Верни всё' }, { form: { strip: 'done', from: 'Вернул два дела', rows: [{ label: '11:00', value: LESSON[0] }, { label: '14:00', value: BBQ[0] }], foot: { text: 'Всё как было', act: { label: 'Отменить', press: 'key' } } } }])
})

test('matter.png: in the matter\'s own chat the same cards; its own lead nowhere, another\'s leads there; the screen hears that an answer comes', async () => {
  const w = await drawing([LESSON, BBQ]), he = CARDS.matter.filter((x) => x.he).map((x) => x.he), { id } = await w.file(BBQ[0])
  assert.deepEqual(await actsAt(w.plain, id), { busy: false, since: null, last: null })
  await w.in_(12, 10, BBQ[0], he[0], () => [act('close', { which: ['1'], came: false, why: 'никто не придёт' })]); const { last } = await actsAt(w.plain, id); assert.match(last, /^ask-/)
  await w.in_(12, 10, BBQ[0], he[1], (n) => close(LESSON[0])(n)); await w.in_(12, 11, BBQ[0], he[2], (n) => [act('back', { which: [n(BBQ[0])] }), act('move', { which: [n(BBQ[0])], to_day: DAY(28) })])
  const talk = (await w.chat_(BBQ[0])).filter((m) => m.metadata.at >= +T(12, 0)), cards = talk.filter((m) => m.metadata.small), want = drawn('matter'); delete want[1].small.act
  assert.deepEqual(seen(talk), want, 'the first one was taken back: its key is over')
  assert.deepEqual(cards.map((m) => m.metadata.small.href), [null, `/ru/tg/projects/food/shopping/${(await w.file(LESSON[0])).id}`, null]); assert.notEqual((await actsAt(w.plain, id)).last, last)
  await heardActs({ sql: w.sql, dir: w.dir, env: w.env, lang: 'ru', now: w.now, person: { who: '77', alone: true }, day: w.at.day }, { id: 'late', text: 'Закрой это дело', where: { matter: id } })
  assert.deepEqual([(await actsAt(w.plain, id)).busy, (await actsAt(w.plain, (await w.file(LESSON[0])).id)).busy], [true, false], 'here alone')
})

/** A drawing of two moments, the question and what came of it, laid beside each of them. */
const until = (talk, name, n, but) => { const want = drawn(name, but).slice(0, n); assert.deepEqual(seen(talk).slice(-n), want, `${name}, the first ${n}`) }

test('when.png, which.png: four days at once; two of one name; the answered question is thin, what came of it stands under the words', async () => {
  const w = await drawing([CUT]); await w.at_(10, 20, 'Отложи стрижку', (n) => [act('move', { which: [n('Стрижка')] })]); until(await w.day_(), 'when', 2)
  await w.at_(10, 21, 'На среду'); let talk = await w.day_(); assert.deepEqual(seen(talk).slice(-2), drawn('when').slice(-2)); assert.deepEqual(seen(talk).at(-3), { small: { title: 'Стрижка', line: 'Вы ответили 27 дек, 10:21: на среду' } })
  const two = await drawing([['Барбекю у Педро', '14:00'], ['Барбекю на пляже', '14:00', 33]]); await two.at_(10, 24, 'Закрой барбекю', (n) => ({ events: [], finish: false, sure: false, acts: [act('close', { which: [n('Барбекю у Педро'), n('Барбекю на пляже')] })] }))
  until(await two.day_(), 'which', 2, {}); await two.at_(10, 25, 'У Педро'); talk = await two.day_()
  assert.deepEqual(seen(talk).slice(-3), [{ small: { title: 'Два похожих дела', line: 'Вы ответили 27 дек, 10:25: Барбекю у Педро, сегодня в 14:00' } }, { he: 'У Педро' }, { small: { title: 'Барбекю у Педро', line: 'Закрыто в 10:25', act: { label: 'Вернуть', press: 'key' } } }])
})

test('none.png: not found, the list in its place; all of today: a longer matter for today only, one with no day is named', async () => {
  const w = await drawing([BBQ, CALL, ['Ремонт комода', '16:00', 27, {}, [ev('Покрасить комод', { day: DAY(30), at: '12:00' })]], ['Помыть машину', null, null]])
  await w.at_(10, 30, 'Закрой теннис', [act('close', { name: 'теннис' })]); until(await w.day_(), 'none', 2)
  await w.at_(10, 31, 'Закрывай всё на сегодня', [act('close', { every: true })]); same(await w.day_(), 'none')
  const talk = await w.day_(), [first, line] = talk.slice(-2); assert.deepEqual([line.id, first.metadata.ask, line.metadata.small, new Set(talk.map((m) => m.id)).size], [`${first.id}~1`, line.metadata.ask, undefined, talk.length], 'one kept line, two messages, each with an id of its own')
  assert.deepEqual([await second(w, 'Барбекю'), await second(w, 'Созвон')], ['[]', '[]'])
})

test('back.png: taken back not whole: whose hour has passed, what was left alone and why', async () => {
  const w = await drawing([BBQ, CUT, CALL]); await w.at_(13, 0, 'Всё на завтра', [act('move', { every: true, to_day: DAY(28) })])
  const { id } = await w.file(CALL[0]); w.now = T(13, 5); await leadAt(w.plain, w.dir, id, { step: CALL[0], at: { start: DAY(30), time: '18:00' } }, { now: w.now })
  await w.at_(15, 40, 'Верни всё', [act('back')]); same(await w.day_(), 'back', { 'Созвон вы уже перенесли': '«Созвон со школой» вы уже перенесли' })
})

test('🔒 a question stands above its answer though both are of one second: by words and by a key, in the chat of the day and in a matter\'s own', async () => {
  const at = (ms) => new Date(+T(10, 20) + ms), ask = (n) => [act('move', { which: [n(CUT[0])] })]
  for (const own of [false, true]) for (const word of [true, false]) {
    const w = await drawing([CUT]), { id } = await w.file(CUT[0]), said = async (ms, text, form) => {
      w.now = at(ms); if (form) w.forms[text] = (n) => ({ events: [], finish: false, acts: form(n) })
      if (!own) { await w.put(text); return }
      const m = `m${ms}`; await saveMessage(w.plain, id, { id: m, role: 'user', parts: [{ type: 'text', text }], metadata: { at: +w.now, via: 'miniapp', author: 'person:me' } }); await heardActs({ sql: w.sql, dir: w.dir, env: w.env, lang: 'ru', now: w.now, person: { who: '77', alone: true }, day: w.at.day }, { id: m, text, where: { matter: id } })
    }
    w.later = () => {}
    await said(100, 'Отложи стрижку', ask); w.now = at(400); await w.turn(); w.now = at(700)
    const [q] = await w.asks(); if (word) await said(700, 'На среду'); else await press(w.door(), { question: q.id, v: `b:${q.buttons.findIndex(([, l]) => l === 'На среду')}` })
    w.now = at(900); await w.turn()
    // the very feed the screen is given: the question, then what they answered, then what came of it
    const feed = own ? await w.chat_(CUT[0]) : await w.day_(), n = feed.findIndex((m) => m.id === `ask-${q.id}`), a = feed.findIndex((m) => m.role === 'user' && /На среду/.test(m.parts[0].text)), r = feed.findIndex((m) => /^Перенесено на среду/.test(m.metadata.small?.line ?? ''))
    assert.ok(n >= 0 && n < a && a < r, `${own ? 'a matter' : 'the day'}, ${word ? 'words' : 'a key'}: ${JSON.stringify([n, a, r, feed.map((m) => [m.id.slice(0, 5), m.parts[0]?.text, m.metadata.at - +at(0)])])}`)
  }
})
