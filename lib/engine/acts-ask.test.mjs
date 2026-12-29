// Samples of what is asked before an act (core step 1024; npm run test:acts-ask) on the bench `acts-world.test.mjs`: a day called off, the walk through it, «на когда?», two of one name, whoever waits; hours that are
// taken, days that repeat, what is erased. By keys and by words; the power goes off at every write.   `1/4` as its argument — a fourth of the stops.
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readSchedule, saveSchedule } from '../cron/pen.mjs'
import { leadAt } from './moves.mjs'
import { occursOn } from '../cron/occurs.mjs'
import { calledRu, dayIn, plainAsk, sweepAsks, underAsk } from './acts-ask.mjs'
import { act, close, D, day, ev, hour, move, OF, onCalendar, PowerOff, SHARD, states, world } from './acts-world.test.mjs'
import { actWords, asWas, oneImage } from './acts-hand.mjs'
import { asksNow } from './answer.mjs'
import { comeIn, press } from './desk-door.mjs'
import { stateOf, talkedHere } from './desk.mjs'
import { ASIDES, finishOwed } from './hand.mjs'
import { planned, work } from './loop.mjs'
import { matterState } from './moves.mjs'
import { unnamed } from './scrub.mjs'

const ILL = 'Я заболел, сегодня все дела отменяются', off = (w, more = {}) => w.say(ILL, [act('day_off', { why: 'заболел', ...more })])
const asks = async (w) => (await w.asks()).map((q) => [q.kind, q.text]), keys = (q) => q.buttons.map(([, l]) => l), of = async (w, kind) => (await w.asks()).find((q) => q.kind === kind)
const said = async (w, n = 1) => (await w.lines()).filter((m) => !m.author.startsWith('person:')).slice(-n).map((m) => m.text)
const put = async (w, text) => { const r = await w.put(text); await w.turn(); return r }
const plan = (w, title, at, more = {}) => w.say(`Запланируй ${title}, на ${more.minutes ?? 30} минут`, { title, project: 'food/shopping', events: [ev(title, { at, ...more })], finish: false })
const guests = (w, id, called) => w.plain("INSERT INTO tg_questions (id, matter, kind, text, about, buttons, state, answer, show_at, created_at) VALUES (?, ?, 'guests', 'x', ?, '[]', 'answered', 'x', 1, 1)", [`g${id}`, id, JSON.stringify({ called })])
const daily = (w) => w.say('Каждый день в 20:00 зарядка, на 30 минут', { title: 'Зарядка', project: 'food/shopping', events: [ev('Зарядка', { at: '20:00', repeat: 'daily' })], finish: false })

test('the words of a day, a name in the accusative, and the words that are a key', () => {
  assert.deepEqual([D(9), D(10), D(11), D(10 + 7)].map((d) => dayIn(d, D(9), 'ru')), ['сегодня', 'завтра', 'в среду', 'во вторник, 17 июня']); assert.equal(dayIn(D(11), D(9), 'en'), 'on Wednesday')
  assert.deepEqual(['Марта', 'Аня', 'Педро', 'Иван', 'Пётр', 'Сергей', 'Игорь', 'Серёжа с женой', 'Pedro', 'Кармен', 'Любовь', 'Анна Петрова', ''].map(calledRu), ['Марту', 'Аню', 'Педро', 'Ивана', 'Петра', 'Сергея', 'Игоря', 'Серёжу с женой', 'Pedro', null, null, null, null])
  const b = (kind, buttons, about = {}) => ({ kind, buttons, about }), dayQ = b('day', [['close', 'Завершить все'], ['tomorrow', 'Перенести на завтра'], ['each', 'Пройти по каждому']], { next: D(10) }), one = b('each', [['close', 'Закрыть'], ['tomorrow', 'На завтра'], ['other', 'Другой день'], ['keep', 'Оставить']], { next: D(10) })
  const shift = b('shift', [[`to:${D(10)}`, 'На завтра'], [`to:${D(11)}`, 'На среду']]), alike = b('alike', [['one:0', 'Барбекю у Педро, сегодня в 14:00'], ['one:1', 'Барбекю на пляже, 14 июня'], ['all', 'Оба']], { names: ['Барбекю у Педро', 'Барбекю на пляже'] }), told = b('tell', [['show', 'Покажи, что напишешь'], ['no', 'Не нужно']])
  const hear = (q, list) => Object.fromEntries(list.map((t) => [t, plainAsk(q, t, D(9))]))
  assert.deepEqual(hear(dayQ, ['Завершить все', 'Закрывай всё', 'На завтра', 'Давай на завтра', 'Перенеси все дела на завтра', 'Давай по каждому', 'По очереди', 'Стоп', 'Ничего не надо', 'На среду', 'да', 'Закрой барбекю', 'Все', 'На завтра?', 'Позвони маме завтра', 'По одному делу закрой']),
    { 'Завершить все': 'close', 'Закрывай всё': 'close', 'На завтра': 'tomorrow', 'Давай на завтра': 'tomorrow', 'Перенеси все дела на завтра': 'tomorrow', 'Давай по каждому': 'each', 'По очереди': 'each', Стоп: 'stop', 'Ничего не надо': 'stop', 'На среду': null, да: null, 'Закрой барбекю': null, Все: null, 'На завтра?': null, 'Позвони маме завтра': null, 'По одному делу закрой': null })
  assert.deepEqual(hear(one, ['Закрой', 'на завтра', 'Оставь', 'Пусть будет как есть', 'Другой день', 'На среду', 'как есть', 'Закрой барбекю']), { Закрой: 'close', 'на завтра': 'tomorrow', Оставь: 'keep', 'Пусть будет как есть': 'keep', 'Другой день': 'other', 'На среду': null, 'как есть': null, 'Закрой барбекю': null })
  assert.deepEqual(hear(shift, ['завтра', 'Перенеси на среду', 'в среду', 'В среду утром', 'в пятницу']), { завтра: `to:${D(10)}`, 'Перенеси на среду': `to:${D(11)}`, 'в среду': `to:${D(11)}`, 'В среду утром': null, 'в пятницу': null })
  assert.deepEqual(hear(alike, ['первое', 'Второе', 'последнее', 'оба', 'У Педро', 'на пляже', 'Закрой у Педро', 'барбекю', 'третье', 'у Марты']), { первое: 'one:0', Второе: 'one:1', последнее: 'one:1', оба: 'all', 'У Педро': 'one:0', 'на пляже': 'one:1', 'Закрой у Педро': 'one:0', барбекю: null, третье: null, 'у Марты': null })
  assert.deepEqual(hear(told, ['Да', 'Давай', 'покажи', 'Нет, не надо', 'не нужно', 'Нет, предупреди завтра', 'что']), { Да: 'show', Давай: 'show', покажи: 'show', 'Нет, не надо': 'no', 'не нужно': 'no', 'Нет, предупреди завтра': null, что: null })
  assert.equal(plainAsk({ kind: 'close', buttons: [['yes', 'Да']] }, 'Да', D(9)), null, 'only under these')
})

