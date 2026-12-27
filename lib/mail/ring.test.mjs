// 1015, 13c, npm run test:mail — ONE LETTER RINGS ONCE. The urgent word of the mail and the line of the letter's own matter are two roads to the same phone: in either order, and in the same minute, exactly one message goes to the bot. The real
// door's act (`hearWord`), the real act of `here` and the real loop over one base; Telegram is a stand-in that may be held in the air or fall silent. Taken out, the check gives two: `mut2.py` spoils it.
import assert from 'node:assert/strict'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { getMessage } from '../chat/store.mjs'
import { work } from '../engine/loop.mjs'
import { letter, mailWorld, n, NOW } from '../engine/mail-bench.mjs'
import { here } from '../engine/mail-in.mjs'
import { sendWithButtons } from '../projects/telegram.mjs'
import { digestId, hearWord, urgentId } from './say.mjs'

const SITE = 'hosting1abcdef01' // the id of a matter as the store makes it: the loop reads no other
const HOST = { address: 'billing@hosting.example', name: 'Хостинг', proven: true }, minute = (k = 0) => new Date(NOW.getTime() + k * 60_000)
/** A letter of the host in its talk, which stands in a matter; the word of the mail about it. */
const one = (k, more = {}) => letter(n(k), { thread: n(9), from: HOST, who: 'Хостинг', gist: `Оплата не прошла ${k}`, text: `Хостинг. Оплата не прошла ${k}.`, urgent: true, at: 1798470000 + k, ...more })
const card = (k) => ({ id: n(9), letter: n(k), who: 'Хостинг', address: HOST.address, line: `Оплата не прошла ${k}`, state: 'act', term: null, amount: null, at: 1798470000 + k, proven: true }), urgent = (...k) => ({ kind: 'urgent', letters: k.map(card) })

/** One base, one bot. `tg.hold` — its next answer waits for `tg.go()`; `tg.off` — it takes nothing. */
async function bench(run) {
  const w = await mailWorld(), data = join(w.dir, 'svc'), ch = join(data, 'channel', 'telegram'), tg = { sent: [], off: false, hold: false, go: () => {} }
  mkdirSync(ch, { recursive: true }); writeFileSync(join(ch, '.env'), 'TELEGRAM_BOT_TOKEN=1:abc\n'); writeFileSync(join(ch, 'access.json'), '{"allowFrom":["42"]}'); writeFileSync(join(ch, 'person.json'), '{"lang":"ru"}'); writeFileSync(join(ch, 'zone.json'), '{"tz":"Atlantic/Canary"}'); writeFileSync(join(data, 'domain.json'), '{"url":"https://hq.example.com"}')
  const env = { SERVICE_DATA_DIR: data, NEXT_PUBLIC_SUPPORTED_LANGUAGES: 'ru,en' }
  const fetchImpl = async (_url, init) => {
    const { text } = JSON.parse(init.body), ok = !tg.off
    if (tg.hold) { tg.hold = false; await new Promise((r) => { tg.go = r; tg.inAir?.() }) }
    if (ok) tg.sent.push(text)
    return { status: ok ? 200 : 502, json: async () => (ok ? { ok: true, result: { message_id: 100 + tg.sent.length } } : { ok: false, description: 'Bad Gateway' }) }
  }
  await w.matter(SITE, 'Сайт на хостинге', 1798447000); await w.row(9, { thread: n(9), matter: SITE, address: HOST.address })
  /** Until the next message is in the air. */
  const inAir = () => new Promise((r) => { tg.hold = true; tg.inAir = r })
  const came = (list, k = 0) => here(w.sql, w.dir, list, { lang: 'ru', now: minute(k) }), says = (word, k = 0) => hearWord({ sql: w.sql, env, now: minute(k).getTime(), fetchImpl }, word)
  const turn = (k = 0) => work(w.sql, w.dir, { lang: 'ru', clock: () => minute(k), run: async () => ({ ok: true }), think: async () => ({ ok: false, byRun: true }), say: (lines) => sendWithButtons(env, { chat: '42', text: lines.map((l) => l.q.text).join('\n'), buttons: [{ label: 'x', href: '/ru/tg' }] }, fetchImpl) })
  const news = async () => (await w.plain("SELECT state FROM tg_questions WHERE kind = 'news' ORDER BY rowid", [])).map((r) => r.state), lines = async () => (await w.plain("SELECT text FROM tg_thread_events WHERE thread = ? AND kind = 'letter' ORDER BY at", [SITE])).map((r) => r.text)
  try { await run({ w, tg, came, says, turn, news, lines, inAir }) } finally { rmSync(w.dir, { recursive: true, force: true }) }
}

