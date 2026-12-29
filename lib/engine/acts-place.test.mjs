// Samples of an act said in a matter's own chat and in the bot (core step 1024; npm run test:acts-place) on the bench `acts-world.test.mjs`: the answer stands where the words were said and nowhere else; what is no act
// goes to whoever answers there, with the same words. The power goes off at every write.   `1/4` as its argument — a fourth of the stops.
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { mayAct } from './acts-read.mjs'
import { actsCame, heardActs } from './acts.mjs'
import { act, close, D, day, move, numberOf, OF, onCalendar, PowerOff, SHARD, states, world } from './acts-world.test.mjs'
import { answer } from './answer.mjs'
import { finishOwed } from './hand.mjs'
import { liveIo } from './live.mjs'
import { said, work } from './loop.mjs'
import { saveMessage } from '../chat/store.mjs'
import { readSchedule } from '../cron/pen.mjs'

const BOT = { bot: '77' }, ILL = 'Я заболел, сегодня все дела отменяются', NONE = { events: [], finish: false }
/** What the head answers: its acts, or a whole form. */
const whole = (f) => (n) => { const v = typeof f === 'function' ? f(n) : f; return Array.isArray(v) ? { ...NONE, acts: v } : v }
const form = (acts, more = {}) => (n) => ({ ...NONE, ...more, acts: typeof acts === 'function' ? acts(n) : acts })
const at = (w) => ({ sql: w.sql, dir: w.dir, env: w.env, lang: 'ru', now: w.now, person: { who: '77', alone: true }, day: w.at.day })
let msg = 0
/** Words in a matter's own chat, as the door `tg/api/chat` takes them. */
const inChat = async (w, title, text, f = null, more = {}) => { w.later(); if (f) w.forms[text] = whole(f); const { id: matter } = await w.file(title), id = `cm${++msg}`; await saveMessage(w.plain, matter, { id, role: 'user', parts: [{ type: 'text', text }], metadata: { at: w.now.getTime(), via: 'miniapp', author: 'person:me' } }); const r = await heardActs(at(w), { id, text, where: { matter }, talk: { text: `task: ${text} --chat ${matter}`, model: 'haiku' }, ...more }); await w.turn(); return r && { ...r, ...(await actsCame(w.plain, r.fact)) } }
/** Words in the bot, as the command takes them: `bot` — it waits for the outcome. */
const inBot = async (w, text, f = null, { bot = { sent: 0 }, id = `b${++msg}`, ...more } = {}) => { w.later(); if (f) w.forms[text] = whole(f); const r = await heardActs(at(w), { id, text, where: BOT, all: true, ...more }); await work(w.sql, w.dir, { ...w.io, ...tellOf(w, bot) }, { live: true }); return { ...r, ...(await actsCame(w.plain, r.fact)), bot } }
const tellOf = (w, bot) => { const { tell, plain, close, heard } = liveIo({ sql: w.sql, dir: w.dir, env: w.env, lang: 'ru', clock: () => w.now, bot, fetchImpl: w.fetch }); return { tell, plain, close, heard, bot } }
const talk = async (w, title) => (await w.plain('SELECT * FROM chat_messages WHERE chat_id = ? ORDER BY at, rowid', [(await w.file(title)).id])).map((m) => ({ ...m, meta: JSON.parse(m.metadata) ?? {}, text: JSON.parse(m.parts).filter((p) => p.type === 'text').map((p) => p.text).join('') }))
const heardIn = async (w, title) => (await talk(w, title)).filter((m) => m.meta.ask || m.id.startsWith('plain-')).map((m) => m.text)
const dayLines = async (w) => (await w.lines()).length
const bot = (w, from = 0) => w.sent.slice(from).filter(([m]) => m !== 'getChat').map(([m, b]) => { const x = JSON.parse(b); return { method: m, id: x.message_id, text: x.text, keys: x.reply_markup?.inline_keyboard?.map((r) => r.map((k) => k.text)), urls: x.reply_markup?.inline_keyboard?.flat().map((k) => k.web_app.url) } })
const both = async (seeds) => { const w = await world(seeds); w.fetch = async (url, init) => { if (w.refuse && (!w.refuse.only || String(url).endsWith(w.refuse.only))) return new Response(JSON.stringify({ ok: false, description: w.refuse })); w.sent.push([String(url).split('/').pop(), init.body]); return new Response(JSON.stringify({ ok: true, result: { message_id: ++w.n } })) }; return w }