test('🔒 a day is called off: asked first and nothing is done; «завтра» moves all of it with the reason, one key takes all back', async () => {
  const w = await world(['bbq', 'call', 'shop', 'late', 'car']), before = await w.stands()
  await off(w); const [q] = await w.asks()
  assert.deepEqual([q.text, keys(q), q.about.strip, q.about.sub, q.about.foot], ['Сегодня три дела. Что с ними сделать?', ['Завершить все', 'Перенести на завтра', 'Пройти по каждому'], 'План на сегодня', 'Поправляйтесь. Причину запишу в каждое дело.', 'Можно ответить словами или голосом'])
  assert.deepEqual(await said(w), ['Сегодня три дела. Что с ними сделать?\nПоправляйтесь. Причину запишу в каждое дело.\n12:00 Созвон с Петром\n16:00 Продукты\n18:00 Барбекю'])
  assert.deepEqual([await w.stands(), (await w.acted()).length, q.entry], [before, 0, null])
  assert.equal((await stateOf(w.plain, { day: D(9) })).question, null, 'its keys stand in its own card (`acts-face.test.mjs`), no other model is offered')
  assert.deepEqual(await w.press('Перенести на завтра'), { ok: true, label: 'Перенести на завтра', took: 'tomorrow', held: null })
  assert.deepEqual(await said(w), ['Перенесено на завтра\n12:00 Созвон с Петром\n16:00 Продукты\n18:00 Барбекю\nНе трогал «Помыть машину»: у него нет дня.'])
  assert.deepEqual(w.hours().map((x) => x[1]), Array(5).fill(D(10))); assert.equal((await asks(w)).length, 0)
  const records = (await w.plain("SELECT text FROM tg_thread_events WHERE text LIKE '%Перенесено словами: заболел%'", [])); assert.equal(records.length, 3)
  assert.deepEqual(await press(w.door(), { question: q.id, v: 'b:0' }), { ok: false, why: 'gone' })
  w.later(); await w.key(); assert.equal(await w.stands(), before)
})

test('the same by words: a key said, an act the head heard, another day; each ends the question, and none asks twice', async () => {
  for (const [text, form, end] of [['Закрывай всё', null, 'cancelled'], ['Закрой все дела, что поделать', [act('close', { every: true })], 'done'], ['Перенеси на субботу', [act('move', { every: true, to_day: D(14) })], D(14)], ['Второе', { events: [], picks: [2], finish: false }, D(10)]]) {
    const w = await world(['bbq', 'call']); await off(w); await (form ? w.say(text, form) : put(w, text))
    const s = Object.values(await states(w)); assert.deepEqual([await asks(w), end.startsWith('2') ? w.hours().map((x) => x[1]) : s], [[], [end, end]], text)
    assert.equal((await w.asks('answered')).length, 1); assert.doesNotMatch((await w.lines()).map((m) => m.text).join('\n'), /Выбрано/, 'what they wrote stands there already')
  }
  const w = await world(['late']); await w.say('Я заболел, сегодня без созвонов', [act('day_off')]); assert.deepEqual([await said(w), await asks(w)], [['Сегодня: дел нет'], []], 'a day with nothing in it')
  const one = await world(['bbq']); await off(one, { why: 'машина сломалась' }); const [q] = await one.asks()
  assert.deepEqual([q.text, keys(q), q.about.sub], ['Сегодня одно дело. Что с ним сделать?', ['Завершить', 'Перенести на завтра'], 'Причину запишу в каждое дело.'])
  const next = await world(['late']); await next.say('Завтра всё отменяется', [act('day_off', { of_day: D(10) })]); const [t] = await next.asks(); assert.deepEqual([t.text, keys(t)[1], t.about.sub], ['Завтра одно дело. Что с ним сделать?', 'Перенести на среду', undefined])
  await next.press('Перенести на среду'); assert.deepEqual(hour(next, 'Созвон с банком'), ['Созвон с банком', D(11), '13:00'])
})

test('🔒 while the day is asked about, one of it is closed by name: the question goes on with the others, and is over when none is left', async () => {
  const w = await world(['bbq', 'call', 'shop']); await off(w); const [was] = await w.asks()
  await w.say('Закрой созвон', close('Созвон с Петром')); let q = await of(w, 'day')
  assert.deepEqual([q.id, q.text, q.about.ids.length, q.about.rows.map((r) => r.title)], [was.id, 'Сегодня два дела. Что с ними сделать?', 2, ['Продукты', 'Барбекю']])
  await w.say('Барбекю в 19', move('Барбекю', { to_hour: '19:00' })); q = await of(w, 'day'); assert.deepEqual([q.about.rows.map((r) => r.title), keys(q).length], [['Продукты'], 2])
  await w.press('Завершить'); assert.deepEqual([await states(w), await asks(w)], [{ Барбекю: 'open', 'Созвон с Петром': 'done', Продукты: 'cancelled' }, []])
})

test('the walk: by keys, by words and mixed, to its end; what was left is left, what is gone by then is passed by', async () => {
  const w = await world(['bbq', 'call', 'shop', 'trip']); await off(w); await w.press('Пройти по каждому'); let [q] = await w.asks()
  assert.deepEqual([q.text, q.about.strip, q.about.title, q.about.sub, keys(q), q.about.foot], ['Что делать с делом «Созвон с Петром»?', '1 из 4', 'Созвон с Петром', 'Сегодня в 12:00, на полчаса.', ['Закрыть', 'На завтра', 'Другой день', 'Оставить'], 'Или словами: «в среду утром»'])
  await w.press('Закрыть'); [q] = await w.asks(); assert.deepEqual([q.about.strip, q.about.title], ['2 из 4', 'Отпуск'])
  assert.match((await said(w, 2))[0], /^«Созвон с Петром»: закрыто в \d\d:\d\d · заболел$/)
  await w.say('Закрой барбекю', close('Барбекю')); assert.equal((await of(w, 'each')).id, q.id, 'another one is closed: the walk stands where it stood')
  await put(w, 'на завтра'); [q] = await w.asks(); assert.deepEqual([q.about.strip, q.about.title, hour(w, 'Билеты')], ['3 из 4', 'Продукты', ['Билеты', D(10), '14:00']])
  await put(w, 'Оставь'); assert.deepEqual([await asks(w), await said(w)], [[], ['Хорошо, оставил как есть.']], 'the last one is closed already')
  assert.deepEqual([await states(w), hour(w, 'Купить мясо')], [{ Барбекю: 'done', 'Созвон с Петром': 'cancelled', Продукты: 'open', Отпуск: 'open' }, ['Купить мясо', D(9), '16:00']])
  // «Другой день» is a step of it, and a word about another matter does not lose the walk
  const v = await world(['bbq', 'call', 'shop']); await off(v); await put(v, 'Давай по каждому'); await v.press('Другой день'); [q] = await v.asks()
  assert.deepEqual([q.kind, q.text, q.about.strip, q.about.sub, keys(q)], ['shift', 'На когда перенести?', 'Созвон с Петром', 'Сейчас стоит сегодня в 12:00.', ['На завтра', 'На среду', 'На четверг', 'На пятницу']])
  await v.say('Отложи барбекю', move('Барбекю', {})); await v.press('На пятницу'); [q] = await v.asks(); assert.deepEqual([q.kind, q.about.title, hour(v, 'Барбекю')], ['each', 'Созвон с Петром', ['Барбекю', D(13), '18:00']], 'asked again about the one it stood at')
  await v.say('В четверг в 15', { events: [ev('Созвон с Петром', { day: D(12), at: '15:00' })], finish: false }); assert.deepEqual([hour(v, 'Созвон с Петром'), (await of(v, 'each')).about.title], [['Созвон с Петром', D(12), '15:00'], 'Продукты'])
  await v.press('Оставить'); assert.deepEqual(await asks(v), [])
})

const allBack = (w, text = 'Верни всё', more = {}) => w.say(text, (n) => [act('back', { every: true, ...(more.but ? { but: more.but.map(n) } : {}) })])
/** A walk of three to its end: closed by words, moved by a key, «не было» by words. */
const walked = async (w) => { await off(w); await w.press('Пройти по каждому'); await w.say('Созвон закрой, поговорили', close('Созвон с Петром')); await w.press('На завтра'); await w.say('Барбекю не было', (n) => [act('close', { which: [n('Барбекю')], came: false, why: 'дождь' })]) }

