// The letters of a matter in its own talk (core step 1015, the drawings 1a and 1c): the card of a letter that came, the question where it goes, the thin line after the answer; each page of a talk holds its own letters, and a closed one has no words.
// And in its history (the drawing 1b): every letter of the matter is a step with its own keys.
//   node lib/engine/letter-cards.test.mjs
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { ensureChatTables, saveMessage } from '../chat/store.mjs'
import { readSchedule, saveSchedule } from '../cron/pen.mjs'
import { hashOf } from './actions.mjs'
import { answer } from './answer.mjs'
import { inMatter } from './events.mjs'
import { questionRow } from './hand.mjs'
import { askCard, cardOf, drawLetters, letterSteps, lettersAt, piecesOf, saidOf, toWhom } from './letter-cards.mjs'
import { pressed, said as heard, work } from './loop.mjs'
import * as short from './mail-bench.mjs'
import { here } from './mail-in.mjs'
import { moveLetter } from './mail-move.mjs'
import { addressId } from './people.mjs'
import { hold } from './questions.mjs'

const { letter, LUCIA, mailWorld, MARCOS, ME, n, NOW, PEDRO } = short, zone = 'Atlantic/Canary', T = NOW.getTime() / 1000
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
  assert.deepEqual(saidOf({ text: 'Вы для Педро. Согласны на четверг.', parties: ['Педро'] }, 'Письмо'), { who: 'Педро', title: 'Вы для Педро: Согласны на четверг', sub: null }, 'ours: the name stands behind three words')
  assert.equal(piecesOf({ text: 'Анапа, гостиница. Номер свободен.', parties: ['Ана'] }).who, null, 'a name inside another word is no name')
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

// ── the drawing 1b ──
async function history() {
  const w = await world(), hour = (at) => new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit', timeZone: zone }).format(new Date(at * 1000))
  w.steps = (chat = REPAIR, more = {}) => letterSteps(w.plain, chat, { lang: 'ru', href: 'ru', zone, ...more })
  w.step = async (id = n(21), chat = REPAIR) => (await w.steps(chat)).get((await w.plain('SELECT event FROM tg_letters WHERE matter = ? AND letter = ?', [chat, id]))[0]?.event) ?? null
  return Object.assign(w, { hour })
}
const OPEN = (i, main = {}) => ({ label: 'Открыть письмо', href: `/ru/mail/letters/${n(i)}`, ...main }), AWAY = (i) => ({ label: 'Не из этого дела', press: `let:away:${n(i)}` }), BACK = (i) => ({ label: 'Вернуть сюда', press: `let:back:${n(i)}` })

test('🔒 a letter in the history, word for word: «Письмо» with its sign, who in bold, the rest, which letter of ours it answers, the way to it and «Не из этого дела»', async () => {
  const w = await history(), JOB = 'actdesk0000000001', firm = 'Педро, столярная мастерская'
  await w.action(JOB, REPAIR, [{ address: PEDRO }], { state: 'done', until: 1 }) // long over: nobody reads the answer for it, its line comes at once
  await w.tell(letter(n(22), { mine: true, job: JOB, to: [PEDRO], at: T - 9000, who: 'Педро', gist: 'Спрашиваем цену и день', text: 'Вы для Педро. Спрашиваем цену и день.' }), letter(n(21), { thread: n(22), answers: { job: JOB, address: PEDRO }, at: T - 600, who: firm, text: `${firm}. Ремонт комода. Берёт 60 €, может в четверг в 10:00.` }))
  assert.deepEqual(await w.step(), { kind: 'Письмо', sign: 'letter', text: firm, got: 'Ремонт комода. Берёт 60 €, может в четверг в 10:00.', why: `Ответ на письмо от ${w.hour(T - 9000)}`, letter: { ask: null, keys: [OPEN(21), AWAY(21)] } })
  assert.deepEqual(await w.step(n(22)), { kind: 'Письмо', sign: 'letter', text: 'Вы для Педро', got: 'Спрашиваем цену и день.', why: null, letter: { ask: null, keys: [OPEN(22)] } }, 'what this very matter wrote is of no other one')
  assert.deepEqual([(await w.steps()).size, (await w.steps(SCHOOL)).size], [2, 0]); assert.equal([...(await w.steps(REPAIR, { lang: 'en' })).values()][1].kind, 'A letter')
  // an answer that was read by the matter's model: its line begins with the sign, the name is before the colon
  await w.plain("UPDATE tg_thread_events SET kind = 'reply', text = '✉️ Педро: 60 €, в четверг. Привезёт сам.', parties = '[]' WHERE id = (SELECT event FROM tg_letters WHERE letter = ?)", [n(21)])
  assert.deepEqual([(await w.step()).kind, (await w.step()).text, (await w.step()).got], ['Письмо', 'Педро', '60 €, в четверг. Привезёт сам.'])
  await w.plain("UPDATE tg_thread_events SET text = 'Письмо пришло, прочитать его я не смог.' WHERE id = (SELECT event FROM tg_letters WHERE letter = ?)", [n(21)])
  assert.deepEqual([(await w.step()).text, (await w.step()).got], ['Письмо пришло, прочитать его я не смог.', null], 'nobody is named: the line as it is')
})

