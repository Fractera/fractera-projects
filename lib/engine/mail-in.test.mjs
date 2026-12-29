// Whose a letter is, and what one call of the mail does (core step 1015): the examples of the contract word for word, every rule beside its negative, the power off at every write.   node lib/engine/mail-in.test.mjs
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { readSchedule } from '../cron/pen.mjs'
import { replyCame } from './letters.mjs'
import { finishOwed } from './hand.mjs'
import { withHand } from './lock.mjs'
import { work } from './loop.mjs'
import { ACT, EXAMPLES, example, letter, LUCIA, mailWorld, MARCOS, ME, n, NOW, PEDRO, PowerOff, REPAIR, SCHOOL, TRIP } from './mail-bench.mjs'
import { here, NAME, REFUSED_FOR, whose } from './mail-in.mjs'

const dirs = []
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const world = async (how) => { const w = await mailWorld(how); dirs.push(w.dir); return w }
const nobodyIs = async (w, l) => assert.deepEqual((await whose(w.sql, [l])).ours, [])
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
  await w.plain("UPDATE tg_actions SET input = json_set(input, '$.whole', json('true'), '$.meaning', 'Здравствуйте, Педро! Спасибо за быстрый ответ.\nСколько стоит починить ящик?') WHERE id = ?", [ACT]); assert.equal((await whose(w.sql, [letter(n(2), { answers: { job: ACT, address: PEDRO } })])).ours[0].asked, 'Узнать цену и день', 'a whole translation begins with a greeting: the goal says what was wanted')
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