test('🔒 «верни всё» after a walk: every matter as it stood before its first step; said twice it takes nothing back and says so; its key lays the walk again', async () => {
  const w = await world(['bbq', 'call', 'shop', 'late']), before = await w.stands(); await walked(w); const end = await w.stands()
  assert.deepEqual([await states(w), hour(w, 'Купить мясо'), await asks(w)], [{ Барбекю: 'cancelled', 'Созвон с Петром': 'done', Продукты: 'open', 'Созвон с банком': 'open' }, ['Купить мясо', D(10), '16:00'], []])
  await allBack(w); assert.equal(await w.stands(), before)
  assert.deepEqual(await said(w), ['«Созвон с Петром»: снова открыто, сегодня в 12:00\n«Продукты»: вернул как было, сегодня в 16:00\n«Барбекю»: снова открыто, сегодня в 18:00'])
  const rows = await w.acted(), last = rows.filter((q) => q.live).at(-1); assert.deepEqual([JSON.parse(last.buttons), new Set(rows.map((q) => q.about.round)).size, rows.filter((q) => q.state !== 'answered').length], [[['back', 'Отменить']], 1, 3], 'one key lives, that of the return')
  await allBack(w, 'Верни всё, я же сказал'); assert.match((await said(w))[0], /^Это я уже вернул, в \d\d:\d\d\.$/); assert.deepEqual([await w.stands(), (await w.acted()).length], [before, rows.length])
  w.later(); await w.key(); assert.equal(await w.stands(), end, 'the walk again'); await allBack(w, 'Нет, верни всё'); assert.equal(await w.stands(), before)
  // «верни» alone is the last step, as ever; then «верни всё» is the rest of the walk
  const v = await world(['bbq', 'call', 'shop']), was = await v.stands(); await walked(v); await v.say('Верни', [act('back')]); assert.deepEqual(await states(v), { Барбекю: 'open', 'Созвон с Петром': 'done', Продукты: 'open' })
  await allBack(v); assert.equal(await v.stands(), was); assert.doesNotMatch((await said(v))[0], /Барбекю/, 'it was back already')
})

test('🔒 one matter twice in a walk, and another beside it: all of it goes back to where it stood before the first step', async () => {
  const w = await world(['bbq', 'call', 'shop', 'late']), before = await w.stands(); await off(w); await w.press('Пройти по каждому'); await w.press('Закрыть')
  await w.say('Хотя нет, созвон верни, сделаем завтра', (n) => [act('back', { which: [n('Созвон с Петром')] }), act('move', { which: [n('Созвон с Петром')], to_day: D(10) })]); assert.deepEqual([(await of(w, 'each')).about.title, hour(w, 'Созвон с Петром')], ['Продукты', ['Созвон с Петром', D(10), '12:00']])
  await w.say('И созвон с банком закрой', close('Созвон с банком')); await w.press('Другой день'); await w.press('На среду'); await w.press('Оставить'); assert.deepEqual(await asks(w), [])
  await allBack(w); assert.equal(await w.stands(), before); assert.ok((await w.acted()).filter((q) => q.about.image && q.state !== 'answered').every((q) => q.about.all), 'no older key of these matters lives')
  // an hour given in the walk, closed after it, and gone by: the first one is what is told of
  const v = await world(['bbq', 'call']); await off(v); await v.press('Пройти по каждому'); await v.say('Созвон в 13', move('Созвон с Петром', { to_hour: '13:00' })); await v.say('Созвон закрой', close('Созвон с Петром')); await v.press('Оставить'); assert.deepEqual(await asks(v), [])
  v.now = day(9, 13, 30); await allBack(v); assert.deepEqual([(await states(v))['Созвон с Петром'] === 'done', hour(v, 'Созвон с Петром')], [false, undefined]); assert.match((await v.acted()).at(-1).text, /снова открыто[^]*прежний час уже прошёл$/); assert.doesNotMatch((await v.acted()).at(-1).text, /изменилось/)
  // taken back by its own key on the way: nothing is told of it again
  const u = await world(['bbq', 'call', 'shop']), stood = await u.stands(); await off(u); await u.press('Пройти по каждому'); await u.press('Закрыть'); u.later(); await u.key(); await u.press('На завтра'); await u.press('Оставить'); await allBack(u); assert.deepEqual([await u.stands(), await said(u)], [stood, ['«Продукты»: вернул как было, сегодня в 16:00']])
})

test('🔒 «верни всё» in the middle of a walk ends it: its steps go back, nobody is asked about; nothing done yet — nothing before it is touched', async () => {
  const w = await world(['bbq', 'call', 'shop']), before = await w.stands(); await guests(w, (await w.file('Созвон с Петром')).id, ['Марта']); await off(w); await w.press('Пройти по каждому'); await w.press('Закрыть'); await allBack(w)
  assert.deepEqual([await w.stands(), await asks(w), await said(w)], [before, [], ['«Созвон с Петром»: снова открыто, сегодня в 12:00']]); assert.equal((await w.asks('answered')).at(-1).answer, 'words')
  const v = await world(['bbq', 'call', 'shop']); await v.say('Закрой барбекю', close('Барбекю')); const stood = await v.stands(); await off(v); await v.press('Пройти по каждому'); await v.press('Другой день'); assert.equal((await v.asks())[0].kind, 'shift')
  await allBack(v); assert.deepEqual([await v.stands(), await asks(v), await said(v)], [stood, [], ['Хорошо, оставил как есть.']])
  await allBack(v, 'Верни всё ещё раз'); assert.equal((await states(v)).Барбекю, 'open', 'no walk stands any more: the last act')
})

test('🔒 with no walk «верни всё» is the last act, whole: after a walk too, when something was done since; the older ones are not touched, however often it is said', async () => {
  const w = await world(['bbq', 'call', 'shop', 'late']); await walked(w); const end = await w.stands(); await w.say('Созвон с банком закрой', close('Созвон с банком'))
  await allBack(w); assert.deepEqual([await w.stands(), await said(w)], [end, ['«Созвон с банком»: снова открыто, завтра в 13:00']]); await allBack(w, 'Верни всё ещё раз'); assert.equal(await w.stands(), end); assert.match((await said(w))[0], /^Это я уже вернул/)
  const v = await world(['bbq', 'call', 'shop', 'late']), before = await v.stands(); await v.say('Созвон с банком закрой', close('Созвон с банком')); const one = await v.stands(); await v.say('Закрывай всё на сегодня', [act('close', { every: true })])
  await v.say('Продукты верни', (n) => [act('back', { which: [n('Продукты')] })]); await allBack(v); assert.equal(await v.stands(), one, 'what is left of it'); await allBack(v, 'Верни всё ещё раз'); assert.equal(await v.stands(), one)
  // «верни», then «верни всё»: never nothing, the act before
  const u = await world(['bbq', 'call']), first = await u.stands(); await u.say('Закрой барбекю', close('Барбекю')); await u.say('Закрой созвон', close('Созвон с Петром')); await u.say('Верни', [act('back')]); await allBack(u); assert.equal(await u.stands(), first)
  // two acts taken back by one phrase, and that taken back by its key: they go together
  await u.say('Закрой барбекю снова', close('Барбекю')); await u.say('Закрой созвон снова', close('Созвон с Петром')); await u.say('Верни созвон и барбекю', (n) => [act('back', { which: [n('Созвон с Петром'), n('Барбекю')] })]); assert.equal(await u.stands(), first)
  u.later(); await u.key(); assert.deepEqual(Object.values(await states(u)), ['done', 'done']); await allBack(u, 'Верни всё опять'); assert.equal(await u.stands(), first); assert.notEqual(before, one)
})