test('🔒 what this matter wrote is one step, word for word «Письмо троим: Педро, Басилио, «Мебель Юг»», and not three more under it; a second try is a step of its own; a line that names nobody of its letter stands as it is', async () => {
  const w = await history(), [BASILIO, SUR] = ['basilio@taller.example', 'info@mueblesur.example'], JOB = 'actdesk0000000001', PART = 'actdesk0000000002', all = [{ address: PEDRO, name: 'Педро' }, { address: BASILIO, name: 'Басилио' }, { address: SUR, name: '«Мебель Юг»' }]
  const sent = (id, action, text) => w.put('tg_thread_events', { id, thread: REPAIR, at: T - 9000, kind: 'sent', text, source: JSON.stringify({ action }) }), ours = (i, to, job = JOB) => letter(n(i), { mine: true, job, to: [to], at: T - 9000, who: all.find((x) => x.address === to).name, text: `Вы для ${all.find((x) => x.address === to).name}. Спрашиваем цену и день.` })
  await w.action(JOB, REPAIR, all, { state: 'done', until: 1 }); await w.action(PART, REPAIR, [all[2]], { state: 'done', until: 1 }); await w.tell(ours(31, PEDRO), ours(32, BASILIO))
  assert.equal((await w.step(n(31))).text, 'Вы для Педро', 'until «Отправлено» stands there, the letter itself says it')
  await sent('sent1', JOB, `Отправлено: Узнать цену и день → ${PEDRO}, ${BASILIO}, ${SUR}`); const steps = await w.steps(), of = async (i) => steps.get((await w.plain('SELECT event FROM tg_letters WHERE letter = ?', [n(i)]))[0].event)
  assert.deepEqual(steps.get('sent1'), { text: 'Письмо троим: Педро, Басилио, «Мебель Юг»', task: 'Узнать цену и день' }); assert.deepEqual([await of(31), await of(32)], [null, null])
  await sent('sent2', PART, `Отправлено: Узнать цену и день → ${SUR}`); await sent('sent3', JOB, 'Отправлено: Узнать цену и день'); await sent('sent4', 'nobody', `Отправлено: Узнать цену и день → ${PEDRO}`); const more = await w.steps()
  assert.deepEqual([more.get('sent2').text, more.has('sent3'), more.has('sent4')], ['Письмо: «Мебель Юг»', false, false]); assert.deepEqual([(await w.steps(REPAIR, { lang: 'en' })).get('sent1').text, (await w.steps(REPAIR, { lang: 'en' })).get('sent2').text], ['A letter to three: Педро, Басилио, «Мебель Юг»', 'A letter to «Мебель Юг»'])
  await w.move('away', { letter: n(31) }); assert.equal((await w.step(n(31))).letter.ask, 'Куда отнести письмо Педро?', 'one that was taken out is asked about, whoever wrote it')
})

test('the history holds what the talk does not: a letter the look back found, one he wrote himself; a guess is not in it; 🔒 one with a key has no words, no page and no way to it', async () => {
  const w = await history(); await w.tell(QUOTE(), letter(n(22), { thread: n(20), at: T - 50, mine: true, to: [PEDRO], who: 'Педро', gist: 'Согласны', text: 'Вы для Педро. Согласны.' }), letter(n(23), { thread: n(20), at: T - 40, kind: 'access', who: 'Banco Sur', about: null, gist: null, text: null }))
  await w.plain('UPDATE tg_letters SET quiet = 1 WHERE letter = ?', [n(21)]); assert.deepEqual((await w.draw()).filter((m) => m.metadata.letter === n(21)), [])
  const found = await w.step(); assert.deepEqual([found.text, found.got, found.why, found.letter.keys], ['Педро', '60 €, в четверг в 10:00. Направляющие привезёт сам.', 'Из той же переписки', [OPEN(21), AWAY(21)]])
  assert.deepEqual([(await w.step(n(22))).why, (await w.step(n(22))).letter.keys], [null, [OPEN(22), AWAY(22)]], 'his own letter of that talk may have strayed here')
  const closed = await w.step(n(23)); assert.deepEqual([closed.text, closed.got, closed.letter], ['Banco Sur', 'В письме ключ или код, поэтому здесь его слов нет.', { ask: null, keys: [AWAY(23)] }]); assert.ok(!JSON.stringify(closed).includes('/mail/letters/'))
  await w.plain("UPDATE tg_letters SET state = 'maybe' WHERE letter = ?", [n(21)]); assert.equal(await w.step(), null)
})

