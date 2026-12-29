// npm run test:tongues — in what language somebody is written to (core step 1015, part 2, 13; tongues.mjs): kept with the letter, read by the head before it writes, named in the job of the mail. Every sample has its negative.
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { lookBack, restOf } from './look-back.mjs'
import { said, work } from './loop.mjs'
import { example, letter, LUCIA, mailWorld, MARCOS, n, NOW, PEDRO, REPAIR, SCHOOL } from './mail-bench.mjs'
import { here } from './mail-in.mjs'
import { moveLetter } from './mail-move.mjs'
import { addressId } from './people.mjs'
import { natives } from './tools.mjs'
import { tongueOf, tonguesLine, tonguesOf } from './tongues.mjs'

const dirs = [], REAL = `${REPAIR}0000`, ES = 'Buenos días, Pedro: ¿le viene bien el jueves? Un saludo, Anna'
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
async function world() {
  const w = await mailWorld({ told: true }); dirs.push(w.dir)
  w.tongue = async (matter = REPAIR) => Object.fromEntries((await w.plain('SELECT letter, language FROM tg_letters WHERE matter = ? ORDER BY at, rowid', [matter])).map((r) => [r.letter.slice(-2), r.language]))
  w.of = async (...a) => [...await tonguesOf(w.sql, a)]
  w.tell = (...l) => here(w.sql, w.dir, l, { now: NOW })
  return w
}

test('🔒 the language of a letter stands with its row, whichever road brought it: told by the mail, found by the look back, moved by the person\'s hand', async () => {
  const w = await world(), e = example('here: four letters, all taken'); await w.plain('DELETE FROM tg_letters', []); await w.tell(...e.body.letters); const kept = (await w.plain('SELECT DISTINCT language FROM tg_letters', [])).map((r) => r.language); assert.deepEqual(kept, ['es'])
  const [row] = await w.plain("SELECT * FROM tg_letters WHERE matter = ? AND state = 'here' LIMIT 1", [REPAIR]); await moveLetter(w.sql, w.dir, { do: 'to', letter: row.letter, matter: REPAIR, to: SCHOOL, now: NOW }); assert.deepEqual(await w.tongue(SCHOOL), { [row.letter.slice(-2)]: 'es' })
  const b = await world(); await b.plain('DELETE FROM tg_letters', []); await b.row(40, { event: null }); assert.deepEqual(await b.tongue(), { 40: null }); await lookBack(b.sql, b.dir, { rest: restOf(), clock: () => NOW, find: async (q) => ({ letters: q.threads?.includes(n(40)) ? [letter(n(40), { at: 1798450000, language: 'it' })] : [], more: false, meaning: false }) }); assert.deepEqual(await b.tongue(), { 40: 'it' })
})
test('🔒 whose word is last: their own last letter, wherever it stood; ours to them only while they have not written; a letter nobody read, a closed one and one that was taken out name nothing', async () => {
  const w = await world(); await w.plain('DELETE FROM tg_letters', []); assert.deepEqual(await w.of(PEDRO), [])
  await w.row(1, { mine: 1, language: 'en', at: 10 }); assert.deepEqual(await w.of(PEDRO), [[PEDRO, 'en']], 'ours to them'); await w.row(2, { language: 'es', at: 5 }); assert.deepEqual(await w.of(PEDRO), [[PEDRO, 'es']], 'theirs, though older than ours')
  await w.row(3, { matter: SCHOOL, language: 'de', at: 20 }); assert.deepEqual(await w.of(PEDRO), [[PEDRO, 'de']], 'in another matter'); await w.row(4, { language: null, at: 30 }); assert.deepEqual(await w.of(PEDRO), [[PEDRO, 'de']]); await w.row(5, { language: 'fr', at: 40, state: 'no' }); assert.deepEqual(await w.of(PEDRO, LUCIA, null), [[PEDRO, 'de']])
})
test('a text to several names the language all who are known share; two of them, or a text in other letters, name none', () => {
  const known = new Map([[PEDRO, 'es'], [LUCIA, 'es'], [MARCOS, 'ru']])
  assert.deepEqual([tongueOf(ES, [PEDRO], known), tongueOf(ES, [PEDRO, LUCIA, 'new@x.example'], known), tongueOf(ES, [PEDRO, MARCOS], known), tongueOf(ES, ['new@x.example'], known), tongueOf(ES, [], known)], ['es', 'es', null, null, null])
  assert.deepEqual([tongueOf('Добрый день, Pedro!', [PEDRO], known), tongueOf('Добрый день!', [MARCOS], known), tongueOf(ES, [MARCOS], known), tongueOf('こんにちは', ['j@x.example'], new Map([['j@x.example', 'ja']]))], [null, 'ru', null, 'ja'])
  assert.equal(tonguesLine(new Map()), ''); assert.match(tonguesLine(known), /pedro@carpinteria-santana\.example — Spanish; .*marcos@restaura\.example — Russian\.$/)
})
test('🔒 the head reads it before it writes, the job of the mail names it; the person asked for another tongue — the text is as they asked and nothing is named', async () => {
  const run = async (text, language = 'es', words = 'Напиши Педро, что четверг подходит') => {
    const w = await world(), inputs = [], bodies = []
    for (const [t, by] of [['tg_nodes', 'id'], ['tg_actions', 'matter'], ['tg_events', 'matter'], ['tg_letters', 'matter']]) await w.plain(`UPDATE ${t} SET ${by} = ? WHERE ${by} = ?`, [REAL, REPAIR])
    await w.plain("UPDATE tg_actions SET state = 'done', ended_at = 1", []); await w.row(2, { matter: REAL, thread: n(1), language, at: 1798455000 })
    await w.put('tg_addresses', { id: addressId({ instrument: 'mail', address: PEDRO }), person: 'pr19ac', instrument: 'mail', address: PEDRO, source: 'said', created_at: 1 })
    await said(w.sql, w.dir, { id: 'm1', matter: REAL, text: words, now: NOW })
    const plan = { events: [{ title: 'Написать Педро', what: 'mail', action: { goal: 'сказать про четверг', tool: 'mail', gives: 'none', letter: { to: [PEDRO], subject: 'Jueves', text, meaning: 'Четверг подходит' } } }], ask: null, finish: false }
    await work(w.sql, w.dir, { lang: 'ru', clock: () => NOW, run: async () => ({ ok: true }), say: async () => ({ ok: true }), think: async (_p, input) => { inputs.push(input); return { ok: true, decision: plan } }, tools: natives({ lang: 'ru', fetchNeighbour: async (_w, path, init) => { if (init?.body) bodies.push(JSON.parse(init.body)); return new Response(JSON.stringify({ ok: true, state: 'running' })) } }) })
    const [a] = (await w.plain("SELECT input, state FROM tg_actions WHERE goal = 'сказать про четверг'", [])); return { input: JSON.parse(a.input), state: a.state, inputs }
  }
  const a = await run(ES); assert.equal(a.input.language, 'es'); assert.match(a.inputs[0], /pedro@carpinteria-santana\.example — Spanish\./)
  assert.equal('language' in (await run('Добрый день! Четверг подходит. Анна')).input, false); const c = await run(ES, null); assert.deepEqual(['language' in c.input, /Letters are written in/.test(c.inputs[0])], [false, false], 'nobody knows it: as the matter says')
  assert.equal(example('a letter to three masters begins').body.input.language, 'es', 'by the contract it is said beside the text')
})
