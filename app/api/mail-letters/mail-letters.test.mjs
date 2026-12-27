// npm run test:mail-letters — the door by which the mail asks whose its letters are and tells which came (core step 1015): who may call, what a call is, what a busy hand answers, and that the answers are the contract's own.
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { EXAMPLES, mailWorld, NOW } from '../../../lib/engine/mail-bench.mjs'
import { here, whose } from '../../../lib/engine/mail-in.mjs'
import { handle } from './mail-letters.mjs'

const dirs = [], MAIL = { kind: 'element', id: 'cyj9t' }
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const door = async (more = {}) => { const w = await mailWorld({ told: true }), io = { mail: async () => 'cyj9t', whose: (l) => whose(w.sql, l), here: (l, { lang }) => here(w.sql, w.dir, l, { lang, now: NOW }), came: async () => { w.woken = (w.woken ?? 0) + 1 }, ...more }; dirs.push(w.dir); return { w, ask: (b, caller = MAIL) => handle(b, caller, io) } }
const busy = async () => { throw Object.assign(new Error('busy'), { code: 'BUSY' }) }

test('🔒 every example of this door that part 1 and part 2 send, by its status and its whole answer', async () => {
  const mine = EXAMPLES.examples.filter((e) => e.call === 'POST /api/mail-letters' && e.status !== 404); assert.equal(mine.length, 15)
  for (const e of mine) {
    const { w, ask } = await door(e.name === 'here: the hand is busy' ? { here: busy } : {})
    // two examples speak of the base before the sent letter was told
    if (/before the sent letter was told|not one letter of it was told/.test(e.given ?? '')) await w.plain('DELETE FROM tg_letters', [])
    assert.deepEqual(await ask(e.body, e.caller ? { kind: 'element', id: e.caller } : MAIL), { status: e.status, body: e.answer }, e.name)
  }
})

test('who may call and what a call is; the mail unknown to the core opens to nobody', async () => {
  const { ask } = await door(), probe = { do: 'whose', lang: 'ru', letters: [] }
  assert.deepEqual([(await ask(probe)).status, (await ask(probe, { kind: 'node' })).status, (await ask(probe, null)).status, (await ask(probe, { kind: 'element', id: 'evil1' })).status, (await (await door({ mail: async () => null })).ask(probe)).status], [200, 200, 401, 403, 403])
  for (const b of [null, {}, { do: 'whose' }, { do: 'here', letters: 'x' }, { do: 'here', letters: Array.from({ length: 51 }, () => ({})) }]) assert.equal((await ask(b)).status, 422)
})

test('a probe wakes nothing, a call with letters does; what goes wrong there takes nothing from the answer', async () => {
  const letters = EXAMPLES.examples.find((e) => e.name === 'here: four letters, all taken').body.letters, { w, ask } = await door()
  await ask({ do: 'whose', lang: 'ru', letters: [] }); assert.equal(w.woken, undefined); await ask({ do: 'whose', lang: 'ru', letters }); assert.equal(w.woken, 1)
  const log = console.error; console.error = () => {}
  try { assert.equal((await (await door({ came: async () => { throw new Error('no box') } })).ask({ do: 'here', lang: 'ru', letters })).status, 200) } finally { console.error = log }
})

test('🔒 a base that fails answers 503 and never 404, and the log names no word of a letter', async () => {
  const lines = [], log = console.error; console.error = (x) => lines.push(String(x))
  try { const r = await (await door({ here: async () => { throw new Error('the base is away') } })).ask({ do: 'here', lang: 'ru', letters: [{ text: 'секрет' }] }); assert.deepEqual([r.status, r.body.error], [503, 'silent']) } finally { console.error = log }
  assert.equal(lines.length, 1); assert.doesNotMatch(lines[0], /секрет/)
})
