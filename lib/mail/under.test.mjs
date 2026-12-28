// npm run test:mail — what stands under a letter on the day and on its page (core step 1015, part 2, point 14; under.mjs): one answer for both, the way to the matter only where the person's own word put the letter.
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { bearCandidate } from '../engine/look-back.mjs'
import { answerGuess } from '../engine/mail-asks.mjs'
import { mailWorld, n, NOW, REPAIR } from '../engine/mail-bench.mjs'
import { withUnder } from './under.mjs'

const dirs = [], CAND = 'mt14kran7b90d4e1', WHY = 'Мебель, цена и день подходят, но адрес новый.'
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
async function world() {
  const w = await mailWorld(); dirs.push(w.dir)
  await w.row(72, { proof: 'model', state: 'maybe', why: WHY }); await w.put('tg_candidates', { id: CAND, thread: n(71), title: 'Кран у Марты', state: 'open', at: 1, last_at: 1798450000 }); await w.row(71, { matter: CAND, proof: 'first' }); await w.row(73, { proof: 'address' })
  const row = (x) => ({ id: `talk${x}`, letter: n(x) }), read = (body) => withUnder(w.sql, body, 'ru')
  w.day = async () => (await read({ waiting: [row(71), row(72)], rest: [row(73), { id: 'old' }], done: [row(72)] }))
  w.page = async (x) => (await read({ card: { id: `talk${x}` }, record: { id: n(x) } })).card.under ?? null
  return w
}

test('🔒 the day and the page of a letter ask the same one question; a letter the person said nothing about, one of an older mail and one dealt with look as before', async () => {
  const w = await world(), d = await w.day(), guess = { ask: 'guess', letter: n(72), matter: REPAIR, title: 'Ремонт комода', why: WHY }
  assert.deepEqual(d.waiting.map((x) => x.under), [{ ask: 'matter', letter: n(71), candidate: CAND, title: 'Кран у Марты' }, guess]); assert.deepEqual([...d.rest, ...d.done].map((x) => 'under' in x), [false, false, false])
  assert.deepEqual([await w.page(72), await w.page(73)], [guess, null])
})
test('🔒 one answer, both screens: «Да» and «Завести дело» are the way to the matter on each, «Нет» leaves neither; a matter that ended is a way nowhere', async () => {
  const w = await world(), said = { done: 'said', title: 'Ремонт комода', href: `/ru/tg/projects/home/repairs/${REPAIR}` }, born = { done: 'born', title: 'Кран у Марты', href: '/ru/tg/projects/focus/current/mt14kran7b90d4e1' }
  assert.equal((await answerGuess(w.sql, w.dir, { do: 'yes', letter: n(72), matter: REPAIR, now: NOW })).ok, true); assert.equal((await bearCandidate(w.sql, w.dir, { candidate: CAND, now: NOW })).ok, true)
  assert.deepEqual([(await w.day()).waiting.map((x) => x.under), await w.page(72), await w.page(71)], [[born, said], said, born])
  await w.plain("UPDATE tg_nodes SET state = 'done' WHERE id = ?", [REPAIR]); assert.deepEqual([(await w.day()).waiting[1].under, await w.page(72)], [undefined, null])
  const x = await world(); await answerGuess(x.sql, x.dir, { do: 'no', letter: n(72), matter: REPAIR, now: NOW }); assert.deepEqual([(await x.day()).waiting[1].under, await x.page(72)], [undefined, null])
})
