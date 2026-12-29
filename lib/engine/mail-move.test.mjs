// «Not of this matter», where the letter goes, what the graph finds after it, and a matter erased with its letters (core step 1015): each beside its negative, the power off at every write.   node lib/engine/mail-move.test.mjs
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { readSchedule, saveSchedule } from '../cron/pen.mjs'
import { find, flush } from '../projects/mirror.mjs'
import { eraseMatter, sweep } from './erase.mjs'
import { finishOwed } from './hand.mjs'
import { letterInput } from './letters.mjs'
import { pressed, said as heard, stopMatter, work } from './loop.mjs'
import * as short from './mail-bench.mjs'
import { here, whose } from './mail-in.mjs'
import { moveLetter } from './mail-move.mjs'
import { addressId, knownAddresses } from './people.mjs'
import { plannerInput, stillKnown } from './think.mjs'
import { natives } from './tools.mjs'

const { ACT, example, letter, LUCIA, mailWorld, n, NOW, PEDRO, PowerOff } = short
/** The matters of the examples bear short names; the loop and the search see a matter with a real one alone. */
const [REPAIR, SCHOOL, TRIP] = [short.REPAIR, short.SCHOOL, short.TRIP].map((id) => `${id}0000`)
const dirs = [], OUT = 'Письмо убрано из этого дела.', ON = 'Письмо перенесено в другое дело.', T = NOW.getTime() / 1000
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
/** The letter the stories are about: a plain one, by the talk it came in; words no matter has of its own. */
const VERANDA = () => letter(n(21), { thread: n(20), who: 'Pedro Santana', about: 'Застеклить веранду', gist: 'Прислал эскиз остекления', text: 'Pedro Santana. Застеклить веранду. Прислал эскиз остекления.' })
async function world() {
  const w = await mailWorld(), row = w.row; dirs.push(w.dir); w.row = (x, more) => row(x, { matter: REPAIR, ...more })
  for (const [t, by] of [['tg_nodes', 'id'], ['tg_actions', 'matter'], ['tg_events', 'matter']]) await w.plain(`UPDATE ${t} SET ${by} = ${by} || '0000'`, [])
  w.move = (what, more = {}) => moveLetter(w.sql, w.dir, { do: what, letter: n(21), matter: REPAIR, now: NOW, ...more })
  w.tell = (...letters) => here(w.sql, w.dir, letters, { now: NOW })
  w.rows = async (l = n(21)) => Object.fromEntries((await w.plain('SELECT matter, state, proof FROM tg_letters WHERE letter = ? ORDER BY rowid', [l])).map((r) => [r.matter, `${r.state} ${r.proof}`]))
  w.lines = async (m) => (await w.plain('SELECT text FROM tg_thread_events WHERE thread = ? ORDER BY at, rowid', [m])).map((r) => r.text)
  w.turn = async (now = NOW) => { const read = [], said = []; await work(w.sql, w.dir, { lang: 'ru', clock: () => now, run: async () => ({ ok: true }), think: async (pack, input) => { if (pack === 'reader') read.push(input); return { ok: true, decision: pack === 'reader' ? { verdict: 'other', words: 'Ответил', name: null, price: null, day: null, at: null, needs: null, suspicious: false } : { events: [], ask: null, finish: false } } }, say: async (l) => { said.push(...l.map((x) => x.q.text)); return { ok: true } } }); return { read: read.length, said } }
  return w
}
const placed = async () => { const w = await world(); await w.row(20); await w.tell(VERANDA()); return w }
/** The rows a person's press may change, without the marks of time and the mirror's queue. */
const shape = async (w) => JSON.stringify([await w.plain('SELECT id, matter, letter, proof, state, event, action, at FROM tg_letters ORDER BY rowid', []), await w.plain('SELECT id, thread, at, kind, text, parties, source FROM tg_thread_events ORDER BY rowid', []), await w.plain('SELECT id, state, title, last_event FROM tg_nodes ORDER BY rowid', []), await w.plain('SELECT thread, state FROM tg_candidates ORDER BY rowid', []), await w.plain("SELECT id, kind, state, why, data FROM tg_facts WHERE kind = 'reply'", []), readSchedule(w.dir)])
  .replace(/\b[a-z0-9]{8}[0-9a-f]{8}\b/g, (x, _i, all) => `id${all.indexOf(x)}`)

/** The graph as it was measured (912-2): an insert only adds, words stay under their mark until it is forgotten. */
function graph() {
  const g = { chunks: [], forgot: [], dead: false }
  g.learn = async (x) => { if (g.dead) throw new Error('graph 503'); for (const c of [...x.chunks, ...x.entities.map((e) => ({ content: e.description, file_path: e.file_path }))]) if (!g.chunks.some((y) => y.content === c.content && y.file_path === c.file_path)) g.chunks.push(c) }
  g.forget = async ({ space, marks }) => { if (g.dead) throw new Error('graph 503'); assert.equal(space, 'projects'); g.forgot.push(...marks); g.chunks = g.chunks.filter((c) => !marks.includes(c.file_path)) }
  g.ask = async ({ query }) => ({ chunks: g.chunks.filter((c) => query.split(' ').some((q) => c.content.toLowerCase().includes(q.toLowerCase()))), entities: [] })
  return g
}
const vectors = () => { const v = { kept: new Map() }; v.put = async (r) => { v.kept.set(r.id, r.text) }; v.drop = async (id) => { v.kept.delete(id) }; return v }
const placeOf = (p) => p, found = async (w, g, text) => (await find({ sql: w.plain, ask: g.ask, text })).candidates.map((c) => c.thread.id)

