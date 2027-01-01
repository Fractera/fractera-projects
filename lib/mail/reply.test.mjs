// 1015 part 3, npm run test:mail — a reply that waits for the person's «да»: the card, the yes for the very words, one letter for one yes, two orders at once. A real SQLite in memory and a made-up mail; every sample has its negative.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { ensureChatTables, loadChat } from '../chat/store.mjs'
import { sqlOnFile } from '../projects/store.mjs'
import { addThread, ensureTables } from '../projects/threads.mjs'
import { withDrafts } from '../waits/drafts.mjs'
import { besideLetter, onDay, planRow } from './beside.mjs'
import { drawDraft, sansTongue, tongueIn } from './draft-face.mjs'
import { doOrders, hourSaid, ordersOf } from './orders.mjs'
import { beginReply, lookAfter, pressDraft, wordOfYes } from './reply.mjs'
import { askInBot, askMailTalk } from './talk.mjs'

const Database = createRequire(import.meta.url)('better-sqlite3')
const DAY = '2026-12-26', CARDS = { g1: { id: 'g1', who: 'Фонд Norte', address: 'hola@fondo.example', line: 'Зовут на звонок во вторник', at: 1798200000 }, g2: { id: 'g2', who: 'Марта, хозяйка квартиры', address: 'marta@casa.example', line: 'Спрашивает, когда удобно мастеру', at: 1798200000 } }
const NEAR = [{ line: 'Дело: Инвестиции', kind: 'matter', title: 'Инвестиции', href: '/ru/tg/projects/work/funds/m1' }, { line: 'План: вторник', kind: 'plan', title: 'Звонок, вторник', href: '/ru/tg/plan?day=2026-12-29' }]
/** @param {any} [say] what the mail answers: `ask`, `draft`, `job`, `look` */
async function world(say = {}) {
  const sql = sqlOnFile(new Database(':memory:')), sent = [], asked = [], reminded = []
  await ensureChatTables(sql)
  let t = Date.parse('2026-12-26T14:15:00Z')
  const call = async (method, path, body) => {
    const p = `${method} ${path.split('?')[0]}`
    asked.push({ p, path, body })
    if (p === 'GET /api/mail-threads') return { ok: true, list: new URLSearchParams(path.split('?')[1]).get('ids').split(',').map((id) => CARDS[id]).filter(Boolean) }
    if (p === 'GET /api/mailbox') return { ok: true, box: { address: 'anna.example@gmail.com' } }
    if (p === 'GET /api/mail-day') return { ok: true, waiting: say.left ?? [], more: { waiting: 0 } }
    if (p === 'POST /api/mail-ask') return typeof say.ask === 'function' ? say.ask(body) : say.ask
    if (p === 'POST /api/mail-draft') return say.draft?.(body) ?? { ok: true, card: CARDS[body.id], draft: { to: { name: CARDS[body.id].who, address: CARDS[body.id].address }, subject: 'Re: Llamada', language: 'es', text: `Buenas tardes, ${body.words}. Anna`, meaning: `Добрый день, ${body.words}`, lines: [1, 2] } }
    if (p === 'POST /api/jobs') { sent.push(body); return say.job?.(body, sent.length) ?? { ok: true, state: 'done', result: { sentAt: Math.floor(t / 1000) } } }
    if (p.startsWith('GET /api/jobs/')) return say.look?.(path) ?? { ok: false, error: 'silent' }
    throw new Error(p)
  }
  const io = { sql, call, chat: `mail-${DAY}`, day: DAY, lang: 'ru', base: '/ru/mail', zone: 'UTC', now: () => (t += 1000), beside: async () => NEAR, remind: async (_, l) => { reminded.push(l); return { at: l.when ?? 0, stood: false } }, will: async () => 0, dir: '/nowhere', env: {} }
  const talk = async () => (await loadChat(sql, io.chat, { limit: 50 })).messages
  return { sql, io, sent, asked, reminded, later: (ms) => { t += ms }, talk, last: async () => (await talk()).at(-1), say: (text) => askMailTalk({ ...io, text, person: '1' }), draw: (m) => drawDraft(m.metadata.draft, { lang: 'ru', zone: 'UTC', base: '/ru/mail' }) }
}
const reply = (ids, words, answer = '') => ({ ok: true, kind: 'order', answer, did: [], orders: [{ do: 'reply', ids, words, at: '' }] })

