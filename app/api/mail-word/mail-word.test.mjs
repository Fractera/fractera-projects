// npm run test:mail-word — the door by which the mail says that there is something to tell the person (core step 1015, part 2): who may call, what a body must be, what is dropped, what a silent Telegram answers.
import assert from 'node:assert/strict'
import test from 'node:test'
import { example } from '../../../lib/engine/mail-bench.mjs'
import { handle, wordOfMail } from './mail-word.mjs'

const HOST = { id: 'g110', who: 'Hosting', address: 'billing@hosting.example', line: 'The payment failed', state: 'act', term: '2026-12-28', at: 1798355700, proven: true, links: true }
const DIGEST = { kind: 'digest', day: '2026-12-27', waiting: [HOST], waitingAll: 3, due: [], rest: 41, closed: [{ name: 'My bank', count: 2 }, { name: '' }], urgent: ['g110', '../x'] }

test('the door hears the mail alone: a neighbour with a good key is refused, a broken body too; what is no field of ours is dropped', async () => {
  const said = [], io = { mail: async () => 'cyj9t', say: async (w) => { said.push(w); return { said: true } } }, ask = (b, caller) => handle(b, caller, io)
  assert.deepEqual(await ask(DIGEST, { kind: 'element', id: 'cyj9t' }), { status: 200, body: { ok: true, said: true } }); assert.equal((await ask(DIGEST, { kind: 'node' })).status, 200)
  assert.deepEqual([(await ask(DIGEST, { kind: 'element', id: 'evil1' })).status, (await ask(DIGEST, null)).status, (await handle(DIGEST, { kind: 'element', id: 'evil1' }, { ...io, mail: async () => null })).status], [403, 401, 403]); assert.equal(said.length, 2)
  for (const b of [null, {}, { kind: 'digest', day: 'завтра' }, { kind: 'urgent', letters: [] }, { kind: 'urgent', letters: [{ id: '../x', at: 1 }] }, { kind: 'say', text: 'hello' }]) assert.equal((await ask(b, { kind: 'node' })).status, 422)
  const w = wordOfMail({ kind: 'urgent', letters: [{ ...HOST, text: 'the whole letter', href: 'https://evil.example', proven: 'yes' }] }); assert.deepEqual([w.letters[0].text, w.letters[0].href, w.letters[0].proven], [undefined, undefined, undefined])
  assert.deepEqual(await handle(DIGEST, { kind: 'node' }, { say: async () => ({ silent: 'telegram: 502' }) }), { status: 503, body: { ok: false, error: 'silent', reason: 'Telegram did not take it: call again at the next look' } })
})
test('a digest is taken as it may be said: at most five who wait, three that are due, three closed by the name the person gave them', () => {
  const w = wordOfMail({ ...DIGEST, waiting: Array.from({ length: 9 }, (_, i) => ({ ...HOST, id: `g${i}` })), waitingAll: 2, due: Array.from({ length: 9 }, () => HOST) })
  assert.deepEqual([w.waiting.length, w.waitingAll, w.due.length, w.closed, w.urgent], [5, 5, 3, [{ name: 'My bank', count: 2 }], ['g110']])
})
test('a group of letters: its rule by a known colour, how many are unread; without a rule or an hour it is refused', () => {
  const G = { kind: 'group', rule: { id: 'asked', name: 'Work', color: 'red' }, unread: 5, last: HOST, at: 1798355700 }, w = wordOfMail(G)
  assert.deepEqual([w.rule, w.unread, w.last.id], [G.rule, 5, 'g110']); assert.equal(wordOfMail({ ...G, rule: { ...G.rule, color: 'url(evil)' } }).rule.color, 'grey')
  assert.equal(wordOfMail({ ...G, unread: 0, at: undefined, readAt: 1798355800 }).readAt, 1798355800)
  for (const b of [{ ...G, rule: null }, { ...G, rule: { id: '../x', name: 'Work' } }, { ...G, at: undefined }]) assert.equal(wordOfMail(b), null)
})
test('the mailings: their phrase passes with the group and with the digest, a count of nothing does not', () => {
  const G = { kind: 'group', rule: { id: 'offers', name: 'Offers', color: 'grey' }, unread: 12, last: null, at: 1798355700 }
  assert.equal(wordOfMail({ ...G, phrase: ' Nothing  urgent ' }).phrase, 'Nothing urgent'); assert.ok(!('phrase' in wordOfMail(G))); assert.ok(!('phrase' in wordOfMail({ ...G, phrase: { a: 1 } })))
  assert.deepEqual(wordOfMail({ ...DIGEST, offers: { unread: 12, phrase: 'Two sales' } }).offers, { unread: 12, phrase: 'Two sales' })
  for (const offers of [undefined, null, 'x', { unread: 0, phrase: 'x' }, { unread: -1 }]) assert.ok(!('offers' in wordOfMail({ ...DIGEST, offers })))
})
test('by the contract: the letters behind a count pass with it, a card says the gist of its record and the name of its letter; what is no name of a letter is dropped', async () => {
  const D = example('a digest that says whose letters it counts'), G = example('a group of a rule'), d = wordOfMail(D.body), g = wordOfMail(G.body)
  assert.deepEqual([d.counted, g.counted], [D.body.counted, G.body.counted]); assert.deepEqual(d.waiting.map((c) => [c.id, c.letter, c.line, 'closed' in c, 'record' in c]), D.body.waiting.map((c) => [c.id, c.letter, c.record.gist, false, false]))
  assert.deepEqual(wordOfMail({ ...D.body, counted: { rest: ['../x', 7, D.body.counted.rest[0]], other: ['k7m2qa-1'], waitingAll: 'x' } }).counted, { rest: [D.body.counted.rest[0]] }); assert.ok(!('counted' in wordOfMail(DIGEST)))
  for (const e of [D, G]) assert.deepEqual(await handle(e.body, { kind: 'node' }, { say: async () => ({ said: true }) }), { status: 200, body: e.answer })
})
test('🔒 a letter with a key or a code in it is closed in every word: the mail\'s own line and nothing of its record', () => {
  const shut = example('the day with closed letters').answerHas.waiting[1], c = wordOfMail({ kind: 'urgent', letters: [shut] }).letters[0]
  assert.deepEqual([c.closed, c.line, c.who, c.letter], [true, 'Данные для входа. В письме есть ещё срок или вопрос', 'Teatro Sur', shut.letter]); assert.equal(wordOfMail({ ...example('a group of a rule').body, last: shut }).last.closed, true)
})