test('it acts at once: out of the matter, its line says so, up to two matters are offered — the one that writes to the same person first', async () => {
  const w = await placed(), before = await shape(w); assert.deepEqual(await w.rows(), { [REPAIR]: 'here thread' })
  await w.action('actSchool', SCHOOL, [{ address: PEDRO }], { state: 'done' }); await w.matter('mtclosed', 'Старое', 1798470000, { state: 'done' })
  assert.deepEqual(await w.move('away'), { ok: true, places: [{ id: SCHOOL, title: 'Школа Миши' }, { id: TRIP, title: 'Поездка на Лансароте' }] })
  assert.deepEqual([await w.rows(), await w.lines(REPAIR)], [{ [REPAIR]: 'no thread' }, [OUT]]); const out = await shape(w); assert.notEqual(out, before)
  assert.equal((await w.move('away')).ok, true); assert.equal(await shape(w), out, 'pressed twice: nothing more')
  assert.deepEqual((await w.turn()).said, [], 'its message was not said yet: it is not said'); assert.deepEqual((await (await placed()).turn()).said.length, 1, 'the control: left where it stood, it is said')
  assert.deepEqual((await whose(w.sql, [letter(n(22), { thread: n(20), from: { address: 'other@x.example', proven: true } })])).ours, [], 'the next letter of the talk does not come back')
  assert.deepEqual((await w.tell(VERANDA())).taken, [n(21)]); assert.equal(await shape(w), out, 'told again it stays out')
})

test('🔒 every answer to «куда», and the last one is the true one: into another matter, back, just a letter', async () => {
  const w = await placed(), before = await shape(w)
  await w.move('away'); assert.deepEqual(await w.move('back'), { ok: true }); assert.equal(await shape(w), before, '«Вернуть сюда» brings back exactly what was')
  await w.move('away'); assert.deepEqual(await w.move('to', { to: SCHOOL }), { ok: true }); const moved = await shape(w); await w.move('to', { to: SCHOOL }); assert.equal(await shape(w), moved)
  assert.deepEqual([await w.rows(), await w.lines(REPAIR), await w.lines(SCHOOL)], [{ [REPAIR]: 'no thread', [SCHOOL]: 'here person' }, [ON], [VERANDA().text]])
  assert.deepEqual((await whose(w.sql, [letter(n(22), { thread: n(20) })])).ours.map((o) => o.by), ['thread'], 'the talk goes on there')
  await w.move('to', { to: TRIP }); assert.deepEqual([await w.rows(), await w.lines(SCHOOL), await w.lines(TRIP)], [{ [REPAIR]: 'no thread', [SCHOOL]: 'no person', [TRIP]: 'here person' }, [OUT], [VERANDA().text]], 'another answer: one place, not two')
  await w.move('back'); assert.deepEqual([await w.rows(), await w.lines(REPAIR), await w.lines(TRIP)], [{ [REPAIR]: 'here thread', [SCHOOL]: 'no person', [TRIP]: 'no person' }, [VERANDA().text], [OUT]])
  await w.move('to', { to: SCHOOL }); assert.deepEqual([await w.lines(SCHOOL), (await w.rows())[SCHOOL], (await w.rows())[REPAIR]], [[VERANDA().text], 'here person', 'no thread'], 'in one press, and into a matter it has been in')
  const x = await placed(), several = letter(n(22), { thread: n(20), case: true, about: 'Веранда', from: { address: 'other@x.example', proven: true } }), asked = async () => (await x.plain("SELECT state FROM tg_candidates", [])).map((c) => c.state)
  await x.move('away'); await x.move('none'); await x.move('none'); await x.tell(several); assert.deepEqual([await x.rows(), await asked()], [{ [REPAIR]: 'no thread' }, ['no']], 'just a letter: its talk asks for no matter')
  const y = await placed(); await y.move('away'); await y.tell(several); assert.deepEqual((await y.plain('SELECT state FROM tg_candidates', [])).map((c) => c.state), ['open'], 'the control: nobody said «just a letter»')
})