test('the net: every phrase of the drawings and nearly all of his acts are shown to the head; plain talk costs nothing', () => {
  const cases = JSON.parse(readFileSync(new URL('./acts-cases.json', import.meta.url), 'utf8')), acts = cases.filter((c) => c.answer.acts?.length), missed = acts.filter((c) => !mayAct(c.said)).map((c) => c.said)
  assert.ok(missed.length <= 6, `missed: ${missed.join(' · ')}`)
  for (const t of ['Никто не придёт, закрой', 'И мастер-класс тоже закрой', 'Хотя нет, барбекю верни, сделаем завтра', 'Отмени все дела на сегодня', 'Машина сломалась, давай всё на завтра', ILL, 'Отложи стрижку', 'Закрывай всё на сегодня', 'Верни всё', 'Итоговый список дел на сегодня покажи']) assert.ok(mayAct(t), t)
  for (const t of ['Спасибо, супер!', 'Что взять на барбекю?', 'Составь список продуктов', 'Какая сегодня погода?', 'Позвони маме завтра в 12', 'Напиши, сколько стоит уголь', '']) assert.ok(!mayAct(t), t)
})

test('🔒 a matter\'s own chat (matter.png): it closes, another one closes from here, the closed one hears «верни»; all of it stands in this chat alone', async () => {
  const w = await both(['bbq', 'lesson']), lines = await dayLines(w)
  const r = await inChat(w, 'Барбекю', 'Никто не придёт, закрой', form([act('close', { which: ['1'], came: false, why: 'никто не придёт' })]))
  assert.deepEqual([r.road, r.did], ['acts', [{ do: 'close', matters: 1 }]]); assert.match(w.inputs.at(-1), /Their matters by number:\n1\. «Барбекю», open, this talk is about it; 2031-06-09 18:00/)
  await inChat(w, 'Барбекю', 'И мастер-класс тоже закрой', close('Мастер-класс')); assert.match(w.inputs.at(-1), /«Мастер-класс», open/)
  assert.deepEqual(await states(w), { Барбекю: 'cancelled', 'Мастер-класс': 'done' })
  await inChat(w, 'Барбекю', 'Хотя нет, барбекю верни, сделаем завтра', form((n) => [act('back', { which: [n('Барбекю')] }), act('move', { which: [n('Барбекю')], to_day: D(10) })]))
  assert.deepEqual(await heardIn(w, 'Барбекю'), [`«Барбекю»: закрыто в 09:0${w.now.getMinutes() - 2} · никто не придёт`, `«Мастер-класс»: закрыто в 09:0${w.now.getMinutes() - 1}`, '«Барбекю»: снова открыто, завтра в 18:00'])
  assert.deepEqual([await dayLines(w), bot(w).length, w.runs.length, (await heardIn(w, 'Мастер-класс')).length], [lines, 0, 0, 0], 'nowhere else, and the secretary was not asked')
  const rows = (await w.acted()).filter((q) => q.live); assert.deepEqual(rows.map((q) => [q.buttons, Boolean(q.about.where.matter)]), [[JSON.stringify([['back', 'Вернуть']]), true], [JSON.stringify([['back', 'Вернуть']]), true], [JSON.stringify([['back', 'Отменить']]), true]])
  for (const m of (await talk(w, 'Барбекю')).filter((x) => x.meta.ask)) assert.equal(m.author, 'node')
  // the key of the last one, then «верни» with no name: the last act of this very chat
  w.later(); assert.equal((await answer({ ...at(w) }, { question: rows[2].id, v: 0 })).ok, true); await w.turn(); assert.equal((await states(w)).Барбекю, 'cancelled')
  assert.equal((await heardIn(w, 'Барбекю')).length, 4, 'what a key did is said here too')
  await inChat(w, 'Барбекю', 'Верни барбекю', form((n) => [act('back', { which: [n('Барбекю')] })])); assert.equal((await states(w)).Барбекю, 'open')
})

