// Whose a letter is, and what one call of the mail does (core step 1015): the examples of the contract word for word, every rule beside its negative, the power off at every write.   node lib/engine/mail-in.test.mjs
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { ACT, EXAMPLES, example, letter, LUCIA, mailWorld, MARCOS, ME, n, PEDRO, REPAIR, SCHOOL, TRIP } from './mail-bench.mjs'
import { NAME, whose } from './mail-in.mjs'

const dirs = []
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const world = async (how) => { const w = await mailWorld(how); dirs.push(w.dir); return w }
const by = async (w, ...letters) => (await whose(w.sql, letters)).ours.map((o) => o.by)

test('the names of the contract', () => {
  for (const x of [...EXAMPLES.names.good, ...EXAMPLES.names.letterAndItsThreadMayBearOneNumber]) assert.match(x, NAME)
  for (const x of EXAMPLES.names.bad) assert.doesNotMatch(x, NAME)
})

test('🔒 `whose` answers the examples word for word', async () => {
  for (const [name, told] of [['whose: six letters of one look', true], ['whose: a letter this node sent, and its answer, in one call', false], ['whose: an address with a tag', true], ['whose: a sender whose server did not prove it', true], ['whose: the empty probe', false]]) {
    const e = example(name), w = await world({ told })
    assert.deepEqual({ ok: true, ...(await whose(w.sql, e.body.letters)) }, e.answer, name)
    assert.equal(w.writes, 0, 'a question writes nothing')
  }
})

test('every rule in its order: the row it has, the answer, the tag, the talk, the address', async () => {
  const w = await world({ told: true }), at = { at: 1798470000 }
  await w.action('actSchool', SCHOOL, [{ address: 'x@y.example' }])
  assert.deepEqual(await by(w, letter(n(2), { thread: n(1), answers: { job: 'actSchool', address: 'x@y.example' }, tag: ACT })), ['answer'], 'the job stands before the tag and the talk')
  assert.deepEqual((await whose(w.sql, [letter(n(2), { answers: { job: `${ACT}-2`, address: PEDRO } })])).ours, [{ id: n(2), by: 'answer', asked: 'Спрашиваем цену и день ремонта комода' }], 'a later round of the same action')
  assert.deepEqual(await by(w, letter(n(3), { thread: n(1), tag: 'actSchool' })), ['tag'], 'the tag stands before the talk')
  assert.deepEqual(await by(w, letter(n(4), { thread: n(1), from: { address: 'maria@else.example', proven: false } })), ['answer'], 'the second proof: our own row of the sent letter')
  await w.row(9, { thread: n(9), matter: SCHOOL, proof: 'person', address: 'a@b.example' })
  assert.deepEqual(await by(w, letter(n(10), { ...at, thread: n(9) })), ['thread'], 'the talk stands before the address: Pedro was written to by another matter')
  await w.row(11, { matter: SCHOOL, proof: 'model' })
  assert.deepEqual(await by(w, letter(n(11), { answers: { job: ACT, address: PEDRO } })), ['model'], 'one that stands is named by its own row')
  assert.deepEqual(await by(w, letter(n(12))), ['address'])
})

test('one talk on two matters goes on in both; the last letter decides', async () => {
  const w = await world()
  await w.row(5, { thread: n(5), matter: REPAIR }); await w.row(5, { thread: n(5), matter: SCHOOL })
  const book = await (await import('./mail-in.mjs')).bookOf(w.sql, [{ id: n(6), thread: n(5), mine: true, at: 1, from: { address: ME, proven: false }, to: [], job: null, answers: null, tag: null }])
  assert.deepEqual(book.place({ id: n(6), thread: n(5), mine: true, from: { address: ME }, job: null }).places.map((p) => p.matter).sort(), [REPAIR, SCHOOL].sort())
  await w.row(7, { thread: n(5), matter: SCHOOL, at: 1798450900 })
  const l = [letter(n(8), { thread: n(5), from: { address: 'z@z.example', proven: true } })], again = await (await import('./mail-in.mjs')).bookOf(w.sql, l)
  assert.deepEqual(again.place({ ...l[0], job: null, answers: null }).places.map((p) => p.matter), [SCHOOL])
})