test('🔒 what another hand changed after the walk is left as it is and named; «кроме» leaves one in silence; one erased is nowhere', async () => {
  const w = await world(['bbq', 'call', 'shop']); await walked(w); const { id } = await w.file('Продукты'); w.later(); await leadAt(w.sql, w.dir, id, { step: 'Купить мясо', at: { start: D(12), time: '15:00' } }, { now: w.now }); await allBack(w)
  assert.deepEqual([await states(w), hour(w, 'Купить мясо'), hour(w, 'Купить овощи')], [{ Барбекю: 'open', 'Созвон с Петром': 'open', Продукты: 'open' }, ['Купить мясо', D(12), '15:00'], ['Купить овощи', D(9), '17:00']])
  assert.deepEqual(await said(w), ['Вернул 2 из 3\n«Созвон с Петром»: снова открыто, сегодня в 12:00\n«Продукты»: вернул как было, сегодня в 17:00\n«Барбекю»: снова открыто, сегодня в 18:00\n«Купить мясо» с тех пор изменилось, не трогал'])
  const v = await world(['bbq', 'call', 'shop']); await walked(v); await allBack(v, 'Верни всё, кроме созвона', { but: ['Созвон с Петром'] }); assert.deepEqual([await states(v), hour(v, 'Купить мясо')], [{ Барбекю: 'open', 'Созвон с Петром': 'done', Продукты: 'open' }, ['Купить мясо', D(9), '16:00']])
  const u = await world(['bbq', 'call', 'shop']); await walked(u); await put(u, 'Сотри дело созвон с Петром'); await put(u, 'Да'); await allBack(u); assert.deepEqual(await states(u), { Барбекю: 'open', Продукты: 'open' })
})

test('the images of a matter as one: the first word of what stood, the last of what was left; taken back step by step it stands as before them', () => {
  const E = (start, time, more = {}) => ({ id: 'a', start, time, repeat: 'once', ...more }), e = (state, entry, d) => ({ state, entry, day: d }), im = (at, more) => ({ v: 1, at, node: null, events: [], rows: [], entries: [], made: [], near: [], facts: [], actions: [], forks: [], ...more }), now = day(9, 10)
  const moved = im(1, { events: [{ id: 'x', was: e('open', 'a', D(9)), now: e('open', 'a', D(10)) }], entries: [{ id: 'a', was: E(D(9), '12:00'), now: E(D(10), '12:00') }], near: ['p'] })
  const shut = im(2, { node: { was: { state: 'waiting' }, now: { state: 'done' } }, events: [{ id: 'x', was: e('open', 'a', D(10)), now: e('done', 'a', D(10)) }], entries: [{ id: 'a', was: E(D(10), '12:00'), now: E(D(10), '12:00', { enabled: false }) }], near: ['q', 'p'] })
  const one = oneImage([moved, shut]); assert.deepEqual([one.at, one.events, one.entries.map((x) => [x.at, x.was, x.now]), one.node.was.state, one.near, asWas(one, now)], [1, [{ id: 'x', was: e('open', 'a', D(9)), now: e('done', 'a', D(10)) }], [[1, E(D(9), '12:00'), E(D(10), '12:00', { enabled: false })]], 'waiting', ['p', 'q'], false])
  // an hour that was made on the way: moved it is still made, taken away it is nothing, laid again it is made once more
  const born = im(1, { events: [{ id: 'y', was: null, now: e('open', 'b', D(10)) }], made: [{ id: 'b', start: D(10), time: '09:00' }] }), later = im(2, { entries: [{ id: 'b', was: { id: 'b' }, now: { id: 'b', start: D(11), time: '09:00' } }] }), gone = im(3, { events: [{ id: 'y', was: e('open', 'b', D(11)), now: e('cancelled', null, D(11)) }], entries: [{ id: 'b', was: { id: 'b' }, now: null }] })
  assert.deepEqual([oneImage([born, later]).made, oneImage([born, later, gone]).made, oneImage([born, gone, born]).made.length, [[born, later], [born, later, gone]].map((l) => asWas(oneImage(l), now))], [[{ id: 'b', start: D(11), time: '09:00' }], [], 1, [false, true]])
  // back as it was, or as near to it as its hour lets it
  const back = im(3, { node: { was: { state: 'done' }, now: { state: 'open' } }, events: [{ id: 'x', was: e('done', 'a', D(10)), now: e('open', 'a', D(9)) }], entries: [{ id: 'a', was: E(D(10), '12:00', { enabled: false }), now: E(D(9), '12:00') }] }), behind = im(3, { ...back, events: [{ ...back.events[0], now: e('open', null, D(9)) }], entries: [{ ...back.entries[0], now: E(D(9), '12:00', { enabled: false }) }] })
  assert.deepEqual([asWas(oneImage([moved, shut, back]), now), asWas(oneImage([moved, shut, behind]), now), asWas(oneImage([moved, shut, behind]), day(9, 13))], [true, false, true])
})

test('🔒 half a phrase is not lost through a question: to when, which of them; the answer does the whole', async () => {
  const w = await world(['bbq', 'call', 'shop']), before = await w.stands()
  await w.say('Барбекю закрой, а созвон куда-нибудь', (n) => [act('close', { which: [n('Барбекю')] }), act('move', { which: [n('Созвон с Петром')] })])
  assert.deepEqual([await w.stands(), await asks(w)], [before, [['shift', 'На когда перенести?']]])
  await w.say('созвон в субботу утром', (n) => [act('move', { which: [n('Созвон с Петром')], to_day: D(14), to_hour: '09:00' })])
  assert.deepEqual([(await states(w)).Барбекю, hour(w, 'Созвон с Петром'), await asks(w), (await w.acted()).filter((q) => q.live).length], ['done', ['Созвон с Петром', D(14), '09:00'], [], 1])
  w.later(); await w.key(); assert.equal(await w.stands(), before, 'one act, one key')
  // several may be meant, and one is
  await w.say('Закрой, наверное, барбекю или продукты', (n) => ({ events: [], finish: false, sure: false, acts: [act('close', { which: [n('Барбекю'), n('Продукты')] })] })); const [q] = await w.asks()
  assert.deepEqual([q.kind, q.text, q.about.strip, keys(q), await w.stands()], ['alike', 'Какое закрыть?', 'Два похожих дела', ['Продукты, сегодня в 16:00', 'Барбекю, сегодня в 18:00', 'Оба'], before])
  await put(w, 'продукты'); assert.deepEqual([(await states(w)).Барбекю, (await states(w)).Продукты], ['open', 'done'])
  // a thing of its own beside it goes on at once
  w.forms['купи уголь в среду в 10, на 30 минут'] = { title: 'Уголь', project: 'food/shopping', events: [ev('Уголь', { day: D(11), at: '10:00' })], finish: false }
  await w.say('Перенеси барбекю и купи уголь в среду в 10, на 30 минут', (n) => ({ events: [], finish: false, rest: 'купи уголь в среду в 10, на 30 минут', acts: [act('move', { which: [n('Барбекю')] })] }))
  assert.deepEqual([hour(w, 'Уголь'), await asks(w)], [['Уголь', D(11), '10:00'], [['shift', 'На когда перенести?']]])
  await w.press('На среду'); assert.deepEqual([hour(w, 'Барбекю'), (await w.files()).filter((f) => f.title === 'Уголь').length], [['Барбекю', D(11), '18:00'], 1])
})

