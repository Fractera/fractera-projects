// The letters of a matter in its own talk (core step 1015, the drawings 1a and 1c): the card of a letter that came, the question where it goes, the thin line after the answer; each page of a talk holds its own letters, and a closed one has no words.
//   node lib/engine/letter-cards.test.mjs
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { ensureChatTables, saveMessage } from '../chat/store.mjs'
import { answer } from './answer.mjs'
import { questionRow } from './hand.mjs'
import { askCard, cardOf, drawLetters, lettersAt, piecesOf, saidOf } from './letter-cards.mjs'
import { pressed } from './loop.mjs'
import * as short from './mail-bench.mjs'
import { here } from './mail-in.mjs'
import { moveLetter } from './mail-move.mjs'

const { letter, mailWorld, n, NOW, PEDRO } = short, zone = 'Atlantic/Canary', T = NOW.getTime() / 1000
const [REPAIR, SCHOOL] = [short.REPAIR, short.SCHOOL].map((id) => `${id}0000`), dirs = []
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
async function world() {
  const w = await mailWorld(); dirs.push(w.dir)
  for (const [t, by] of [['tg_nodes', 'id'], ['tg_actions', 'matter'], ['tg_events', 'matter']]) await w.plain(`UPDATE ${t} SET ${by} = ${by} || '0000'`, [])
  await ensureChatTables(w.plain)
  await w.row(20, { matter: REPAIR })
  w.say = (id, at, role = 'user') => saveMessage(w.plain, REPAIR, { id, role, parts: [{ type: 'text', text: id }], metadata: { at: at * 1000, via: 'miniapp', author: role === 'user' ? 'person:1' : 'node' } })
  w.tell = (...l) => here(w.sql, w.dir, l, { now: NOW })
  w.move = (what, more = {}) => moveLetter(w.sql, w.dir, { do: what, letter: n(21), matter: REPAIR, now: NOW, ...more })
  w.draw = (messages = [], more = {}, chat = REPAIR) => drawLetters(w.plain, { messages, before: false, ...more.page }, { chat, lang: 'ru', href: 'ru', zone, ...more })
  w.card = async (chat = REPAIR, id = n(21)) => { const m = (await w.draw([], {}, chat)).find((x) => x.metadata.letter === id); return m ? m.metadata.form ?? { thin: m.metadata.small } : null }
  return w
}
const QUOTE = (more = {}) => letter(n(21), { thread: n(20), at: T - 3600, who: 'Педро', gist: '60 €, в четверг в 10:00', text: 'Педро. 60 €, в четверг в 10:00. Направляющие привезёт сам.', ...more })

test('the words of a line: who, the first thought, the rest — of the record and of an answer that was read', () => {
  const both = { who: 'Педро', first: '60 €, в четверг в 10:00', rest: 'Направляющие привезёт сам.' }
  assert.deepEqual(piecesOf({ text: 'Педро. 60 €, в четверг в 10:00. Направляющие привезёт сам.', parties: ['Педро'] }), both)
  assert.deepEqual(piecesOf({ text: '✉️ Педро: 60 €, в четверг в 10:00. Направляющие привезёт сам.' }), both)
  assert.deepEqual(piecesOf({ text: 'Марта. Адрес: ул. Мира, 5. Ждёт в шесть.', parties: ['Марта'] }), { who: 'Марта', first: 'Адрес: ул. Мира, 5', rest: 'Ждёт в шесть.' }, 'a short word with a full stop ends nothing')
  assert.deepEqual(saidOf({ text: 'Марта.', parties: ['Марта'] }, 'Письмо'), { who: 'Марта', title: 'Марта', sub: null })
  assert.deepEqual(saidOf({ text: '✉️ Письмо от Марты пришло, но прочитать его я не смог, оно лежит в почте.' }, 'Письмо').title, 'Письмо от Марты пришло, но прочитать его я не смог, оно лежит в почте')
  assert.deepEqual(saidOf({ text: '', parties: [] }, 'Письмо').title, 'Письмо')
})

