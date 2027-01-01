// THE ONE ROAD TO THE ELEMENT THAT OPENS PAGES IN THE PERSON'S OWN CHROME (core step 1042, part 2, plan 11, part A). It is found by WHAT IT GIVES, `chrome-open`, never by
// an id: on one node it is born with one name, on the next with another. Two tools of its: `chrome/list` (which Chromes are connected this minute, no press) and `chrome/open`
// (one page in the chosen one, by one press of the person signed by the core). Its contract: `data/services/<id>/1042/contract.md`, its live card — GET /api/contract.
//   askList · askOpen — a tool under a number of ours; askLook — the same request by its number.
// Every answer is one of: { state: 'done', answer } · { state: 'working' } · { state: 'refused', word, after } — `word` is one of `REFUSALS` of `words.mjs`.
// 🔒 The number is made BEFORE the request goes, by the phone itself (`door.client.ts`): a call cut in the middle, on either road, is looked up by it and is never sent twice — a second
//    one would open a second page.
// 🔒 The key and the port of that element stay here: the phone knows a number and nothing else.
import { randomUUID } from 'node:crypto'
import { neighbourDoor, neighbourFetch } from '../neighbour.mjs'
import { STEADY } from './words.mjs'

export const CHROME = 'provides:chrome-open'
/** It holds the door for `HOLD_S` and then says `working`; `CUT_MS` — ours, over it. With the signature (5 s) and the pair key (8 s) one request of the phone stays under 90 s. */
export const HOLD_S = 60, CUT_MS = 70_000
const LOOK_MS = 15_000

/** What a number is of: `l` — the list, `n` — our page with the house. The phone knows the number, so nothing has to be kept about a request. */
export const newNumber = (/** @type {'l' | 'n'} */ kind) => `${kind}-${randomUUID()}`
const NUMBER = /^([ln])-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
/** @returns {'l' | 'n' | null} */
export const kindOf = (number) => /** @type {any} */ (NUMBER.exec(String(number ?? ''))?.[1] ?? null)
export const isChrome = (id) => typeof id === 'string' && /^[A-Za-z0-9._:-]{1,200}$/.test(id)

/** @typedef {{ state: 'done', answer: Record<string, any> } | { state: 'working' } | { state: 'refused', word: string, after: number | null }} Said */
/** @typedef {{ me: string | null, env?: Record<string, string | undefined>, ms?: number }} Io `me` — the id of this element, as its passport says it */

/** @returns {Said} */
const refused = (word, after = null) => ({ state: 'refused', word, after })

/** Why it refused, as one word of ours: the steady word its `why` begins with, else what the template's own code means for a person. Pure. */
export function wordOf(refusal, kind) {
  const steady = /^[a-z]+_[a-z_]*[a-z]/.exec(String(refusal?.why ?? ''))?.[0]
  if (steady && STEADY.includes(steady)) return steady
  const code = refusal?.code
  if (code === 'busy') return 'chair_taken'
  if (code === 'service_silent') return 'claude_silent'
  // the number is not known there: the request never came, or its answer is erased; an opened page stands in the Chrome, a list is simply asked again
  if (code === 'no_number' || code === 'answer_gone') return kind === 'l' ? 'silent' : 'cut_short'
  return 'broken'
}

/** @returns {Promise<Said>} */
async function read(r, kind) {
  const b = await r.json().catch(() => null)
  if (b?.refusal) { const s = Number(b.refusal.retryAfter); return refused(wordOf(b.refusal, kind), Number.isFinite(s) && s > 0 ? Math.ceil(s) : null) }
  if (b?.ok !== true) return refused('silent')
  if (r.status === 202 || b.state === 'working') return { state: 'working' }
  const a = b.answer, whole = kind === 'l' ? Array.isArray(a?.chromes) : a?.opened === true && isChrome(a.chrome)
  return whole ? { state: 'done', answer: a } : refused('broken')
}

const absent = (e) => /no element on this node gives/i.test(String(e?.message))
/** Does somebody on this node give `chrome-open`? The core alone is asked, and its answer is kept by the process. A silent core — yes: an element is not gone because the core was restarted. @returns {Promise<boolean>} */
export const chromeGiven = (env = process.env) => neighbourDoor(CHROME, { env }).then(() => true, (e) => !absent(e))
const cut = (e) => e?.name === 'TimeoutError' || e?.name === 'AbortError'

/** @returns {Promise<Said>} */
async function tool(name, number, input, { me, env = process.env, ms = CUT_MS }) {
  if (!me) return refused('silent')
  try {
    const body = JSON.stringify({ number, wait: HOLD_S, input })
    return await read(await neighbourFetch(CHROME, `/api/callers/${encodeURIComponent(me)}/tools/chrome/${name}`, { method: 'POST', body, signal: AbortSignal.timeout(ms) }, { env }), kindOf(number))
  } catch (e) {
    if (absent(e)) return refused('none')
    // our own deadline came: the request may well be going on there, so it is looked up, not said to have failed
    return cut(e) ? { state: 'working' } : refused('silent')
  }
}

/** @param {string} number @param {Io} io */
export const askList = (number, io) => tool('list', number, {}, io)
/** @param {string} number @param {{ chrome: string, url: string, press: string, lang: string }} input @param {Io} io */
export const askOpen = (number, input, io) => tool('open', number, input, io)

/** The request of before, by its number. @param {string} number @param {Io} io @returns {Promise<Said>} */
export async function askLook(number, { me, env = process.env, ms = LOOK_MS }) {
  const kind = kindOf(number)
  if (!me || !kind) return refused('silent')
  try {
    return await read(await neighbourFetch(CHROME, `/api/callers/${encodeURIComponent(me)}/jobs/${number}`, { signal: AbortSignal.timeout(ms) }, { env }), kind)
  } catch (e) { return absent(e) ? refused('none') : cut(e) ? { state: 'working' } : refused('silent') }
}