test('two of one name: a key, «оба», «первое»; what is closed is brought back, what is open is closed; then «на когда?» may follow', async () => {
  const w = await world(['call', 'late'])
  await w.say('Закрой созвон', [act('close', { name: 'созвон' })]); await put(w, 'с банком'); assert.deepEqual(await states(w), { 'Созвон с Петром': 'open', 'Созвон с банком': 'done' })
  await w.say('Закрой созвон ещё', [act('close', { name: 'созвон' })]); assert.deepEqual([await asks(w), (await states(w))['Созвон с Петром']], [[], 'done'], 'one is open: it is meant')
  await w.say('Верни созвон', [act('back', { name: 'созвон' })]); let [q] = await w.asks(); assert.deepEqual([q.text, keys(q)], ['Какое вернуть?', ['Созвон с банком', 'Созвон с Петром', 'Оба'].map((x) => x)].map((x, i) => (i ? keys(q) : x)))
  await put(w, 'оба'); assert.deepEqual(Object.values(await states(w)), ['open', 'open'])
  await w.say('Перенеси созвон', [act('move', { name: 'созвон' })]); await put(w, 'с Петром'); [q] = await w.asks(); assert.deepEqual([q.kind, q.about.strip], ['shift', 'Созвон с Петром'])
  await put(w, 'в пятницу'); assert.deepEqual([hour(w, 'Созвон с Петром'), hour(w, 'Созвон с банком'), await asks(w)], [['Созвон с Петром', D(13), '12:00'], ['Созвон с банком', D(10), '13:00'], []])
  await w.say('Когда созвон?', [act('show', { name: 'созвон' })]); assert.deepEqual([(await said(w))[0].split('\n').length, await asks(w)], [2, []], 'shown, both, and nothing asked')
})

test('to when: the days it does not stand on; an hour that is behind; words that begin another thing are none of its answer', async () => {
  const w = await world(['bbq', 'late']); await w.say('Отложи созвон с банком', move('Созвон с банком', {})); let [q] = await w.asks()
  assert.deepEqual([keys(q), q.about.sub, q.about.foot], [['На среду', 'На четверг', 'На пятницу', 'На субботу'], 'Сейчас стоит завтра в 13:00.', 'Или словами: «в субботу утром»'], 'it stands tomorrow already')
  await w.say('Купи хлеб завтра в 11, на 30 минут', { events: [ev('Купить хлеб', { day: D(10), at: '11:00' })], finish: false })
  w.forms['Купи хлеб завтра в 11, на 30 минут'] = { title: 'Хлеб', project: 'food/shopping', events: [ev('Хлеб', { day: D(10), at: '11:00' })], finish: false }
  assert.deepEqual([(await of(w, 'shift')).id, hour(w, 'Созвон с банком')], [q.id, ['Созвон с банком', D(10), '13:00']], 'the question stands')
  await w.press('На четверг', q); assert.deepEqual(hour(w, 'Созвон с банком'), ['Созвон с банком', D(12), '13:00'])
  await w.say('Барбекю на 8 утра', move('Барбекю', { to_hour: '08:00' })); [q] = await w.asks(); assert.deepEqual([q.kind, hour(w, 'Барбекю')], ['shift', ['Барбекю', D(9), '18:00']]); await w.press('На завтра'); assert.deepEqual(hour(w, 'Барбекю'), ['Барбекю', D(10), '08:00'], 'the hour they named is kept')
  await w.say('Барбекю завтра', move('Барбекю', { to_day: D(10) })); assert.deepEqual([await said(w), await asks(w)], [['Дело «Барбекю» и так стоит завтра в 08:00.'], []])
  await w.say('Барбекю на вчера', move('Барбекю', { to_day: D(8) })); assert.equal((await of(w, 'shift')).text, 'На когда перенести?')
})

test('🔒 an hour that is taken: the engine\'s free one, or the end of what stands there; what stands never moves, what they named stands; past midnight it stays', async () => {
  const seed = async (more) => { const w = await world(['bbq', 'call', 'shop']); await plan(w, 'Врач', '18:00', { day: D(10), minutes: 60, ...more }); return w }, tomorrow = [act('move', { every: true, to_day: D(10) })]
  const w = await seed(), needs = []; w.day = async (q) => { const me = q.matters.find((m) => m.id === q.ask); needs.push(me?.from); return { ok: true, asked: { fits: false, free: ['17:30', '18:30', '20:15'].map((t) => ({ from: new Date(`${D(10)}T${t}:00`).toISOString() })) }, thread: [], pairs: [] } }
  await w.say('Всё на завтра', tomorrow); assert.deepEqual([hour(w, 'Барбекю'), hour(w, 'Врач'), hour(w, 'Созвон с Петром'), needs.length], [['Барбекю', D(10), '20:15'], ['Врач', D(10), '18:00'], ['Созвон с Петром', D(10), '12:00'], 1], 'its first one is before the hour, its second is taken')
  assert.match((await said(w))[0], /\nВ 18:00 завтра уже стоит «Врач», поэтому «Барбекю» в 20:15$/)
  const s = await seed(); await plan(s, 'Аптека', '19:10', { day: D(10) }); s.day = async () => { throw new Error('silent') }; await s.say('Всё на завтра', tomorrow); assert.deepEqual(hour(s, 'Барбекю'), ['Барбекю', D(10), '19:40'], 'the end of what stands, again and again')
  const n = await seed(); await n.say('Барбекю завтра в 18', move('Барбекю', { to_day: D(10), to_hour: '18:00' })); assert.deepEqual([hour(n, 'Барбекю'), /уже стоит/.test((await said(n))[0])], [['Барбекю', D(10), '18:00'], false], 'said, so it stands')
  const m = await seed({ at: '18:00', minutes: 360 }); m.day = async () => ({ ok: false }); await m.say('Всё на завтра', tomorrow); assert.deepEqual(hour(m, 'Барбекю'), ['Барбекю', D(10), '18:00']); assert.match((await said(m))[0], /свободного часа дальше нет: «Барбекю» оставил в 18:00$/)
  // ten at one hour of another day: none over another
  const t = await world(); t.day = async () => ({ ok: false }); for (let i = 0; i < 10; i++) await plan(t, `Дело ${'абвгдежзик'[i]}`, `1${i % 9}:00`); await plan(t, 'Окно', '10:00', { day: D(10), minutes: 180 })
  await t.say('Всё на завтра', tomorrow); const at = t.hours().filter((x) => x[1] === D(10) && x[0] !== 'Окно').map((x) => x[2]).sort(); assert.deepEqual([at.length, new Set(at).size, at[0] >= '13:00'], [10, 10, true], at.join())
})

test('🔒 what repeats: closed or moved for its day alone, never twice, the other days go on; back as it was', async () => {
  const w = await world(['bbq']); await daily(w); const before = await w.stands(), s = () => readSchedule(w.dir).schedules.find((x) => x.repeat === 'daily'), on = (d) => occursOn(s(), day(d, 12))
  await w.say('Зарядку закрой', close('Зарядка')); assert.deepEqual([await said(w), (await states(w)).Зарядка, on(9), on(10)], [['«Зарядка»: закрыто только на сегодня, дело продолжается'], 'open', false, true])
  const once = await w.stands(); await w.say('Закрой зарядку', close('Зарядка')); assert.deepEqual([await said(w), await w.stands()], [['Дело «Зарядка» уже закрыто на сегодня, дальше оно продолжается.'], once], 'tomorrow is not taken for today')
  w.later(); await w.key(); assert.equal(await w.stands(), before)
  await w.say('Закрывай все дела на сегодня', [act('close', { every: true })]); assert.deepEqual([await states(w), on(9), on(10)], [{ Барбекю: 'done', Зарядка: 'open' }, false, true]); w.later(); await w.key(); assert.equal(await w.stands(), before)
  await w.say('Зарядку сегодня в 21', move('Зарядка', { to_hour: '21:00' })); assert.deepEqual([await said(w), on(9), on(10), w.hours().filter((x) => x[0] === 'Зарядка')], [['«Зарядка»: сегодня в 21:00, было сегодня в 20:00'], false, true, [['Зарядка', D(9), '20:00'], ['Зарядка', D(9), '21:00']]])
  w.later(); await w.key(); assert.deepEqual([on(9), w.hours().filter((x) => x[0] === 'Зарядка').length, (await states(w)).Зарядка], [true, 1, 'open'])
})