test('🔒 no act in the words, or the head is silent: the secretary hears the very same ones and nothing is written; no stem — nobody is asked', async () => {
  const w = await both(['bbq']), before = await w.stands(), { id } = await w.file('Барбекю'), n = w.inputs.length, lines = await dayLines(w)
  assert.equal(await inChat(w, 'Барбекю', 'Что взять с собой?'), null); assert.equal(w.inputs.length, n)
  for (const [text, f] of [['Закрыть кран на даче завтра', { ...NONE, events: [{ title: 'Закрыть кран', day: D(10), what: 'desk' }] }], ['Барбекю тогда плохо закрылось', NONE], ['Закрой, когда будет готово', { ...NONE, finish: true }], ['Покажи рецепт', { ...NONE, acts: [act('close', { which: ['9'] })] }]]) { assert.equal((await inChat(w, 'Барбекю', text, f)).road, 'none', text); assert.deepEqual(w.runs.at(-1), [id, text]) }
  assert.equal(w.runs.length, 4)
  const think = w.io.think; for (const r of [{ ok: false, reason: 'silent' }, { ok: false, reason: 'limit', until: 1 }, { ok: false, reason: 'busy' }, { ok: false, reason: 'no-door', byRun: true }, { ok: true, decision: { nonsense: 1 } }]) { w.io.think = async () => r; assert.equal((await inChat(w, 'Барбекю', 'Закрой это')).road, 'none', JSON.stringify(r)); assert.deepEqual(w.runs.at(-1), [id, 'Закрой это']) }
  w.io.think = think
  assert.deepEqual([await w.stands(), (await w.files()).length, await heardIn(w, 'Барбекю'), await dayLines(w), bot(w).length], [before, 1, [], lines, 0])
  // the secretary does not start: the words wait and go a minute later, once
  const run = w.io.run; w.io.run = async () => ({ ok: false }); assert.equal((await inChat(w, 'Барбекю', 'Закрыть кран?', NONE)).road, 'waits'); w.io.run = run
  w.later(2); await w.turn(); assert.deepEqual([w.runs.length, w.runs.at(-1)], [10, [id, 'Закрыть кран?']])
})

test('🔒 a question stands in the chat it was asked in: a word there answers it, the same word elsewhere does not, and the chat of the day is not held', async () => {
  const w = await both(['bbq', 'call', 'shop']), lines = await dayLines(w)
  assert.equal((await inChat(w, 'Барбекю', ILL, form([act('day_off', { why: 'заболел' })]))).ask, 'day')
  assert.match((await heardIn(w, 'Барбекю'))[0], /^Сегодня три дела\. Что с ними сделать\?\nПоправляйтесь\./)
  await w.say('На завтра', NONE); assert.equal((await w.asks()).length, 1, 'said in the chat of the day it is not about it')
  assert.equal((await inBot(w, 'На завтра', NONE)).road, 'none'); assert.equal((await inChat(w, 'Созвон с Петром', 'На завтра')), null)
  await w.say('Запланируй врача', { ...NONE, title: 'Врач', project: 'food/shopping', events: [{ title: 'Врач', what: 'visit', day: D(12) }] }); assert.ok((await w.plain("SELECT id FROM tg_questions WHERE state = 'open' AND live = 1 AND shown > 0 AND kind NOT IN ('day')", [])).length, 'another plan is asked about meanwhile')
  const day = await dayLines(w), r = await inChat(w, 'Барбекю', 'Давай на завтра'); assert.deepEqual([r.road, r.did, w.inputs.at(-1).includes('Давай на завтра')], ['acts', [{ do: 'move', matters: 3 }], false], 'a word is a press: no head')
  assert.match((await heardIn(w, 'Барбекю')).at(-1), /^Перенесено на завтра\n12:00 Созвон с Петром/); assert.equal(await dayLines(w), day); assert.ok(day > lines)
  // a key: what they chose is a line of this chat, theirs
  await inChat(w, 'Барбекю', 'Завтра всё отменяется', form([act('day_off', { of_day: D(10) })])); const [q] = await w.asks(); w.later(); await answer(at(w), { question: q.id, v: 2 }); await w.turn(); await w.turn()
  const mine = (await talk(w, 'Барбекю')).find((m) => m.id === `took-${q.id}`); assert.match(mine.text, /Пройти по каждому$/); assert.ok(mine.author.startsWith('person:'))
  assert.equal((await w.asks())[0].kind, 'each'); await inChat(w, 'Барбекю', 'Стоп'); assert.deepEqual([(await w.asks()).length, (await states(w)).Барбекю], [0, 'open'])
})

test('a matter that asks something of its own: its words are an answer as before, an act in them is done and said here', async () => {
  const w = await both([]); await w.say('Запланируй стрижку', { ...NONE, title: 'Стрижка', project: 'food/shopping', events: [{ title: 'Стрижка', what: 'visit', day: D(9) }] })
  const { id } = await w.file('Стрижка'), text = 'Закрой, не поеду'; w.later(); w.forms[text] = form([act('close', { which: ['1'], came: false })])
  await said(w.sql, w.dir, { id: 'own1', matter: id, text, now: w.now, lang: 'ru', live: true, talk: { text }, where: { matter: id } }); await w.turn()
  assert.deepEqual([(await states(w)).Стрижка, (await heardIn(w, 'Стрижка')).length, w.runs.length], ['cancelled', 1, 0])
})