test('screen 11: the card says whose box, to whom, what it belongs to, the text and its meaning; nothing is sent before «да»', async () => {
  const w = await world({ ask: reply(['g1'], 'удобно после 16:00') })
  await w.say('Ответь фонду, что удобно после 16:00')
  const m = await w.last(), { form } = w.draw(m)
  assert.deepEqual([form.from, form.title, form.rows.map((r) => [r.label, r.value, r.href])], ['anna.example@gmail.com', 'Отправить этот ответ?', [['Кому', 'Фонд Norte', '/ru/mail/letters/g1'], ['Дело', 'Инвестиции', NEAR[0].href], ['План', 'Звонок, вторник', NEAR[1].href]]])
  assert.deepEqual([form.body, form.meaning, form.sub, form.keys.map((k) => k.press)], ['Buenas tardes, удобно после 16:00. Anna', 'Добрый день, удобно после 16:00', 'hola@fondo.example', ['send', 'change']])
  assert.equal(w.sent.length, 0)
  assert.deepEqual((await pressDraft(w.io, { id: m.id, press: 'send', hash: 'another' })), { ok: false, error: 'other_text' }, 'a yes for another text sends nothing')
  assert.equal(w.sent.length, 0)
  assert.equal((await pressDraft(w.io, { id: m.id, press: 'send', hash: m.metadata.draft.hash })).state, 'sent')
  assert.deepEqual(w.sent.map((s) => [s.tool, s.input.thread, s.input.to, s.input.text]), [['mail-reply', 'g1', [{ address: 'hola@fondo.example' }], 'Buenas tardes, удобно после 16:00. Anna']])
  const { small } = w.draw(await w.last())
  assert.equal(small.title, 'Ответ ушёл · Фонд Norte'); assert.match(small.line, /^Отправлено 26 дек(?: 2026)?, 14:15:\d\d$/, "the year is said once it is another one")
  assert.deepEqual(await pressDraft(w.io, { id: m.id, press: 'send', hash: m.metadata.draft.hash }), { ok: false, error: 'over' }); assert.equal(w.sent.length, 1)
})
test('two presses at once are one letter', async () => {
  const w = await world({ ask: reply(['g1'], 'да') })
  await w.say('Ответь фонду'); const m = await w.last(), press = () => pressDraft(w.io, { id: m.id, press: 'send', hash: m.metadata.draft.hash })
  assert.deepEqual((await Promise.all([press(), press()])).filter((r) => r.ok).length, 1); assert.equal(w.sent.length, 1)
})
test('«да» in words sends, «да, но в пять» does not; «не надо» takes it away', async () => {
  assert.deepEqual(['да', 'Да!', 'отправь', 'Да, отправляй', 'ок', 'send it', 'да, но в пять', 'не надо', 'Не отправляй', 'нет', 'отмена', 'даша', 'нет, напиши в пять', '👍'].map(wordOfYes), ['yes', 'yes', 'yes', 'yes', 'yes', 'yes', null, 'no', 'no', 'no', 'no', null, null, null])
  const w = await world({ ask: reply(['g1'], 'удобно') })
  await w.say('Ответь фонду'); await w.say('да')
  assert.equal(w.sent.length, 1); assert.equal(w.asked.filter((a) => a.p === 'POST /api/mail-ask').length, 1, 'the mail is not asked what «да» means'); assert.equal((await w.last()).parts[0].text, 'Отправил ✅')
  const n = await world({ ask: reply(['g1'], 'удобно') })
  await n.say('Ответь фонду'); await n.say('не надо')
  const gone = (await n.talk()).find((m) => m.metadata.draft); assert.equal(n.sent.length, 0); assert.equal(n.draw(gone).small.title, 'Ответ не отправлен · Фонд Norte')
})
test('«Изменить»: the next words change that text, the old card is thin, only the new one can be sent', async () => {
  const w = await world({ ask: reply(['g1'], 'удобно') })
  await w.say('Ответь фонду'); const old = await w.last()
  await pressDraft(w.io, { id: old.id, press: 'change' }); assert.equal(w.draw(await w.last()).form.sub, 'Напишите внизу, что изменить')
  await w.say('добавь, что приду с Ильёй')
  const body = w.asked.filter((a) => a.p === 'POST /api/mail-draft').at(-1).body
  assert.deepEqual([body.was, body.words], [old.metadata.draft.text, 'добавь, что приду с Ильёй'])
  assert.deepEqual(await pressDraft(w.io, { id: old.id, press: 'send', hash: old.metadata.draft.hash }), { ok: false, error: 'over' })
  const drafts = (await w.talk()).filter((m) => m.metadata.draft); assert.deepEqual(drafts.map((m) => m.metadata.draft.state), ['changed', 'waits'])
})
// ── in the language of the other side, the drawings lang-1…3 (Roma, 2026-12-26, Telegram 5122; his «Да» of 27 December) ──
const { examples } = JSON.parse(readFileSync(new URL('../engine/mail-examples.json', import.meta.url), 'utf8')), example = (name) => examples.find((e) => e.name === name)
const PEDRO = example('a reply in the language of the other side'), LATER = example('the person changes the reply in their own language'), NATALIA = example('one language on both sides')
const TWO = ['Уйдёт этот ответ, на испанском', 'Только для вас: перевод, он не будет отправлен']
/** A talk where the mail answers by the contract's own examples. `who` — how its card names them. */
const byContract = async (who, answers, words) => {
  CARDS.p1 = { id: 'p1', who, address: answers[0].answerHas.draft.to.address, line: 'Берёт 60 €', at: 1798200000 }
  const w = await world({ ask: reply(['p1'], words), draft: () => ({ ok: true, card: CARDS.p1, ...structuredClone(answers.shift().answerHas) }) }); await w.say(words)
  return w
}
test('lang-1: above what goes, on whose language, under it the translation for the person alone; the key names the language, and the text alone is sent', async () => {
  const w = await byContract('Педро', [PEDRO], 'Ответь, что в четверг удобно'), m = await w.last(), { form } = w.draw(m), { text, meaning } = PEDRO.answerHas.draft
  assert.deepEqual([form.title, [form.heads.goes, form.heads.mine], form.body, form.meaning, form.was, form.keys], ['Отправить этот ответ?', TWO, text, meaning, undefined, [{ label: 'Отправить на испанском', press: 'send', main: true }, { label: 'Изменить', press: 'change' }]])
  await pressDraft(w.io, { id: m.id, press: 'send', hash: m.metadata.draft.hash })
  assert.deepEqual(w.sent.map((s) => s.input), [{ thread: 'p1', to: [{ address: 'pedro@carpinteria-santana.example' }], subject: 'Re: Reparación de una cómoda', text }], 'the translation is never sent')
})
test('lang-2: corrected in their own language, both parts change and remember what stood there; the old card says so in one line', async () => {
  const w = await byContract('Педро', [PEDRO, LATER], 'Ответь, что в четверг удобно'), old = await w.last(), first = PEDRO.answerHas.draft, now = LATER.answerHas.draft
  await pressDraft(w.io, { id: old.id, press: 'change' }); assert.deepEqual(w.draw(await w.last()).form.keys.map((k) => k.label), ['Отправить на испанском', 'Не отправлять'])
  await w.say('Не в десять, а в одиннадцать')
  assert.equal(w.asked.filter((a) => a.p === 'POST /api/mail-draft').at(-1).body.was, first.text, 'the mail corrects the text that goes, not its translation')
  const [thin, card] = (await w.talk()).filter((m) => m.metadata.draft), { small } = w.draw(thin), { form } = w.draw(card)
  assert.deepEqual([small.title, small.line, small.sign, small.href], ['Ответ Педро', 'Изменён по вашим словам', '✉️', null])
  assert.deepEqual([form.body, form.meaning, form.was], [now.text, now.meaning, { body: first.text, meaning: first.meaning }])
  await w.say('да'); assert.deepEqual(w.sent.map((s) => s.input.text), [now.text])
})
test('lang-3: one language on both sides is one part, and the key says «Отправить»; so is a translation nobody needs and a mail that names no language', async () => {
  const w = await byContract('Наталья', [NATALIA], 'Ответь, что можно'), { form } = w.draw(await w.last())
  assert.deepEqual([form.heads.goes, form.body, form.meaning, form.keys[0].label], ['Уйдёт этот ответ', NATALIA.answerHas.draft.text, null, 'Отправить'])
  const d = (more) => { const { form: f } = drawDraft({ state: 'waits', who: 'Педро', to: 'p@x.es', text: 'Hola', ...more }, { lang: 'ru', zone: 'UTC', base: '/ru/mail' }); return [f.heads.goes, f.meaning, f.keys[0].label] }
  assert.deepEqual(d({ text: 'Да', meaning: 'Да, можно', language: 'ru' }), ['Уйдёт этот ответ', null, 'Отправить'], 'nothing is translated into the language it is in')
  assert.deepEqual([d({ meaning: 'Привет' }), d({ meaning: 'Привет', language: 'xx' })], Array(2).fill(['Уйдёт этот ответ', 'Привет', 'Отправить']), 'a language nobody named is not guessed')
  const old = await world({ ask: reply(['g1'], 'удобно'), draft: (b) => ({ ok: true, card: CARDS.g1, draft: { to: { name: 'x', address: 'x@x.es' }, subject: 's', text: b.words, meaning: 'м', language: '<b>es</b>' } }) }); await old.say('Ответь фонду'); assert.equal((await old.last()).metadata.draft.language, null)
})
test('the language in words, in both of ours; a name that declines stands after a colon', () => {
  assert.deepEqual(['es', 'de', 'gsw', 'he', 'af', 'hi', 'und', 'mul', 'xx', '', null, 'EN!'].map((c) => tongueIn(c, 'ru')), ['на испанском', 'на немецком', 'на швейцарском немецком', 'на иврите', 'на африкаансе', 'на хинди', null, null, null, null, null, null])
  assert.deepEqual(['es', 'ru', 'und'].map((c) => tongueIn(c, 'en')), ['in Spanish', 'in Russian', null])
  // two words, a noun after its adjective, a name with brackets: it is said as it is and searched for as it is
  assert.deepEqual(['nb', 'nn', 'nr', 'sh'].map((c) => tongueIn(c, 'ru')), ['на норвежском букмоле', 'на нюнорске', 'на южном ндебеле', 'на сербском (латиница)']); assert.deepEqual(['отправь на сербском (латиница)', 'Да, на сербском (латиница), отправь', 'отправь на сербском'].map((t) => sansTongue(t, tongueIn('sh', 'ru'))), ['отправь', 'Да,, отправь', 'отправь на сербском'])
  const thin = (who, lang = 'ru') => drawDraft({ state: 'changed', who, to: 'x@x.es', thread: 't' }, { lang, zone: 'UTC', base: '/ru/mail' }).small.title
  assert.deepEqual([...['Басилио', 'Pedro Santana', '', 'Наталья', 'Педро Сантана', 'Фонд Norte', '«Мебель Юг»'].map((who) => thin(who)), thin('Наталья', 'en')], ['Ответ Басилио', 'Ответ Pedro Santana', 'Ответ x@x.es', 'Ответ: Наталья', 'Ответ: Педро Сантана', 'Ответ: Фонд Norte', 'Ответ: «Мебель Юг»', 'The answer to Наталья'])
})
test('«отправь на испанском» is the key said aloud; another language is another text', async () => {
  const one = async (words, answers = [PEDRO, LATER]) => { const w = await byContract('Педро', answers, 'Ответь, что в четверг удобно'); await w.say(words); return w.sent.length }
  assert.deepEqual([await one('Отправь на испанском'), await one('да, отправляй на испанском!'), await one('отправь на английском'), await one('отправь на испанском, но в пять'), await one('отправь на испанском', [NATALIA, NATALIA])], [1, 1, 0, 0, 0])
})
test('while it goes the card keeps its two parts; one that may have gone does not say «уйдёт»', () => {
  const of = (state) => drawDraft({ state, who: 'Педро', to: 'p@x.es', text: 'Hola', meaning: 'Привет', language: 'es' }, { lang: 'ru', zone: 'UTC', base: '/ru/mail' }).form
  assert.deepEqual([of('going').heads.goes, of('going').body, of('going').keys], [TWO[0], 'Hola', []]); assert.deepEqual([of('maybe').heads, of('maybe').body, of('maybe').meaning], [undefined, '«Hola»', 'Привет'])
})
test('the mail asks one more thing: the next words go together with the first ones', async () => {
  let n = 0
  const w = await world({ ask: reply(['g2'], 'отвечу'), draft: () => (n++ ? undefined : { ok: true, card: CARDS.g2, ask: 'В какой день удобно мастеру?', draft: null }) })
  await w.say('Ответь Марте'); const q = await w.last()
  assert.equal(q.parts[0].text, 'В какой день удобно мастеру?'); assert.deepEqual(w.draw(q), {}, 'it stands as plain words')
  await w.say('в среду'); assert.equal(w.asked.filter((a) => a.p === 'POST /api/mail-draft').at(-1).body.words, 'отвечу\nв среду')
})
test('screen 13: two wait — they choose; «Обоим» is two letters, one question at a time', async () => {
  const w = await world({ ask: reply(['g1', 'g2'], 'согласна', 'Согласия ждут двое.') })
  await w.say('Скажи, что я согласна'); const m = await w.last(), { form } = w.draw(m)
  assert.deepEqual([form.title, form.sub, form.keys.map((k) => [k.label, k.press])], ['Кому ответить?', 'Согласия ждут двое.', [['Фонд Norte: Зовут на звонок во вторник', 'to:g1'], ['Марта: Спрашивает, когда удобно мастеру', 'to:g2'], ['Обоим', 'to:all']]])
  assert.equal(w.asked.some((a) => a.p === 'POST /api/mail-draft'), false, 'nobody is guessed')
  await pressDraft(w.io, { id: m.id, press: 'to:all' })
  const one = await w.last(); assert.deepEqual([w.draw(one).form.rows[0].value, w.draw(one).form.sub], ['Фонд Norte', 'hola@fondo.example · Затем: Марта'])
  await pressDraft(w.io, { id: one.id, press: 'send', hash: one.metadata.draft.hash })
  const two = await w.last(); assert.deepEqual([w.draw(two).form.rows[0].value, w.sent.length], ['Марта', 1])
  await w.say('отправь'); assert.deepEqual(w.sent.map((s) => s.input.thread), ['g1', 'g2'])
  assert.deepEqual(await pressDraft(w.io, { id: m.id, press: 'to:g9' }), { ok: false, error: 'over' })
})
test('screen 14: a reminder at the hour they said and the rest closed, in one message', async () => {
  const ask = { ok: true, kind: 'order', answer: '', did: Array.from({ length: 16 }, (_, i) => ({ id: `k${i}`, state: 'know' })), orders: [{ do: 'remind', ids: ['g2'], words: 'в семь', at: '2026-12-26T19:00' }] }
  const w = await world({ ask, left: [CARDS.g2] }); await w.say('Марте отвечу сама, напомни в семь. Остальное не важно')
  assert.equal((await w.last()).parts[0].text, 'Напомню сегодня в 19:00. Остальные 16 писем закрыл, почта за сегодня разобрана ✅'); assert.equal(w.reminded[0].when, Date.parse('2026-12-26T19:00:00Z'))
  const o = await world({ ask, left: [CARDS.g2, CARDS.g1] }); await o.say('То же'); assert.equal((await o.last()).parts[0].text, 'Напомню сегодня в 19:00. Остальные 16 писем закрыл.', 'somebody still waits: the day is not sorted')
  assert.equal(hourSaid('2026-12-26T19:00', { zone: 'Atlantic/Canary', now: 0 }), Date.parse('2026-12-26T19:00:00Z')); assert.equal(hourSaid('2026-12-26T10:00', { zone: 'UTC', now: Date.parse('2026-12-26T14:00:00Z') }), null); assert.equal(hourSaid('', { zone: 'UTC', now: 0 }), null)
})
test('🔒 what may have gone is never sent again by itself: a silence is asked about, a refusal is a new round, «maybe» waits for their eyes', async () => {
  let job = { ok: false, error: 'silent' }
  const w = await world({ ask: reply(['g1'], 'да'), job: () => ({ ok: false, error: 'silent' }), look: () => job })
  await w.say('Ответь фонду'); const m = await w.last(); await pressDraft(w.io, { id: m.id, press: 'send', hash: m.metadata.draft.hash })
  assert.equal(w.draw(await w.last()).form.title, 'Отправляю ответ…'); assert.deepEqual(w.draw(await w.last()).form.keys, [])
  w.later(6000); assert.equal(await lookAfter(w.io), 1, 'still silent, still on its way')
  job = { ok: true, state: 'done', result: { sentAt: null, why: 'Связь прервалась, посмотрите «Отправленные»' } }; assert.equal(await lookAfter(w.io), 0)
  assert.equal(w.draw(await w.last()).form.note, 'Связь прервалась, посмотрите «Отправленные»'); assert.deepEqual(w.draw(await w.last()).form.keys.map((k) => k.press), ['went', 'notwent']); assert.equal(w.sent.length, 1)
  await pressDraft(w.io, { id: m.id, press: 'notwent' }); const d = (await w.last()).metadata.draft; assert.equal(d.state, 'waits')
  await pressDraft(w.io, { id: m.id, press: 'send', hash: d.hash }); assert.deepEqual(w.sent.map((s) => s.key), [`${m.id}-0`, `${m.id}-1`])
})
test('the password is gone: the draft is whole, says why, leads to the password, and the next «да» is a new round; a door that never took it — the same key', async () => {
  const w = await world({ ask: reply(['g1'], 'да'), job: (_, n) => (n === 1 ? { ok: true, state: 'failed', why: 'Google не принял пароль', needs: 'box' } : undefined) })
  await w.say('Ответь фонду'); const m = await w.last(); await pressDraft(w.io, { id: m.id, press: 'send', hash: m.metadata.draft.hash })
  const { form } = w.draw(await w.last()); assert.equal(form.note, 'Google не принял пароль.'); assert.equal(form.keys[0].href, '/ru/mail/connect'); assert.equal(form.keys.filter((k) => k.main).length, 1, 'one thing leads'); assert.equal(form.body, 'Buenas tardes, да. Anna')
  await w.say('да'); assert.deepEqual(w.sent.map((s) => s.key), [`${m.id}-0`, `${m.id}-1`])
  const n = await world({ ask: reply(['g1'], 'да'), job: () => ({ ok: false, error: 'silent' }), look: () => ({ ok: false, error: 'no_job' }) })
  await n.say('Ответь фонду'); const a = await n.last(); await pressDraft(n.io, { id: a.id, press: 'send', hash: a.metadata.draft.hash }); n.later(6000); await lookAfter(n.io); await n.say('да')
  assert.deepEqual(n.sent.map((s) => s.key), [`${a.id}-0`, `${a.id}-0`])
})
test('a mail of an older version answers without `orders`: read as before; a refusal of a draft says why and leaves nothing to send', async () => {
  assert.equal(ordersOf({ ok: true, kind: 'order', order: { do: 'reply', id: 'g1' } }), null); assert.equal(ordersOf({ ok: true, orders: [] }), null)
  const w = await world({ ask: reply(['g1'], 'да'), draft: () => ({ ok: false, error: 'nobody_reads', why: 'на этот адрес никто не ответит' }) }); await w.say('Ответь'); const m = await w.last()
  assert.equal(m.parts[0].text, 'На этот адрес никто не ответит.'); assert.equal(m.metadata.draft, undefined)
})
test('the common chat: the reply is made in the mail of the day, the bot says it is ready and leads there; it waits among «Ждут вас» in place of its letter', async () => {
  const w = await world({ ask: reply(['g1'], 'удобно') }), said = await askInBot({ call: w.io.call, text: 'Ответь фонду, что удобно', lang: 'ru', base: '/ru/mail', zone: 'UTC', orders: (r, asked) => doOrders(w.io, r, asked) })
  assert.deepEqual([said.text, said.quote, said.buttons], ['Ответ готов: Фонд Norte. Отправлю после вашего «да».', 'Добрый день, удобно', [{ text: 'Посмотреть и отправить', href: '/ru/mail?side=chat' }]]); assert.equal(w.sent.length, 0)
  const waits = await withDrafts(w.sql, { letters: [CARDS.g1, CARDS.g2], more: 0 }); assert.deepEqual(waits.letters.map((l) => [l.id, l.draft]), [['g1', DAY], ['g2', undefined]])
  assert.deepEqual((await withDrafts(w.sql, { letters: [], more: 0 })).letters.map((l) => [l.id, l.who, l.draft]), [['g1', 'Фонд Norte', DAY]]); assert.equal((await withDrafts(w.sql, { letters: null, more: 0 })).letters, null)
  await w.say('да'); assert.equal((await withDrafts(w.sql, { letters: [], more: 0 })).letters.length, 0)
})
test('the common chat: a matter alone goes to the planner by its name, a reminder is set here once and is no order any more', async () => {
  const run = async (orders, more = {}) => { const w = await world({ ask: { ok: true, kind: 'order', answer: '', did: [], order: null, orders, ...more } }); return [await askInBot({ call: w.io.call, text: 'сделай', lang: 'ru', base: '/ru/mail', zone: 'UTC', orders: (r, asked) => doOrders(w.io, r, asked) }), w] }
  const [m, a] = await run([{ do: 'matter', ids: ['g1'], words: 'сделай дело', at: '' }]); assert.equal(m.order, 'matter'); assert.equal((await a.talk()).length, 0)
  const [r, b] = await run([{ do: 'remind', ids: ['g2'], words: 'в семь', at: '2026-12-26T19:00' }]); assert.deepEqual([r.order, r.text, b.reminded.length], [undefined, 'Напомню сегодня в 19:00.', 1])
})
test('the door refuses a sending with its `reason`: said to the person, nothing went, the next «да» is a new round', async () => {
  const w = await world({ ask: reply(['g1'], 'да'), job: (_, n) => (n === 1 ? { ok: false, error: 'not_in_thread', reason: 'этого адреса нет в переписке' } : undefined) }); await w.say('Ответь фонду'); await w.say('да')
  assert.equal(w.draw((await w.talk()).find((m) => m.metadata.draft)).form.note, 'Этого адреса нет в переписке.')
})
test('the row «План»: the day is never cut, a long name is', () => {
  assert.deepEqual([planRow('Мастер', 'в четверг', 'чт'), planRow('Барбекю у Серёжи', 'в субботу', 'сб'), planRow('Встреча с нотариусом Ruiz', 'в понедельник', 'пн')], ['Мастер, в четверг', 'Барбекю у Серёжи, сб', 'Встреча с нотари…, пн'])
  const on = (at, how = {}) => onDay(Date.parse(at), { lang: 'ru', zone: 'Atlantic/Canary', ...how })
  assert.deepEqual([on('2026-12-31T23:30:00Z', { lang: 'en', zone: 'Asia/Tokyo' }), on('2026-12-31T02:00:00Z', { lang: 'en', zone: 'America/New_York' }), on('2026-12-31T12:00:00Z', { lang: 'en' })], ['Friday', 'Wednesday', 'Thursday'], 'the English day is the day of his clock, not of Greenwich')
  assert.deepEqual([on('2027-01-07T10:00:00Z'), on('2026-12-29T10:00:00Z'), on('2027-01-03T10:00:00Z'), on('2027-01-08T00:30:00Z', { zone: 'America/New_York' }), on('2027-01-07T10:00:00Z', { lang: 'en' })], ['в четверг', 'во вторник', 'в воскресенье', 'в четверг', 'Thursday'], 'the day is the one of the person\'s own clock')
})
test('what goes beside a letter: the open matters and the days ahead; a reminder of a letter and a closed matter do not', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'beside-')), sql = sqlOnFile(new Database(':memory:')); mkdirSync(join(dir, 'data'))
  await ensureTables(sql); const now = Date.now(), day = new Date(now + 2 * 86_400_000).toISOString().slice(0, 10), entry = (id, name, event) => ({ id, name, event, start: day, time: '16:00', tz: 'UTC', repeat: 'once', enabled: true })
  await addThread(sql, { project: 'work/funds', title: 'Инвестиции', text: 'x', at: Math.floor(now / 1000) }); const gone = await addThread(sql, { project: 'work/funds', title: 'Старое', text: 'x', at: Math.floor(now / 1000) }); await sql("UPDATE tg_nodes SET state = 'done' WHERE id = ?", [gone.id])
  writeFileSync(join(dir, 'data', 'cron.json'), JSON.stringify({ schedules: [entry('call', 'Звонок', 'node-notice'), entry('mail-g2', 'Марта: спрашивает', 'mail-reminder')] }))
  const near = await besideLetter(sql, { lang: 'ru', zone: 'UTC', now, dir }); rmSync(dir, { recursive: true, force: true })
  assert.deepEqual(near.map((n) => [n.kind, n.title.split(',')[0]]), [['matter', 'Инвестиции'], ['plan', 'Звонок']]); assert.equal(near[1].href, `/ru/tg/plan?day=${day}`); assert.match(near[1].title, /^Звонок, (?:в|во) \p{L}+$/u)
})
test('🔒 a letter with a key or a code in it gets no answer here: the mail is asked for no draft, the page\'s key begins none; the words say where it is answered, and the next reply they asked for comes', async () => {
  CARDS.gk = { id: 'gk', letter: 'gk9', kind: 'access', who: 'Banco Norte', address: 'avisos@banconorte.example', line: 'Данные для входа', at: 1798200000 }
  try {
    const w = await world({ ask: { ...reply(['gk'], 'да'), orders: [{ do: 'reply', ids: ['gk'], words: 'да', at: '' }, { do: 'reply', ids: ['g1'], words: 'во вторник', at: '' }] } }); await w.say('Ответь банку «да», а фонду «во вторник»')
    assert.deepEqual(w.asked.filter((a) => a.p === 'POST /api/mail-draft').map((a) => a.body.id), ['g1']); const [shut, next] = (await w.talk()).slice(-2)
    assert.match(shut.parts[0].text, /данные для входа/); assert.equal(shut.parts[1].data.rows[0][0].href, '/ru/mail/letters/gk9'); assert.deepEqual([next.metadata.draft.state, next.metadata.draft.letter], ['waits', 'g1'])
    assert.deepEqual(await beginReply(w.io, 'gk'), { ok: false, error: 'closed' }); assert.deepEqual(await beginReply(w.io, 'g1'), { ok: true })
  } finally { delete CARDS.gk }
})
test('the card of a reply leads by the name of the newest letter, and the letter goes to the talk', async () => {
  const had = CARDS.g1; CARDS.g1 = { ...had, letter: 'g1-9' }
  try { const w = await world({ ask: reply(['g1'], 'да') }); await w.say('Ответь фонду'); const m = await w.last(); assert.equal(w.draw(m).form.rows[0].href, '/ru/mail/letters/g1-9'); await pressDraft(w.io, { id: m.id, press: 'send', hash: m.metadata.draft.hash }); assert.equal(w.sent[0].input.thread, 'g1') } finally { CARDS.g1 = had }
})