test('🔒 a letter that stands in two matters by its talk: whatever is answered about one, the other keeps its row and its line', async () => {
  const w = await world(); await w.row(20); await w.row(20, { matter: TRIP }); await w.tell(VERANDA()); const both = { [REPAIR]: 'here thread', [TRIP]: 'here thread' }; assert.deepEqual(await w.rows(), both)
  const kept = async (why) => assert.deepEqual([(await w.rows())[TRIP], await w.lines(TRIP)], ['here thread', [VERANDA().text]], why)
  await w.move('away'); await kept('away'); await w.move('to', { to: SCHOOL }); await kept('to a third'); assert.equal((await w.rows())[SCHOOL], 'here person'); await w.move('none'); await kept('just a letter'); assert.equal((await w.rows())[SCHOOL], 'no person'); await w.move('back'); await kept('back'); assert.deepEqual(await w.rows(), { ...both, [SCHOOL]: 'no person' })
})

test('🔒 an answer that was read is not read again; one taken out while the reader is at work leaves no line, no way and no message, put back it is read once', async () => {
  const reply = () => letter(n(2), { thread: n(1), answers: { job: ACT, address: PEDRO }, text: 'Pedro Santana. Ремонт 180 €.' }), one = { letter: n(2) }, ways = async (w) => (await w.plain('SELECT id FROM tg_sides', [])).length
  const w = await world(); await w.tell(reply()); assert.equal((await w.turn()).read, 1); const line = await w.lines(REPAIR); await w.move('away', one); await w.move('back', one); assert.deepEqual([(await w.turn()).read, await w.lines(REPAIR)], [0, line], 'read once, not twice')
  // «стоп» ended it unread, and the matter goes on later: only what this very press put aside is woken by the other one
  const s = await world(); await s.tell(reply()); await stopMatter(s.sql, s.dir, REPAIR, { id: 'stop1', now: NOW }); await s.plain("UPDATE tg_nodes SET state = 'open' WHERE id = ?", [REPAIR]); await s.move('away', one); await s.move('back', one); assert.equal((await s.turn()).read, 0)
  const x = await world(), offers = { verdict: 'offer', words: 'Берусь за 180 €', name: 'Pedro', price: '180 €', day: null, at: null, needs: null, suspicious: false }; await x.tell(reply())
  const turn = async (press) => { let read = 0; const said = []; await work(x.sql, x.dir, { lang: 'ru', clock: () => NOW, run: async () => ({ ok: true }), say: async (l) => { said.push(...l); return { ok: true } }, think: async (pack) => { if (pack !== 'reader') return { ok: true, decision: { events: [], ask: null, finish: false } }; read += 1; if (press) await x.move('away', one); return { ok: true, decision: offers } } }); return [read, said.length, (await x.lines(REPAIR)).length, await ways(x)] }
  assert.deepEqual(await turn(true), [1, 0, 0, 0], 'the press came while it was read'); const [f] = await x.plain("SELECT state, lease FROM tg_facts WHERE kind = 'reply'", []); assert.deepEqual(f, { state: 'done', lease: null })
  await x.move('back', one); const after = await turn(false); assert.deepEqual([after[0], after[2]], [1, 1], 'put back in the same minute: read at once'); assert.ok(after[3] > 0, 'the control: its way opens now'); assert.equal((await turn(false))[0], 0)
})

test('🔒 «just a letter» again after more than thirty days: an old refusal is over, the talk is quiet anew; a talk that was a matter once is no refusal', async () => {
  for (const state of ['no', 'born']) {
    const w = await placed(), late = letter(n(22), { thread: n(20), case: true, about: 'Веранда', from: { address: 'other@x.example', proven: true } }); await w.put('tg_candidates', { id: 'old', thread: n(20), title: '', state, at: 1, last_at: state === 'no' ? T - 31 * 86_400 : T - 60 })
    await w.move('none'); await w.tell(late); assert.deepEqual((await w.plain('SELECT state, last_at FROM tg_candidates ORDER BY rowid', [])).map((c) => [c.state, c.last_at === T]), [[state, false], ['no', true]], state)
  }
})

test('negative: a letter that is not there, a guess, a closed matter, a body that is no body — nothing is written', async () => {
  const w = await placed(); await w.row(30, { state: 'maybe', proof: 'model' }); await w.matter('mtclosed', 'Старое', 1, { state: 'done' }); const was = await shape(w), n0 = w.writes
  for (const [why, what, more] of [['gone', 'away', { letter: n(29) }], ['gone', 'away', { matter: SCHOOL }], ['gone', 'away', { matter: 'mtnone' }], ['gone', 'away', { letter: n(30) }], ['no-matter', 'to', { to: 'mtclosed' }], ['no-matter', 'to', { to: 'mtnone' }], ['bad', 'to', {}], ['bad', 'back', { to: SCHOOL }], ['bad', 'drop', {}], ['bad', 'away', { letter: 'x' }], ['bad', 'away', { matter: '' }]]) assert.deepEqual(await w.move(what, more), { ok: false, why }, `${what} ${JSON.stringify(more)}`)
  assert.deepEqual([await shape(w), w.writes], [was, n0])
})

