// THE ONE ROAD TO THE ELEMENT THAT OPENS PAGES IN THE PERSON'S OWN CHROME (core step 1042, part 2, plan 11, part A). It is found by WHAT IT GIVES, `chrome-open`, never by
// an id: on one node it is born with one name, on the next with another. Two tools of its: `chrome/list` (which Chromes are connected this minute, no press) and `chrome/open`
// (one page in the chosen one, by one press of the person signed by the core). Its contract: `data/services/<id>/1042/contract.md`, its live card — GET /api/contract.
// …and a third, `chrome/show` 2.0.0 (1043, `data/services/<id>/1043/contract-steps.md`): a test page led move by move, one press of the person — one move. Its state is kept by `show.mjs`, this file only carries it.
// …and a fourth, `chrome/sites` 1.0.0 (part W2, `1043/contract-sites.md`): the three switches of each of our two sites, kept there alone; what is done with them — `sites.mjs`.
//   askList · askOpen · askSites · askShow — a tool under a number of ours; askLook — the same request by its number, toTheEnd — again and again until it has ended; showGiven — does that element have the tool.
// Every answer is one of: { state: 'done', answer } · { state: 'working', tab? } (`tab` — the engine's early word: the tab stands open, Claude still reads it) · { state: 'refused', word, after } — `word` is one of `REFUSALS` of `words.mjs`.
// 🔒 The number is made BEFORE the request goes, by the phone itself (`door.client.ts`): a call cut in the middle, on either road, is looked up by it and is never sent twice — a second
//    one would open a second page.
// 🔒 The key and the port of that element stay here: the phone knows a number and nothing else.
import { randomUUID } from 'node:crypto'
import { neighbourDoor, neighbourFetch } from '../neighbour.mjs'
import { askOf, endOf } from './question.mjs'
import { SHOW_STEADY, SITES_STEADY, STEADY } from './words.mjs'

export const CHROME = 'provides:chrome-open'
/** It holds the door for `HOLD_S` and then says `working`; `CUT_MS` — ours, over it. With the signature (5 s) and the pair key (8 s) one request of the phone stays under 90 s. */
export const HOLD_S = 60, CUT_MS = 70_000
const LOOK_MS = 15_000
/** A show is not asked by the phone's own request but behind it, so its door is held as long as the contract says; after that it is looked up by the number. */
export const SHOW_HOLD_S = 100
const SHOW_CUT_MS = 110_000

/** What a number is of: `l` — the list, `n` — our page with the house; of a show `o` — its opening, `m` — an answer given to the page, `s` — a button pressed on it, which may send, `e` — its end by «Не отправлять»; `p` — the switches of the sites. The phone knows the number, so nothing has to be kept about a request. */
export const newNumber = (/** @type {Kind} */ kind) => `${kind}-${randomUUID()}`
const NUMBER = /^([lnomsep])-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
/** @typedef {'l' | 'n' | 'o' | 'm' | 's' | 'e' | 'p'} Kind */
/** @returns {Kind | null} */
export const kindOf = (number) => /** @type {any} */ (NUMBER.exec(String(number ?? ''))?.[1] ?? null)
export const isChrome = (id) => typeof id === 'string' && /^[A-Za-z0-9._:-]{1,200}$/.test(id)

/** @typedef {{ state: 'done', answer: Record<string, any> } | { state: 'working', tab?: boolean } | { state: 'refused', word: string, after: number | null }} Said */
/** @typedef {{ me: string | null, env?: Record<string, string | undefined>, ms?: number }} Io `me` — the id of this element, as its passport says it */

/** @returns {Said} */
const refused = (word, after = null) => ({ state: 'refused', word, after })

/** What `askShow` says of a pressed button nobody can tell the end of. It is no refusal and has no line: the show ends as `unknown`. */
export const UNSURE = 'unsure'
const stepIs = (a) => askOf(a) !== null || endOf(a) !== null
/** An answer that is whole, by the kind of its number. */
const WHOLE = {
  l: (a) => Array.isArray(a?.chromes), n: (a) => a?.opened === true && isChrome(a.chrome),
  o: stepIs, m: stepIs, s: stepIs, e: (a) => a?.ended === true && typeof a.stopped === 'boolean', p: (a) => Array.isArray(a?.sites),
}

/** Why it refused, as one word of ours: the steady word its `why` begins with, else what the template's own code means for a person. Pure. */
export function wordOf(refusal, kind) {
  const steady = /^[a-z]+_[a-z_]*[a-z]/.exec(String(refusal?.why ?? ''))?.[0]
  if (steady && [STEADY, SHOW_STEADY, SITES_STEADY].some((all) => all.includes(steady))) return steady
  const code = refusal?.code
  // 🔒 A button of the page: by a word of the contract, and by a refusal before any work, the button was surely not pressed. Anything else says nothing about it, and nobody is told that nothing was sent
  if (kind === 's') return code === 'busy' ? 'chair_taken' : code === 'no_tool' ? 'none' : ['bad_request', 'bad_key', 'not_allowed'].includes(code) ? 'broken' : UNSURE
  if ((kind === 'o' || kind === 'p') && code === 'no_tool') return 'none'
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
  if (b?.ok !== true) return refused(kind === 's' ? UNSURE : 'silent')
  // an older engine gives no `items`: then the whole answer is waited for
  if (r.status === 202 || b.state === 'working') return Array.isArray(b.items) && b.items.some((i) => i?.id === 'open') ? { state: 'working', tab: true } : { state: 'working' }
  return WHOLE[kind](b.answer) ? { state: 'done', answer: b.answer } : refused(kind === 's' ? UNSURE : 'broken')
}

