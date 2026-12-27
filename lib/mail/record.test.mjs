// npm run test:mail — the one checker of a letter and of a card (record.mjs; core step 1015, part 2), by the examples of the contract: what a card says of its newest letter, the name a link bears, and that a letter with a key or a code in it
// is closed by any sign of it. Every sample has its negative.
import assert from 'node:assert/strict'
import test from 'node:test'
import { example } from '../engine/mail-bench.mjs'
import { gmailOf, readCard, soundRecord } from './record.mjs'

const n = (x) => `k7m2qa-18500010000000000${x}`, DAY = example('the day with closed letters').answerHas, CARDS = [...DAY.waiting, ...DAY.done, ...DAY.rest], of = (x) => structuredClone(CARDS.find((c) => c.id === n(x)))

test('🔒 the day of the contract: two letters are closed and speak with the mail\'s own words; the others say the gist of their record and lead by the name of a letter', () => {
  const read = CARDS.map(readCard)
  assert.deepEqual(read.filter((c) => c.closed).map((c) => [c.letter, c.line, c.gmail]), [[n(81), 'Данные для входа. В письме есть ещё срок или вопрос', 'https://mail.google.com/mail/u/0/#all/19ac861b971e1051'], [n(41), 'Данные для входа', 'https://mail.google.com/mail/u/0/#all/19ac861b971e1029']])
  for (const [i, c] of read.entries()) { assert.deepEqual([c.id, c.letter, 'record' in c, 'kind' in c], [CARDS[i].id, CARDS[i].letter, false, false]); if (!c.closed) assert.equal(c.line, CARDS[i].record.gist); assert.deepEqual(readCard(c), c, 'read twice, it stays as it was') }
  assert.deepEqual([read.find((c) => c.id === n('01')).letter], [n('03')], 'a talk and its newest letter bear two names')
  // the record is what is read: a line that says something else is not
  assert.equal(readCard({ ...of(12), line: 'что-то другое' }).line, 'Посмотрит комод по фото, просит размеры'); assert.equal(readCard({ ...of(12), record: { ...of(12).record, gist: null } }).line, null)
})
test('a card of an older mail is taken as today: its own line, the name of its talk, nothing closed', () => {
  const old = { id: 'g110', who: 'Hosting', address: 'billing@hosting.example', line: 'The payment failed', state: 'act', at: 1798355700 }
  assert.deepEqual(readCard(old), { ...old, letter: 'g110', gmail: null, closed: false }); assert.equal(readCard({ ...old, letter: '../x' }).letter, 'g110', 'a name that is no name never stands in an address')
})
test('🔒 closed by any sign: the card\'s kind, the record\'s, a kind nobody here knows, a record that names none, a record broken elsewhere; an open letter whose record is broken says the card\'s line', () => {
  const card = of(12), closed = (more, record = {}) => readCard({ ...card, ...more, record: { ...card.record, ...record } }).closed
  assert.deepEqual([closed({}), closed({ kind: 'access' }), closed({}, { kind: 'access' }), closed({ kind: undefined }, { kind: 'access' }), closed({ kind: 'secret' }), closed({}, { kind: 'secret' }), closed({}, { kind: undefined }), closed({}, { kind: 'access', from: null, at: 'x' })], [false, true, true, true, true, true, true, true])
  assert.equal(readCard({ id: 'g1', closed: true }).closed, true); const broken = readCard({ ...card, record: { ...card.record, from: null } }); assert.deepEqual([broken.closed, broken.line], [false, card.line])
})
test('🔒 the way out leads into Gmail or nowhere: another address, another scheme, a name that only begins alike are no key', () => {
  assert.equal(gmailOf('https://mail.google.com/mail/u/0/#all/19ac861b971e1029'), 'https://mail.google.com/mail/u/0/#all/19ac861b971e1029')
  for (const x of [null, 7, '', 'http://mail.google.com/x', 'https://evil.example/mail.google.com/', 'https://mail.google.com.evil.example/x', 'https://mail.google.com@evil.example/', 'javascript:alert(1)//https://mail.google.com/', 'https://mail.google.com/"onclick="x', `https://mail.google.com/${'x'.repeat(300)}`]) assert.equal(gmailOf(x), null, String(x).slice(0, 60))
})
test('what a record gives beside whose it is: the gist, the language as two or three small letters; a closed one gives nothing it might have', () => {
  const x = of(51).record, sound = (more = {}) => soundRecord({ ...x, ...more }).letter
  assert.deepEqual([sound().gist, sound().language, sound().short], ['Заказ готов, забрать до 4 января', 'es', 'Доска для комода. Заказ готов, забрать до 4 января'])
  for (const language of ['ES', 'es-ES', 'spanish', null, 5]) assert.equal(sound({ language }).language, null, String(language))
  const shut = sound({ kind: 'access' }); assert.deepEqual([shut.gist, shut.text, shut.short, shut.about, shut.language, shut.who], [null, null, null, null, null, 'Maderas Norte'])
})