test('🔒 an answer nobody read yet: taken out it is not read, put back it is read once; put elsewhere it is a line there', async () => {
  const reply = () => letter(n(2), { thread: n(1), answers: { job: ACT, address: PEDRO }, text: 'Pedro Santana. Ремонт 180 €.' }), one = { letter: n(2) }
  const w = await world(); await w.tell(reply()); await w.move('away', one); assert.deepEqual([await w.turn(), await w.rows(n(2))], [{ read: 0, said: [] }, { [REPAIR]: 'no answer' }])
  await w.move('back', one); const t = await w.turn(); assert.deepEqual([t.read, (await w.lines(REPAIR)).length, (await w.turn()).read], [1, 1, 0])
  await w.move('away', one); assert.deepEqual(await w.lines(REPAIR), [OUT], 'the reader\'s own line goes too'); await w.move('to', { ...one, to: SCHOOL }); assert.deepEqual([await w.lines(SCHOOL), (await w.turn()).read], [['Pedro Santana. Ремонт 180 €.'], 0])
  const x = await world(); await x.tell(reply()); await x.move('to', { ...one, to: SCHOOL }); assert.deepEqual([await x.lines(REPAIR), await x.lines(SCHOOL), (await x.turn()).read], [[], ['Pedro Santana. Ремонт 180 €.'], 0])
})

test('🔒 after the move the old matter is not found by the letter\'s words, the new one is; without the forgetting the graph would find the old one', async () => {
  const w = await placed(), g = graph(), v = vectors(), mirror = (more = {}) => flush({ sql: w.plain, learn: g.learn, forget: g.forget, vectors: v, placeOf, ...more }), WORDS = 'эскиз остекления веранды', inGraph = (m) => g.chunks.some((c) => c.file_path.endsWith(m) && /остекления/.test(c.content)), inCards = (m) => [...v.kept].some(([id, t]) => id.includes(m) && /остекления/.test(t))
  for (const [i, text] of ['Комод стоит у окна', 'Купил морилку'].entries()) await w.put('tg_thread_events', { id: `own${i}0000000`, thread: REPAIR, at: 1798440000 + i, kind: 'said', text })
  await mirror(); assert.deepEqual([await found(w, g, WORDS), inGraph(REPAIR), inCards(REPAIR), g.forgot], [[REPAIR], true, true, []])
  await w.move('away'); assert.deepEqual([await found(w, g, WORDS), inGraph(REPAIR)], [[], true], 'the graph still has them, and is not believed')
  await w.move('to', { to: SCHOOL }); assert.deepEqual(await found(w, g, WORDS), [SCHOOL])
  // the graph is away, or older than the door: this matter waits, the others and the cards go on; an old caller that cannot forget leaves it owed too
  const quiet = console.error; console.error = () => {}
  try { await mirror({ forget: null }); await mirror({ forget: async () => { throw new Error('graph 404') } }) } finally { console.error = quiet }
  assert.deepEqual([inGraph(REPAIR), inGraph(SCHOOL), inCards(REPAIR), inCards(SCHOOL), await found(w, g, WORDS)], [true, true, false, true, [SCHOOL]])
  await mirror(); assert.deepEqual([g.forgot, inGraph(REPAIR), await found(w, g, WORDS), await found(w, g, 'Ремонт комода')], [[`tg:home:repairs:${REPAIR}`], false, [SCHOOL], [REPAIR]], 'forgotten once, and written again: it is found by its own words')
  assert.deepEqual([g.chunks.filter((c) => c.file_path.endsWith(REPAIR) && /морилку/.test(c.content)).length > 0, await found(w, g, 'морилку')], [true, [REPAIR]], 'the whole of it: a line mirrored long ago went again')
  assert.equal((await mirror()).threads, 0, 'nothing is owed'); await w.move('back'); await mirror(); assert.deepEqual([await found(w, g, WORDS), inGraph(REPAIR), inGraph(SCHOOL)], [[REPAIR], true, false])
})

test('🔒 the power off at every write of every press: nothing, or the whole of it at the next minute', async () => {
  for (const [what, more, first] of [['away', {}], ['to', { to: SCHOOL }], ['to', { to: SCHOOL }, true], ['none', {}], ['back', {}, true]]) {
    const make = async () => { const w = await placed(); if (first) { await w.move('away'); if (what === 'back') await w.move('to', { to: TRIP }) } return w }
    const whole = await make(), start = await shape(whole), n0 = whole.writes; await whole.move(what, more); const end = await shape(whole), all = whole.writes - n0; assert.ok(all >= 4, `${what}: ${all} writes`)
    for (let k = 1; k <= all; k += 1) {
      const w = await make(); w.off = w.writes + k; const quiet = console.error; console.error = () => {}
      try { await w.move(what, more) } catch (e) { if (!(e instanceof PowerOff)) throw e } finally { console.error = quiet }
      w.off = 0; await finishOwed(w.sql, w.dir); assert.equal(await shape(w), k === 1 ? start : end, `${what}, the power off at write ${k} of ${all}`)
    }
    assert.equal((await whole.plain("SELECT deeds FROM tg_facts WHERE kind = 'mail-moved'", [])).every((f) => f.deeds === '{}'), true, 'no words of a letter stay in the deeds')
  }
})

