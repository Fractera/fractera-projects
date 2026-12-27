// The letters of a matter in its own talk (core step 1015, the drawings 1a and 1c): the card of a letter that came, the question where it goes, the thin line after the answer; each page of a talk holds its own letters, and a closed one has no words.
// And in its history (the drawing 1b): every letter of the matter is a step with its own keys.
//   node lib/engine/letter-cards.test.mjs
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { ensureChatTables, saveMessage } from '../chat/store.mjs'
import { answer } from './answer.mjs'
import { questionRow } from './hand.mjs'
import { askCard, cardOf, drawLetters, letterSteps, lettersAt, piecesOf, saidOf } from './letter-cards.mjs'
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
