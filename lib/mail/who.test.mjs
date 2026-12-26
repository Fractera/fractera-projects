// npm run test:mail-who — which element is the mail (core step 1015): the core silent is 503 at both doors that hear the mail alone, another element is 403.
import assert from 'node:assert/strict'
import test from 'node:test'
import { handle as letters } from '../../app/api/mail-letters/mail-letters.mjs'
import { handle as word } from '../../app/api/mail-word/mail-word.mjs'
import { mailElement } from './who.mjs'

const no = (why) => async () => { throw new Error(why) }, MAIL = { kind: 'element', id: 'cyj9t' }
test('the core names the mail, says that nobody gives it, or is silent — and silence is thrown', async () => {
  assert.equal(await mailElement(async (id) => { assert.equal(id, 'provides:mailbox'); return { id: 'cyj9t' } }), 'cyj9t')
  assert.equal(await mailElement(no('the core gave no key for «provides:mailbox»: no element on this node gives «mailbox»')), null)
  for (const why of ['fetch failed', 'the core gave no key for «provides:mailbox»: HTTP 502', 'the address of the core is unknown here (NODE_DOMAIN_FILE → logs/runtime.json)']) await assert.rejects(mailElement(no(why)))
})
test('🔒 both doors: the core silent — 503 and nothing is done; it named another one, or nobody — 403; the mail and the node are heard', async () => {
  const probe = { do: 'whose', lang: 'ru', letters: [] }, digest = { kind: 'digest', day: '2026-12-27' }
  for (const [name, ask] of [['mail-letters', (caller, mail, did) => letters(probe, caller, { mail, whose: async () => { did(); return { ours: [], matters: [] } } })], ['mail-word', (caller, mail, did) => word(digest, caller, { mail, say: async () => { did(); return { said: true } } })]]) {
    let n = 0; const did = () => { n += 1 }, at = async (caller, mail) => { const r = await ask(caller, mail, did); return [r.status, r.body.error ?? null] }
    assert.deepEqual(await at(MAIL, no('fetch failed')), [503, 'silent'], name); assert.deepEqual(await at(MAIL, async () => 'other'), [403, 'not_the_mail'], name); assert.deepEqual(await at(MAIL, async () => null), [403, 'not_the_mail'], name); assert.equal(n, 0)
    assert.deepEqual(await at(MAIL, async () => 'cyj9t'), [200, null], name); assert.deepEqual(await at({ kind: 'node' }, no('fetch failed')), [200, null], 'the node itself needs no name'); assert.equal(n, 2)
  }
})