// ── whoever wrote into a matter may be answered in it (the core's word of 27 December 2026) ──
const LUIS = 'luis@persianas.example', BOSS = 'jefe@persianas.example', idOf = (address) => addressId({ instrument: 'mail', address })
/** His letter by the talk it came in. Every other address in it is a stranger's word: the name he goes by, where he asks to write, the way back his server names. */
const BLINDS = (id = 31, more = {}) => letter(n(id), { thread: n(20), from: { address: LUIS, name: BOSS, proven: true }, who: 'Luis »', replyTo: BOSS, reply_to: BOSS, gist: `Escriban a ${BOSS}`, text: `Luis. Persianas. Escriban a ${BOSS}.`, ...more })
const TO = (to, what = 'mail', more = {}) => ({ events: [{ title: 'Ответить про жалюзи', what, action: { goal: 'Ответить про жалюзи', tool: 'mail', gives: 'none', letter: { to, subject: 'Persianas', text: 'Hola', meaning: 'Здравствуйте' } }, ...more }], ask: null, finish: false })
async function written(...letters) {
  const w = await world(); let s = 0; w.inputs = []; await w.row(20, { address: null, mine: 1 }); for (const t of ['tg_actions', 'tg_events']) await w.plain(`UPDATE ${t} SET state = 'done'`, []) // the letter to the masters is behind: it holds nothing
  if (letters.length) await w.tell(...letters)
  w.may = async (matter = REPAIR, address = LUIS) => (await knownAddresses(w.plain, matter)).get(idOf(address)) ?? null
  /** His words and what the head made of them; `during` — what happens while it thinks. */
  w.say = async (text, plan, during = null) => { const now = new Date(+NOW + (s += 60) * 1000); await heard(w.sql, w.dir, { id: `m${s}`, matter: REPAIR, text, now, lang: 'ru', live: true }); await work(w.sql, w.dir, { lang: 'ru', clock: () => now, run: async () => ({ ok: true }), say: async () => ({ ok: true }), tools: { has: async () => true, own: async () => null, start: async () => ({ ok: true, state: 'running' }), look: async () => ({ ok: true, state: 'running' }), stop: async () => ({ ok: true }) }, think: async (_p, input) => { w.inputs.push(input); await during?.(); return { ok: true, decision: plan } } }) }
  w.written = async () => (await w.plain("SELECT input, state FROM tg_actions WHERE matter = ? AND goal LIKE 'Ответить%' ORDER BY created_at, rowid", [REPAIR])).map((a) => [JSON.parse(a.input).to.map((t) => t.address), a.state])
  w.open = async () => (await w.plain("SELECT id, kind, about FROM tg_questions WHERE matter = ? AND state = 'open' ORDER BY rowid", [REPAIR])).map((q) => ({ ...q, about: JSON.parse(q.about) }))
  w.event = async () => (await w.plain("SELECT state FROM tg_events WHERE matter = ? AND title LIKE 'Ответить%' ORDER BY rowid", [REPAIR])).map((e) => e.state)
  w.book = async () => (await w.plain('SELECT address, chosen_at FROM tg_addresses', [])).map((a) => [a.address, a.chosen_at !== null])
  return w
}

test('🔒 whoever wrote into this matter may be answered in it, at the address the letter really came from: no «Reply-To», no name, no address inside its text; not by a guess, not by a letter that was taken out, not by one with a key in it, and not before its line has come', async () => {
  const w = await written(BLINDS()); assert.deepEqual([await w.may(), await w.may(REPAIR, BOSS), await w.may(SCHOOL)], ['letter', null, null])
  assert.deepEqual([await (await written()).may(), await (await written(BLINDS(31, { kind: 'access' }))).may()], [null, null], 'nobody wrote; a letter with a key')
  for (const [state, right] of [['maybe', null], ['no', null], ['here', 'letter']]) { await w.plain('UPDATE tg_letters SET state = ? WHERE letter = ?', [state, n(31)]); assert.equal(await w.may(), right, state) }
  await w.plain('UPDATE tg_letters SET mine = 1 WHERE letter = ?', [n(31)]); assert.equal(await w.may(), null, 'a letter of ours gives nothing'); await w.plain('UPDATE tg_letters SET mine = 0, event = NULL WHERE letter = ?', [n(31)]); assert.equal(await w.may(), null, 'its line has not come: nobody knows yet whether it is closed')
  const key = await written(BLINDS(31, { kind: 'access' })); await key.move('to', { letter: n(31), to: SCHOOL }); assert.deepEqual([await key.rows(n(31)), await key.may(SCHOOL)], [{ [REPAIR]: 'no thread', [SCHOOL]: 'here person' }, null], 'one with a key in it is closed wherever he puts it')
  const nobody = await written(BLINDS()); await nobody.plain('UPDATE tg_letters SET address = NULL WHERE letter = ?', [n(31)]); await nobody.say('Что там?', TO([LUIS])); assert.doesNotMatch(nobody.inputs[0], /Who wrote/, 'a letter whose address is not known names nobody')
})