test('🔒 the bot (bot.png): one question about the day, then what was moved, the hour in a quote, the reason, two keys in one row', async () => {
  const w = await both(['bbq', 'call', 'shop']); await w.say('Врач завтра в 18:00, на 30 минут', { ...NONE, title: 'Врач', project: 'food/shopping', events: [{ title: 'Врач', what: 'desk', day: D(10), at: '18:00', minutes: 30 }] })
  const lines = await dayLines(w), from = w.sent.length, before = await w.stands()
  const a = await inBot(w, 'Отмени все дела на сегодня', form([act('day_off')]), { bot: { sent: 0, into: 41 } })
  assert.deepEqual([a.road, a.did, a.ask, a.bot.sent], ['acts', [], 'day', 1]); assert.match(w.inputs.at(-1), /they look at the plan of 2031-06-09/); assert.equal(await w.stands(), before)
  assert.deepEqual(bot(w, from), [{ method: 'editMessageText', id: 41, text: '🗓 <b>Сегодня три дела.</b> Что с ними сделать? И что случилось?', keys: [], urls: [] }], '«думаю» becomes the answer')
  const b = await inBot(w, 'Машина сломалась, давай всё на завтра', form([act('move', { every: true, to_day: D(10), why: 'сломалась машина' })])), [m] = bot(w, from + 1)
  assert.deepEqual([b.did, b.ask], [[{ do: 'move', matters: 3 }], null])
  assert.equal(m.text, '✅ <b>Перенесено на завтра</b>\n\n12:00 Созвон с Петром\n16:00 Продукты\n18:30 Барбекю\n<blockquote>В 18:00 завтра уже стоит «Врач», поэтому «Барбекю» в 18:30</blockquote>\nПричину записал: сломалась машина.')
  const [row] = (await w.acted()).filter((q) => q.live); assert.deepEqual([m.method, m.keys, m.urls], ['sendMessage', [['Вернуть всё', 'Открыть план']], [`https://hq.example.com/ru/tg/ask/${row.id}?v=0`, 'https://hq.example.com/ru/tg/plan']])
  assert.deepEqual([await dayLines(w), bot(w, from).length], [lines, 2], 'the chat of the day hears nothing')
  // the key in its window: all is back, it leaves the message, the answer comes to the bot by the server's minute
  w.later(); assert.equal((await answer(at(w), { question: row.id, v: 0 })).ok, true); w.io = { ...w.io, ...tellOf(w, null) }; await w.turn(); await w.turn()
  assert.equal(await w.stands(), before); const after = bot(w, from + 2); assert.deepEqual(after.map((x) => x.method).sort(), ['editMessageReplyMarkup', 'sendMessage']); const gone = after.find((x) => x.method === 'editMessageReplyMarkup'); assert.deepEqual([gone.id, gone.keys], [row.about.msg, []])
})

test('the other questions in the bot have their keys, each in a row of its own; answered by a word, they go', async () => {
  const w = await both(['bbq']), from = w.sent.length, a = await inBot(w, 'Отложи барбекю', form((n) => [act('move', { which: [n('Барбекю')] })])), [m] = bot(w, from)
  assert.equal(a.ask, 'when'); assert.deepEqual([m.keys, m.text], [[['На завтра'], ['На среду'], ['На четверг'], ['На пятницу']], '<b>На когда перенести?</b>\nСейчас стоит сегодня в 18:00.'])
  const b = await inBot(w, 'На среду'); assert.deepEqual([b.road, b.did], ['acts', [{ do: 'move', matters: 1 }]]); await w.turn()
  assert.deepEqual(bot(w, from + 1).map((x) => [x.method, x.text]).sort(), [['editMessageReplyMarkup', undefined], ['sendMessage', '✅ «Барбекю»: ср, 11 июня в 18:00, было сегодня в 18:00']].map(([k, t]) => [k, t]).sort())
  const c = await inBot(w, 'Что у меня сегодня?', form([act('show')])); assert.deepEqual([c.road, c.did, bot(w).at(-1).keys], ['acts', [{ do: 'show', matters: 0 }], [['Открыть план']]])
  const d = await inBot(w, 'Закрой барбекю и напомни завтра в 10 позвонить врачу', (n) => ({ ...NONE, acts: [act('close', { which: [n('Барбекю')] })], rest: 'Напомни завтра в 10 позвонить врачу' })).catch((e) => e)
  assert.match(String(d), /no form for «Напомни завтра/, 'what is new beside it is planned at once, in the same turn')
})

