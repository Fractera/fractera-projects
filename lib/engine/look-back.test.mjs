// npm run test:look-back — a new matter asks the mail once for the letters before it, and a talk of the mail becomes a matter or does not (core step 1015): each beside its negative, the power off at every write.
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { readSchedule } from '../cron/pen.mjs'
import { bornFile } from '../projects/birth.mjs'
import { find as inTree, flush } from '../projects/mirror.mjs'
import { quietFile } from '../projects/next.mjs'
import { ensureTables } from '../projects/threads.mjs'
import { asksNow } from './answer.mjs'
import { eraseMatter } from './erase.mjs'
import { finishOwed, questionRow, takeQuestions } from './hand.mjs'
import { askCard } from './letter-cards.mjs'
import { bearCandidate, freeOf, lookBack, mailFind, offered, refuseCandidate, restOf } from './look-back.mjs'
import { inMatter } from './events.mjs'
import { pressed, work } from './loop.mjs'
import { ACT, example, letter, mailWorld, ME, n, NOW, PEDRO, PowerOff, REPAIR, SCHOOL, TRIP } from './mail-bench.mjs'
import { here, REFUSED_FOR } from './mail-in.mjs'
import { moveLetter } from './mail-move.mjs'
import { ask, heldBy, hold } from './questions.mjs'

const dirs = [], T = NOW.getTime() / 1000, KRAN = n(31), at = (s) => new Date(+NOW + s * 1000)
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const quietly = async (act) => { const log = console.error, lines = []; console.error = (x) => lines.push(String(x)); try { return [await act(), lines] } finally { console.error = log } }

