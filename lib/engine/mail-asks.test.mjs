// npm run test:mail-asks — the one question under a letter and the person's word about a guess (core step 1015, part 2; mail-asks.mjs): each beside its negative, the power off at every write.
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { eraseMatter } from './erase.mjs'
import { finishOwed } from './hand.mjs'
import { bearCandidate, lookBack, refuseCandidate, restOf } from './look-back.mjs'
import { answerGuess, underLetters } from './mail-asks.mjs'
import { example, letter, mailWorld, n, NOW, PowerOff, REPAIR, SCHOOL, TRIP } from './mail-bench.mjs'
import { here, REFUSED_FOR } from './mail-in.mjs'
import { moveLetter } from './mail-move.mjs'

const dirs = [], DAY = 86_400, at = (s) => new Date(+NOW + s * 1000), GUESS = 'here: the model guessed a matter', CASE = 'here: it takes several steps and has no matter', WOOD = n(51), WHY = 'в письме доска для комода'
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const quietly = async (act) => { const had = console.error; console.error = () => {}; try { return await act() } finally { console.error = had } }
const guessed = () => example(GUESS).body.letters[0]
/** A letter of the same shop, in the same talk unless said otherwise. */
const wood = (id, more = {}) => letter(n(id), { thread: WOOD, at: guessed().at + (id - 51) * 60, from: { address: 'pedidos@maderas-norte.example', name: 'Maderas Norte', proven: true }, who: 'Maderas Norte', gist: null, text: `Доска ${id}.`, guess: { ref: REPAIR, why: `повод ${id}`, sure: false }, ...more })
async function world() {
  const w = await mailWorld(); dirs.push(w.dir)
  for (const id of [REPAIR, TRIP, SCHOOL]) await w.put('tg_facts', { id: `look:${id}`, matter: id, kind: 'looked', data: '{"by":"keys"}', at: 1, state: 'done', deeds: '{}' })
  Object.assign(w, { now: NOW, rest: restOf(), box: [guessed()], asked: [] })
  w.tell = (...l) => { w.box.push(...l); return here(w.sql, w.dir, l, { now: w.now }) }
  w.look = () => lookBack(w.sql, w.dir, { rest: w.rest, clock: () => w.now, find: async (b) => { w.asked.push(b); return { letters: structuredClone(w.box.filter((l) => b.threads?.includes(l.thread) && l.at <= b.until)), more: false, meaning: false } } })
  w.press = (what, id = WOOD, matter = REPAIR) => answerGuess(w.sql, w.dir, { do: what, letter: id, matter, now: w.now })
  w.under = async (...ids) => { const m = await underLetters(w.sql, ids.length ? ids : [WOOD]); return ids.length > 1 ? ids.map((i) => m.get(i) ?? null) : m.get(ids[0] ?? WOOD) ?? null }
  w.rows = async (thread = WOOD) => (await w.plain('SELECT letter, matter, state, proof, why, event FROM tg_letters WHERE thread = ? ORDER BY at, rowid', [thread])).map((r) => [r.letter.slice(-2), r.matter, r.state, r.proof, r.why, Boolean(r.event)])
  w.count = async (q) => Number((await w.plain(`SELECT COUNT(*) AS n FROM ${q}`, []))[0].n)
  w.lines = () => w.plain("SELECT text, at FROM tg_thread_events WHERE kind = 'letter' ORDER BY rowid", [])
  return w
}
const asked = async (name) => { const w = await world(), e = example(name); assert.deepEqual(await here(w.sql, w.dir, e.body.letters, { now: NOW }), { taken: e.answer.taken, refused: [] }); return { w, e } }
/** Every table but the facts, whose own ids are new at every run. */
const shape = (w) => JSON.stringify(w.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'").all().filter(({ name }) => name !== 'tg_facts').map(({ name }) => [name, w.db.prepare(`SELECT * FROM "${name}" ORDER BY rowid`).all()]))

test('🔒 by the contract: a guess is one question with its reason, a talk of several steps is another; neither is a line, a message or a word in any other table', async () => {
  const { w, e } = await asked(GUESS); assert.deepEqual(await w.under(), { ask: 'guess', matter: REPAIR, title: e.after.maybe[WOOD], why: WHY }); assert.deepEqual([await w.count('tg_thread_events'), await w.count('tg_questions')], [e.after.events, e.after.messagesToThePerson])
  assert.deepEqual(w.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(({ name }) => name).filter((t) => JSON.stringify(w.db.prepare(`SELECT * FROM "${t}"`).all()).includes(WHY)), ['tg_letters'], 'the reason is kept beside the row alone')
  const c = await asked(CASE), [talk] = await c.w.plain('SELECT * FROM tg_candidates', []); assert.deepEqual(await c.w.under(n(31)), { ask: 'matter', candidate: talk.id, title: c.e.after.candidate.title }); assert.equal(await c.w.count('tg_questions'), 0)
})
test('🔒 one question under a letter: one that has a matter asks nothing, even when it takes several steps or a guess stands beside; a guess stands before a new matter; a day of fifty letters is one read, as a day of five', async () => {
  const { w } = await asked(GUESS); await w.row(70); await w.row(70, { matter: SCHOOL, state: 'maybe', proof: 'model', why: 'x' }); await w.row(71, { state: 'no' }); await w.row(72, { matter: 'cand', proof: 'first' }); await w.row(72, { matter: REPAIR, state: 'maybe', proof: 'model', why: 'y' }); await w.put('tg_candidates', { id: 'cand', thread: n(72), title: 'Кран', state: 'open', at: 1, last_at: 1798450000 })
  assert.deepEqual(await w.under(n(70), n(71), n(72), n(73), WOOD), [{ in: { id: REPAIR, title: 'Ремонт комода', project: 'home/repairs', how: 'said' } }, null, { ask: 'guess', matter: REPAIR, title: 'Ремонт комода', why: 'y' }, null, { ask: 'guess', matter: REPAIR, title: 'Ремонт комода', why: WHY }])
  const reads = async (list) => { let k = 0; await underLetters(async (q, p) => { k += 1; return w.plain(q, p) }, list); return k }
  assert.deepEqual([await reads(Array.from({ length: 5 }, (_, i) => n(10 + i))), await reads(Array.from({ length: 50 }, (_, i) => n(10 + i))), await reads([])], [1, 1, 0])
  // a closed matter still says whose the letter is; a guess into one asks nothing
  await w.plain("UPDATE tg_nodes SET state = 'done' WHERE id = ?", [REPAIR]); assert.deepEqual(await w.under(n(70), WOOD), [{ in: { id: REPAIR, title: 'Ремонт комода', project: 'home/repairs' } }, null])
})
test('🔒 «Да»: the letter is of the matter by the person\'s own hand, its line comes at its own hour, nobody\'s phone rings, the next letter of the talk needs no question; pressed twice it is gone', async () => {
  const { w } = await asked(GUESS); assert.deepEqual(await w.press('yes'), { ok: true }); assert.deepEqual(await w.rows(), [['51', REPAIR, 'here', 'person', null, false]]); assert.equal((await w.under()).in.id, REPAIR)
  w.now = at(60); await w.look(); assert.deepEqual([await w.lines(), w.asked.length, await w.count('tg_questions')], [[{ text: guessed().text, at: guessed().at }], 1, 0]); assert.deepEqual((await w.rows())[0].at(-1), true)
  const was = shape(w); for (const what of ['yes', 'no']) assert.deepEqual(await w.press(what), { ok: false, why: 'gone' }); assert.equal(shape(w), was, 'a second press changes nothing')
  await w.tell(wood(52)); assert.deepEqual((await w.rows()).at(-1).slice(0, 5), ['52', REPAIR, 'here', 'thread', null]); assert.equal(await w.count("tg_questions WHERE kind = 'news'"), 1, 'the next one is told as any letter of a matter')
})
test('🔒 «Нет»: the pair is never asked again, by this letter or the next one of its talk; another matter may be guessed, another talk too', async () => {
  const { w } = await asked(GUESS); assert.deepEqual(await w.press('no'), { ok: true }); assert.deepEqual([await w.rows(), await w.under(), await w.count('tg_thread_events')], [[['51', REPAIR, 'no', 'person', null, false]], null, 0])
  await w.tell(guessed(), wood(52)); assert.deepEqual([await w.under(WOOD, n(52)), (await w.rows()).length], [[null, null], 1], 'asked again — the negative')
  await w.tell(wood(53, { guess: { ref: SCHOOL, why: 'z', sure: false } }), wood(54, { thread: n(54) })); assert.deepEqual((await w.under(n(53), n(54))).map((x) => x.matter), [SCHOOL, REPAIR])
  // it takes several steps: the refused guess does not stand in the way of a matter of its own
  await w.tell(wood(55, { case: true, about: 'Новая полка' })); assert.equal((await w.under(n(55))).title, 'Новая полка')
  // taken out of a matter by the person's hand is a no as well
  const m = await world(); await m.row(60, { thread: WOOD, state: 'here' }); await moveLetter(m.sql, m.dir, { do: 'away', letter: n(60), matter: REPAIR, now: NOW }); await m.tell(wood(61)); assert.equal(await m.under(n(61)), null)
})
test('one word is for the whole talk: two letters guessed into one matter are answered at once, a third one guessed elsewhere waits', async () => {
  for (const [what, state] of [['yes', 'here'], ['no', 'no']]) {
    const { w } = await asked(GUESS); await w.tell(wood(52), wood(53, { guess: { ref: SCHOOL, why: 'z', sure: false } })); await w.press(what, n(52)); assert.deepEqual((await w.rows()).map((r) => [r[0], r[2]]), [['51', state], ['52', state], ['53', 'maybe']])
    if (what === 'yes') { w.now = at(60); await w.look(); assert.deepEqual((await w.lines()).map((l) => l.text), [guessed().text, 'Доска 52.']) }
  }
})
test('🔒 gone, and not a row is written: the matter ended, the letter was taken out or put elsewhere in between, no such guess, a body that is no body', async () => {
  const { w } = await asked(GUESS), n0 = () => shape(w)
  for (const [spoil, mend] of [["UPDATE tg_nodes SET state = 'done' WHERE id = 'mt4f9c2a'", "UPDATE tg_nodes SET state = 'open' WHERE id = 'mt4f9c2a'"], ["UPDATE tg_letters SET state = 'no' WHERE letter LIKE '%51'", "UPDATE tg_letters SET state = 'maybe' WHERE letter LIKE '%51'"]]) { await w.plain(spoil, []); const was = n0(); for (const what of ['yes', 'no']) assert.deepEqual(await w.press(what), { ok: false, why: 'gone' }, spoil); assert.equal(n0(), was); await w.plain(mend, []) }
  await w.row(51, { matter: SCHOOL }); assert.deepEqual(await w.press('yes'), { ok: false, why: 'gone' }); await w.plain("DELETE FROM tg_letters WHERE matter = ?", [SCHOOL]); const was = n0()
  assert.deepEqual([await w.press('yes', n(77)), await w.press('yes', WOOD, TRIP), await w.press('maybe'), await w.press('yes', 'x'), await w.press('yes', WOOD, '')].map((r) => r.why), ['gone', 'gone', 'bad', 'bad', 'bad']); assert.equal(n0(), was); assert.deepEqual(await w.press('yes'), { ok: true }, 'the negative: nothing in between')
})
test('🔒 a guess lives as long as a talk that asks: thirty days without a new letter, or its matter ended, and it is no; a letter of the talk begins them anew', async () => {
  const over = async (w, s) => { w.now = at(s); await w.look(); return (await w.rows())[0].slice(2, 5) }
  const a = await asked(GUESS); assert.deepEqual(await over(a.w, REFUSED_FOR - DAY), ['maybe', 'model', WHY]); assert.deepEqual(await over(a.w, REFUSED_FOR + DAY), ['no', 'model', null])
  const b = await asked(GUESS); b.w.now = at(20 * DAY); await b.w.tell(wood(52, { guess: null, at: guessed().at + 20 * DAY })); assert.equal((await b.w.rows()).length, 1, 'the new letter itself stands nowhere'); assert.equal((await over(b.w, REFUSED_FOR + DAY))[0], 'maybe'); assert.equal((await over(b.w, 20 * DAY + REFUSED_FOR + DAY))[0], 'no')
  const c = await asked(GUESS); await c.w.plain("UPDATE tg_nodes SET state = 'cancelled' WHERE id = ?", [REPAIR]); assert.equal((await over(c.w, 60))[0], 'no'); const e = await asked(GUESS); await eraseMatter(e.w.sql, e.w.dir, REPAIR, { id: 'e1', now: NOW }); assert.deepEqual([await e.w.rows(), await e.w.under()], [[], null], 'erased, the guess goes with the matter')
})
test('a guess may name a talk that asks for a matter itself: «Да» puts the letter on it and it goes into the matter when that is born; refused, the guess goes with it', async () => {
  const start = async () => { const { w } = await asked(CASE), [talk] = await w.plain('SELECT * FROM tg_candidates', []); await w.tell(wood(51, { at: 1798476000, guess: { ref: talk.id, why: 'тот же кран', sure: false } })); assert.deepEqual(await w.under(), { ask: 'guess', matter: talk.id, title: 'Течёт кран на кухне', why: 'тот же кран' }); return { w, talk } }
  const { w, talk } = await start(); assert.deepEqual(await w.press('yes', WOOD, talk.id), { ok: true }); assert.equal((await w.under()).ask, 'matter'); assert.equal((await w.plain('SELECT last_at FROM tg_candidates', []))[0].last_at, 1798476000, 'a letter that joins the talk begins its thirty days anew')
  await bearCandidate(w.sql, w.dir, { candidate: talk.id, now: NOW }); assert.equal((await w.under()).in.title, 'Течёт кран на кухне'); w.box.push(...example(CASE).body.letters); w.now = at(60); await w.look(); assert.deepEqual((await w.lines()).length, 2)
  const x = await start(); await refuseCandidate(x.w.sql, x.w.dir, { candidate: x.talk.id, now: NOW }); assert.deepEqual([await x.w.under(), (await x.w.rows())[0].slice(2, 5)], [null, ['no', 'model', null]]); assert.deepEqual(await x.w.press('yes', WOOD, x.talk.id), { ok: false, why: 'gone' })
})
test('🔒 the power off at every single write of «Да» and of «Нет»: finished from the same words it is as if nothing had happened, and the line comes once', async () => {
  for (const what of ['yes', 'no']) {
    const make = async () => { const { w } = await asked(GUESS); await w.tell(wood(52)); w.writes = 0; return w }, whole = await make(), start = shape(whole); await whole.press(what); const all = whole.writes, end = shape(whole); assert.ok(all > 3)
    for (let k = 1; k <= all; k += 1) {
      const w = await make(); w.off = k; await quietly(async () => { try { await w.press(what) } catch (e) { if (!(e instanceof PowerOff)) throw e } }); w.off = 0; await finishOwed(w.sql, w.dir)
      assert.equal(shape(w), k === 1 ? start : end, `${what}, the power off at write ${k} of ${all}`)
      if (what === 'yes') { await w.press('yes'); w.now = at(60); await w.look(); await w.look(); assert.equal((await w.lines()).length, 2) }
    }
  }
})