test('🔒 an answer is taken as well as an order: «На среду», «У Педро», «На завтра», «Давай по каждому»; words about something else leave the question open', async () => {
  const w = await both(['bbq', 'call', 'shop']), shop = await w.file('Продукты'); await w.say('Барбекю у Педро в четверг в 14:00, на 30 минут', { ...NONE, title: 'Барбекю у Педро', project: 'food/shopping', events: [{ title: 'Барбекю у Педро', what: 'desk', day: D(12), at: '14:00', minutes: 30 }] })
  const cards = (from) => bot(w, from).filter((m) => m.method === 'sendMessage').length, step = async (text, f, more) => { const from = w.sent.length, n = w.inputs.length, r = await inBot(w, text, f, more); return { road: r.road, did: r.did, ask: r.ask, cards: cards(from), heads: w.inputs.length - n } }
  assert.equal((await step('Отложи созвон', (n) => [act('move', { which: [n('Созвон с Петром')] })])).ask, 'when')
  assert.deepEqual(await step('На среду', null, { id: 'wed' }), { road: 'acts', did: [{ do: 'move', matters: 1 }], ask: null, cards: 1, heads: 0 }); assert.deepEqual(w.hours().find(([t]) => t === 'Созвон с Петром').slice(1), [D(11), '12:00'])
  const sum = (await w.acted()).length; assert.deepEqual(await step('На среду', null, { id: 'wed' }), { road: 'acts', did: [{ do: 'move', matters: 1 }], ask: null, cards: 0, heads: 0 }); assert.equal((await w.acted()).length, sum, 'one message is one act')
  assert.equal((await step('Закрой барбекю', (n) => ({ ...NONE, sure: false, acts: [act('close', { which: [n('Барбекю'), n('Барбекю у Педро')] })] }))).ask, 'which')
  assert.deepEqual(await step('У Педро'), { road: 'acts', did: [{ do: 'close', matters: 1 }], ask: null, cards: 1, heads: 0 }); assert.deepEqual([(await states(w))['Барбекю у Педро'], (await states(w)).Барбекю], ['done', 'open'])
  assert.equal((await step(ILL, [act('day_off')])).ask, 'day'); const before = await w.stands(), files = (await w.files()).length
  for (const [text, f] of [['Позвони маме завтра в 12', { ...NONE, events: [{ title: 'Позвонить маме', what: 'call', day: D(10), at: '12:00' }] }], ['Какая завтра погода?', NONE]]) assert.deepEqual(await step(text, f), { road: 'none', did: undefined, ask: undefined, cards: 0, heads: 1 }, text)
  assert.deepEqual([await w.stands(), (await w.files()).length, (await w.asks()).map((q) => q.kind)], [before, files, ['day']])
  assert.deepEqual(await step('Давай по каждому'), { road: 'acts', did: [], ask: 'each', cards: 1, heads: 0 }); assert.equal((await w.asks())[0].matter, shop.id)
  const [each] = bot(w).filter((m) => m.method === 'sendMessage').slice(-1); assert.deepEqual([each.text, each.keys], ['<b>1 из 2 · Продукты</b>\nСегодня в 16:00, на полчаса.', [['Закрыть'], ['На завтра'], ['Другой день'], ['Оставить']]], 'as each.png: which one, its hour, four keys')
  assert.deepEqual(await step('На завтра'), { road: 'acts', did: [{ do: 'move', matters: 1 }], ask: 'each', cards: 2, heads: 0 }, 'what was done, and the next one is asked about')
  await step('Стоп'); await step(ILL); assert.deepEqual(await step('На завтра'), { road: 'acts', did: [{ do: 'move', matters: 1 }], ask: null, cards: 1, heads: 0 })
})

test('the message that stood there becomes the first answer alone; gone meanwhile — a new one is sent', async () => {
  const w = await both(['bbq', 'call', 'shop']); await inBot(w, ILL, form([act('day_off')])); await inBot(w, 'По очереди'); const from = w.sent.length
  const a = await inBot(w, 'На завтра', null, { bot: { sent: 0, into: 41 } }); assert.deepEqual([bot(w, from).filter((m) => m.text).map((m) => [m.method, m.id ?? null]), a.bot.sent], [[['editMessageText', 41], ['sendMessage', null]], 2])
  w.refuse = { only: 'editMessageText' }; const b = await inBot(w, 'На завтра', null, { bot: { sent: 0, into: 42 } }); assert.deepEqual([b.bot.sent, b.bot.unsaid], [2, undefined])
})