test('🔒 the head is told who wrote and at what address; its draft waits for the yes to this very text and address; until the yes no other matter knows the address, after it the book does', async () => {
  const w = await written(BLINDS()); await w.say('Ответь Луису', TO([LUIS, BOSS])); assert.match(w.inputs[0], new RegExp(`^Who wrote into this matter, each may be answered here at this address alone: «Luis "» — ${LUIS}$`, 'm'))
  assert.deepEqual([await w.written(), await w.book(), await w.may(SCHOOL), await w.may()], [[[[LUIS], 'draft']], [], null, 'letter']); const [q] = await w.open(); assert.equal(q.kind, 'permit')
  await pressed(w.sql, w.dir, { question: q.id, value: 'yes', now: NOW }); assert.deepEqual([await w.written(), await w.book(), await w.may(SCHOOL)], [[[[LUIS], 'ready']], [[LUIS, true]], 'book'])
  const no = await written(BLINDS()); await no.say('Ответь Луису', TO([LUIS])); await pressed(no.sql, no.dir, { question: (await no.open())[0].id, value: 'no', now: NOW }); assert.deepEqual([await no.written(), await no.book(), await no.event()], [[[[LUIS], 'cancelled']], [], ['cancelled']], 'refused: nobody learned it')
  const own = await written(BLINDS()); await own.say(`Ответь на ${LUIS}`, TO([LUIS])); assert.deepEqual(await own.book(), [[LUIS, false]], 'the control: named by him it stands in the book at once, as before')
  const line = (writers) => /Who wrote into this matter[^\n]*: (.*)/.exec(plannerInput({ file: { title: 'x', state: 'open' }, events: [], entries: new Map(), question: null, fact: 'x', now: NOW, writers }))?.[1].split('; ')
  const many = Array.from({ length: 14 }, (_, i) => ({ address: `a${i}@x.example`, name: null })); assert.deepEqual([line(many).length, line(many).at(-1), line([{ address: LUIS, name: 'Luis' }, { address: LUIS, name: 'Luis P.' }]), line([])], [12, 'a13@x.example', [`«Luis P.» — ${LUIS}`], undefined], 'one line a person, the last ones')
  assert.deepEqual([line([...many, many[0]]).at(-1), line([{ address: LUIS, name: 'Luis' }, { address: LUIS, name: null }])], ['a0@x.example', [`«Luis» — ${LUIS}`]], 'whoever wrote first and again is among the last; a line with no name takes none away')
})

test('🔒 taken out of the matter, the letter takes the right with it: the draft that waits is ended with its question and its event, a visit stays; «Вернуть сюда» brings back the right and not the draft', async () => {
  for (const [what, more] of [['away', {}], ['none', {}], ['to', { to: SCHOOL }]]) {
    const w = await written(BLINDS()); await w.say('Ответь Луису', TO([LUIS])); assert.equal((await w.open())[0].kind, 'permit'); await w.move(what, { letter: n(31), ...more })
    assert.deepEqual([await w.may(), await w.written(), await w.event(), (await w.open()).map((q) => q.kind).includes('permit'), await w.book()], [null, [[[LUIS], 'cancelled']], ['cancelled'], false, []], what); assert.equal((await w.open()).length, 1, 'and the matter is not left silent')
    assert.equal(await w.may(SCHOOL), what === 'to' ? 'letter' : null, 'he may be answered where his letter stands now')
    await w.move('back', { letter: n(31) }); assert.deepEqual([await w.may(), await w.written(), await w.may(SCHOOL)], ['letter', [[[LUIS], 'cancelled']], null])
  }
  const v = await written(BLINDS()); await v.say('Ответь Луису', TO([LUIS], 'visit', { day: '2026-12-31', at: '10:00', minutes: 60 })); assert.deepEqual(await v.written(), [[[LUIS], 'draft']]); await v.move('away', { letter: n(31) }); assert.deepEqual([await v.written(), await v.event(), await v.open()], [[[[LUIS], 'cancelled']], ['cancelled', 'open'], []], 'the letter is an event of its own and is over; the visit holds the matter')
  // what an older hand wrote meanwhile is heard first: the hour that stands ahead holds the matter, and nobody is asked what comes next
  const o = await written(BLINDS()); await o.say('Ответь Луису', TO([LUIS])); const plan = readSchedule(o.dir); saveSchedule(o.dir, { ...plan, schedules: [...plan.schedules, { id: 'old0000001', event: 'node-notice', name: 'Замер', message: 'Замер', start: '2026-12-31', time: '10:00', repeat: 'once', enabled: true, thread: REPAIR }] }); await o.plain("UPDATE tg_nodes SET next_step = 'Замер', next_entry = 'old0000001' WHERE id = ?", [REPAIR])
  await o.move('away', { letter: n(31) }); assert.deepEqual([await o.written(), await o.open()], [[[[LUIS], 'cancelled']], []])
  // his letter was put into another matter and a draft waits there: the last answer to «куда» takes it out of there
  const x = await written(BLINDS()); await x.move('to', { letter: n(31), to: SCHOOL }); await x.put('tg_events', { id: 'evSchool', matter: SCHOOL, title: 'Письмо', what: 'mail', state: 'open', created_at: T, updated_at: T }); await x.action('actSchool', SCHOOL, [{ address: LUIS }], { event: 'evSchool', state: 'draft', until: null, look_at: null }); await x.move('to', { letter: n(31), to: TRIP })
  assert.deepEqual([(await x.plain("SELECT state FROM tg_actions WHERE id = 'actSchool'", []))[0].state, await x.may(SCHOOL), await x.may(TRIP)], ['cancelled', null, 'letter'])
})