test('two boxes with one number are two letters', async () => {
  const w = await world(); await w.row('k7m2qa-77', { thread: 'k7m2qa-77' })
  assert.deepEqual((await whose(w.sql, [letter('p3x9zd-77', { from: { address: 'q@q.example', proven: true } }), letter('k7m2qa-77', { from: { address: 'q@q.example', proven: true } })])).ours, [{ id: 'k7m2qa-77', by: 'person' }])
})

test('a closed matter: a letter of its talk is its own still, its address proves nothing any more, and it stands in no list', async () => {
  const w = await world({ told: true }); await w.plain("UPDATE tg_nodes SET state = 'done' WHERE id = ?", [REPAIR])
  const r = await whose(w.sql, [letter(n(2), { thread: n(1) }), letter(n(12), { from: { address: LUCIA, proven: true } })])
  assert.deepEqual([r.ours.map((o) => o.id), r.matters.map((m) => m.ref)], [[n(2)], [TRIP, SCHOOL]])
})

test('🔒 nobody\'s: an unproven sender, a name in a signature, two live matters that wrote to one address, one we failed to write to, a job nobody knows, a letter the person took out', async () => {
  const w = await world({ told: true }), nobody = async (l, why) => assert.deepEqual(await by(w, l), [], why)
  for (const proven of [false, null, 'true', 1]) await nobody(letter(n(12), { from: { address: LUCIA, proven } }), `proven: ${proven}`)
  await nobody(letter(n(13), { who: 'Pedro Santana', text: 'Pedro Santana. Ремонт комода.', from: { address: 'pedro@gmail.example', name: 'Pedro Santana', proven: true } }), 'a name')
  await nobody(letter(n(14), { job: 'actGone', mine: true, to: [PEDRO] }), 'our own hand outside any talk'); await nobody(letter(n(15), { from: { address: 'q@q.example', proven: true }, answers: { job: 'actGone', address: 'q@q.example' } }), 'a job of an erased matter')
  await w.plain('UPDATE tg_actions SET result = ? WHERE id = ?', [JSON.stringify({ failed: [{ address: MARCOS }] }), ACT]); await nobody(letter(n(16), { from: { address: MARCOS, proven: true } }), 'our letter never went to them')
  assert.deepEqual(await by(w, letter(n(17))), ['address'], 'one live matter wrote to Pedro')
  await w.row(40, { matter: SCHOOL, mine: 1, address: PEDRO, thread: n(40) }); await nobody(letter(n(17)), 'now two of them')
  await w.plain("UPDATE tg_nodes SET state = 'done' WHERE id = ?", [SCHOOL]); assert.deepEqual(await by(w, letter(n(17))), ['address'], 'a closed one does not count')
  await w.row(50, { thread: n(50), state: 'no' }); await nobody(letter(n(51), { thread: n(50) }), 'the person said: not of this matter — neither its talk nor its address brings the next one back')
})

test('a letter that is no letter is nobody\'s, the others are answered', async () => {
  const w = await world({ told: true })
  assert.deepEqual((await whose(w.sql, [null, 'x', letter('g1'), letter(n(2), { at: null }), letter(n(3), { thread: n(1) })])).ours.map((o) => o.id), [n(3)])
})

test('the line of a matter: a title, names and never addresses, the next step, a hundred characters; forty of them, the live ones first', async () => {
  const w = await world(), { liveMatters, lineOf } = await import('./live-list.mjs')
  assert.equal(lineOf({ title: 'Ж'.repeat(90), people: ['a@b.example', 'Pedro'], step: 'ш'.repeat(90) }).length, 100)
  await w.put('tg_candidates', { id: 'cand1', thread: n(31), title: 'Течёт кран на кухне', state: 'open', at: 1, last_at: 1 }); await w.put('tg_candidates', { id: 'cand2', thread: n(32), title: 'Нет', state: 'no', at: 1, last_at: 1 })
  assert.deepEqual((await liveMatters(w.sql)).at(-1), { ref: 'cand1', line: 'Течёт кран на кухне' }); assert.equal((await liveMatters(w.sql)).length, 4)
  for (let i = 0; i < 50; i += 1) await w.matter(`m${i}`, `Дело ${i}`, 1)
  const all = await liveMatters(w.sql); assert.deepEqual([all.length, all.some((m) => m.ref === 'cand1')], [40, false])
})