test('taken out, the step asks where the letter goes and has none of its words; answered, it says where it went; «Вернуть сюда» makes it what it was', async () => {
  const w = await history(); await w.tell(QUOTE()); const was = await w.step(), said = async (chat) => { const s = await w.step(n(21), chat); return [s.text, s.got, s.why, s.letter.ask, s.letter.keys] }
  await w.action('actSchool', SCHOOL, [{ address: PEDRO }], { state: 'done' }); await w.move('away')
  const [text, got, why, ask, keys] = await said(); assert.deepEqual([text, got, why, ask], ['Педро', null, 'Из этого дела убрал.', 'Куда отнести письмо Педро?'])
  assert.deepEqual([keys[0], ...keys.slice(-2)], [{ label: 'Школа Миши', press: `let:to:${n(21)}:${SCHOOL}` }, { label: 'Просто письмо, без дела', press: `let:none:${n(21)}` }, BACK(21)])
  assert.deepEqual(keys, (await w.card()).keys, 'the talk and the history offer the same')
  await w.move('none'); assert.deepEqual(await said(), ['Педро', null, 'Просто письмо, без дела', null, [BACK(21)]])
  await w.move('to', { to: SCHOOL }); assert.deepEqual(await said(), ['Педро', null, 'Теперь в деле «Школа Миши»', null, [BACK(21)]]); assert.deepEqual((await said(SCHOOL)).slice(0, 3), ['Педро', '60 €, в четверг в 10:00. Направляющие привезёт сам.', 'Вы отнесли его сюда'])
  await w.move('back'); assert.deepEqual(await w.step(), was, 'the very step it was')
  // one of ours that was taken out is asked about by the name alone
  await w.tell(letter(n(24), { thread: n(20), at: T - 30, mine: true, to: [PEDRO], who: 'Педро', text: 'Вы для Педро. Согласны.' })); await w.move('away', { letter: n(24) })
  const ours = await w.step(n(24)); assert.deepEqual([ours.text, ours.letter.ask], ['Вы для Педро', 'Куда отнести письмо Педро?'])
})

test('a history of a hundred letters is read by as many reads as one of five, whatever the person took out of it: where to is looked for the latest three, the older ones have the two answers that need no search', async () => {
  const reads = async (count) => {
    const w = await history(); await w.tell(...Array.from({ length: count }, (_, i) => letter(n(100 + i), { thread: n(20), at: T - 1000 + i, who: 'Педро', text: `Педро. Письмо ${i}.` })))
    await w.plain("UPDATE tg_letters SET state = 'no' WHERE matter = ? AND at < ? AND event IS NOT NULL", [REPAIR, T - 1000 + count - 1]); await w.plain("UPDATE tg_thread_events SET source = json_set(source, '$.was', json('{\"text\":\"Педро. Письмо.\",\"parties\":[\"Педро\"]}')) WHERE id IN (SELECT event FROM tg_letters WHERE state = 'no')", [])
    let all = 0; const steps = await letterSteps((...a) => { all += 1; return w.plain(...a) }, REPAIR, { lang: 'ru', href: 'ru', zone }); assert.equal(steps.size, count)
    const out = [...steps.values()].map((s) => s.letter).filter((l) => l.ask), back = (l) => l.keys.at(-1).press; assert.equal(out.length, count - 1); assert.ok(out.every((l) => [2, 4].includes(l.keys.length)))
    assert.deepEqual(out.filter((l) => l.keys.length === 4).map(back).sort(), [4, 3, 2].map((i) => BACK(100 + count - i).press)); return all
  }
  assert.equal(await reads(100), await reads(5))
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
  assert.deepEqual([thin.form, { ...thin.small, aside: 0 }], [undefined, { title: 'Добавить 3 письма?', aside: 0, line: 'Вы ответили: да, добавить', sign: '✉️' }]); assert.deepEqual((await w.draw()).filter((x) => x.metadata.letter), [], 'they have been read already: the talk is not told of them one by one')
  assert.equal((await w.plain("SELECT COUNT(*) AS n FROM tg_letters WHERE matter = ? AND state = 'here' AND quiet = 1", [REPAIR]))[0].n, 3)
})