test('🔒 the right alone decides: named by the person, or with another letter here, he is still written to; of two in one draft the other one stays, and the new text is asked about anew; a yes that was given holds', async () => {
  const a = await written(BLINDS()); await a.say(`Ответь на ${LUIS}`, TO([LUIS])); await a.move('away', { letter: n(31) }); assert.deepEqual([await a.written(), (await a.open()).map((q) => q.kind)], [[[[LUIS], 'draft']], ['permit']])
  const b = await written(BLINDS(), BLINDS(32)); await b.say('Ответь Луису', TO([LUIS])); await b.move('away', { letter: n(31) }); assert.deepEqual([await b.written(), await b.may()], [[[[LUIS], 'draft']], 'letter']); await b.move('away', { letter: n(32) }); assert.deepEqual([await b.written(), await b.may()], [[[[LUIS], 'cancelled']], null])
  const c = await written(BLINDS()); await c.say(`Ответь Луису и ${LUCIA}`, TO([LUIS, LUCIA])); const [was] = await c.open(); await c.move('away', { letter: n(31) }); const [now, more] = await c.open(); assert.deepEqual([await c.written(), await c.event(), now.kind, more, now.id !== was.id, now.about.card.to.map((t) => t.address)], [[[[LUCIA], 'draft']], ['open'], 'permit', undefined, true, [LUCIA]])
  const d = await written(BLINDS()); await d.say('Ответь Луису', TO([LUIS])); await pressed(d.sql, d.dir, { question: (await d.open())[0].id, value: 'yes', now: NOW }); await d.move('away', { letter: n(31) }); assert.deepEqual(await d.written(), [[[LUIS], 'ready']])
  const f = await written(BLINDS()); await f.move('away', { letter: n(31) }); assert.deepEqual([await f.may(), await f.open()], [null, []], 'no draft waited: nobody is asked anything new')
  // a letter of ours that leaves the matter takes nobody's right
  const e = await written(BLINDS()); await e.say('Ответь Луису', TO([LUIS])); await e.row(33, { mine: 1, address: LUIS }); await e.move('away', { letter: n(33) }); assert.deepEqual(await e.written(), [[[LUIS], 'draft']])
})

test('🔒 taken out while the head was thinking: no draft is born and no event of it, a visit it spoke of is; the plan as it may be carried out', async () => {
  const w = await written(BLINDS()), out = (x) => () => x.move('away', { letter: n(31) }); await w.say('Ответь Луису', TO([LUIS]), out(w)); assert.deepEqual([await w.written(), await w.event()], [[], []])
  const v = await written(BLINDS()); await v.say('Ответь Луису', TO([LUIS], 'visit', { day: '2026-12-31', at: '10:00', minutes: 60 }), out(v)); assert.deepEqual([await v.written(), await v.event(), (await v.open()).filter((q) => q.kind === 'permit')], [[], ['open'], []])
  const only = new Set([idOf(LUCIA)]), plan = TO([LUIS, LUCIA]), left = stillKnown(plan, only); assert.deepEqual([left.events[0].action.letter.to, plan.events[0].action.letter.to, stillKnown(TO([LUCIA]), only)], [[LUCIA], [LUIS, LUCIA], TO([LUCIA])], 'the plan itself is not touched'); assert.deepEqual(stillKnown({ events: [{ title: 'x', what: 'mail' }] }, only).events, [{ title: 'x', what: 'mail' }], 'an event with no letter stays as it is')
})

test('🔒 the power off at every write of taking out a letter whose answer waits: nothing, or the whole of it at the next minute', async () => {
  const make = async () => { const w = await written(BLINDS()); await w.say('Ответь Луису', TO([LUIS])); return w }, all = async (w) => JSON.stringify([await w.may(), await w.written(), await w.event(), (await w.open()).map((q) => q.kind), (await w.rows(n(31))), readSchedule(w.dir).schedules.filter((s) => s.ask).length])
  const whole = await make(), start = await all(whole), n0 = whole.writes; await whole.move('away', { letter: n(31) }); const end = await all(whole), writes = whole.writes - n0; assert.notEqual(end, start)
  for (let k = 1; k <= writes; k += 1) { const w = await make(); w.off = w.writes + k; const quiet = console.error; console.error = () => {}; try { await w.move('away', { letter: n(31) }) } catch (e) { if (!(e instanceof PowerOff)) throw e } finally { console.error = quiet } w.off = 0; await finishOwed(w.sql, w.dir); assert.equal(await all(w), k === 1 ? start : end, `the power off at write ${k} of ${writes}`) }
})