test('the matter first, then the word of the mail: one message', () => bench(async (b) => {
  await b.came([one(10)]); await b.turn(); assert.deepEqual(await b.says(urgent(10)), { said: false, why: 'already' }); await b.turn(1)
  assert.deepEqual([b.tg.sent, await b.news()], [['✉️ Хостинг: Оплата не прошла 10'], ['said']])
}))
test('the word of the mail first, then the matter: one message, the line stands in the history, the card of the mail is as it was said', () => bench(async (b) => {
  await b.came([one(10)]); assert.deepEqual(await b.says(urgent(10)), { said: true }); const card0 = await getMessage(b.w.sql, urgentId(card(10)))
  await b.turn(); await b.turn(1); assert.equal(b.tg.sent.length, 1); assert.match(b.tg.sent[0], /Срочно из почты/)
  assert.deepEqual([await b.news(), await b.lines()], [['gone'], ['Хостинг. Оплата не прошла 10.']]); assert.deepEqual(await getMessage(b.w.sql, urgentId(card(10))), card0)
  // the word came before the matter had heard of the letter at all
  assert.deepEqual(await b.says(urgent(11), 2), { said: true }); await b.came([one(11)], 2); await b.turn(2); assert.deepEqual([b.tg.sent.length, (await b.lines()).length], [2, 2])
}))
test('both in the same minute, one of them in the air: one message, whoever began', async () => {
  await bench(async (b) => { await b.came([one(10)]); const air = b.inAir(), word = b.says(urgent(10)); await air; await b.turn(); b.tg.go(); assert.deepEqual(await word, { said: true }); await b.turn(1); assert.equal(b.tg.sent.length, 1); assert.match(b.tg.sent[0], /Срочно из почты/) })
  await bench(async (b) => { await b.came([one(10)]); const air = b.inAir(), turn = b.turn(); await air; assert.deepEqual(await b.says(urgent(10)), { said: false, why: 'already' }); b.tg.go(); await turn; assert.deepEqual([b.tg.sent, await b.news()], [['✉️ Хостинг: Оплата не прошла 10'], ['said']]) })
})
test('Telegram took nothing: the letter is free again, and whoever comes next rings once', async () => {
  await bench(async (b) => { await b.came([one(10)]); b.tg.off = true; assert.match((await b.says(urgent(10))).silent, /^telegram:/); b.tg.off = false; await b.turn(); assert.deepEqual(await b.says(urgent(10), 1), { said: false, why: 'already' }); assert.deepEqual(b.tg.sent, ['✉️ Хостинг: Оплата не прошла 10']) })
  await bench(async (b) => { await b.came([one(10)]); b.tg.off = true; await b.turn(); assert.deepEqual(await b.news(), ['news']); b.tg.off = false; assert.deepEqual(await b.says(urgent(10)), { said: true }); await b.turn(1); await b.turn(2); assert.deepEqual([b.tg.sent.length, await b.news()], [1, ['gone']]) })
})
test('only the letter that was told is taken out of a message; a letter that is not urgent rings by its matter as ever', () => bench(async (b) => {
  await b.came([one(10), one(11, { urgent: false })]); await b.says(urgent(10)); await b.turn(); assert.deepEqual(b.tg.sent.slice(1), ['✉️ Хостинг: Оплата не прошла 11'])
}))
test('a letter of the night told as urgent by the digest: its matter is silent in the morning; told by the matter, the digest does not call it urgent once more', async () => {
  const day = (id) => ({ kind: 'digest', day: '2026-12-28', waiting: [card(10)], due: [], waitingAll: 1, rest: 0, closed: [], urgent: [id] })
  await bench(async (b) => { await b.came([one(10)]); assert.deepEqual(await b.says(day(n(9))), { said: true }); await b.turn(); assert.equal(b.tg.sent.length, 1); assert.match(b.tg.sent[0], /🔴 Срочно:/); assert.deepEqual((await getMessage(b.w.sql, digestId('2026-12-28'))).metadata.mail.urgent, [urgentId(card(10))]) })
  await bench(async (b) => { await b.came([one(10)]); const air = b.inAir(), turn = b.turn(); await air; await b.says(day(n(9))); b.tg.go(); await turn; assert.equal(b.tg.sent.filter((t) => t.includes('🔴')).length, 0) })
  await bench(async (b) => { await b.came([one(10)]); b.tg.off = true; assert.match((await b.says(day(n(9)))).silent, /^telegram:/); b.tg.off = false; await b.turn(); assert.deepEqual(b.tg.sent, ['✉️ Хостинг: Оплата не прошла 10'], 'the digest was not taken: the letter is free') })
})