test('whoever waits: asked about after the act, once; shown — a letter to be written; a matter that is closed gets one of its own', async () => {
  const w = await world(['bbq', 'call']), bbq = (await w.file('Барбекю')).id, call = (await w.file('Созвон с Петром')).id; await guests(w, bbq, ['Педро', 'Марта'])
  await w.plain("INSERT INTO tg_people (id, name, created_at) VALUES ('p1', 'Марта', 1)", []); await w.plain("INSERT INTO tg_addresses (id, person, instrument, address, source, created_at) VALUES ('a1', 'p1', 'mail', 'marta@example.com', 'said', 1)", [])
  await w.say('Барбекю прошло', (n) => [act('close', { which: [n('Барбекю')], came: true })]); assert.deepEqual(await asks(w), [], 'it was: nobody waits'); w.later(); await w.key()
  await w.say('Барбекю в 19', move('Барбекю', { to_hour: '19:00' })); assert.deepEqual(await asks(w), [], 'the same day')
  await w.say('Барбекю отменяется, дождь', (n) => [act('close', { which: [n('Барбекю')], came: false, why: 'дождь' })]); let q = await of(w, 'tell')
  assert.deepEqual([q.text, q.about.strip, q.about.sub, keys(q)], ['Предупредить Педро и Марту?', 'Вас ждут двое', 'Они собирались: «Барбекю».', ['Покажи, что напишешь', 'Не нужно']])
  assert.match((await said(w, 2))[0], /закрыто/, 'what was done is said first')
  w.later(); await w.key(); assert.deepEqual(await asks(w), [], 'taken back: nobody is to be told')
  await w.say('Барбекю отменяется, гроза', (n) => [act('close', { which: [n('Барбекю')], came: false, why: 'гроза' })])
  const TEXT = 'Предупреди: Педро, Марта. «Барбекю» отменяется, причина: гроза. Напиши каждому и покажи мне текст до отправки.\nМарта: marta@example.com', seen = w.inputs.length
  w.forms[TEXT] = { title: 'Предупредить: Барбекю', project: 'food/shopping', events: [ev('Написать Марте', { day: null, what: 'mail', minutes: null })], finish: false }
  await w.press('Покажи, что напишешь'); assert.deepEqual([w.inputs.length, (await states(w))['Предупредить: Барбекю'], (await states(w)).Барбекю], [seen + 1, 'open', 'cancelled']); assert.doesNotMatch(w.inputs.at(-1), /Their matters by number/, 'its words order nothing')
  // an open one thinks it over itself
  await guests(w, call, ['Кармен']); await w.say('Созвон завтра', move('Созвон с Петром', { to_day: D(10) })); q = await of(w, 'tell'); assert.deepEqual([q.text, q.about.strip], ['Предупредить: Кармен?', 'Вас ждёт один человек'])
  w.forms['Предупреди: Кармен. «Созвон с Петром» переносится: завтра в 12:00. Напиши каждому и покажи мне текст до отправки.'] = { events: [], finish: false }
  const files = (await w.files()).length; await put(w, 'Давай'); assert.deepEqual([(await w.files()).length, (await w.plain("SELECT kind FROM tg_facts WHERE id LIKE 'tell:%' AND matter = ?", [call])).map((f) => f.kind)], [files, ['said']])
  await w.say('Созвон в среду', move('Созвон с Петром', { to_day: D(11) })); await put(w, 'Не надо'); assert.deepEqual([(await said(w))[0], await asks(w)], ['Хорошо, писать не буду.', []])
})

test('an answer about what is gone from the plan by then is a sentence of its own, and nothing is done; the same sentences in English', async () => {
  const w = await world(['trip']); await w.say('Закрой одно из отпуска', (n) => ({ events: [], finish: false, sure: false, acts: [act('close', { which: [n('Билеты'), n('Отель')] })] }))
  await w.plain("UPDATE tg_events SET state = 'done' WHERE title = 'Билеты'", []); const before = await w.stands(); await w.press('Билеты, сегодня в 14:00'); assert.deepEqual([await said(w), await w.stands()], [['Пункта «Билеты» уже нет в плане.'], before])
  const e = actWords('en'); assert.deepEqual([e.already('Tennis', 'at 12:07', 'nobody came.'), e.already('Tennis', null, ''), e.over('Tickets'), e.stays('Tennis', 'tomorrow at 08:00'), e.skipped('Gym', 'today'), e.open('Tennis'), e.returned('at 10:24')],
    ['The matter «Tennis» is closed already, at 12:07: nobody came.', 'The matter «Tennis» is closed already.', '«Tickets» is no more in the plan.', 'The matter «Tennis» stands tomorrow at 08:00 already.', 'The matter «Gym» is closed for today already and goes on after it.', 'The matter «Tennis» is open as it is.', 'I took that back already, at 10:24.'])
})

test('🔒 closed before its hour with not a word of whether it was: whoever was called is asked about, once; the hour is over — nobody waits', async () => {
  const w = await world(['bbq', 'call']); await guests(w, (await w.file('Барбекю')).id, ['Педро', 'Марта']); const ask = [['tell', 'Предупредить Педро и Марту?']]
  await w.say('Закрой дело барбекю', close('Барбекю')); assert.deepEqual([(await states(w)).Барбекю, await asks(w)], ['done', ask]); await put(w, 'Не нужно'); assert.deepEqual(await asks(w), []); await w.say('Верни барбекю', (n) => [act('back', { which: [n('Барбекю')] })])
  await w.say('Закрывай всё на сегодня', [act('close', { every: true })]); assert.deepEqual([await states(w), await asks(w)], [{ Барбекю: 'done', 'Созвон с Петром': 'done' }, ask]); await w.say('Верни всё', [act('back')]); assert.deepEqual(await asks(w), [])
  w.now = day(9, 18, 5); await w.say('Закрывай барбекю', close('Барбекю')); assert.deepEqual([(await states(w)).Барбекю, await asks(w)], ['done', []], 'its hour is behind')
  // what repeats is asked about by the hour of the day that is closed, not of today
  const r = await world([], { now: day(9, 21) }); await r.say('Зарядка каждый день в 20:00, 30 минут', { title: 'Зарядка', project: 'food/shopping', events: [ev('Зарядка', { at: '20:00', day: D(10) })], finish: false }); await guests(r, (await r.file('Зарядка')).id, ['Марта'])
  const plan = readSchedule(r.dir); for (const s of plan.schedules) if (s.thread) Object.assign(s, { repeat: 'daily', start: D(8) }); saveSchedule(r.dir, plan)
  await r.say('Закрой зарядку на завтра', (n) => [act('close', { which: [n('Зарядка')], of_day: D(10) })]); assert.deepEqual([(await states(r)).Зарядка, await asks(r)], ['open', [['tell', 'Предупредить Марту?']]])
})