test('🔒 one place never answers for another: the same question in two of them, «верни» with no name, whose talk it is, the matter\'s own question', async () => {
  const w = await both(['bbq', 'call', 'shop'])
  await inChat(w, 'Барбекю', ILL, form([act('day_off')])); await inBot(w, 'Отмени все дела на сегодня', form([act('day_off')])); assert.deepEqual((await w.asks()).map((q) => [q.kind, Object.keys(q.about.where)[0]]), [['day', 'matter'], ['day', 'bot']])
  assert.equal((await inChat(w, 'Барбекю', 'Закрыть кран?', NONE)).road, 'none'); assert.match(w.inputs.at(-1), /The matter now: «Созвон с Петром».*the question «Сегодня три дела\. Что с ними сделать\?» is open, on its buttons: 1 «Завершить все»/, 'the question they stand under, whichever matter it hangs on')
  await inBot(w, 'Завершить все'); assert.equal((await w.asks()).length, 0, 'nothing is left to ask about in the other one')
  const v = await both(['bbq', 'call', 'shop']); await inChat(v, 'Барбекю', 'Закрой созвон', close('Созвон с Петром')); await inBot(v, 'Закрой продукты', close('Продукты'))
  await inChat(v, 'Барбекю', 'Верни', form([act('back')])); assert.match(v.inputs.at(-1), /«Созвон с Петром», closed [^\n]*this talk is about it/); assert.deepEqual(await states(v), { Барбекю: 'open', 'Созвон с Петром': 'open', Продукты: 'done' })
  // a walk begun in the plan's chat, one step of it said in the matter's own: it goes on there, and «верни всё» there is about all of it; in the chat of another one it is about nothing
  const x = await both(['bbq', 'call', 'shop']), before = await x.stands(); await x.say(ILL, form([act('day_off')])); await x.press('Пройти по каждому'); await x.press('Закрыть'); await inChat(x, 'Продукты', 'Продукты закрой', close('Продукты')); assert.deepEqual([(await x.asks()).map((q) => [q.kind, Object.keys(q.about.where ?? {})[0]]), await states(x)], [[['each', 'matter']], { Барбекю: 'open', 'Созвон с Петром': 'cancelled', Продукты: 'done' }])
  const shut = await x.stands(), all = form([act('back', { every: true })]); assert.equal((await inChat(x, 'Барбекю', 'Верни всё', all)).road, 'none'); assert.equal(await x.stands(), shut); await inChat(x, 'Продукты', 'Верни всё', all); assert.deepEqual([await x.stands(), (await x.asks()).length], [before, 0])
  // its own question stands in the chat of a day ahead, «на когда?» — in the bot: each hears its own words, and what comes next stands where the talk was
  const u = await both([]); await u.say('Запланируй врача на завтра', { ...NONE, title: 'Врач', project: 'food/shopping', events: [{ title: 'Врач', what: 'visit', day: D(10) }] }, { day: D(10) }); const own = async () => (await u.plain("SELECT * FROM tg_questions WHERE state = 'open' AND live = 1 AND kind NOT IN ('shift') ORDER BY rowid DESC", []))[0], q = await own()
  const chatOf = async (id) => (await u.plain('SELECT chat_id FROM chat_messages WHERE id = ?', [`ask-${id}`]))[0]?.chat_id; assert.equal(await chatOf(q.id), `day-${D(10)}`)
  await inBot(u, 'Отложи врача', form((n) => [act('move', { which: [n('Врач')] })])); assert.equal((await u.asks()).length, 1)
  await u.say('Не понял вопроса', NONE, { day: D(10) }); assert.ok(!/На когда перенести/.test(u.inputs.at(-1))); assert.equal((await u.asks()).length, 1)
  await inBot(u, 'Спасибо', NONE); const o = await own(), keys = JSON.parse(o.buttons), n = keys.findIndex(([x]) => !['words', 'say', 'box'].includes(x)); u.later(); assert.equal((await answer(at(u), { question: o.id, v: n })).ok, true); await u.turn(); await u.turn()
  assert.equal((await u.plain("SELECT id FROM chat_messages WHERE chat_id = ?", [`day-${D(9)}`])).length, 0, 'nothing of it went over into the chat of today')
})