test('🔒 an answered question says the answer whole: its hour stands beside the title, of another day that day; answered in words of their own, or by nobody, one line as before', async () => {
  const w = await offering(...THREE()), thin = async (now, lang = 'ru') => (await w.draw([], { now, lang })).find((m) => m.metadata.question).metadata.small, hour = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit', timeZone: zone }).format(NOW), later = (d) => new Date(NOW.getTime() + d * 86_400_000)
  await answer({ sql: w.sql, dir: w.dir, now: NOW }, { question: w.q, v: 1 }); const day = new Intl.DateTimeFormat('ru', { day: 'numeric', timeZone: zone }).format(NOW)
  assert.deepEqual([await thin(NOW), await thin(later(3))], [hour, `${day} дек`].map((aside) => ({ title: 'Добавить 3 письма?', aside, line: 'Вы ответили: нет', sign: '✉️' }))); assert.match((await thin(NOW, 'en')).line, /^You answered: /)
  await w.plain("UPDATE tg_questions SET answer = 'потом посмотрю' WHERE id = ?", [w.q]); const own = await thin(NOW); assert.deepEqual([own.aside, own.line], [undefined, `Вы ответили ${day} дек, ${hour}`])
  await w.plain("UPDATE tg_questions SET state = 'gone', answer = NULL WHERE id = ?", [w.q]); assert.deepEqual(await thin(NOW), { title: 'Добавить 3 письма?', line: 'Осталось без ответа', sign: '✉️' })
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

// ── the drawings lang-1…3: a text the matter wrote waits for the yes ──
const ES = (at) => `Buenos días, Pedro: el jueves a las ${at} me viene bien. Le espero en casa.\nUn saludo, Anna`, RU = (at) => `Добрый день, Педро! В четверг в ${at} мне удобно. Жду вас дома.\nС уважением, Анна`
const VISIT = { id: 'visit00001', event: 'node-notice', name: 'Мастер', message: 'Мастер', start: '2026-12-31', time: '10:00', repeat: 'once', enabled: true, thread: REPAIR }, MINE = 'Только для вас: перевод, он не будет отправлен'
async function writing({ entries = [VISIT], event = 'evVisit' } = {}) {
  const w = await world(); let s = 0; w.now = NOW; w.inputs = []
  saveSchedule(w.dir, { repeatsPaused: false, schedules: entries }); await w.put('tg_events', { id: 'evVisit', matter: REPAIR, title: 'Мастер', state: 'open', entry: 'visit00001', day: '2026-12-31', created_at: T, updated_at: T })
  // he was written to before, and he writes in Spanish
  await w.plain("UPDATE tg_people SET name = 'Педро' WHERE id = 'pr19ac'", []); await w.put('tg_addresses', { id: addressId({ instrument: 'mail', address: PEDRO }), person: 'pr19ac', instrument: 'mail', address: PEDRO, source: 'said', created_at: 1 }); await w.plain("UPDATE tg_letters SET language = 'es'", [])
  w.on = (sec = 60) => { w.now = new Date(NOW.getTime() + (s += sec) * 1000); return w.now }
  w.draft = (id, to, more = {}, row = {}) => w.put('tg_actions', { id, matter: REPAIR, event, goal: 'Ответить про четверг', tool: 'mail', input: JSON.stringify({ to: to.map(([address, name]) => ({ address, ...(name ? { name } : {}) })), subject: 'Re: Reparación', text: ES('10:00'), meaning: RU('10:00'), whole: true, language: 'es', ...more }), gives: 'none', state: 'draft', result: JSON.stringify({ from: ME }), created_at: T + s++, updated_at: T, ...row })
  w.hold = () => inMatter(w.sql, w.dir, { kind: 'test', matter: REPAIR, now: w.on() }, (h, file) => hold(h, file, { lang: 'ru', present: true }))
  w.tools = { has: async () => true, own: async () => ME, start: async () => ({ ok: true, state: 'running' }), look: async () => ({ ok: true, state: 'running' }), stop: async () => ({ ok: true, state: 'cancelled' }) }
  w.work = (plan) => work(w.sql, w.dir, { lang: 'ru', clock: () => w.now, run: async () => ({ ok: true }), tools: w.tools, say: async () => ({ ok: true }), think: async (_p, input) => { w.inputs.push(input); return { ok: true, decision: plan } } })
  w.cards = async (lang = 'ru') => (await drawLetters(w.plain, { messages: [], before: false }, { chat: REPAIR, lang, href: lang, zone, now: w.now })).filter((m) => m.metadata.question).map((m) => m.metadata)
  w.ask = async (lang) => (await w.cards(lang)).at(-1) ?? null
  w.v = async (v) => answer({ sql: w.sql, dir: w.dir, now: w.on() }, { question: (await w.ask()).question, v })
  w.drafts = async () => (await w.plain('SELECT * FROM tg_actions WHERE matter = ? AND event = ? ORDER BY created_at, rowid', [REPAIR, event])).map((a) => [a.id, a.state])
  return w
}
const keysOf = (q, tongue = ' на испанском') => [{ label: `Отправить${tongue}`, press: `act:${q}:0`, main: true }, { label: 'Изменить', press: `act:${q}:2` }]

test('🔒 «Отправить этот ответ?», word for word as lang-1: what goes, in Spanish, and under it the same for him alone; whom it answers, the plan, the key names the language; whoever came to this very question gets the same card; «Отправить» — a thin line', async () => {
  const w = await writing(); await w.draft('draft00000000001', [[PEDRO, 'Педро']]); await w.hold(); const { question: q, form, at } = await w.ask()
  assert.deepEqual([at, form], [w.now.getTime(), { from: ME, title: 'Отправить этот ответ?', sub: PEDRO, note: null, rows: [{ label: 'Кому', value: 'Педро', href: `/ru/mail/letters/${n(20)}` }, { label: 'План', value: 'Мастер, в четверг', href: '/ru/tg/plan?day=2026-12-31' }], body: ES('10:00'), meaning: RU('10:00'), heads: { goes: 'Уйдёт этот ответ, на испанском', mine: MINE }, keys: keysOf(q) }])
  const row = questionRow((await w.plain('SELECT * FROM tg_questions WHERE id = ?', [q]))[0]); assert.deepEqual(await askCard(w.plain, row, { lang: 'ru', href: 'ru', zone, now: w.now }), { form }); assert.equal(row.text, `Отправить? ${PEDRO}: «Добрый день, Педро! В четверг в 10:00 мне удобно. Жду вас дома. С уважением, Анна»`, 'the message of the bot is as it was, about one letter')
  const en = (await w.ask('en')).form; assert.deepEqual([en.title, en.heads.goes, en.rows.map((r) => r.value), en.keys[0].label], ['Send this answer?', 'This answer goes, in Spanish', ['Педро', 'Мастер, Thursday'], 'Send in Spanish'])
  const r = await w.v(0); assert.deepEqual([r.ok, r.took], [true, 'yes']); const { small } = await w.ask(); assert.deepEqual([{ ...small, aside: 0 }, await w.drafts()], [{ title: 'Ответ Педро', aside: 0, line: 'Вы ответили: отправить на испанском', sign: '✉️' }, [['draft00000000001', 'ready']]])
})

test('🔒 «Не отправлять» takes back the letter, never the visit: nobody said a word of it, and it keeps its day and its hour in the plan and in the calendar; one of two letters refused, the other still waits; an event that is only the letter is over with it', async () => {
  const no = async (w) => { await w.v(2); assert.equal((await w.v(1)).took, 'no') }, open = async (w) => (await w.plain("SELECT kind, about FROM tg_questions WHERE matter = ? AND state = 'open'", [REPAIR])).map((q) => [q.kind, JSON.parse(q.about)?.event ?? null])
  const stands = async (w) => { const [e] = await w.plain("SELECT state, day, entry FROM tg_events WHERE id = 'evVisit'", []); return [e.state, e.day, readSchedule(w.dir).schedules.some((s) => s.id === e.entry && s.enabled !== false)] }, THERE = ['open', '2026-12-31', true]
  // the letter to the masters is behind: nothing but the visit and these letters may hold the matter
  const quiet = async (how) => { const w = await writing(how); await w.plain("UPDATE tg_actions SET state = 'done' WHERE state = 'running'", []); await w.plain("UPDATE tg_events SET state = 'done' WHERE title = 'Написать мастерам'", []); return w }
  const w = await quiet(); await w.draft('draft00000000001', [[PEDRO, 'Педро']]); await w.draft('draft00000000002', [[LUCIA, 'Лусия']]); await w.hold(); await no(w)
  assert.deepEqual([await stands(w), await w.drafts(), (await w.ask()).form.sub], [THERE, [['draft00000000001', 'cancelled'], ['draft00000000002', 'draft']], LUCIA]); await no(w); assert.deepEqual([await stands(w), await open(w)], [THERE, []], 'both refused: the visit holds the matter, and nothing is asked')
  // a visit that has no hour yet: asked about as an event with no action
  const x = await quiet({ entries: [] }); await x.draft('draft00000000001', [[PEDRO, 'Педро']]); await x.hold(); await no(x); assert.deepEqual([(await stands(x)).slice(0, 2), await open(x)], [['open', '2026-12-31'], [['when', 'evVisit']]])
  const y = await quiet({ event: 'evLetter' }); await y.put('tg_events', { id: 'evLetter', matter: REPAIR, title: 'Ответить Педро', what: 'mail', state: 'open', created_at: T, updated_at: T }); await y.draft('draft00000000001', [[PEDRO, 'Педро']]); await y.draft('draft00000000002', [[LUCIA, 'Лусия']]); await y.hold()
  const letters = async () => (await y.plain("SELECT state FROM tg_events WHERE id = 'evLetter'", []))[0].state; await no(y); assert.equal(await letters(), 'open', 'its other letter still waits'); await no(y); assert.deepEqual([await letters(), await stands(y)], ['cancelled', THERE])
})

test('🔒 «Изменить» as lang-2: the card says where to write and keeps «Отправить» beside «Не отправлять»; his words are the new text of this very letter, whatever the head calls its event; the card before is thin, «Изменён по вашим словам», the new words are bold against the old', async () => {
  const w = await writing(); await w.draft('draft00000000001', [[PEDRO, 'Педро']]); await w.hold(); const was = await lettersAt(w.plain, REPAIR), { question: q } = await w.ask(), events = async () => (await w.plain('SELECT COUNT(*) AS n FROM tg_events WHERE matter = ?', [REPAIR]))[0].n, had = await events()
  assert.deepEqual(await w.v(2), { ok: true, label: 'Изменить' }); const { form } = await w.ask(); assert.notEqual(await lettersAt(w.plain, REPAIR), was, 'a talk open on another screen hears of it')
  assert.deepEqual([form.title, form.sub, form.body, form.keys], ['Отправить этот ответ?', 'Напишите внизу, что изменить', ES('10:00'), [{ label: 'Отправить на испанском', press: `act:${q}:0`, main: false }, { label: 'Не отправлять', press: `act:${q}:1` }]]); assert.equal((await w.v(2)).ok, true, 'pressed twice it is one')
  await heard(w.sql, w.dir, { id: 'm1', matter: REPAIR, text: 'Не в десять, а в одиннадцать', now: w.on(), lang: 'ru', live: true })
  await w.work({ events: [{ title: 'Написать Педро про одиннадцать', what: 'mail', action: { goal: 'Ответить про четверг', tool: 'mail', gives: 'none', letter: { to: [PEDRO], subject: 'Re: Reparación', text: ES('11:00'), meaning: RU('11:00') } } }], ask: null, finish: false })
  assert.ok(w.inputs[0].includes(`waits for the person's yes: «${ES('10:00')}»`), 'the head sees the whole text with its lines, not its beginning'); assert.deepEqual(await w.drafts(), [['draft00000000001', 'draft']]); assert.equal(await events(), had, 'no twin of its event')
  const [before, now] = await w.cards(); assert.deepEqual([before.small, now.form.body, now.form.meaning, now.form.was, now.form.keys], [{ title: 'Ответ Педро', line: 'Изменён по вашим словам', sign: '✉️' }, ES('11:00'), RU('11:00'), { body: ES('10:00'), meaning: RU('10:00') }, keysOf(now.question)])
  assert.equal((await answer({ sql: w.sql, dir: w.dir, now: w.on() }, { question: q, v: 0 })).ok, false, 'the old card sends nothing'); assert.equal((await answer({ sql: w.sql, dir: w.dir, now: w.on() }, { question: q, v: 2 })).why, 'answered')
  // changed by the matter itself, not by him: a letter came and the head wrote anew
  await w.plain("UPDATE tg_actions SET input = json_set(input, '$.text', 'Vale') WHERE id = 'draft00000000001'", []); await w.hold(); assert.deepEqual((await w.cards()).map((m) => m.small?.line ?? m.form.was.body), ['Изменён по вашим словам', 'Заменён новым', ES('11:00')])
})

test('his words under the card that are another letter, or no letter, are no new text of it: it stands beside them; asked about again with the very same words, the card is not said to be changed', async () => {
  const w = await writing(), say = async (id, text, events) => { await heard(w.sql, w.dir, { id, matter: REPAIR, text, now: w.on(), lang: 'ru', live: true }); await w.work({ events, ask: null, finish: false }) }; await w.draft('draft00000000001', [[PEDRO, 'Педро']]); await w.hold()
  await say('m1', `И ${LUCIA} напиши`, [{ title: 'Письмо Лусии', what: 'mail', action: { goal: 'Спросить Лусию', tool: 'mail', gives: 'none', letter: { to: [LUCIA], subject: 's', text: 'Hola, Lucía', meaning: 'Здравствуйте, Лусия' } } }])
  const all = await w.plain("SELECT input, state FROM tg_actions WHERE matter = ? AND state = 'draft' ORDER BY created_at, rowid", [REPAIR]); assert.deepEqual(all.map((a) => JSON.parse(a.input).to[0].address), [PEDRO, LUCIA]); const [old, now] = await w.cards()
  assert.deepEqual([now.form.body, now.form.was, now.form.sub.startsWith(`${PEDRO} · Затем: `), /^Вы ответили/.test(old.small.line)], [ES('10:00'), undefined, true, true])
  await say('m2', 'И завтра в девять позвони маме', [{ title: 'Позвонить маме', what: 'call', day: '2026-12-29', at: '09:00', minutes: 10 }]); assert.deepEqual((await w.plain("SELECT title, day FROM tg_events WHERE matter = ? AND state = 'open' ORDER BY rowid", [REPAIR])).filter((e) => e.day).map((e) => [e.title, e.day]), [['Мастер', '2026-12-31'], ['Позвонить маме', '2026-12-29']], 'the visit stayed at its hour')
})

test('as lang-3 the text in his own language is one part and the key says no language; «письмо» stands when one of those it goes to never wrote here; 🔒 every address is seen on the card', async () => {
  const w = await writing(); await w.row(21, { matter: REPAIR, address: 'natalia@casa.example', at: 1798450100 }); await w.draft('draft00000000001', [['natalia@casa.example', 'Наталья']], { text: 'Добрый день, Наталья! Да, в субботу можно.', meaning: '', language: 'ru' }); await w.hold(); const one = await w.ask()
  assert.equal((await w.plain('SELECT text FROM tg_questions WHERE id = ?', [one.question]))[0].text, 'Отправить? natalia@casa.example: «Добрый день, Наталья! Да, в субботу можно.»', 'an empty translation is no words of the bot')
  assert.deepEqual([one.form.title, one.form.heads.goes, one.form.meaning, one.form.keys, one.form.rows[0]], ['Отправить этот ответ?', 'Уйдёт этот ответ', null, keysOf(one.question, ''), { label: 'Кому', value: 'Наталья', href: `/ru/mail/letters/${n(21)}` }]); await w.v(0); assert.equal((await w.ask()).small.title, 'Ответ: Наталья')
  const x = await writing(); await x.draft('draft00000000001', [[PEDRO, 'Педро'], [LUCIA, 'Лусия']]); await x.hold(); const { form } = await x.ask(); assert.deepEqual([form.title, form.heads.goes, form.rows[0], form.sub], ['Отправить это письмо?', 'Уйдёт это письмо, на испанском', { label: 'Кому', value: 'Педро, Лусия', href: null }, `${PEDRO}, ${LUCIA}`])
  // we wrote to her and she was silent; a letter of hers that was taken out of here and one that is only a guess are not of this matter: none of them makes an answer
  const y = await writing(); await y.row(22, { matter: REPAIR, address: LUCIA, mine: 1, at: 1798450200 }); await y.row(23, { matter: REPAIR, address: LUCIA, state: 'no', at: 1798450300 }); await y.row(24, { matter: REPAIR, address: LUCIA, state: 'maybe', at: 1798450400 }); await y.draft('draft00000000001', [[LUCIA, 'Лусия']]); await y.hold(); const silent = (await y.ask()).form; assert.deepEqual([silent.title, silent.rows[0]], ['Отправить это письмо?', { label: 'Кому', value: 'Лусия', href: null }])
  assert.equal((await x.ask('en')).form.title, 'Send this letter?'); await x.v(2); await x.v(1); const { small } = await x.ask(); assert.deepEqual([small.title, /: не отправлять$/.test(small.line), await x.drafts()], ['Письмо двоим: Педро, Лусия', true, [['draft00000000001', 'cancelled']]])
  const to = (...list) => { const { who, rest } = toWhom(list.map(([address, name]) => ({ address, ...(name ? { name } : {}) })), 'ru'); return [who, rest] }; assert.deepEqual([to(['a@x.es']), to(['a@x.es', 'Аня']), to([PEDRO])], [['a@x.es', null], ['Аня', 'a@x.es'], [PEDRO, PEDRO]], 'an address longer than a line of a phone stands whole under the question')
  assert.deepEqual(to(['a@x.es', 'Аня'], ['b@x.es'], ['c@x.es', 'Ян'], ['d@x.es', 'Ия'], ['e@x.es', 'Ева']), ['Аня, b@x.es и ещё 3', 'a@x.es, b@x.es, c@x.es, d@x.es, e@x.es'])
})

test('🔒 one question a text: the next is named under the first, «Затем: Лусия», and is asked when it was answered; the row «План» is its own event, else the next one ahead of the matter, else it is not there', async () => {
  const w = await writing(); await w.draft('draft00000000001', [[PEDRO, 'Педро']]); await w.draft('draft00000000002', [[LUCIA, 'Лусия'], [MARCOS]]); await w.hold(); assert.deepEqual([(await w.cards()).length, (await w.ask()).form.sub], [1, `${PEDRO} · Затем: Лусия, ${MARCOS}`])
  await w.v(0); const [first, second] = await w.cards(); assert.deepEqual([Boolean(first.small), second.form.title, second.form.sub, await w.drafts()], [true, 'Отправить это письмо?', `${LUCIA}, ${MARCOS}`, [['draft00000000001', 'ready'], ['draft00000000002', 'draft']]])
  const plan = async (entries, event = 'evVisit') => {
    const x = await writing({ entries, event }); if (event !== 'evVisit') await x.put('tg_events', { id: event, matter: REPAIR, title: 'Ответить', state: 'open', created_at: T, updated_at: T, ...(entries[1] ? { entry: entries[1].id } : {}) })
    await x.draft('draft00000000001', [[PEDRO, 'Педро']]); await x.hold(); return (await x.ask()).form.rows.slice(1).map((r) => [r.value, r.href])
  }
  const own = { ...VISIT, id: 'own0000001', start: '2027-01-02', time: '12:00' }; assert.deepEqual(await plan([VISIT, own], 'evOwn'), [['Ответить, в субботу', '/ru/tg/plan?day=2027-01-02']], 'its own hour, though the visit is sooner')
  assert.deepEqual([await plan([VISIT], 'evOwn'), await plan([]), await plan([{ ...VISIT, start: '2026-12-01' }]), await plan([{ ...VISIT, enabled: false }]), await plan([{ ...VISIT, check: 1 }])], [[['Мастер, в четверг', '/ru/tg/plan?day=2026-12-31']], [], [], [], []])
  assert.deepEqual([await plan([{ ...VISIT, start: '2026-12-01', repeat: 'weekly' }]), await plan([{ ...VISIT, start: '2027-02-04' }])], [[['Мастер, во вторник', '/ru/tg/plan?day=2026-12-29']], [['Мастер, 4 февр', '/ru/tg/plan?day=2027-02-04']]])
})

test('🔒 a draft written before the whole translation has no card: «перевод» never stands over a short sense; the mail silent about whose box it is — «из вашей почты»', async () => {
  const w = await writing(); await w.draft('draft00000000001', [[PEDRO, 'Педро']], { whole: undefined, meaning: 'Говорю, что четверг подходит' }); await w.hold(); const [q] = await w.plain("SELECT * FROM tg_questions WHERE matter = ? AND kind = 'permit'", [REPAIR])
  assert.deepEqual([await w.cards(), q.text, JSON.parse(q.about)], [[], `Отправить? ${PEDRO}: «Говорю, что четверг подходит»`, { actions: [{ id: 'draft00000000001', hash: hashOf({ to: [{ address: PEDRO, name: 'Педро' }], subject: 'Re: Reparación', text: ES('10:00'), meaning: 'Говорю, что четверг подходит', language: 'es' }) }] }]); assert.equal(await askCard(w.plain, questionRow(q), { lang: 'ru', href: 'ru', zone }), null)
  const x = await writing(); await x.draft('draft00000000001', [[PEDRO, 'Педро']], {}, { result: null }); await x.hold(); assert.equal((await x.ask()).form.from, 'из вашей почты')
})

test('🔒 in the talk that goes on the card comes at once, before «Когда?» and «Сколько это продлится?»; after «Отправить» nobody asks when a letter goes that is on its way', async () => {
  const w = await writing(), kinds = async () => (await w.plain("SELECT kind FROM tg_questions WHERE matter = ? AND state = 'open'", [REPAIR])).map((q) => q.kind); await heard(w.sql, w.dir, { id: 'm1', matter: REPAIR, text: 'Ответь Педро, что в четверг удобно', now: w.on(), lang: 'ru', live: true })
  await w.work({ events: [{ title: 'Письмо Педро', what: 'mail', action: { goal: 'Ответить про четверг', tool: 'mail', gives: 'none', letter: { to: [PEDRO], subject: 'Re', text: ES('10:00'), meaning: RU('10:00') } } }], ask: null, finish: false }); assert.deepEqual([await kinds(), (await w.ask()).form.title], [['permit'], 'Отправить этот ответ?'])
  await w.v(0); const [next] = await w.plain("SELECT kind, text FROM tg_questions WHERE matter = ? AND state = 'open'", [REPAIR]); assert.ok(!next || (next.kind !== 'permit' && !/Письмо Педро/.test(next.text)), JSON.stringify(next))
  // nothing else of the matter waits for an hour: nobody is asked at all while the letters go
  const x = await writing({ entries: [] }); await x.plain("DELETE FROM tg_events WHERE id = 'evVisit'", []); await x.plain('UPDATE tg_nodes SET next_step = NULL WHERE id = ?', [REPAIR]); await heard(x.sql, x.dir, { id: 'm1', matter: REPAIR, text: 'Ответь Педро, что в четверг удобно', now: x.on(), lang: 'ru', live: true })
  await x.work({ events: [{ title: 'Письмо Педро', what: 'mail', action: { goal: 'Ответить про четверг', tool: 'mail', gives: 'none', letter: { to: [PEDRO], subject: 'Re', text: ES('10:00'), meaning: RU('10:00') } } }], ask: null, finish: false }); await x.v(0); assert.deepEqual(await x.plain("SELECT kind, text FROM tg_questions WHERE matter = ? AND state = 'open'", [REPAIR]), [])
})
// ── a letter put inside a visit goes at once, the visit stays at its hour (the core, 27 December 2026, 23:50) ──
const inVisit = (more = {}) => [{ title: 'Мастер', what: 'errand', day: '2026-12-31', at: '10:00', minutes: 60, action: { goal: 'Подтвердить четверг', tool: 'mail', gives: 'none', letter: { to: [PEDRO], subject: 's', text: ES('10:00'), meaning: RU('10:00') } }, ...more }]
async function sending(events, text = 'Напиши Педро, что четверг подходит') {
  const w = await writing(), sent = []
  w.tools.start = async (_t, a) => { sent.push(a); return { ok: true, state: 'running' } }
  await heard(w.sql, w.dir, { id: 'm1', matter: REPAIR, text, now: w.on(), lang: 'ru', live: true }); await w.work({ events, ask: null, finish: false })
  w.yes = async () => { const { question } = await w.ask(), r = await answer({ sql: w.sql, dir: w.dir, now: w.on() }, { question, v: 0 }); await w.work({ events: [], ask: null, finish: false }); return { question, r } }
  w.states = async () => (await w.plain("SELECT state FROM tg_actions WHERE matter = ? AND goal = 'Подтвердить четверг'", [REPAIR])).map((a) => a.state)
  w.visit = async () => (await w.plain("SELECT state, day FROM tg_events WHERE id = 'evVisit'", []))[0]
  w.sent = sent
  return w
}
for (const [name, events] of [['the visit and its hour named with it', inVisit()], ['only the name of the visit', inVisit({ what: null, day: null, at: null, minutes: null })]]) {
  test(`🔒 a letter the head put inside a visit (${name}) goes at once after «Отправить»; the visit is not over with it; a second press sends nothing twice`, async () => {
    const w = await sending(events), { question } = await w.yes()
    assert.deepEqual([w.sent.length, await w.states(), await w.visit()], [1, ['running'], { state: 'open', day: '2026-12-31' }])
    assert.equal((await answer({ sql: w.sql, dir: w.dir, now: w.on() }, { question, v: 0 })).ok, false); await w.work({ events: [], ask: null, finish: false }); assert.equal(w.sent.length, 1)
  })
}
test('🔒 a letter whose own hour the person named waits for that hour', async () => {
  const w = await sending([{ title: 'Написать Педро', what: 'mail', day: '2026-12-31', at: '09:00', minutes: 5, action: inVisit()[0].action }], 'Напиши Педро в четверг утром'); await w.yes()
  assert.deepEqual([w.sent.length, await w.states()], [0, ['ready']])
})