test('a letter that came is a card at its own hour: the way to it, why it stands here, «Не из этого дела»', async () => {
  const w = await world(); await w.say('before', T - 7200); await w.say('after', T - 60); await w.tell(QUOTE())
  const talk = await w.draw([{ id: 'before', metadata: { at: (T - 7200) * 1000 } }, { id: 'after', metadata: { at: (T - 60) * 1000 } }])
  assert.deepEqual(talk.map((m) => m.id), ['before', `letter-${n(21)}`, 'after'])
  assert.deepEqual(talk[1].metadata.form, { strip: 'came', from: PEDRO, title: 'Педро: 60 €, в четверг в 10:00', sub: 'Направляющие привезёт сам.', keys: [{ label: 'Открыть письмо', href: `/ru/mail/letters/${n(21)}` }], foot: { text: 'Из той же переписки', act: { label: 'Не из этого дела', press: `let:away:${n(21)}` } } })
  assert.equal(talk[1].metadata.at, (T - 3600) * 1000)
  assert.deepEqual(await w.draw([], {}, SCHOOL), [], 'another matter knows nothing of it')
})

test('an answer says which letter it answers: the hour of ours, with its day when that is another one', async () => {
  const row = { letter: n(21), at: T, state: 'here', proof: 'answer', address: PEDRO, text: 'Педро. 60 €.', parties: ['Педро'], source: {} }, at = { lang: 'ru', href: 'ru', zone }
  const hour = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit', timeZone: zone })
  assert.equal(cardOf(row, { ...at, asked: T - 600 }).form.foot.text, `Ответ на письмо от ${hour.format(new Date((T - 600) * 1000))}`)
  assert.match(cardOf(row, { ...at, asked: T - 3 * 86_400 }).form.foot.text, /^Ответ на письмо от \d{1,2} [а-я]+, \d\d:\d\d$/)
  assert.equal(cardOf(row, at).form.foot.text, 'Ответ на письмо из этого дела')
})

test('taken out, the card asks where it goes; each answer leaves a thin line, and «Вернуть сюда» brings the card back', async () => {
  const w = await world(); await w.tell(QUOTE()); const was = await w.card()
  await w.action('actSchool', SCHOOL, [{ address: PEDRO }], { state: 'done' }); await w.move('away')
  const asks = await w.card()
  assert.deepEqual([asks.strip, asks.from, asks.title, asks.sub], [undefined, PEDRO, 'Куда отнести письмо Педро?', 'Из этого дела убрал.'])
  assert.deepEqual([asks.keys[0], ...asks.keys.slice(-2)], [{ label: 'Школа Миши', press: `let:to:${n(21)}:${SCHOOL}` }, { label: 'Просто письмо, без дела', press: `let:none:${n(21)}` }, { label: 'Вернуть сюда', press: `let:back:${n(21)}` }])
  assert.ok(asks.keys.length <= 4); assert.equal(await w.card(SCHOOL), null)
  await w.move('none'); const back = { label: 'Вернуть сюда', press: `let:back:${n(21)}` }
  assert.deepEqual(await w.card(), { thin: { title: 'Педро', line: 'Просто письмо, без дела', sign: '✉️', act: back } })
  await w.move('to', { to: SCHOOL })
  assert.deepEqual(await w.card(), { thin: { title: 'Педро', line: 'Теперь в деле «Школа Миши»', sign: '✉️', act: back } })
  const there = await w.card(SCHOOL); assert.deepEqual([there.title, there.foot.text], ['Педро: 60 €, в четверг в 10:00', 'Вы отнесли его сюда'])
  await w.move('back'); assert.deepEqual(await w.card(), was, 'the very card it was')
  assert.deepEqual(JSON.parse((await w.plain('SELECT e.source FROM tg_letters l JOIN tg_thread_events e ON e.id = l.event WHERE l.matter = ? AND l.letter = ?', [REPAIR, n(21)]))[0].source), { letter: n(21) }, 'nothing is left of the answer')
  assert.deepEqual((await w.card(SCHOOL)).thin.line, 'Теперь в деле «Ремонт комода»', 'the matter an earlier answer put it into asks nothing: it says where the letter went')
  await w.move('away'); assert.equal((await w.card()).title, 'Куда отнести письмо Педро?', 'taken out once more it asks once more')
})

test('🔒 a letter with a key in it: a thin line with no words of its own; ours, a quiet one and a guess are not in the talk', async () => {
  const w = await world()
  await w.tell(letter(n(21), { thread: n(20), at: T - 60, kind: 'access', who: 'Banco Sur', about: null, gist: null, text: null }), letter(n(22), { thread: n(20), at: T - 50, mine: true, to: [PEDRO], who: 'Педро', gist: 'Согласны', text: 'Вы для Педро. Согласны.' }))
  const talk = await w.draw(); assert.deepEqual(talk.map((m) => m.metadata.letter), [n(21)])
  assert.deepEqual(talk[0].metadata.small, { title: 'Данные для входа', line: 'Banco Sur', sign: '🔒', href: `/ru/mail/letters/${n(21)}` }); assert.equal(talk[0].metadata.form, undefined)
  await w.plain('UPDATE tg_letters SET quiet = 1 WHERE letter = ?', [n(21)]); assert.deepEqual(await w.draw(), [], 'what the look back found has no message')
  await w.plain("UPDATE tg_letters SET quiet = 0, state = 'maybe' WHERE letter = ?", [n(21)]); assert.deepEqual(await w.draw(), [], 'a guess stands nowhere')
})