/** Does that element have `chrome/show`? Its live card says which tools it has. Silent — no: the road then ends as it did before. @returns {Promise<boolean>} */
export async function showGiven(env = process.env) {
  try { const b = await (await neighbourFetch(CHROME, '/.well-known/agent-card.json', { signal: AbortSignal.timeout(4000) }, { env })).json(); return Array.isArray(b?.skills) && b.skills.some((s) => s?.id === 'tool:chrome/show') } catch { return false }
}
const absent = (e) => /no element on this node gives/i.test(String(e?.message))
/** Does somebody on this node give `chrome-open`? The core alone is asked, and its answer is kept by the process. A silent core — yes: an element is not gone because the core was restarted. @returns {Promise<boolean>} */
export const chromeGiven = (env = process.env) => neighbourDoor(CHROME, { env }).then(() => true, (e) => !absent(e))
const cut = (e) => e?.name === 'TimeoutError' || e?.name === 'AbortError'

/** @returns {Promise<Said>} */
async function tool(name, number, input, { me, env = process.env, ms = CUT_MS }, hold = HOLD_S) {
  if (!me) return refused('silent')
  try {
    const body = JSON.stringify({ number, wait: hold, input })
    return await read(await neighbourFetch(CHROME, `/api/callers/${encodeURIComponent(me)}/tools/chrome/${name}`, { method: 'POST', body, signal: AbortSignal.timeout(ms) }, { env }), kindOf(number))
  } catch (e) {
    if (absent(e)) return refused('none')
    // our own deadline came: the request may well be going on there, so it is looked up, not said to have failed
    return cut(e) ? { state: 'working' } : refused('silent')
  }
}

/** Nobody heard it: the door stands shut, or the core did not say where it is. */
const unheard = (e) => [e?.code, e?.cause?.code, ...(e?.cause?.errors ?? []).map((x) => x?.code)].includes('ECONNREFUSED')
/** One move of a show. 🔒 A call that broke off may have been heard, so it is `working` and is looked up; only one that surely was not heard is refused. @param {string} number @param {Record<string, any>} input @param {Io} io @returns {Promise<Said>} */
export async function askShow(number, input, { me, env = process.env, ms = SHOW_CUT_MS }, hold = SHOW_HOLD_S) {
  if (!me) return refused('silent')
  try { await neighbourDoor(CHROME, { env }) } catch (e) { return refused(absent(e) ? 'none' : 'silent') }
  try {
    return await read(await neighbourFetch(CHROME, `/api/callers/${encodeURIComponent(me)}/tools/chrome/show`, { method: 'POST', body: JSON.stringify({ number, wait: hold, input }), signal: AbortSignal.timeout(ms) }, { env }), kindOf(number))
  } catch (e) { return unheard(e) ? refused('silent') : { state: 'working' } }
}

/** Asked behind the request of the phone (`check.mjs`), so its door is held as long as a show's. @param {string} number @param {Io} io */
export const askList = (number, io) => tool('list', number, {}, { ms: SHOW_CUT_MS, ...io }, SHOW_HOLD_S)
/** While the call is held, the early word is asked for once a second by its number: whichever comes first. @param {string} number @param {{ chrome: string, url: string, press: string, lang: string }} input @param {Io} io @returns {Promise<Said>} */
export async function askOpen(number, input, io) {
  let over = false
  const call = tool('open', number, input, io).finally(() => { over = true })
  const early = async () => { for (;;) { await rest(TAB_EVERY); if (over) return call; const seen = await askLook(number, { me: io.me, env: io.env }); if (seen.state === 'working' && seen.tab) return seen } }
  return Promise.race([call, early()])
}

/** The switches of the sites: no Claude and no chair, so it answers at once. @param {Record<string, any>} input @param {Io} io */
export const askSites = (input, io) => tool('sites', newNumber('p'), input, { ms: LOOK_MS, ...io }, 10)

/** The request of before, by its number. @param {string} number @param {Io} io @returns {Promise<Said>} */
export async function askLook(number, { me, env = process.env, ms = LOOK_MS }) {
  const kind = kindOf(number)
  if (!me || !kind) return refused('silent')
  try {
    return await read(await neighbourFetch(CHROME, `/api/callers/${encodeURIComponent(me)}/jobs/${number}`, { signal: AbortSignal.timeout(ms) }, { env }), kind)
  } catch (e) { return absent(e) ? refused('none') : cut(e) ? { state: 'working' } : refused('silent') }
}

const LOOK_EVERY = 3000, TAB_EVERY = 1000
/** A look that waits for its turn keeps no process alive. @param {number} ms */
const rest = (ms) => new Promise((ok) => { setTimeout(ok, ms).unref?.() })
/** Looked up by its number until it is no longer being worked at. A look that found nobody is no answer. @param {Io & { every?: number }} io @param {Said} said @param {string} number @param {number} longest ms, from now @returns {Promise<Said | null>} null — too long */
export async function toTheEnd({ me, env, every = LOOK_EVERY }, said, number, longest) {
  for (const from = Date.now(); said.state === 'working';) {
    if (Date.now() - from > longest) return null
    await rest(every)
    const next = await askLook(number, { me, env })
    if (!(next.state === 'refused' && next.word === 'silent')) said = next
  }
  return said
}