test('🔒 no act in the bot — nothing is touched, nothing is said, nothing is born; one message is one act; Telegram refuses — the words are given back', async () => {
  const w = await both(['bbq', 'call']), before = await w.stands(), from = w.sent.length
  for (const [text, f] of [['Перенести шкаф в субботу', { ...NONE, title: 'Шкаф', events: [{ title: 'Перенести шкаф', day: D(14), what: 'desk' }] }], ['Спасибо', NONE], ['Готово', { ...NONE, finish: true }]]) assert.equal((await inBot(w, text, f)).road, 'none', text)
  assert.deepEqual([await w.stands(), bot(w, from).length, (await w.files()).length], [before, 0, 2])
  const f = close('Барбекю'); await inBot(w, 'Закрой барбекю', f, { id: 'one' }); const n = w.inputs.length, sent = bot(w).length, twice = await inBot(w, 'Закрой барбекю', f, { id: 'one' })
  assert.deepEqual([twice.again, twice.road, w.inputs.length, bot(w).length, (await w.acted()).length], [true, 'acts', n, sent, 1])
  await inBot(w, ILL, form([act('day_off')])); await inBot(w, 'Закрывай всё', null, { id: 'two' }); const two = await inBot(w, 'Закрывай всё', null, { id: 'two' }); assert.deepEqual([two.again, two.did, w.inputs.length], [true, [{ do: 'close', matters: 1 }], n + 1], 'a pressed word is one press too')
  await inBot(w, 'Верни всё', form([act('back')])); await inBot(w, ILL); await inBot(w, 'Закрывай всё', null, { id: 'two' }); assert.equal((await w.asks()).length, 1, 'the same message again presses nothing of a newer question'); await inBot(w, 'Закрывай всё')
  w.refuse = 'Bad Request'; const r = await inBot(w, 'Верни созвон', form((x) => [act('back', { which: [x('Созвон с Петром')] })])); w.refuse = null
  assert.deepEqual([r.bot.sent, r.bot.unsaid], [0, ['«Созвон с Петром»: снова открыто, сегодня в 12:00']]); const m = bot(w).length; w.later(3); await w.turn(); assert.equal(bot(w).length, m, 'nobody says it a second time')
})

test('🔒 the head is at its limit: the bot\'s words are kept and answered later, by whoever is there; one matter\'s have another way', async () => {
  const w = await both(['bbq']), think = w.io.think, limit = async () => ({ ok: false, reason: 'limit', until: w.now.getTime() + 300_000 })
  w.io.think = limit; assert.equal((await inBot(w, 'Закрой барбекю', close('Барбекю'))).road, 'waits'); assert.equal((await inBot(w, 'Спасибо, отбой тревоги', NONE)).road, 'waits')
  const { id } = await w.file('Барбекю'); assert.equal((await inBot(w, 'Закрой', null, { soft: true, of: id })).road, 'none')
  w.io = { ...w.io, ...tellOf(w, null), think }; const from = w.sent.length; w.later(8); await w.turn()
  assert.equal((await states(w)).Барбекю, 'done'); assert.deepEqual(bot(w, from).map((m) => m.text.slice(0, 22)).sort(), ['Не разобрался, что сде', '✅ «Барбекю»: закрыто в'].sort())
  const v = await both(['bbq', 'call']); await inBot(v, 'Закрой', close('Созвон с Петром'), { of: (await v.file('Созвон с Петром')).id, soft: true }); assert.match(v.inputs.at(-1), /«Созвон с Петром», open, this talk is about it/); assert.equal((await states(v))['Созвон с Петром'], 'done')
})

test('🔒 erased: the matter whose chat it was said in, and one named in another\'s chat, are nowhere; a question asked in the chat that goes is over', async () => {
  const w = await both(['bbq', 'call', 'shop']), all = async (id, name) => { const out = []; for (const { name: t } of await w.plain("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'", [])) for (const r of await w.plain(`SELECT * FROM ${t}`, [])) { const s = JSON.stringify(r); if (name.test(s) || s.includes(id)) out.push(`${t} ${s.slice(0, 300)}`) } return out.filter((t) => !t.startsWith('tg_mirror')) }
  const { id: call } = await w.file('Созвон с Петром'), { id: bbq } = await w.file('Барбекю')
  await inChat(w, 'Барбекю', 'Закрой созвон с Петром', close('Созвон с Петром')); await inChat(w, 'Барбекю', 'Покажи созвон с Петром, готово ли', NONE); await inChat(w, 'Барбекю', 'Верни созвон с Петром и закрой продукты', form((n) => [act('close', { which: [n('Продукты')] }), act('back', { which: [n('Созвон с Петром')] })])); await inBot(w, 'Закрой созвон с Петром', close('Созвон с Петром'))
  w.later(); await w.put('Сотри дело созвон с Петром'); await w.put('Да'); assert.equal(await w.file('Созвон с Петром'), undefined)
  const left = await all(call, /созвон с петром/i); assert.deepEqual(left.filter((t) => !/готово ли/.test(t)), []); assert.ok((await heardIn(w, 'Барбекю')).some((t) => /стёртое дело/i.test(t)), (await heardIn(w, 'Барбекю')).join(' · '))
  await inChat(w, 'Барбекю', 'Верни продукты', form((n) => [act('back', { which: [n('Продукты')] })])); await inChat(w, 'Барбекю', ILL, form([act('day_off')])); assert.equal((await w.asks())[0].matter, (await w.file('Продукты')).id); await inChat(w, 'Барбекю', 'Покажи погоду', NONE); await w.put('Сотри дело барбекю'); await w.put('Да')
  assert.deepEqual([(await w.asks()).length, await all(bbq, /барбекю/i)], [0, []]); assert.equal((await states(w)).Продукты, 'open')
})