test('a letter stands on one page of the talk: older ones wait for the older page, none is lost and none comes twice', async () => {
  const w = await world(), day = 86_400, told = []
  for (let i = 0; i < 8; i++) { await w.say(`m${i}`, T - (8 - i) * day); told.push(letter(n(30 + i), { thread: n(20), at: T - (8 - i) * day + 600, who: 'Педро', text: `Педро. Письмо ${i}.` })) }
  await w.tell(letter(n(29), { thread: n(20), at: T - 20 * day, who: 'Педро', text: 'Педро. Самое старое.' }), ...told)
  const kept = (await w.plain('SELECT id, at FROM chat_messages WHERE chat_id = ? ORDER BY at', [REPAIR])).map((m) => ({ id: m.id, metadata: { at: m.at } }))
  const late = await w.draw(kept.slice(4), { page: { before: true } }), old = await w.draw(kept.slice(0, 4), { before: 'm4' })
  assert.deepEqual(late.map((m) => m.metadata.letter ?? m.id), ['m4', n(34), 'm5', n(35), 'm6', n(36), 'm7', n(37)])
  assert.deepEqual(old.map((m) => m.metadata.letter ?? m.id), [n(29), 'm0', n(30), 'm1', n(31), 'm2', n(32), 'm3', n(33)])
})

test('fifty letters are drawn by as many reads as five, and an open talk hears of each change', async () => {
  const reads = async (count) => {
    const w = await world(); await w.tell(...Array.from({ length: count }, (_, i) => letter(n(100 + i), { thread: n(20), at: T - 1000 + i, who: 'Педро', text: `Педро. Письмо ${i}.` })))
    let all = 0; const talk = await drawLetters((...a) => { all += 1; return w.plain(...a) }, { messages: [], before: false }, { chat: REPAIR, lang: 'ru', href: 'ru', zone }); assert.equal(talk.length, count); return all
  }
  assert.equal(await reads(50), await reads(5))
  const w = await world(), quiet = await lettersAt(w.plain, SCHOOL); assert.equal(quiet, null)
  const one = await lettersAt(w.plain, REPAIR); await w.tell(QUOTE()); const two = await lettersAt(w.plain, REPAIR); assert.notEqual(one, two)
  await w.move('away', { now: new Date(NOW.getTime() + 5000) }); assert.notEqual(await lettersAt(w.plain, REPAIR), two)
})

// ── the drawing 2a ──
const OFFER = (i, who, first, days, more = {}) => ({ id: n(i), thread: n(i), mine: false, at: T - days * 86_400, address: PEDRO, language: 'es', text: `${who}. ${first}.`, parties: [who], ...more })
async function offering(...list) {
  const w = await world(); w.q = 'qoffer0000000001'
  await w.plain('DELETE FROM tg_facts WHERE id = ?', [`look:${REPAIR}`]); await w.put('tg_facts', { id: `look:${REPAIR}`, matter: REPAIR, kind: 'looked', at: T, state: 'done', deeds: '{}', data: '{}', answer: JSON.stringify({ offers: list, no: [] }) })
  await w.put('tg_questions', { id: w.q, matter: REPAIR, kind: 'letters', text: `Добавить ${list.length} письма?`, buttons: JSON.stringify([['yes', 'Да, добавить'], ['no', 'Нет']]), state: 'open', show_at: T, shown: T, created_at: T })
  w.ask = async () => (await w.draw()).find((m) => m.metadata.question)?.metadata
  return w
}
const THREE = () => [OFFER(43, 'Марта', 'размеры ящика', 2), OFFER(41, 'Педро', 'от 45 € за ящик', 6), OFFER(42, 'Ikea', 'направляющие', 4)]