test('🔒 the walk asks about whoever waits once, after the last; who got a letter waits too', async () => {
  const w = await world(['bbq', 'call', 'shop']), id = async (t) => (await w.file(t)).id; await guests(w, await id('Созвон с Петром'), ['Педро']); await guests(w, await id('Продукты'), ['Марта'])
  const [e] = await w.events('Барбекю'); await w.plain("INSERT INTO tg_actions (id, matter, event, goal, tool, input, gives, state, created_at, updated_at) VALUES ('act1', ?, ?, 'Позвать', 'mail', ?, 'none', 'done', 1, 1)", [e.matter, e.id, JSON.stringify({ to: [{ person: 'none', address: 'olga@example.com' }], text: 'x' })])
  await off(w); await w.press('Пройти по каждому'); await w.press('Закрыть'); assert.deepEqual((await asks(w)).map((x) => x[0]), ['each']); await w.press('Оставить'); assert.deepEqual((await asks(w)).map((x) => x[0]), ['each'])
  await w.press('На завтра'); const [q] = await w.asks(); assert.deepEqual([q.kind, q.text, q.about.people.map((p) => p.name).sort()], ['tell', 'Предупредить olga@example.com и Педро?', ['olga@example.com', 'Педро']], 'the one that was left tells nobody')
})

test('🔒 they stand aside: the matter\'s own question lives and is answered, «стоп» stops no matter, nothing goes over into tomorrow', async () => {
  const w = await world(['bbq']); await w.say('Надо помыть машину сегодня', { title: 'Мойка', project: 'food/shopping', events: [ev('Мойка', { minutes: null })], finish: false })
  const own = async () => w.plain(`SELECT id, state, kind, entry FROM tg_questions WHERE kind NOT IN (${ASIDES}, 'acted', 'card', 'news') AND state = 'open'`, []), was = await own(); assert.equal(was.length, 1)
  await off(w); const q = await of(w, 'day'), hung = q.matter; assert.deepEqual([await own(), await asks(w)], [was, [['day', 'Сегодня два дела. Что с ними сделать?']]])
  assert.deepEqual([await asksNow(w.plain, (await w.file('Барбекю')).id), readSchedule(w.dir).schedules.some((s) => s.ask === q.id)], [false, false])
  await w.plain("UPDATE tg_facts SET data = '{}' WHERE matter = ?", [hung]); await w.plain(`DELETE FROM tg_questions WHERE matter = ? AND kind NOT IN (${ASIDES})`, [(await w.file('Барбекю')).id]); assert.equal(await talkedHere(w.plain, (await w.file('Барбекю')).id), false)
  await put(w, 'Стоп'); assert.deepEqual([await states(w), await asks(w), await said(w)], [{ Барбекю: 'open', Мойка: 'open' }, [], ['Хорошо, оставил как есть.']])
  await off(w); const n = (await w.lines()).length; w.now = day(10, 9); await comeIn(w.door()); assert.ok(!(await w.lines()).slice(n).some((m) => /Что с ними/.test(m.text)))
  assert.equal(await sweepAsks(w.sql, w.dir, { now: w.now }), 1); assert.deepEqual([await asks(w), await sweepAsks(w.sql, w.dir, { now: w.now })], [[], 0])
})

test('🔒 one closed in the middle of a walk is passed by, and whoever waits for it is asked about at the end; an older key never undoes a later day of what repeats', async () => {
  const w = await world(['bbq', 'call', 'shop']); await guests(w, (await w.file('Продукты')).id, ['Марта']); await off(w); await w.press('Пройти по каждому')
  await w.say('Продукты отменяются', (n) => [act('close', { which: [n('Продукты')], came: false })]); assert.deepEqual((await asks(w)).map((x) => x[0]), ['each'])
  await w.press('Оставить'); assert.deepEqual((await w.asks()).map((q) => [q.kind, q.about.strip]), [['each', '3 из 3']]); await w.press('Оставить'); assert.deepEqual(await asks(w), [['tell', 'Предупредить Марту?']])
  // the matter it hangs on is closed: words under it are heard all the same
  await w.say('Марте позвоню сам', { events: [], finish: false }); assert.deepEqual([await said(w), await asks(w)], [['Здесь я планирую: скажи, что нужно сделать и когда.'], [['tell', 'Предупредить Марту?']]])
  const d = await world(); await daily(d); await d.say('Зарядку закрой', close('Зарядка')); d.now = day(10, 8); await d.say('И сегодня зарядку закрой', close('Зарядка')); d.later(); await d.key(1)
  assert.match((await said(d))[0], /с тех пор изменилось, не трогал/); assert.equal(occursOn(readSchedule(d.dir).schedules.find((x) => x.repeat === 'daily'), day(10, 12)), false)
})

test('🔒 it hangs on a matter that asks something of its own: the head sees the question they stand under, a talk is no answer to the other; no queue holds it back', async () => {
  const w = await world(); await w.say('Надо помыть машину сегодня', { title: 'Мойка', project: 'food/shopping', events: [ev('Мойка', { minutes: null })], finish: false })
  const own = async () => (await w.plain(`SELECT id, text, about FROM tg_questions WHERE kind NOT IN (${ASIDES}, 'acted', 'card', 'news') AND state = 'open'`, [])), was = await own(); assert.equal(was.length, 1); await off(w)
  await w.say('Ну и погода', { events: [], finish: false }); assert.deepEqual([await own(), (await asks(w)).length], [was, 1]); assert.match(w.inputs.at(-1), /the question «Сегодня одно дело\. Что с ним сделать\?» is open/)
  const q = await world(['bbq']); await q.say('Надо помыть машину сегодня', { title: 'Мойка', project: 'food/shopping', events: [ev('Мойка', { minutes: null })], finish: false })
  await q.plain("UPDATE tg_questions SET shown = 0, show_at = ? WHERE state = 'open'", [Math.floor(q.now / 1000) + 90]); await off(q); assert.ok((await of(q, 'day')).shown > 0)
})

test('🔒 closed elsewhere: the day hangs on another one, the walk asks the next; the element\'s minute does it', async () => {
  const w = await world(['bbq', 'call', 'shop']), shut = async (t) => matterState(w.sql, w.dir, (await w.file(t)).id, 'done', null, w.now), minute = () => work(w.sql, w.dir, { ...w.io, turnActions: undefined })
  await off(w); const [q] = await w.asks(); await shut('Созвон с Петром'); await minute(); const [x] = await w.asks()
  assert.deepEqual([x.id, x.text, x.matter !== q.matter, x.about.ids.length], [q.id, 'Сегодня два дела. Что с ними сделать?', true, 2])
  await w.press('Пройти по каждому'); assert.equal((await w.asks())[0].about.title, 'Продукты'); await shut('Продукты'); await minute(); assert.equal((await w.asks())[0].about.title, 'Барбекю'); await shut('Барбекю'); await minute(); assert.deepEqual(await asks(w), [])
})

test('words under them that are nothing of theirs: a talk gets its line, another plan is born, the matter they hang on hears neither', async () => {
  const w = await world(['bbq', 'call']); await off(w); const before = await w.stands()
  await w.say('Ну и погода', { events: [], finish: false }); assert.deepEqual([await w.stands(), (await asks(w)).length], [before, 1])
  w.forms['Позвони маме завтра в 12, на 30 минут'] = (n) => (w.inputs.at(-1).includes('The matter is new') ? { title: 'Мама', project: 'food/shopping', events: [ev('Мама', { day: D(10), at: '12:00' })], finish: false } : { events: [ev('Позвонить маме', { day: D(10), at: '12:00' })], finish: false })
  await put(w, 'Позвони маме завтра в 12, на 30 минут'); assert.deepEqual([hour(w, 'Мама'), (await asks(w)).length, (await w.files()).length], [['Мама', D(10), '12:00'], 1, 3]); assert.match(w.inputs.find((i) => /Ну и погода/.test(i)), /the question «Сегодня два дела\. Что с ними сделать\?» is open, on its buttons: 1 «Завершить все», 2 «Перенести на завтра», 3 «Пройти по каждому»/, 'the text the head was tried with')
  await w.say('Потом решу', { events: [], later: true, finish: false }); assert.deepEqual([await asks(w), await said(w)], [[], ['Хорошо, оставил как есть.']])
  assert.equal(underAsk({ kind: 'shift', about: { names: ['Стрижка'], whom: [{ id: 'a' }], plan: { acts: [{}] }, hole: 0 }, buttons: [] }, { events: [{ title: 'Купить уголь', day: D(10) }], other: false }, D(9)), null)
})