const WAYS = {
  'in a matter\'s chat: closed, the day called off, a word': { where: 'chat', steps: [['Закрой созвон', (n) => [act('close', { which: [n('Созвон с Петром')] })]], [ILL, () => [act('day_off', { why: 'заболел' })]], ['На завтра']] },
  'in the bot: the day called off, a word, back': { where: 'bot', steps: [[ILL, () => [act('day_off', { why: 'заболел' })]], ['На завтра'], ['Верни всё', () => [act('back')]]] },
}
async function walk({ where, steps }, stops) {
  const w = await both(['bbq', 'call', 'shop']), { id: matter } = await w.file('Барбекю'), place = where === 'chat' ? { matter } : BOT
  w.io = { ...w.io, ...tellOf(w, where === 'bot' ? { sent: 0 } : null), run: w.io.run }
  w.writes = 0; w.off = stops; onCalendar(() => w.tick())
  try {
    for (const [i, [text, acts]] of steps.entries()) {
      w.later(); if (acts) w.forms[text] = (n) => ({ ...NONE, acts: acts(n) })
      for (let k = 0; k < 6; k++) {
        try { const r = await heardActs(at(w), { id: `s${i}`, text, where: place, all: true }); await w.turn(); if ((await actsCame(w.plain, r.fact)).road !== 'waits' && !(await w.plain("SELECT id FROM tg_facts WHERE state != 'done' UNION SELECT id FROM tg_questions WHERE live = 1 AND shown = 0 AND state IN ('news', 'open')", [])).length) break } catch (e) { if (!(e instanceof PowerOff)) throw e }
        w.now = new Date(w.now.getTime() + 125_000)
        for (;;) { try { await finishOwed(w.sql, w.dir); break } catch (e) { if (!(e instanceof PowerOff)) throw e } }
      }
    }
  } finally { onCalendar(null) }
  const stands = JSON.parse(await w.stands()); for (const e of stands.events) e[5] = Boolean(e[5]); for (const s of stands.calendar) delete s.saidAt
  const out = { stands, acted: (await w.acted()).map((q) => [q.state, q.live, q.text]), asked: [...await w.asks('answered'), ...await w.asks()].map((q) => [q.kind, q.state, q.answer]), chat: await heardIn(w, 'Барбекю'), bot: [...new Set(bot(w).filter((m) => m.method === 'sendMessage').map((m) => m.text))] }
  return { writes: w.writes, end: JSON.stringify(out).replace(/"my[a-z0-9]{12,}"/g, '"id"').replace(/закрыто в \d\d:\d\d/g, 'закрыто'), runs: w.runs.length }
}
for (const [name, way] of Object.entries(WAYS)) test(`the power goes off at every write — ${name}: the same end`, async (t) => {
  t.mock.method(console, 'error', () => {})
  const whole = await walk(way, []); let n = 0
  assert.ok(/Перенесено на завтра/.test(whole.end) && whole.runs === 0)
  for (let k = SHARD; k <= whole.writes; k += OF) { assert.equal((await walk(way, [k])).end, whole.end, `the power off at write ${k}`); n += 1 }
  for (let i = SHARD; i <= 12; i += OF) { const a = 1 + (i * 7919) % whole.writes, b = a + 1 + (i * 104729) % 9; assert.equal((await walk(way, [a, b])).end, whole.end, `the power off at writes ${a} and ${b}`); n += 1 }
  t.diagnostic(`${whole.writes} writes, ${n} stops of this shard come to the same end`)
})