test('🔒 a guess is no standing: the talk goes on where it stood; a letter not sent yet proves no address and stands in nobody\'s way', async () => {
  const w = await world(), Q = 'q@q.example'
  await w.row(60, { thread: n(60), address: Q }); await w.row(61, { thread: n(60), matter: SCHOOL, state: 'maybe', proof: 'model', address: Q, at: 1798455000 })
  assert.deepEqual(await by(w, letter(n(62), { thread: n(60), from: { address: Q, proven: false } })), ['thread'], 'the last letter of the talk is only a guess')
  await w.action('actDraft', SCHOOL, [{ address: Q }], { state: 'draft', until: null }); await nobodyIs(w, letter(n(63), { from: { address: Q, proven: true } }))
  await w.action('actDraft2', SCHOOL, [{ address: LUCIA }], { state: 'draft', until: null }); assert.deepEqual(await by(w, letter(n(64), { from: { address: LUCIA, proven: true } })), ['address'], 'one matter wrote to her, the other has only a draft')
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

// ── the act of `here` ──
const tell = (w, letters, more = {}) => here(w.sql, w.dir, letters, { now: NOW, ...more })
const stands = async (w) => Object.fromEntries((await w.plain('SELECT matter, letter, proof, state FROM tg_letters ORDER BY at, rowid', [])).map((r) => [`${r.matter} ${r.letter}`, r.state === 'here' ? r.proof : `${r.state}: ${r.proof}`]))
/** Every table and the calendar, as text; a made-up id is known by its place alone. */
const shape = (w) => { const ids = new Map(); return JSON.stringify([...w.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'").all().map(({ name }) => [name, w.db.prepare(`SELECT * FROM ${name} ORDER BY rowid`).all()]), readSchedule(w.dir)], null, 1).replace(/\b[a-z0-9]{8}[0-9a-f]{8}\b/g, (x) => { if (!ids.has(x)) ids.set(x, `id${ids.size}`); return ids.get(x) }) }
const count = async (w, q) => Number((await w.plain(`SELECT COUNT(*) AS n FROM ${q}`, []))[0].n)
/** One turn of the loop: the reader says what `reads` gives, the planner plans nothing. */
async function turn(w, reads, now = NOW) {
  const out = { reader: [], planner: [], said: [] }
  await work(w.sql, w.dir, { lang: 'ru', clock: () => now, run: async () => ({ ok: true }), think: async (pack, input) => { out[pack].push(input); return { ok: true, decision: pack === 'reader' ? { name: null, price: null, day: null, at: null, needs: null, suspicious: false, ...reads } : { events: [], ask: null, finish: false } } }, say: async (l) => { out.said.push(...l.map((x) => x.q.text)); return { ok: true } } })
  return out
}
const FOUR = example('here: four letters, all taken'), HERE = (name) => example(name).body.letters
/** One call with everything a call may hold: ours by the job, an answer, our own hand, a new talk by its address, a closed matter, a guess, a candidate and the next letter of its talk, a key, a stranger. */
const ALL = () => [...HERE('here: four letters, all taken'), letter(n(12), { at: 1798463700, from: { address: LUCIA, name: 'Lucía', proven: true }, who: 'Lucía' }), letter(n(70), { at: 1798464000, tag: 'actTrip', from: { address: 'form@hotel.example', proven: null }, who: 'Отель' }), letter(n(71), { at: 1798465000, thread: n(90), who: 'Школа' }),
  ...HERE('here: a letter with a key or a code'), ...HERE('here: the model guessed a matter'), ...HERE('here: it takes several steps and has no matter'), letter(n(32), { thread: n(31), at: 1798475000, from: { address: 'natalia.vega@example.com', proven: true }, who: 'Наталья Вега' }), letter(n(80), { at: 1798476000, from: { address: 'x@x.example', proven: true } })]
const full = async () => { const w = await world(); await w.row(90, { thread: n(90), matter: SCHOOL }); await w.plain("UPDATE tg_nodes SET state = 'done' WHERE id = ?", [SCHOOL]); return w }

test('🔒 the examples of `here` word for word, and what is seen after each', async () => {
  const w = await world(), answer = async (w, name) => { const { taken, refused } = await tell(w, HERE(name)); assert.deepEqual({ ok: true, taken, ...(refused.length ? { refused } : {}) }, example(name).answer, name); return example(name).after }
  // the matters of the examples bear short names; the loop shows a question of a matter with a real one alone
  const REAL = `${REPAIR}0000`; for (const [t, by] of [['tg_nodes', 'id'], ['tg_actions', 'matter'], ['tg_events', 'matter']]) await w.plain(`UPDATE ${t} SET ${by} = ? WHERE ${by} = ?`, [REAL, REPAIR])
  const after = await answer(w, 'here: four letters, all taken')
  assert.deepEqual(await stands(w), Object.fromEntries(Object.entries(after.inMatter).map(([l, by]) => [`${REAL} ${l}`, by])))
  const t = await turn(w, { verdict: 'asks', words: 'Ремонт 180 €, заберёт 7 января' })
  assert.deepEqual([await count(w, `tg_thread_events WHERE thread = '${REAL}'`), t.said.length, t.reader.length, t.planner.length], [after.events, after.messagesToThePerson, 1, after.planner])
  assert.equal(await count(w, "tg_letters WHERE event IS NULL OR event NOT IN (SELECT id FROM tg_thread_events)"), 0, 'every row knows its line')
  const still = shape(w); assert.deepEqual((await tell(w, FOUR.body.letters)).taken, FOUR.answer.taken); await turn(w, {}); assert.equal(shape(w), still, 'told twice: not one new row, event, message or thought')
  await answer(await world(), 'here: one of two is refused'); await answer(await world(), 'here: a letter with a key or a code')
  const g = await world(), guessed = await answer(g, 'here: the model guessed a matter')
  assert.deepEqual([await stands(g), await count(g, 'tg_thread_events'), await count(g, 'tg_questions')], [{ [`${REPAIR} ${n(51)}`]: 'maybe: model' }, guessed.events, guessed.messagesToThePerson])
  const c = await world(), born = await answer(c, 'here: it takes several steps and has no matter'), [row] = await c.plain('SELECT * FROM tg_candidates', [])
  assert.deepEqual([{ thread: row.thread, title: row.title }, row.state, await stands(c), await count(c, 'tg_nodes'), await count(c, 'tg_thread_events'), await count(c, 'tg_questions')], [born.candidate, 'open', { [`${row.id} ${n(31)}`]: 'first' }, 3, 0, 0])
})

test('🔒 the power off at every single write of one call: before the fact nothing happened, after it the next turn ends it, always the same; told again it adds nothing', async () => {
  const start = shape(await full()), whole = await full(); await tell(whole, ALL()); const end = shape(whole), all = whole.writes
  assert.ok(all >= 25, `${all} writes`); assert.notEqual(end, start)
  for (let k = 1; k <= all; k += 1) {
    const w = await full(); w.off = k
    const quiet = console.error; console.error = () => {}
    try { await tell(w, ALL()) } catch (e) { if (!(e instanceof PowerOff)) throw e } finally { console.error = quiet }
    w.off = 0
    if (k === 1) { assert.equal(shape(w), start, 'stopped before the fact was kept'); await tell(w, ALL()); assert.equal(shape(w), end); continue }
    assert.notEqual(shape(w), end, `the stop at write ${k} is a stop`)
    await finishOwed(w.sql, w.dir); assert.equal(shape(w), end, `the power off at write ${k} of ${all}`)
    await tell(w, ALL()); assert.equal(shape(w), end, `told again after the stop at write ${k}`)
  }
})

test('🔒 the power off at every write while the answer is read and thought over: one line, its letter knows it, one message, one thought of the planner', async () => {
  const reads = { verdict: 'asks', words: 'Ремонт 180 €' }, whole = await world(); await tell(whole, FOUR.body.letters); whole.writes = 0; await turn(whole, reads); const all = whole.writes
  assert.ok(all > 8, `${all} writes`)
  for (let k = 1; k <= all; k += 1) {
    const w = await world(); await tell(w, FOUR.body.letters); w.writes = 0; w.off = k
    const quiet = console.error; console.error = () => {}
    try { await turn(w, reads) } catch (e) { if (!(e instanceof PowerOff)) throw e } finally { console.error = quiet }
    w.off = 0; await finishOwed(w.sql, w.dir)
    assert.equal(await count(w, 'tg_letters WHERE event IS NOT NULL AND event NOT IN (SELECT id FROM tg_thread_events)'), 0, `no letter knows a line that is not there: write ${k}`)
    await turn(w, reads, new Date(+NOW + 5 * 60_000)) // a thinker that died gives its fact back in two minutes
    assert.deepEqual([await count(w, "tg_thread_events WHERE kind = 'reply'"), await count(w, 'tg_letters WHERE event IS NULL OR event NOT IN (SELECT id FROM tg_thread_events)'), await count(w, "tg_questions WHERE kind = 'news'"), await count(w, "tg_facts WHERE kind = 'answer' AND state = 'done'"), await count(w, "tg_facts WHERE state = 'new'")], [1, 0, 1, 1, 0], `the power off at write ${k} of ${all}`)
  }
})

test('what one call leaves: the matters their lines, the closed one no message, the candidate both letters, the strangers nothing; and the call itself keeps numbers alone', async () => {
  const w = await full(); await tell(w, ALL()); const s = await stands(w), [c] = await w.plain('SELECT * FROM tg_candidates', [])
  assert.deepEqual([s[`${REPAIR} ${n(12)}`], s[`${TRIP} ${n(70)}`], s[`${SCHOOL} ${n(71)}`], s[`${REPAIR} ${n(51)}`], s[`${c.id} ${n(31)}`], s[`${c.id} ${n(32)}`]], ['address', 'tag', 'thread', 'maybe: model', 'first', 'thread'])
  assert.equal(c.last_at, 1798475000); assert.equal(Object.keys(s).some((k) => [n(21), n(41), n(80)].some((x) => k.endsWith(x))), false)
  assert.deepEqual(await w.plain('SELECT matter, text FROM tg_questions ORDER BY rowid', []), [{ matter: TRIP, text: '✉️ Отель: Заберёт в четверг' }], 'an answer is said when it is read, a closed matter is silent')
  assert.deepEqual((await w.plain("SELECT text, at FROM tg_thread_events WHERE thread = ?", [SCHOOL])), [{ text: 'Pedro Santana. Заберёт в четверг.', at: 1798465000 }]); assert.equal(await count(w, `tg_facts WHERE matter = '${SCHOOL}'`), 0)
  const [f] = await w.plain("SELECT * FROM tg_facts WHERE kind = 'mail-here'", []); assert.deepEqual([f.state, f.deeds, f.matter, JSON.parse(f.data).letters.length], ['done', '{}', null, ALL().length])
})

test('an answer that the old road brought already is not thought over twice; one to an action long over, cancelled, or with a key in it is a plain line', async () => {
  const w = await world(), a = { id: ACT, matter: REPAIR }; await replyCame(w.sql, w.dir, a, { id: n(2), from: PEDRO, to: PEDRO, text: 'x', at: 1 }, NOW)
  const answer = (id, more) => letter(n(id), { answers: { job: ACT, address: PEDRO }, ...more })
  await tell(w, [answer(2)]); assert.equal(await count(w, "tg_facts WHERE kind = 'reply'"), 1)
  await tell(w, [answer(3, { kind: 'access', text: null, gist: null })]); await w.plain("UPDATE tg_actions SET state = 'cancelled'", []); await tell(w, [answer(4)])
  await w.plain("UPDATE tg_actions SET state = 'done', until = 1700000000, ended_at = 1700000000", []); await tell(w, [answer(5)])
  assert.deepEqual([await count(w, "tg_facts WHERE kind = 'reply'"), (await w.plain("SELECT text FROM tg_thread_events WHERE kind = 'letter' ORDER BY rowid", [])).map((r) => r.text)], [1, ['Pedro Santana. В письме ключ или код, поэтому здесь его слов нет.', 'Pedro Santana. Заберёт в четверг.', 'Pedro Santana. Заберёт в четверг.']])
  await w.plain("UPDATE tg_actions SET ended_at = ?", [1798480000 - 86_400]); await tell(w, [answer(6)]); assert.equal(await count(w, "tg_facts WHERE kind = 'reply'"), 2, 'the negative: ended yesterday, it still counts')
})

test('the edges: an empty record stands on who and when; a date of tomorrow is today; a guess of nothing live is dropped; a refused talk bears nothing for thirty days; one open candidate for a talk', async () => {
  const w = await world({ told: true }), empty = { gist: null, about: null, text: null, topic: null, state: null, request: null }
  await tell(w, [letter(n(3), { thread: n(1), mine: true, from: { address: ME, proven: null }, to: [PEDRO], ...empty }), letter(n(70), { tag: 'actTrip', at: 1999999999, from: { address: 'a@a.example' }, ...empty })])
  assert.deepEqual((await w.plain('SELECT text, at FROM tg_thread_events ORDER BY rowid', [])), [{ text: 'Вы для Pedro Santana.', at: 1798460000 }, { text: 'Pedro Santana.', at: 1798480000 }]); assert.deepEqual((await w.plain('SELECT text FROM tg_questions', [])).map((q) => q.text), ['✉️ Письмо от Pedro Santana.'])
  const far = { from: { address: 'z@z.example', proven: true } }, before = await count(w, 'tg_letters')
  await w.plain("UPDATE tg_nodes SET state = 'cancelled' WHERE id = ?", [SCHOOL])
  await tell(w, [letter(n(81), { ...far, guess: { ref: 'gone', why: 'x', sure: true } }), letter(n(82), { ...far, guess: { ref: SCHOOL, why: 'x', sure: true } })]); assert.equal(await count(w, 'tg_letters'), before)
  const at = Math.floor(NOW / 1000), ask = (id, thread) => letter(n(id), { ...far, thread: n(thread), case: true, about: 'Кран' })
  await w.put('tg_candidates', { id: 'no1', thread: n(83), title: '', state: 'no', at: 1, last_at: at - 86_400 }); await w.put('tg_candidates', { id: 'no2', thread: n(84), title: '', state: 'no', at: 1, last_at: at - REFUSED_FOR - 1 })
  await tell(w, [ask(83, 83), ask(84, 84), { ...ask(85, 85), spam: true }, { ...ask(86, 86), mine: true }]); assert.deepEqual((await w.plain("SELECT thread FROM tg_candidates WHERE state = 'open'", [])).map((c) => c.thread), [n(84)])
  await tell(w, [ask(87, 84)]); assert.equal(await count(w, "tg_candidates WHERE state = 'open'"), 1)
})

test('🔒 the hand is busy: the caller hears it in its own time and nothing is written', async () => {
  const w = await world(), still = shape(w)
  const holds = withHand(w.dir, () => new Promise((r) => { setTimeout(r, 400) }))
  await assert.rejects(new Promise((_, no) => { setTimeout(() => tell(w, FOUR.body.letters, { wait: 60 }).catch(no), 20) }), { code: 'BUSY' }); assert.equal(shape(w), still)
  await holds; assert.equal((await tell(w, FOUR.body.letters, { wait: 60 })).taken.length, 4)
})

test('🔒 one matter that breaks refuses its own letters alone; a hiccup refuses none; the base silent for everybody is thrown and nothing is written', async () => {
  const two = () => [letter(n(12), { from: { address: LUCIA, name: 'Lucía', proven: true }, who: 'Lucía' }), letter(n(70), { at: 1798464000, tag: 'actTrip', from: { address: 'form@hotel.example', proven: null }, who: 'Отель' })]
  const breaks = (w, times, what = /tg_forks/) => { const sql = w.sql; let k = 0; return Object.assign(async (text, params) => { if (what.test(text) && params?.includes(REPAIR) && (k += 1) <= times) throw new Error('forks are torn'); return sql(text, params) }, { times: () => k }) }
  const quiet = async (act) => { const log = console.error, lines = []; console.error = (x) => lines.push(String(x)); try { return [await act(), lines] } finally { console.error = log } }
  const w = await world(), [r, lines] = await quiet(() => here(breaks(w, Infinity), w.dir, [...two(), letter('bad')], { now: NOW }))
  assert.deepEqual(r, { taken: [n(70)], refused: [{ id: n(12), why: 'matter' }, { id: 'bad', why: 'id' }] })
  assert.deepEqual([await stands(w), await count(w, `tg_thread_events WHERE thread = '${REPAIR}'`), lines.length, /Lucía|четверг/.test(lines.join())], [{ [`${TRIP} ${n(70)}`]: 'tag' }, 0, 1, false], 'not one row of the torn matter, one line of the log and no word of a letter in it')
  const back = await tell(w, two()); assert.deepEqual(back, { taken: [n(12), n(70)], refused: [] }, 'mended, it takes the letter')
  const once = await world(); assert.deepEqual(await here(breaks(once, 1), once.dir, two(), { now: NOW }), { taken: [n(12), n(70)], refused: [] })
  const g = await world(), [guess] = await quiet(() => here(breaks(g, Infinity, /tg_nodes WHERE id/), g.dir, [letter(n(51), { from: { address: 'z@z.example', proven: true }, guess: { ref: REPAIR, why: 'x', sure: true } }), two()[1]], { now: NOW })); assert.deepEqual(guess, { taken: [n(70)], refused: [{ id: n(51), why: 'matter' }] })
  const both = await world({ told: true }); await both.row(1, { matter: TRIP, thread: n(1), mine: 1, at: 1798448520 }); const [t] = await quiet(() => here(breaks(both, Infinity), both.dir, [letter(n(2), { thread: n(1) })], { now: NOW })); assert.deepEqual([t, (await stands(both))[`${TRIP} ${n(2)}`]], [{ taken: [n(2)], refused: [] }, 'thread'], 'a letter of two matters is taken by the one that can')
  const s = await world(), still = shape(s); let k = 0
  await assert.rejects(here(async (text, params) => { if ((k += 1) > 9) throw new Error('the base is away'); return s.sql(text, params) }, s.dir, two(), { now: NOW }), /the base is away/); assert.equal(shape(s), still)
})