test('🔒 what is erased is named nowhere: no table, no message, no image; the others stand and come back', async () => {
  assert.equal(unnamed('Закрыто: «Барбекю», «Барбекю на пляже», барбекю и Барбекюшница', { names: ['Барбекю'], longer: ['Барбекю на пляже'], word: 'X' }), 'Закрыто: «X», «Барбекю на пляже», X и Барбекюшница')
  const w = await world(['bbq', 'call', 'shop']), { id } = await w.file('Созвон с Петром'); await guests(w, id, ['Кармен'])
  const all = async () => { const out = []; for (const { name } of await w.plain("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'", [])) for (const r of await w.plain(`SELECT * FROM ${name}`, [])) { const t = JSON.stringify(r); if (/созвон с петром/i.test(t) || t.includes(id)) out.push(`${name} ${t.slice(0, 400)}`) } return [...out, ...readSchedule(w.dir).schedules.filter((s) => JSON.stringify(s).includes(id))].filter((t) => !/^tg_mirror/.test(t)) }
  await off(w); await w.press('Перенести на завтра'); await w.say('Верни созвон с Петром и барбекю', (n) => [act('back', { which: [n('Созвон с Петром'), n('Барбекю')] })]); await w.say('Продукты и созвон с Петром закрой', (n) => ({ events: [], finish: false, acts: [act('close', { which: [n('Продукты'), n('Созвон с Петром')], came: false })] })); await w.say('Что сегодня?', [act('show')]); await w.say('Закрой барбекю или созвон с Петром', (n) => ({ events: [], finish: false, sure: false, acts: [act('move', { which: [n('Барбекю'), n('Созвон с Петром')] })] }))
  await put(w, 'Сотри дело созвон с Петром'); await put(w, 'Да'); assert.equal(await w.file('Созвон с Петром'), undefined)
  assert.deepEqual(await all(), []); assert.ok((await w.lines()).some((m) => /стёртое дело/.test(m.text)))
  await w.say('Продукты верни', (n) => [act('back', { which: [n('Продукты')] })]); assert.equal((await states(w)).Продукты, 'open')
  const v = await world(['bbq', 'call', 'shop']); await off(v); await put(v, 'Сотри дело созвон с Петром'); await put(v, 'Да'); const [q] = await v.asks(); assert.deepEqual([q.text, q.shown > 0, q.about.rows.map((r) => r.title)], ['Сегодня два дела. Что с ними сделать?', true, ['Продукты', 'Барбекю']], 'the day is asked about without it')
  await v.press('Пройти по каждому'); await put(v, 'Сотри дело продукты'); await put(v, 'Да'); assert.equal((await v.asks())[0].about.title, 'Барбекю')
})

const WAYS = {
  'the day, all to tomorrow, an hour taken': [[ILL, () => [act('day_off', { why: 'заболел' })]], { key: 'Перенести на завтра' }],
  'the walk by keys, then whoever waits': [[ILL, () => [act('day_off', { why: 'заболел' })]], { key: 'Пройти по каждому' }, { key: 'Закрыть' }, { key: 'Другой день' }, { key: 'На среду' }, { key: 'Не нужно' }],
  'the walk by words and by keys, all of it back': [[ILL, () => [act('day_off', { why: 'заболел' })]], { key: 'Пройти по каждому' }, ['Созвон закрой', () => [act('close', { name: 'созвон' })]], { key: 'На завтра' }, ['Барбекю не было', () => [act('close', { name: 'барбекю', came: false })]], ['Верни всё', () => [act('back', { every: true })]]],
}
async function walk(way, stops) {
  const w = await world(way.length > 5 && Array.isArray(way.at(-1)) ? ['bbq', 'shop', 'call'] : ['bbq', 'shop']); await plan(w, 'Врач', '18:00', { day: D(10) }); await guests(w, (await w.file('Барбекю')).id, ['Педро']); const before = await w.stands()
  for (const [text, acts] of way.filter(Array.isArray)) w.forms[text] = () => ({ events: [], finish: false, acts: acts() })
  w.writes = 0; w.off = stops; onCalendar(() => w.tick())
  const owed = async () => (await w.plain("SELECT id FROM tg_facts WHERE state != 'done' UNION SELECT id FROM tg_questions WHERE live = 1 AND shown = 0 AND state IN ('news', 'open')", [])).length
  try {
    for (const [i, s] of way.entries()) {
      w.later()
      const q = s.key ? (await w.asks()).at(-1) : null, v = q ? `b:${q.buttons.findIndex(([, l]) => l === s.key)}` : null
      for (let k = 0; k < 6; k++) {
        try { if (q) await press(w.door(), { question: q.id, v }); else await planned(w.sql, w.dir, { id: `m${i}`, text: s[0], tg: '77', now: w.now, desk: {} }); await w.turn(); if (!(await owed()) && (!q || (await w.asks('answered')).some((x) => x.id === q.id))) break } catch (e) { if (!(e instanceof PowerOff)) throw e }
        w.now = new Date(w.now.getTime() + 125_000)
        for (;;) { try { await finishOwed(w.sql, w.dir); break } catch (e) { if (!(e instanceof PowerOff)) throw e } }
      }
    }
  } finally { onCalendar(null) }
  const stands = await w.stands(), out = { stands: JSON.parse(stands), acted: (await w.acted()).map((q) => [q.state, q.live, q.text]), asked: [...await w.asks('answered'), ...await w.asks()].map((q) => [q.kind, q.state, q.answer, q.text]), said: [...new Set((await w.lines()).filter((m) => !m.author.startsWith('person:')).map((m) => m.text))] }
  for (const e of out.stands.events) e[5] = Boolean(e[5]); for (const s of out.stands.calendar) delete s.saidAt
  return { writes: w.writes, same: stands === before, open: (await asks(w)).length, end: JSON.stringify(out).replace(/"my[a-z0-9]{12,}"/g, '"id"').replace(/закрыто в \d\d:\d\d/g, 'закрыто') }
}
for (const [name, way] of Object.entries(WAYS)) test(`the power goes off at every write — ${name}: the same end`, async (t) => {
  t.mock.method(console, 'error', () => {})
  const whole = await walk(way, []); let n = 0
  assert.deepEqual([whole.open, whole.same], [name.includes('taken') ? 1 : 0, name.includes('back')])
  for (let k = SHARD; k <= whole.writes; k += OF) { assert.equal((await walk(way, [k])).end, whole.end, `the power off at write ${k}`); n += 1 }
  for (let i = SHARD; i <= 16; i += OF) { const a = 1 + (i * 7919) % whole.writes, b = a + 1 + (i * 104729) % 9; assert.equal((await walk(way, [a, b])).end, whole.end, `the power off at writes ${a} and ${b}`); n += 1 }
  t.diagnostic(`${whole.writes} writes, ${n} stops of this shard come to the same end`)
})