/** The mail as the contract says: the latest `limit` letters that answer, given the oldest first; `until` is taken strictly (`< until`) or not, for nobody said which. The question by meaning is counted apart (`near`): `words` — what lies near, nothing unless said otherwise; null — the vectors are silent. */
function mail(letters, { strict = false } = {}) {
  const m = { letters, asked: [], near: [], dead: null, before: null, words: () => [] }
  m.find = async (body) => {
    m[body.about ? 'near' : 'asked'].push(body)
    if (m.dead) return m.dead
    if (body.about) return { letters: structuredClone(m.words?.(body) ?? []), more: false, meaning: Boolean(m.words) }
    const hit = m.letters.filter((l) => (body.threads?.includes(l.thread) || body.addresses?.some((a) => (l.mine ? l.to.includes(a) : l.from.address === a))) && (strict ? l.at < body.until : l.at <= body.until)).sort((a, b) => a.at - b.at), answer = { letters: structuredClone(hit.slice(-body.limit)), more: hit.length > body.limit, meaning: false }
    await m.before?.()
    return answer
  }
  return m
}
async function world(letters = [], how) {
  const w = await mailWorld(); dirs.push(w.dir)
  // the matters of the story have asked already
  for (const id of [REPAIR, TRIP, SCHOOL]) await w.put('tg_facts', { id: `look:${id}`, matter: id, kind: 'looked', data: '{"by":"keys"}', at: 1, state: 'done', deeds: '{}' })
  Object.assign(w, { mail: mail(letters, how), rest: restOf(), now: NOW })
  w.look = () => lookBack(w.sql, w.dir, { find: (b) => w.mail.find(b), clock: () => w.now, rest: w.rest })
  w.tell = (...l) => here(w.sql, w.dir, l, { now: w.now })
  w.lines = async (m) => w.plain('SELECT text, at, kind FROM tg_thread_events WHERE thread = ? ORDER BY rowid', [m])
  w.texts = async (m) => (await w.lines(m)).filter((r) => r.kind === 'letter').map((r) => r.text)
  w.rows = async (m) => w.plain('SELECT id, letter, thread, proof, state, event, created_at FROM tg_letters WHERE matter = ? ORDER BY at, rowid', [m])
  w.count = async (q) => Number((await w.plain(`SELECT COUNT(*) AS n FROM ${q}`, []))[0].n)
  w.cand = async () => (await w.plain('SELECT * FROM tg_candidates ORDER BY rowid DESC', []))[0]
  return w
}
const kran = (id, more = {}) => letter(n(id), { thread: KRAN, at: 1798474800 + (id - 31) * 60, from: { address: 'natalia.vega@example.com', name: 'Наталья Вега', proven: true }, who: 'Наталья Вега', gist: null, text: `Кран ${id}.`, ...more })
const FIRST = () => example('here: it takes several steps and has no matter').body.letters[0]
/** A talk of three letters that asks for a matter. */
const TALK = () => [FIRST(), kran(32), kran(33, { mine: true, from: { address: ME, proven: null }, to: ['natalia.vega@example.com'], text: 'Вы для Наталья Вега. Кран 33.' })]
async function asking(letters = TALK(), how) { const w = await world(letters, how); await w.tell(...letters.slice(0, 50)); return { w, c: await w.cand() } }
const bear = (w, c) => bearCandidate(w.sql, w.dir, { candidate: c.id, now: w.now })
/** A new matter whose letter to Pedro went out. */
const fresh = async (w, id = 'mtfresh00000', more = {}) => { await w.matter(id, 'Перетянуть кресло', T, { created_at: T, ...more }); await w.action(`act${id}`, id, [{ address: PEDRO }]); return id }
/** Every table and the calendar; a made-up id is known by its place alone, the hand's own list of what happened is left out. */
const shape = (w, but = []) => { const ids = new Map(); return JSON.stringify([...w.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'").all().filter(({ name }) => !['tg_facts', ...but].includes(name)).map(({ name }) => [name, w.db.prepare(`SELECT * FROM ${name} ORDER BY rowid`).all()]), w.db.prepare("SELECT id, matter, kind, state, data, answer FROM tg_facts WHERE kind = 'looked' ORDER BY rowid").all(), readSchedule(w.dir)], null, 1).replace(/\b[a-z0-9]{8}[0-9a-f]{8}\b/g, (x) => { if (!ids.has(x)) ids.set(x, `id${ids.size}`); return ids.get(x) }) }

test('🔒 the examples of `mail-find` word for word: the question by talk and address, by the title alone, and what is no question', async () => {
  const calls = [], by = example('look back by meaning, before the vectors'), door = (name) => mailFind({ fetchNeighbour: async (who, path, init) => { const body = JSON.parse(init.body), e = body.about ? by : example(name); calls.push([who, `${init.method} ${path}`, body]); return new Response(JSON.stringify(e.answer ?? e.answerHas), { status: e.status }) } })
  const w = await world(), one = example('look back by thread and address'), id = 'mtlook'
  await w.matter(id, 'Ремонт комода', one.body.until, { created_at: one.body.until }); await w.plain('UPDATE tg_actions SET matter = ?, input = ? WHERE id = ?', [id, JSON.stringify({ to: [{ address: PEDRO }] }), ACT]); await w.plain("UPDATE tg_actions SET state = 'done', until = 1700000000, ended_at = 1700000000", []); await w.row(1, { matter: id, mine: 1, event: 'evx', at: 1798448520 })
  const r = await lookBack(w.sql, w.dir, { find: door(one.name), clock: () => NOW, rest: restOf() })
  assert.deepEqual(calls, [['provides:mailbox', one.call, one.body], ['provides:mailbox', by.call, { ...by.body, about: 'Ремонт комода' }]], 'its talks and people first, then its title'); assert.deepEqual(r, { asked: 1, lines: 2, offers: 0, owed: 0 })
  assert.deepEqual(await w.lines(id), one.answer.letters.slice(1).map((l) => ({ text: l.text, at: l.at, kind: 'letter' }))); assert.equal(await w.count('tg_questions'), 0)
  const x = await world(); x.mail.words = null; await x.matter('mtabout', by.body.about, T, { created_at: T }); calls.length = 0
  await lookBack(x.sql, x.dir, { find: door(by.name), clock: () => NOW, rest: restOf() }); await lookBack(x.sql, x.dir, { find: door(by.name), clock: () => at(9999), rest: restOf() })
  assert.deepEqual([calls, await offered(x.sql, 'mtabout'), await x.count("tg_thread_events")], [[['provides:mailbox', by.call, by.body], ['provides:mailbox', by.call, by.body]], [], 0], 'nobody looked by meaning: asked again as a silent mail is')
  // it has somebody to ask about now: the one question that could not be asked before
  await x.action('actx', 'mtabout', [{ address: PEDRO }]); x.mail.letters = [letter(n(1))]; await x.look(); await x.look(); assert.deepEqual([x.mail.asked.map((b) => [b.addresses, b.until]), (await offered(x.sql, 'mtabout')).length], [[[[PEDRO], T]], 1])
  assert.deepEqual(await door('look back for nothing')({ limit: 20, lang: 'ru' }), { refused: true })
})

test('what is no answer: silent, on hold, no box, not in the form — the matter owes it still, and nothing of a letter is said aloud', async () => {
  const say = (status, body) => mailFind({ ms: 40, fetchNeighbour: async () => (status ? new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }) : new Promise(() => {})) })({})
  for (const [status, body] of [[0], [503, {}], [412, { ok: false, error: 'hold' }], [404, { error: 'x' }], [200, 'no json'], [200, { ok: false }], [200, { ok: true }], [200, { ok: true, letters: [], needs: 'box' }]]) assert.ok((await say(status, body)).why, `${status} ${JSON.stringify(body)}`)
  assert.ok((await mailFind({ fetchNeighbour: async () => { throw new Error('no element on this node gives «mailbox»') } })({})).why); assert.deepEqual(await say(200, { ok: true, letters: [] }), { letters: [], more: false, meaning: false })
})

test('🔒 a talk becomes a matter: the same id before and after, its letters keep their rows, their lines come once and at their own hours, no message, a check on the clock; the graph owes them and finds it by them', async () => {
  const { w, c } = await asking(), was = await w.rows(c.id); assert.deepEqual([c.state, was.map((r) => r.proof), await w.count(`tg_nodes WHERE id = '${c.id}'`)], ['open', ['first', 'thread', 'thread'], 0])
  assert.deepEqual(await bear(w, c), { ok: true, matter: c.id }); assert.deepEqual([(await w.cand()).state, await w.rows(c.id), await w.texts(c.id)], ['born', was, []], 'born at once, before the mail said a word')
  const s = readSchedule(w.dir).schedules; assert.deepEqual([s.length, s[0].thread, s[0].check, (await w.plain('SELECT next_entry, state, title, project FROM tg_nodes WHERE id = ?', [c.id]))[0]], [1, c.id, 0, { next_entry: s[0].id, state: 'open', title: 'Течёт кран на кухне', project: 'focus/current' }])
  assert.deepEqual(await w.look(), { asked: 1, lines: 3, offers: 0, owed: 0 })
  const rows = await w.rows(c.id), lines = await w.lines(c.id); assert.deepEqual(rows.map(({ event, ...r }) => r), was.map(({ event, ...r }) => r)); assert.ok(rows.every((r) => r.event))
  assert.deepEqual(lines, TALK().map((l) => ({ text: l.text, at: l.at, kind: 'letter' }))); assert.equal(await w.count("tg_questions WHERE kind = 'news'"), 0)
  const still = shape(w); assert.deepEqual(await w.look(), { asked: 0, lines: 0, offers: 0, owed: 0 }); assert.deepEqual([shape(w), w.mail.asked.length], [still, 1], 'asked once')
  const chunks = [], learn = async (g) => { chunks.push(...g.chunks) }, mirror = () => flush({ sql: w.plain, learn, placeOf: (p) => p }); await mirror()
  assert.ok(TALK().every((l) => chunks.some((x) => x.content.includes(l.text) && x.file_path.endsWith(c.id)))); assert.equal((await mirror()).threads, 0)
  assert.deepEqual((await inTree({ sql: w.plain, ask: async () => ({ chunks: chunks.filter((x) => /кран/i.test(x.content)), entities: [] }), text: 'кран на кухне' })).candidates.map((x) => x.thread.id), [c.id])
  await w.tell(kran(34)); assert.deepEqual([(await w.rows(c.id)).length, (await w.texts(c.id)).length, await w.count("tg_questions WHERE kind = 'news'")], [4, 4, 1], 'the next letter of the talk is a letter of the matter')
})

test('🔒 refused: nothing in the graph or among the matters, its number alone is left, the next letter bears nothing for thirty days, then it may; thirty days of silence are no refusal', async () => {
  const { w, c } = await asking(), no = () => refuseCandidate(w.sql, w.dir, { candidate: c.id, now: w.now }); assert.deepEqual(await no(), { ok: true }); const left = shape(w); assert.deepEqual(await no(), { ok: true }); assert.equal(shape(w), left)
  const chunks = []; await flush({ sql: w.plain, learn: async (g) => { chunks.push(...g.chunks) }, placeOf: (p) => p }); assert.equal(/кран/i.test(JSON.stringify(chunks)), false)
  assert.deepEqual([await w.cand(), (await w.rows(c.id)).map((r) => r.state), /кран/i.test(left), await bear(w, c), await w.look()], [{ ...c, state: 'no', title: '', address: null, last_at: T }, ['no', 'no', 'no'], false, { ok: false, why: 'gone' }, { asked: 0, lines: 0, offers: 0, owed: 0 }])
  const next = (id) => kran(id, { case: true, about: 'Кран' }), open = () => w.count("tg_candidates WHERE state = 'open'")
  w.now = at(REFUSED_FOR - 60); await w.look(); await w.tell({ ...next(35), at: T + REFUSED_FOR - 100 }); assert.deepEqual([await open(), await w.count(`tg_letters WHERE letter = '${n(35)}'`)], [0, 0])
  w.now = at(REFUSED_FOR + 60); await w.tell({ ...next(36), at: T + REFUSED_FOR }); assert.equal(await open(), 1)
  const { w: x, c: silent } = await asking(); x.now = at(REFUSED_FOR - 6000); await x.look(); assert.equal((await x.cand()).state, 'open', 'not yet'); x.now = at(REFUSED_FOR); await x.look()
  assert.deepEqual([await x.cand(), await x.count("tg_letters WHERE state = 'here'")], [{ ...silent, last_at: silent.last_at, state: 'no', title: '', address: null }, 0]); await x.tell({ ...next(35), at: T + REFUSED_FOR }); assert.equal(await x.count("tg_candidates WHERE state = 'open'"), 1, 'it asks again at once')
})

test('🔒 the power off at every write of a birth with its look back and of the answer to what it offers: nothing, or the whole of it once the power is back', async () => {
  const extra = () => letter(n(60), { thread: n(60), at: 1798470000, from: { address: 'natalia.vega@example.com', proven: true }, text: 'Наталья Вега. Смета.' })
  const make = async () => { const { w, c } = await asking(); w.mail.letters.push(extra()); return { w, c } }
  const steps = async (w, c) => { await bear(w, c); await w.look(); const [q] = await w.plain("SELECT id FROM tg_questions WHERE matter = ? AND kind = 'letters'", [c.id]); if (q) await pressed(w.sql, w.dir, { question: q.id, value: 'yes', now: w.now }) }
  const { w: whole, c: c0 } = await make(); whole.writes = 0; await steps(whole, c0); const end = shape(whole), all = whole.writes; assert.deepEqual([(await whole.texts(c0.id)).length, (await whole.rows(c0.id)).map((r) => r.proof)], [4, ['person', 'first', 'thread', 'thread']]); assert.ok(all > 20, `${all} writes`)
  let stops = 0
  for (let k = 1; k <= all; k += 1) {
    const { w, c } = await make(); w.writes = 0; w.off = k
    await quietly(async () => { try { await steps(w, c) } catch (e) { if (!(e instanceof PowerOff)) throw e } }); if (shape(w) !== end) stops += 1
    // what is there without anybody's press: a matter that owes, or no matter at all
    w.off = 0; await finishOwed(w.sql, w.dir); assert.equal(await w.count(`tg_letters WHERE matter = '${c.id}' AND event IS NOT NULL AND event NOT IN (SELECT id FROM tg_thread_events)`), 0)
    w.rest = restOf(); await steps(w, c); assert.equal(shape(w), end, `the power off at write ${k} of ${all}`)
  }
  assert.ok(stops >= all - 2, `${stops} stops of ${all}: only a value set again and the last mark leave nothing to finish`)
})

test('🔒 the agent\'s `add`, cut at every write: a matter that was born owes its look back, one that was not owes nothing', async () => {
  const add = (w) => bornFile(w.sql, w.dir, { project: 'home/repairs', title: 'Кресло', text: 'Перетянуть', at: T }, NOW), whole = await world(); whole.writes = 0; await add(whole); const all = whole.writes; assert.ok(all > 3)
  for (let k = 1; k <= all + 1; k += 1) {
    const w = await world(); w.writes = 0; w.off = k; await quietly(async () => { try { await add(w) } catch (e) { if (!(e instanceof PowerOff)) throw e } }); w.off = 0; await finishOwed(w.sql, w.dir)
    assert.equal((await w.look()).asked, k === 1 ? 0 : 1, `write ${k}`); assert.equal((await w.look()).asked, 0)
  }
})

test('🔒 the mail silent or with no box at that minute: born at once, nothing waits, nothing is written; asked again and rarer, then the lines come', async () => {
  const { w, c } = await asking(); w.mail.dead = { why: 'silent' }; await bear(w, c); const born = shape(w)
  assert.deepEqual([await w.look(), shape(w)], [{ asked: 0, lines: 0, offers: 0, owed: 1 }, born]); await w.look(); assert.equal(w.mail.asked.length, 1, 'not in the same minute')
  for (let s = 0; s < 3600; s += 60) { w.now = at(s); await w.look() }
  const asked = w.mail.asked.length; assert.ok(asked >= 6 && asked <= 12, `${asked} times in an hour`); assert.equal(shape(w), born)
  w.mail.dead = null; w.now = at(4300); assert.equal((await w.look()).lines, 3); assert.equal((await w.texts(c.id)).length, 3)
  // the letters of a talk came by halves: the second page is silent — the first one counts for nothing
  const long = Array.from({ length: 60 }, (_, i) => kran(31, { id: `k7m2qa-9${i}`, thread: KRAN, at: 1798470000 + i, text: `Письмо ${i}.` })), { w: x, c: d } = await asking([FIRST(), ...long]); await bear(x, d); const ask = x.mail.find; let k = 0
  x.mail.find = async (b) => ((k += 1) === 2 ? { why: 'silent' } : ask(b)); const before = shape(x); await x.look(); assert.equal(shape(x), before)
})

test('🔒 more than one answer holds: every letter of the talk comes, also those of one second; of the others only the latest fifty are offered', async () => {
  for (const strict of [false, true]) {
    const long = Array.from({ length: 170 }, (_, i) => kran(31, { id: `k7m2qa-9${i}`, thread: KRAN, at: 1798400000 + Math.floor(i / 3), text: `Письмо ${i}.` })), others = Array.from({ length: 70 }, (_, i) => letter(`k7m2qa-8${i}`, { thread: `k7m2qa-8${i}`, at: 1798300000 + i, from: { address: 'natalia.vega@example.com', proven: true } }))
    const { w, c } = await asking([FIRST(), ...long], { strict }); w.mail.letters = [FIRST(), ...long, ...others]; await bear(w, c); await w.look()
    assert.deepEqual([(await w.texts(c.id)).length, new Set(await w.texts(c.id)).size, (await offered(w.sql, c.id)).length <= 50, w.mail.asked.length <= 10, w.mail.asked.slice(1).every((b) => !b.addresses)], [171, 171, true, true, true])
    const ats = (await w.lines(c.id)).map((l) => l.at); assert.deepEqual(ats, [...ats].sort((a, b) => a - b), 'in the order of their hours')
  }
  const w = await world(Array.from({ length: 70 }, (_, i) => letter(`k7m2qa-8${i}`, { thread: `k7m2qa-8${i}`, at: 1798300000 + i }))), id = await fresh(w); await w.look(); assert.deepEqual([(await offered(w.sql, id)).length, w.mail.asked.length, JSON.parse((await w.plain('SELECT data FROM tg_facts WHERE id = ?', [`look:${id}`]))[0].data).more], [50, 1, true])
})

test('🔒 what is not taken: a letter of another live matter or of a talk that asks, one the person took out of this very talk, a talk they refused, a stranger\'s server, junk, another hand\'s letter; a closed matter\'s letter is offered', async () => {
  const him = (id, more = {}) => letter(n(id), { at: 1798450000 + id, ...more })
  const w = await world([him(1), him(2), him(3), him(4), him(5), him(6, { from: { address: PEDRO, proven: false } }), him(7, { spam: true }), him(8, { job: 'actGone', mine: true, from: { address: ME }, to: [PEDRO] }), him(9, { answers: { job: 'actGone', address: PEDRO } }), him(10, { kind: 'access' }), him(11, { thread: n(2) }), him(12, { answers: { job: 'actTrip', address: PEDRO } }), him(13, { mine: true, from: { address: ME, proven: null }, to: [PEDRO] }), him(14, { answers: { job: 'actover', address: PEDRO } })])
  await w.row(1, { matter: SCHOOL }); await w.row(2, { matter: SCHOOL }); await w.put('tg_candidates', { id: 'cand', thread: n(3), title: 'x', state: 'open', at: 1, last_at: T }); await w.row(3, { matter: 'cand' }); await w.put('tg_candidates', { id: 'cno', thread: n(4), title: '', state: 'no', at: 1, last_at: T - 100 }); await w.matter('mtover', 'Старое', 5, { state: 'done' }); await w.row(5, { matter: 'mtover' }); await w.action('actover', 'mtover', [{ address: PEDRO }], { state: 'done' })
  const id = await fresh(w); await w.look(); assert.deepEqual([(await offered(w.sql, id)).map((l) => l.id), await w.texts(id), (await w.plain('SELECT kind, text FROM tg_questions', [])).map((q) => `${q.kind}: ${q.text}`)], [[n(5), n(13), n(14)], [], ['letters: Добавить 3 письма?']])
  // the talk of the matter: the letter that was taken out stays out, the older ones come
  const { w: x, c } = await asking(); x.mail.dead = { why: 'silent' }; await bear(x, c); await x.look(); const out = { letter: n(32), matter: c.id, now: NOW }; assert.equal((await moveLetter(x.sql, x.dir, { ...out, do: 'away' })).ok, true)
  x.mail.dead = null; x.now = at(99); await x.look(); assert.deepEqual([(await x.texts(c.id)), (await x.rows(c.id)).map((r) => r.state)], [[FIRST().text, TALK()[2].text], ['here', 'no', 'here']])
  await moveLetter(x.sql, x.dir, { ...out, do: 'back' }); await x.look(); assert.equal((await x.texts(c.id)).length, 3, 'put back before its line ever came: the mail is asked for it')
  // a letter that stands in another live matter by the same talk: it stays there alone
  const { w: y, c: d } = await asking(); await bear(y, d); y.mail.letters.push(kran(30, { at: 1798474000 }), kran(29, { at: 1798473000 })); await y.row(30, { matter: SCHOOL, thread: KRAN, at: 1798474000, event: 'evs' }); await y.look(); assert.deepEqual([(await y.rows(d.id)).map((r) => r.letter), await y.texts(SCHOOL)], [[n(29), n(31), n(32), n(33)], []])
  // its last letter was taken out: nothing of the talk comes by code
  const { w: z, c: e } = await asking(); await bear(z, e); await moveLetter(z.sql, z.dir, { letter: n(33), matter: e.id, do: 'away', now: NOW }); z.mail.letters.push(kran(30, { at: 1798474000 })); await z.look(); assert.deepEqual([(await z.rows(e.id)).map((r) => [r.letter, r.state]), await offered(z.sql, e.id)], [[[n(31), 'here'], [n(32), 'here'], [n(33), 'no']], []])
})

test('🔒 moved before its line came: the other matter asks for it, and has its own words and not an address', async () => {
  const { w, c } = await asking(); await bear(w, c); await moveLetter(w.sql, w.dir, { do: 'to', letter: n(32), matter: c.id, to: SCHOOL, now: NOW }); assert.deepEqual(await w.texts(SCHOOL), [])
  w.mail.letters.push(kran(30, { at: 1798474000 })); await w.look(); assert.deepEqual([await w.texts(SCHOOL), (await w.rows(SCHOOL)).map((r) => `${r.letter} ${r.proof}`), (await w.texts(c.id)).length], [['Кран 32.'], [`${n(32)} person`], 3], 'the one letter, not its whole talk'); assert.deepEqual(w.mail.asked.filter((b) => !b.addresses), [{ threads: [KRAN], until: kran(32).at, limit: 50, lang: 'ru' }], 'an old matter asks for that letter alone')
  await moveLetter(w.sql, w.dir, { do: 'to', letter: n(32), matter: c.id, to: TRIP, now: at(5) }); await w.look(); assert.deepEqual([await w.texts(TRIP), (await w.rows(SCHOOL))[0].state], [['Кран 32.'], 'no'], 'the last answer is the true one')
})

test('🔒 told by `here` between the question and the answer: one row, one line; and a letter of the matter\'s own answer is not taken from the reader', async () => {
  const { w, c } = await asking(); await bear(w, c); w.mail.letters.push(kran(34)); w.mail.before = async () => { w.mail.before = null; await w.tell(kran(34)) }; await w.look()
  assert.deepEqual([(await w.rows(c.id)).map((r) => r.letter), (await w.texts(c.id)).length, await w.count("tg_questions WHERE kind = 'news'")], [[n(31), n(32), n(33), n(34)], 4, 1])
  const x = await world([letter(n(2))]), id = await fresh(x), reply = letter(n(2), { answers: { job: `act${id}`, address: PEDRO } }); x.mail.before = async () => { x.mail.before = null; await x.tell(reply) }; await x.look()
  assert.deepEqual([await x.texts(id), await offered(x.sql, id), await x.count("tg_facts WHERE kind = 'reply' AND state = 'new'")], [[], [], 1]); await x.look(); assert.deepEqual([await x.texts(id), x.mail.asked.length], [[], 1])
})

test('🔒 two births of one talk at once, two turns at once, a refusal beside a birth: one matter, one line each, one truth', async () => {
  const { w, c } = await asking(), [a, b] = await Promise.all([bear(w, c), bear(w, c)]); assert.deepEqual([a, b], [{ ok: true, matter: c.id }, { ok: true, matter: c.id }])
  const other = () => lookBack(w.sql, w.dir, { find: w.mail.find, clock: () => NOW, rest: restOf() }); await Promise.all([other(), other()])
  assert.deepEqual([await w.count(`tg_nodes WHERE id = '${c.id}'`), readSchedule(w.dir).schedules.length, (await w.texts(c.id)).length], [1, 1, 3]); assert.deepEqual(await refuseCandidate(w.sql, w.dir, { candidate: c.id }), { ok: false, why: 'gone' })
  const { w: x, c: d } = await asking(), [no, yes] = await Promise.all([refuseCandidate(x.sql, x.dir, { candidate: d.id, now: NOW }), bear(x, d)]); assert.equal([no.ok, yes.ok].filter(Boolean).length, 1); assert.equal(await x.count(`tg_nodes WHERE id = '${d.id}'`), yes.ok ? 1 : 0)
  for (const id of ['none', '', null, REPAIR]) assert.deepEqual([await bearCandidate(x.sql, x.dir, { candidate: id }), await refuseCandidate(x.sql, x.dir, { candidate: id })], [{ ok: false, why: 'gone' }, { ok: false, why: 'gone' }])
})

test('🔒 a matter erased while it owes, or while the mail is answering: nobody asks, nothing of it is written anywhere', async () => {
  const rest = (w) => JSON.stringify(w.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'").all().filter(({ name }) => name !== 'tg_mirror').map(({ name }) => w.db.prepare(`SELECT * FROM ${name}`).all()))
  const { w, c } = await asking(); w.mail.dead = { why: 'silent' }; await bear(w, c); await w.look(); await eraseMatter(w.sql, w.dir, c.id, { id: 'e', now: NOW }); w.mail.dead = null; w.now = at(999); const asked = w.mail.asked.length
  assert.deepEqual([await w.look(), w.mail.asked.length, rest(w).includes(c.id)], [{ asked: 0, lines: 0, offers: 0, owed: 0 }, asked, false])
  const { w: x, c: d } = await asking(); await bear(x, d); x.mail.before = async () => { x.mail.before = null; await eraseMatter(x.sql, x.dir, d.id, { id: 'e', now: NOW }) }; await x.look(); assert.deepEqual([x.mail.asked.length, rest(x).includes(d.id)], [1, false]); assert.deepEqual(await bear(x, d), { ok: false, why: 'gone' })
})

test('«Добавить 3 письма?»: «Да» — each at its own hour, but not one that found a matter meanwhile; «Нет» — none, for ever; pressed twice it is one', async () => {
  const make = async () => { const w = await world([1, 2, 3].map((i) => letter(n(i), { at: 1798400000 - i, text: `Письмо ${i}.` }))), id = await fresh(w); await w.look(); const [q] = await w.plain('SELECT id, text FROM tg_questions', []); assert.equal(q.text, 'Добавить 3 письма?'); return { w, id, q1: q.id } }
  const { w, id, q1 } = await make(); assert.equal((await offered(w.sql, id)).length, 3); await w.row(2, { matter: SCHOOL }); await w.put('tg_candidates', { id: 'cq', thread: n(3), title: 'x', state: 'open', at: 1, last_at: T }); await w.row(3, { matter: 'cq' }); await pressed(w.sql, w.dir, { question: q1, value: 'yes', now: NOW }); await pressed(w.sql, w.dir, { question: q1, value: 'yes', now: NOW })
  assert.deepEqual([await w.texts(id), (await w.rows(id)).map((r) => r.proof), await offered(w.sql, id), await w.count("tg_questions WHERE kind = 'news'")], [['Письмо 1.'], ['person'], [], 0])
  const { w: y, id: all, q1: q2 } = await make(); await pressed(y.sql, y.dir, { question: q2, value: 'yes', now: NOW }); assert.deepEqual(await y.texts(all), ['Письмо 3.', 'Письмо 2.', 'Письмо 1.'])
  const { w: x, id: no, q1: q3 } = await make(); await pressed(x.sql, x.dir, { question: q3, value: 'no', now: NOW }); await x.look(); assert.deepEqual([await x.texts(no), await offered(x.sql, no), x.mail.asked.length], [[], [], 1])
})

test('a letter the mail knows no more: a quarter of an hour it is waited for, then a line of who and when; the mail refuses — the same', async () => {
  const { w, c } = await asking(); w.mail.letters = TALK().slice(0, 2); await bear(w, c); await w.look(); w.now = at(600); await w.look(); assert.equal((await w.texts(c.id)).length, 2)
  w.now = at(1000); await w.look(); assert.deepEqual((await w.texts(c.id)).at(-1), 'Вы для natalia.vega@example.com.'); const asked = w.mail.asked.length; await w.look(); assert.equal(w.mail.asked.length, asked)
  const { w: x, c: d } = await asking(); x.mail.dead = { refused: true }; await bear(x, d); x.now = at(1000); await x.look(); assert.deepEqual([(await x.texts(d.id)).length, (await x.look()).owed], [3, 0])
})

test('🔒 a matter that breaks holds no other; one born before the release, closed or a folder owes nothing; the mark of the release is written once', async () => {
  const w = await world([letter(n(1))]), a = await fresh(w, 'mtaaaa'), b = await fresh(w, 'mtbbbb'), sql = w.sql; let k = 0; w.sql = async (t, p) => { if (/tg_letters l LEFT JOIN/.test(t) && (k += 1) === 1) throw new Error('torn'); return sql(t, p) }
  const [r, lines] = await quietly(() => w.look()); assert.deepEqual([r.asked, r.owed, lines.length, /Pedro|четверг/.test(lines.join())], [1, 1, 1, false]); w.now = at(700); assert.equal((await w.look()).asked, 1); assert.deepEqual([(await offered(w.plain, a)).length, (await offered(w.plain, b)).length], [1, 1])
  const x = await world(); await x.plain("UPDATE tg_mirror SET at = ? WHERE key = 'look:since'", [T]); await fresh(x, 'mtold', { created_at: T - 1 }); await fresh(x, 'mtover', { state: 'done' }); await fresh(x, 'mtfold', { kind: 'folder' }); assert.deepEqual([await x.look(), x.mail.asked], [{ asked: 0, lines: 0, offers: 0, owed: 0 }, []]); await fresh(x, 'mtnew'); assert.equal((await x.look()).asked, 1)
  await ensureTables(x.plain); assert.equal((await x.plain("SELECT at FROM tg_mirror WHERE key = 'look:since'", []))[0].at, T)
})

test('the loop does not think over any of it: no model, no message after a birth by a talk', async () => {
  const { w, c } = await asking(); await bear(w, c); await w.look(); const heads = [], said = []
  await work(w.sql, w.dir, { lang: 'ru', clock: () => NOW, run: async () => ({ ok: true }), think: async (p) => { heads.push(p); return { ok: false } }, say: async (l) => { said.push(...l); return { ok: true } } }); assert.deepEqual([heads, said], [[], []])
  assert.equal(await w.count(`tg_facts WHERE deeds LIKE '%Кран 3%'`), 0, 'no words of a letter stay in the deeds')
})

test('🔒 the person of a matter who became known later: the second question asks until its own hour, so a letter that came after the birth and found no matter is offered; the first one stays as it was', async () => {
  const w = await world([letter(n(1), { at: T - 500 }), letter(n(2), { at: T + 86_400 })]); w.mail.words = null; await w.matter('mtlate', 'Перетянуть кресло', T, { created_at: T }); await w.look()
  await w.plain('DELETE FROM tg_actions WHERE id = ?', [ACT]); w.now = at(86_500); await w.tell(letter(n(2), { at: T + 86_400, from: { address: PEDRO, proven: true } })); assert.equal(await w.count('tg_letters'), 0, 'nobody knows him')
  w.now = at(2 * 86_400); await w.look(); assert.deepEqual([w.mail.asked.length, w.mail.near.length], [0, 2], 'nobody is known yet: its title alone'); await w.action('actl', 'mtlate', [{ address: PEDRO }]); await w.look(); await w.look()
  assert.deepEqual([w.mail.asked, (await offered(w.sql, 'mtlate')).map((l) => l.id)], [[{ addresses: [PEDRO], until: T + 2 * 86_400, limit: 50, lang: 'ru' }], [n(1), n(2)]])
  const x = await world([letter(n(1)), letter(n(2), { at: T + 100 })]), id = await fresh(x); x.now = at(200); await x.look(); assert.deepEqual([x.mail.asked[0].until, (await offered(x.sql, id)).map((l) => l.id)], [T, [n(1)]], 'the control: the first question asks until the birth')
})

test('🔒 an idle minute reads at most ten times, whatever the number of matters: with nothing to ask, with a mail that is silent, with no mail at all; vectors that are silent for ever cost eight questions in ten minutes, and every matter has its turn', async () => {
  for (const [many, dead, dark] of [[40, null], [120, null], [40, { why: 'no element' }], [40, null, true]]) {
    const w = await world(); if (dark) w.mail.words = null; let reads = 0; const sql = w.sql; w.sql = (t, p) => { reads += 1; return sql(t, p) }; const minute = async (s) => { reads = 0; w.now = at(s); const all = () => w.mail.asked.length + w.mail.near.length, asked = all(); await w.look(); return [reads, all() - asked] }
    for (let i = 0; i < many; i += 1) { await w.matter(`mt${i}`, `Дело ${i}`, T, { created_at: T }); if (i % 3 === 0) await w.action(`a${i}`, `mt${i}`, [{ address: 'pedro@' }]) }
    w.mail.dead = dead; for (let s = 0; s < (dead ? 60 : 1200); s += 60) await minute(s)
    let asked = 0; for (let s = 1200; s < 3600; s += 60) { const [r, a] = await minute(s); asked += a; if (!(dark && a)) assert.ok(r <= 10, `${many} matters, ${dead ? 'no mail' : 'a mail'}: ${r} reads`); if (dead && !a) assert.ok(r <= 2, `before its hour: ${r}`) }
    assert.equal(asked > 0, Boolean(dead || dark), 'a silent mail is asked again, an answered matter is not')
    if (dark) assert.deepEqual([asked <= 40, new Set(w.mail.near.map((b) => b.about)).size], [true, many], `${asked} questions in forty minutes`)
  }
})

test('🔒 an address that is none among good ones is not asked about: the good ones are, and the matter is answered', async () => {
  const w = await world([letter(n(1))]), id = await fresh(w); await w.action('actbad', id, [{ address: 'pedro@' }, { address: '' }, {}, { address: 'a b@c.example' }, { address: ` ${PEDRO.toUpperCase()} ` }]); await w.look(); assert.deepEqual([w.mail.asked[0].addresses, (await offered(w.sql, id)).length], [[PEDRO], 1])
  const x = await world(); await x.matter('mtbad', 'Кресло', T, { created_at: T }); await x.action('actbad', 'mtbad', [{ address: 'pedro@' }]); await x.look(); await x.look(); assert.deepEqual([x.mail.asked, x.mail.near], [[], [{ about: 'Кресло', limit: 20, lang: 'ru' }]], 'nobody but them: by its title, once')
})

test('🔒 a letter that came by the look back first and by `here` after it: the person hears of it once; one that answers our letter is left to the reader', async () => {
  const { w, c } = await asking(), news = async (x) => (await x.plain("SELECT text FROM tg_questions WHERE kind = 'news' ORDER BY rowid", [])).map((q) => q.text); await bear(w, c); const mine = kran(35, { mine: true, from: { address: ME, proven: null }, to: ['natalia.vega@example.com'] })
  w.mail.letters.push(kran(34), mine); await w.look(); assert.deepEqual([(await w.texts(c.id)).length, await news(w)], [5, []]); const lines = await w.lines(c.id)
  assert.deepEqual((await w.tell(kran(34), mine, TALK()[1])).taken.length, 3); await w.tell(kran(34), mine); assert.deepEqual([await news(w), await w.lines(c.id)], [['✉️ Письмо от Наталья Вега.'], lines], 'once, its own line stays; not of a letter of theirs, not of one told before')
  const y = await asking(); await bear(y.w, y.c); y.w.mail.letters.push(kran(34)); await y.w.look(); await moveLetter(y.w.sql, y.w.dir, { do: 'away', letter: n(34), matter: y.c.id, now: NOW }); await y.w.tell(kran(34)); assert.deepEqual(await news(y.w), [], 'taken out before it was told: silence')
  const x = await world(), id = await fresh(x), reply = letter(n(2), { thread: n(1), answers: { job: `act${id}`, address: PEDRO } }); await x.row(1, { matter: id, mine: 1, event: 'evx', action: `act${id}`, at: 1798440100 }); await x.put('tg_events', { id: `ev-act${id}`, matter: id, title: 'Написать Педро', state: 'open', created_at: T, updated_at: T }); x.mail.letters = [reply]; await x.look()
  // the talk began before our letter: what was written before it answers nothing
  const v = await world(), old = await fresh(v); await v.row(1, { matter: old, mine: 1, event: 'evx', action: `act${old}`, at: 1798440100 }); await v.put('tg_events', { id: `ev-act${old}`, matter: old, title: 'x', state: 'open', created_at: T, updated_at: T }); v.mail.letters = [letter(n(3), { thread: n(1), at: 1798440000 })]; await v.look(); assert.equal((await v.texts(old)).length, 1)
  // the matter is torn when the mail tells of it: the letter is refused, stays owed, and is said when it is mended
  const { w: t, c: torn } = await asking(); await bear(t, torn); t.mail.letters.push(kran(34)); await t.look(); const sql = t.sql; t.sql = async (q, p) => { if (/tg_forks/.test(q) && p?.includes(torn.id)) throw new Error('torn'); return sql(q, p) }
  const [no] = await quietly(() => t.tell(kran(34))); assert.deepEqual([no, await news(t)], [{ taken: [], refused: [{ id: n(34), why: 'matter' }] }, []]); t.sql = sql; await t.tell(kran(34)); assert.equal((await news(t)).length, 1)
  assert.deepEqual([await x.texts(id), await offered(x.sql, id)], [[], []]); await x.tell(reply); assert.equal(await x.count("tg_facts WHERE kind = 'reply' AND state = 'new'"), 1)
})

test('🔒 the power off at every write of the telling of a letter that was looked back at: one message in the end', async () => {
  const make = async () => { const { w, c } = await asking(); await bear(w, c); w.mail.letters.push(kran(34)); await w.look(); w.writes = 0; return w }, whole = await make(); await whole.tell(kran(34)); const all = whole.writes; assert.ok(all >= 3)
  for (let k = 1; k <= all; k += 1) { const w = await make(); w.off = k; await quietly(async () => { try { await w.tell(kran(34)) } catch (e) { if (!(e instanceof PowerOff)) throw e } }); w.off = 0; await finishOwed(w.sql, w.dir); await w.tell(kran(34)); assert.equal(await w.count("tg_questions WHERE kind = 'news'"), 1, `write ${k} of ${all}`) }
})

// ── by meaning (part 2, 10) ──
const near = (id, more = {}) => letter(n(id), { from: { address: `shop${id}@x.example`, name: `Лавка ${id}`, proven: true }, who: `Лавка ${id}`, text: `Лавка ${id}. Комод.`, ...more })
test('🔒 by the contract: what lies near the title is offered, the nearest first and never by its hour; what stands in another live matter is not; not one of them is a line, a row or a message', async () => {
  const e = example('look back by meaning'), none = example('look back by meaning, nothing is near'), w = await world(); for (const id of [1, 2]) await w.row(id, { event: `line${id}` })
  const door = mailFind({ fetchNeighbour: async (_w, _p, init) => { const body = JSON.parse(init.body); w.mail.near.push(body); const a = body.about === none.body.about ? none : e; return new Response(JSON.stringify(a.answer)) } }), look = (s) => lookBack(w.sql, w.dir, { find: door, clock: () => at(s), rest: w.rest })
  await w.plain('DELETE FROM tg_questions', []); const rows = await w.count('tg_letters'); await w.matter('mtnear', e.body.about, T, { created_at: T }); await look(0)
  assert.deepEqual(w.mail.near, [e.body]); assert.deepEqual((await offered(w.sql, 'mtnear')).map((l) => [l.id, l.text]), [[n(51), 'Maderas Norte. Доска для комода. Заказ готов, забрать до 4 января.'], [n(12), 'Lucía Muebles. Посмотрит комод по фото, просит размеры.']])
  assert.deepEqual([await w.count('tg_letters'), await w.lines('mtnear'), (await w.plain('SELECT kind, text FROM tg_questions', [])).map((q) => `${q.kind}: ${q.text}`)], [rows, [], ['letters: Добавить 2 письма?']], 'added by itself — the negative')
  await w.matter('mtdog', none.body.about, T, { created_at: T }); await look(60); await look(9999); assert.deepEqual([w.mail.near.length, w.mail.near[1], await offered(w.sql, 'mtdog')], [2, none.body, []], 'looked for and not found is an answer: nobody asks again')
})
test('after those its people\'s addresses brought, each once; a letter that asks by itself, one of a refused talk and a closed one are not offered; a server that did not prove itself says nothing against words', async () => {
  const w = await world([near(2, { at: 1798450200, from: { address: PEDRO, proven: true } }), near(1, { at: 1798450100, from: { address: PEDRO, proven: true } }), near(3, { from: { address: PEDRO, proven: false } })]); await w.plain('DELETE FROM tg_letters', []); await w.plain("DELETE FROM tg_actions", [])
  w.mail.words = () => [near(9, { from: { address: 'small@x.example', proven: null } }), near(1, { at: 1798450100, from: { address: PEDRO, proven: true } }), near(4, { kind: 'access' }), near(5), near(6), near(7), near(8, { mine: true, from: { address: ME, proven: false }, to: ['new@x.example'] })]
  await w.put('tg_candidates', { id: 'c6', thread: n(6), state: 'no', at: 1, last_at: T }); await w.row(7, { matter: SCHOOL, thread: n(7), state: 'here' }); await w.matter('mtnew', 'Комод', T, { created_at: T }); await w.action('actn', 'mtnew', [{ address: PEDRO }]); await w.look()
  assert.deepEqual((await offered(w.sql, 'mtnew')).map((l) => l.id), [1, 2, 9, 5, 8].map((x) => n(x)))
})
test('🔒 the vectors silent: what the talks and the people brought stands at once, the title is asked about again after one minute, two, four; the mail speaks — the letters join the question and nobody asks any more; what the person refused meanwhile does not come back', async () => {
  const w = await world([near(1, { from: { address: PEDRO, proven: true } })]); await w.plain('DELETE FROM tg_letters', []); await w.plain("DELETE FROM tg_actions", []); w.mail.words = null; await w.matter('mtdark', 'Комод', T, { created_at: T }); await w.action('actd', 'mtdark', [{ address: PEDRO }])
  const when = []; for (let m = 0; m <= 20; m += 1) { w.now = at(m * 60); const had = w.mail.near.length; await w.look(); if (w.mail.near.length > had) when.push(m) }
  assert.deepEqual([when, w.mail.asked.length, (await offered(w.sql, 'mtdark')).map((l) => l.id)], [[0, 1, 3, 7, 15], 1, [n(1)]])
  await inMatter(w.sql, w.dir, { kind: 'asked', matter: 'mtdark', now: w.now }, async (h, file) => { const { takeOffered } = await import('./look-back.mjs'); return takeOffered(h, file, false) }); assert.deepEqual(await offered(w.sql, 'mtdark'), [])
  w.mail.words = () => [near(1, { from: { address: PEDRO, proven: true } }), near(2)]; w.now = at(3600); await w.look(); assert.deepEqual((await offered(w.sql, 'mtdark')).map((l) => l.id), [n(2)]); const all = w.mail.near.length; w.now = at(9999); await w.look(); assert.deepEqual([w.mail.near.length, w.mail.asked.length], [all, 1])
})
test('one matter may wait for its vectors while another is answered: the mail is asked about both, each at its own hour', async () => {
  const w = await world(); w.mail.words = null; await w.matter('mta', 'Первое', T, { created_at: T }); await w.matter('mtb', 'Второе', T, { created_at: T }); const find = w.mail.find; w.mail.find = async (b) => (b.about === 'Второе' ? { letters: [], more: false, meaning: true, seen: w.mail.near.push(b) } : find(b))
  const when = []; for (let m = 0; m <= 8; m += 1) { w.now = at(m * 60); const had = w.mail.near.length; await w.look(); when.push(...w.mail.near.slice(had).map((b) => `${m} ${b.about}`)) }
  assert.deepEqual(when, ['0 Второе', '0 Первое', '1 Первое', '3 Первое', '7 Первое'])
})

// ── the question itself (the drawing 2a) ──
test('🔒 «Добавить 3 письма?» is asked by code, once: it rings nowhere, holds nothing, no other question ends it and no words in the talk answer it; more were found — the same question counts them', async () => {
  const w = await world([near(1, { from: { address: PEDRO, proven: true } })]); await w.plain('DELETE FROM tg_letters', []); await w.plain('DELETE FROM tg_actions', []); w.mail.words = null
  const id = await fresh(w, 'mtoffer00000'), asks = () => w.plain('SELECT id, kind, state, text, shown, live, entry FROM tg_questions WHERE matter = ? ORDER BY rowid', [id])
  await w.look(); const [q] = await asks(); assert.deepEqual({ ...q, id: '' }, { id: '', kind: 'letters', state: 'open', text: 'Добавить письмо?', shown: T, live: 0, entry: null }); assert.equal((await takeQuestions(w.sql, w.dir, at(9 * 3600))).length, 0, 'nobody is rung')
  w.mail.words = () => [near(2), near(3)]; w.now = at(60); await w.look(); assert.deepEqual((await asks()).map((x) => [x.id, x.text]), [[q.id, 'Добавить 3 письма?']])
  await w.plain('DELETE FROM tg_actions', []); assert.equal(await asksNow(w.sql, id), false)
  const holdIt = () => inMatter(w.sql, w.dir, { kind: 'x', matter: id, now: w.now }, async (h, file) => ({ was: await heldBy(h, file), held: await hold(h, file, { lang: 'ru' }) }))
  assert.deepEqual(await holdIt().then(({ was, held }) => [was, held]), [null, 'question']); assert.deepEqual((await asks()).map((x) => [x.kind, x.state]), [['letters', 'open'], ['next', 'open']]); assert.equal(await asksNow(w.sql, id), true)
  await inMatter(w.sql, w.dir, { kind: 'x', matter: id, now: w.now }, (h, file) => ask(h, file, { kind: 'cap', text: 'Продолжать?', buttons: [['yes', 'Да']] }).then(() => ({}))); assert.deepEqual((await asks()).map((x) => [x.kind, x.state]), [['letters', 'open'], ['next', 'gone'], ['cap', 'open']])
  await pressed(w.sql, w.dir, { question: q.id, value: 'yes', now: w.now }); assert.deepEqual([(await w.texts(id)).length, (await asks()).map((x) => [x.kind, x.state])], [3, [['letters', 'answered'], ['next', 'gone'], ['cap', 'open']]], 'its answer ends nothing but itself')
})
test('an offer with nothing left to answer is over by itself: each of its letters found a matter meanwhile, or its own matter is closed; one letter left — it stands and counts one', async () => {
  const make = async () => { const w = await world([1, 2].map((i) => letter(n(i), { at: 1798400000 - i, text: `Письмо ${i}.` }))), id = await fresh(w); await w.look(); return { w, id, state: async () => (await w.plain("SELECT state FROM tg_questions WHERE kind = 'letters'", []))[0].state } }
  const a = await make(); await a.w.row(1, { matter: SCHOOL }); await a.w.look(); assert.equal(await a.state(), 'open'); assert.deepEqual((await freeOf({ sql: a.w.sql }, a.id, await offered(a.w.sql, a.id))).fresh.map((l) => l.id), [n(2)])
  await a.w.row(2, { matter: SCHOOL }); await a.w.look(); assert.equal(await a.state(), 'gone')
  const b = await make(); await b.w.plain("UPDATE tg_nodes SET state = 'done' WHERE id = ?", [b.id]); await b.w.look(); assert.equal(await b.state(), 'gone')
})
test('🔒 the text of the offer follows its letters, as its card does: three were offered, one found another matter — «Ждут вас» and the base say two; nothing changed — nothing is written; made quiet in that very moment, it is not asked anew', async () => {
  const make = async () => { const w = await world([1, 2, 3].map((i) => letter(n(i), { at: 1798400000 - i, text: `Письмо ${i}.` }))), id = await fresh(w); await w.look(); return { w, id, asks: () => w.plain("SELECT id, state, text FROM tg_questions WHERE kind = 'letters' ORDER BY rowid", []), facts: async () => (await w.plain("SELECT COUNT(*) AS n FROM tg_facts WHERE kind = 'offer-over'", []))[0].n } }
  const a = await make(), [q] = await a.asks(); assert.equal(q.text, 'Добавить 3 письма?'); await a.w.look(); assert.equal(await a.facts(), 0)
  await a.w.row(1, { matter: SCHOOL }); await a.w.look(); assert.deepEqual(await a.asks(), [{ id: q.id, state: 'open', text: 'Добавить 2 письма?' }]); const row = questionRow((await a.w.plain('SELECT * FROM tg_questions WHERE id = ?', [q.id]))[0])
  assert.equal((await askCard(a.w.plain, row, { lang: 'ru', href: 'ru', zone: 'UTC', now: a.w.now })).form.title, 'Добавить 2 письма?'); await a.w.look(); assert.equal(await a.facts(), 1, 'once for each change')
  await a.w.row(2, { matter: SCHOOL }); await a.w.look(); assert.deepEqual(await a.asks(), [{ id: q.id, state: 'open', text: 'Добавить письмо?' }])
  const b = await make(), real = b.w.sql; await b.w.row(1, { matter: SCHOOL })
  b.w.sql = async (text, params) => { const rows = await real(text, params); if (text.startsWith('SELECT q.matter, q.text')) { b.w.sql = real; await quietFile(real, b.w.dir, b.id, null, b.w.now, 'ru') } return rows }; await b.w.look(); assert.deepEqual((await b.asks()).map((x) => x.state), ['gone'])
})