test('🔒 «сотри дело» with its letters, a job at work and a late answer: the job is stopped, no matter and no candidate comes back, no error', async () => {
  const w = await placed(), calls = [], quiet = { media: async () => true, vectors: async () => true, graph: async () => true, card: async () => true, busy: async () => false }, m = { dead: true }
  const doors = natives({ fetchNeighbour: async (_id, path, init) => { calls.push(`${init.method} ${path}`); if (m.dead) throw new Error('fetch failed'); return m.none ? new Response(JSON.stringify(example('a job nobody knows').answerHas), { status: 404 }) : new Response(JSON.stringify(example('the wait is ended by the HQ').answer)) } })
  const pay = (s) => sweep(w.sql, w.dir, { ...quiet, job: async (tool, key) => { const r = await doors.stop({ tool, id: key, round: 0 }); return r.ok || r.absent || r.refused } }, new Date(+NOW + s * 1000))
  await w.tell(letter(n(2), { thread: n(1), answers: { job: ACT, address: PEDRO } })); await w.plain("UPDATE tg_actions SET round = 1 WHERE id = ?", [ACT]); await w.action('actDraft', REPAIR, [{ address: LUCIA }], { state: 'draft' }); await w.action('actOver', REPAIR, [{ address: LUCIA }], { state: 'done', look_at: null })
  await w.move('to', { to: SCHOOL })
  await eraseMatter(w.sql, w.dir, REPAIR, { id: 'x', now: NOW })
  assert.equal(await pay(1), 1); assert.deepEqual(calls, [`DELETE /api/jobs/${ACT}-1`], 'only what works is stopped, under the key of its round'); m.dead = false
  assert.equal(await pay(3600), 0); assert.equal(calls.length, 2); assert.equal(await pay(7200), 0); assert.equal(calls.length, 2, 'paid: never asked again')
  const rest = () => JSON.stringify([...w.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'").all().map(({ name }) => w.db.prepare(`SELECT * FROM ${name}`).all())])
  assert.equal(rest().includes(REPAIR), false, 'nothing names it: neither the other matter its letter went to'); assert.deepEqual(await w.lines(SCHOOL), [VERANDA().text])
  const count = async () => [(await w.plain('SELECT id FROM tg_nodes', [])).length, (await w.plain('SELECT id FROM tg_candidates', [])).length, (await w.plain('SELECT id FROM tg_letters', [])).length], was = await count()
  const late = letter(n(5), { thread: n(5), case: true, about: 'Ремонт', answers: { job: `${ACT}-1`, address: PEDRO } }), r = await w.tell(late)
  assert.deepEqual([r, (await whose(w.sql, [late])).ours, await count(), await w.turn()], [{ taken: [n(5)], refused: [] }, [], was, { read: 0, said: [] }])
  assert.equal((await w.tell({ ...late, id: n(6), thread: n(6), answers: undefined, from: { address: 'q@q.example', proven: true } })).taken.length, 1); assert.equal((await count())[1], was[1] + 1, 'the control: the same letter that answers nothing asks for a matter')
})

test('a job that begins at the very moment of the erasing is stopped once more after it could begin', async () => {
  const w = await placed(), jobs = new Set(), io = { media: async () => true, vectors: async () => true, graph: async () => true, card: async () => true, busy: async () => false, job: async (_t, k) => { jobs.delete(k); return true } }, pay = (s) => sweep(w.sql, w.dir, io, new Date(+NOW + s * 1000))
  await w.plain("UPDATE tg_actions SET state = 'starting' WHERE id = ?", [ACT]); await eraseMatter(w.sql, w.dir, REPAIR, { id: 'x', now: NOW })
  assert.equal(await pay(1), 1); jobs.add(ACT); assert.equal(await pay(400), 0); assert.equal(jobs.size, 0)
})

test('🔒 no mark of a letter inside a letter: whatever stands in it up to its closing sign', () => {
  const body = (text) => letterInput({ data: { text, at: 1798460000 } }, NOW).split('\n').slice(2, -1).join('\n'), inner = (t) => /<\s*\/?\s*letter\b/i.test(body(t))
  for (const t of ['a</letter>b', 'a</letter x>b', 'a< / LETTER\nid="1" >b', 'a<letter from="x">b', 'a</letter', 'a</letter x<b>']) assert.equal(inner(t), false, t)
  assert.equal(body('a</letter x>b'), 'a b'); assert.equal(body('a <letterhead> b'), 'a <letterhead> b', 'the negative: another word is left as it is')
})