test('🔒 «Добавить 3 письма?», word for word: each letter by its day and its words and a way to read it, two keys at the one door of questions; «Да» — a thin line, and the letters stand in the history alone', async () => {
  const w = await offering(...THREE()), day = (d) => new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short', timeZone: zone }).format(new Date((T - d * 86_400) * 1000)).replace('.', ''), m = await w.ask()
  assert.deepEqual([m.at, m.form], [T * 1000, { from: 'из вашей почты', title: 'Добавить 3 письма?', sub: 'Похожи на это дело. Нажмите на письмо, чтобы прочитать.', keys: [{ label: 'Да, добавить', press: `act:${w.q}:0`, main: true }, { label: 'Нет', press: `act:${w.q}:1` }],
    rows: [{ label: day(6), value: 'Педро: от 45 € за ящик', href: `/ru/mail/letters/${n(41)}` }, { label: day(4), value: 'Ikea: направляющие', href: `/ru/mail/letters/${n(42)}` }, { label: day(2), value: 'Марта: размеры ящика', href: `/ru/mail/letters/${n(43)}` }] }])
  assert.equal((await answer({ sql: w.sql, dir: w.dir, now: NOW }, { question: w.q, v: 0 })).ok, true); const thin = await w.ask()
  assert.deepEqual([thin.form, thin.small.title, thin.small.sign, /^Вы ответили .*: да, добавить$/.test(thin.small.line)], [undefined, 'Добавить 3 письма?', '✉️', true]); assert.deepEqual((await w.draw()).filter((x) => x.metadata.letter), [], 'they have been read already: the talk is not told of them one by one')
  assert.equal((await w.plain("SELECT COUNT(*) AS n FROM tg_letters WHERE matter = ? AND state = 'here' AND quiet = 1", [REPAIR]))[0].n, 3)
})

test('three are named, the rest are a number; one that found a matter meanwhile is not offered; none is left, or the matter is closed — a thin line with no key; whoever came to this very question gets the same card', async () => {
  const more = await offering(...THREE(), OFFER(44, 'Лусия', 'посмотрит по фото', 9), OFFER(45, 'Лусия', 'цена', 8)); let f = (await more.ask()).form
  assert.deepEqual([f.title, f.rows.length, f.rows[3], f.rows.some((r) => /Лусия/.test(r.value))], ['Добавить 5 писем?', 4, { label: '', value: 'и ещё 2' }, false])
  for (const i of [41, 42]) await more.row(i, { matter: SCHOOL }); f = (await more.ask()).form; assert.deepEqual([f.title, f.rows.map((r) => r.value)], ['Добавить 3 письма?', ['Лусия: посмотрит по фото', 'Лусия: цена', 'Марта: размеры ящика']])
  for (const i of [44, 45]) await more.row(i, { matter: SCHOOL }); assert.deepEqual([(await more.ask()).form.title, (await more.ask()).form.sub], ['Добавить письмо?', 'Похоже на это дело. Нажмите на письмо, чтобы прочитать.'])
  await more.row(43, { matter: SCHOOL }); assert.deepEqual((await more.ask()).small, { title: 'Добавить 5 письма?', line: 'Осталось без ответа', sign: '✉️' })
  const w = await offering(...THREE()), q = questionRow((await w.plain('SELECT * FROM tg_questions WHERE id = ?', [w.q]))[0]); assert.deepEqual(await askCard(w.plain, q, { lang: 'ru', href: 'ru', zone, now: NOW }), { form: (await w.ask()).form })
  await w.plain("UPDATE tg_nodes SET state = 'done' WHERE id = ?", [REPAIR]); assert.equal((await w.ask()).small.line, 'Осталось без ответа'); assert.equal(await askCard(w.plain, { ...q, kind: 'when' }, { lang: 'ru', href: 'ru', zone }), null)
})

test('a question stands on one page of the talk, at the hour it was asked, and an open talk hears of it: asked, more letters in it, answered', async () => {
  const quiet = await world(), none = await lettersAt(quiet.plain, REPAIR), w = await offering(...THREE()), asked = await lettersAt(w.plain, REPAIR); assert.notEqual(asked, none)
  await w.plain("UPDATE tg_questions SET text = 'Добавить 4 письма?' WHERE id = ?", [w.q]); const four = await lettersAt(w.plain, REPAIR); assert.notEqual(four, asked); await pressed(w.sql, w.dir, { question: w.q, value: 'no', now: new Date(NOW.getTime() + 9000) }); assert.notEqual(await lettersAt(w.plain, REPAIR), four)
  await w.say('old', T - 900); await w.say('new', T + 900); const on = async (messages, more) => (await w.draw(messages, more)).map((m) => m.metadata.question ?? m.id), m = (id, s) => ({ id, metadata: { at: (T + s) * 1000 } })
  assert.deepEqual([await on([m('new', 900)], { page: { before: true } }), await on([m('old', -900)], { before: 'new' })], [['new'], ['old', w.q]])
})
