// npm run test:chrome — the show after the road (core step 1043): its state, its one sending and its words, over the very door the screens ask, compiled in memory, and a stand-in of the core and of `chrome/show` made by the contract
// (`1043/contract-show.md`). No Chrome, no model, no call of the live tool.
import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { after, test } from 'node:test'
import ts from 'typescript'
import { sqlOnFile } from '../projects/store.mjs'
import { kindOf, newNumber, UNSURE, wordOf } from './neighbour.mjs'
import { beginShow, choiceOf, endShow, PLACES, seeShow, sendShow, SERVICES, whatOf } from './show.mjs'
import { refusedWords, SHOW_WORDS, STILL_WAITS, waitingLine } from './show-words.mjs'
import { computersOf } from './computers.mjs'
import { keepList, keepMine, keepSwitch, lastOf, showOf, swapShow } from './store.mjs'
import { SHOW_STEADY, STEADY } from './words.mjs'

const PAIR_KEY = 'pair-key-5512', A = 'c-1', SHOW = 'show-4c2d798bfb9e29abb5afd4a9', JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])
const no = (why, code = 'not_allowed', more = {}) => ({ status: 409, refusal: { code, why, ...more } })
/** The answers of the contract, word for word. `ms` — how long the page waits. */
const filled = (input, ms = 120_000) => ({ files: [{ name: 'page.jpg', type: 'image/jpeg' }], answer: { show: SHOW, until: new Date(Date.now() + ms).toISOString(), url: `https://fractera.ai/test-${input.page}`, chosen: input.page === 'restaurant' ? { place: input.place, day: 'Saturday, January 2', time: '11:30 AM', guests: input.guests } : { service: input.service, day: 'Saturday, January 2', time: '11:30 AM' }, mail: 'a7…43@gmail.com', front: true } })
const ended = (outcome) => ({ answer: { show: SHOW, outcome, said: outcome === 'unknown' ? null : 'Done. This was a test.' } })

const server = createServer(async (req, res) => {
  const w = globalThis.W, u = new URL(req.url, 'http://x'), out = (status, b) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(b)) }
  let raw = ''; for await (const c of req) raw += c
  const body = raw ? JSON.parse(raw) : null; w.asked.push({ call: u.pathname.split('/').slice(-2).join('/'), body, at: Date.now() })
  if (u.pathname === '/api/node/pair-key') return out(200, { ok: true, to: 'e7xco', port: server.address().port, key: PAIR_KEY })
  if (u.pathname === '/api/node/press') return w.unsigned ? out(403, { ok: false, reason: w.unsigned }) : out(200, { ok: true, token: `press:${body.what ?? 'plain'}` })
  if (req.headers['x-node-key'] !== PAIR_KEY) return out(401, { ok: false })
  if (u.pathname === '/.well-known/agent-card.json') return out(200, { skills: [{ id: 'tool:chrome/open' }, ...(w.old ? [] : [{ id: 'tool:chrome/show' }])] })
  if (u.pathname.endsWith('/page.jpg')) { res.writeHead(200, { 'content-type': 'image/jpeg' }); return res.end(JPG) }
  const m = /^\/api\/callers\/kub97\/(?:tools\/chrome\/(list|show)|jobs\/([\w-]+))$/.exec(u.pathname)
  if (!m) return out(404, { ok: false, refusal: { code: 'no_tool' } })
  const number = m[2] ?? body.number, r = m[2] ? await w.job(number) : m[1] === 'list' ? w.list() : await (body.input.do === 'fill' ? w.fill : w.send)(body.input, number)
  if (r.drop) return req.socket.destroy()
  return r.working ? out(202, { ok: true, number, state: 'working' }) : r.refusal ? out(r.status, { ok: false, number, refusal: r.refusal }) : out(200, { ok: true, number, state: 'done', ...r })
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
after(() => { server.close(); server.closeAllConnections() })
delete process.env.NODE_DOMAIN_FILE
Object.assign(process.env, { ARCHITECT_URL: `http://127.0.0.1:${server.address().port}`, SETTINGS_SECRET: 'own-key' })

const data = (code) => `data:text/javascript,${encodeURIComponent(code)}`, BRANCH = '../../app/%5Blang%5D/(protectedLayer)/browser/'
const compiled = (file) => data(ts.transpileModule(readFileSync(new URL(BRANCH + file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText.replace(/from "([^"]+)"/g, (_, s) => `from "${from(s)}"`))
const STUBS = {
  'next/server': 'export class NextResponse extends Response { static json(b, i) { return new Response(JSON.stringify(b), { status: i?.status ?? 200, headers: i?.headers }) } }', 'chat/server': 'export const chatSql = (...a) => globalThis.W.sql(...a)', 'browser/neighbour': 'export const browserState = async () => ({ here: false })',
  'lib/own-id': "export const ownId = () => 'kub97'", '_libs/admin-only': 'export const adminOfMiniApp = async () => globalThis.W.admin, fromOwnPage = () => globalThis.W.own', 'own-site': "export const ownSiteUrl = () => 'https://hq.example.com'", '_libs/link': 'export const writeTo = async () => true', 'remind.mjs': 'export const remindOfRoad = async () => true', 'cron/pen.mjs': "export const elementDirOf = () => ''", 'clock.mjs': "export const zoneHere = () => ({ from: 'person' })",
}
const from = (name) => { const stub = Object.keys(STUBS).find((k) => name.endsWith(k)); return stub ? data(STUBS[stub]) : name.endsWith('_libs/press') ? compiled('_libs/press.ts') : new URL(name.replace('@/lib/', '../'), import.meta.url).href }
const route = await import(compiled('api/show/route.ts')), chromeRoute = await import(compiled('api/chrome/route.ts'))

/** A world: one Chrome chosen, seen `age` ms ago. */
async function world({ age = 1000, ...more } = {}) {
  const w = { asked: [], admin: 200, own: true, list: () => ({ answer: { account: 'a7…43@gmail.com', chromes: [{ id: A }] } }), fill: (i) => filled(i), send: () => ended('sent'), job: () => no('x', 'no_number'), sql: sqlOnFile(new (createRequire(import.meta.url)('better-sqlite3'))(':memory:')), ...more }; globalThis.W = w
  await keepList(w.sql, newNumber('l'), w.list().answer, Date.now() - age); await keepMine(w.sql, A); await computersOf(w.sql)
  const ctx = { params: Promise.resolve({ lang: 'ru' }) }, read = async (r) => { const t = await r.text(); return [r.status, t ? JSON.parse(t) : null] }
  w.id = randomUUID(); w.post = async (b) => read(await route.POST({ json: async () => ({ initData: 'launch', ...b }), headers: new Headers() }, ctx)); w.raw = (q = '') => route.GET({ nextUrl: new URL(`http://x/?${q}`) }); w.get = async (q) => read(await w.raw(q))
  w.press1 = async (page = 'barbershop', pick = { service: 'Styling' }) => (await w.post({ do: 'fill', id: w.id, page, pick }))[1].show; w.press2 = async () => (await w.post({ do: 'send', id: w.id }))[1].show
  w.chrome = async (b) => read(await chromeRoute.POST({ json: async () => ({ initData: 'launch', ...b }), headers: new Headers() }, ctx))
  w.tools = () => w.asked.filter((x) => x.call.startsWith('chrome/')).map((x) => x.body.input.do ?? 'list'); w.shows = () => w.asked.filter((x) => x.call === 'chrome/show').map((x) => x.body); w.sends = () => w.shows().filter((x) => x.input.do === 'send').length
  w.io = { sql: w.sql, me: 'kub97', every: 5, sign: async (_, what) => ({ token: `press:${what ?? 'plain'}` }), off: async () => false }
  w.over = async () => { for (let n = 0; n < 400; n++) { const s = await seeShow(w.io, 2000); if (!s || !['filling', 'sending'].includes(s.phase)) return s } throw new Error('it never ends') }
  return w
}

test('both pages to the sent letter, word for word by the contract: the first press with no `what`, the second signed for this very show', async () => {
  for (const [page, pick, rows] of [['barbershop', { service: 'Haircut + styling' }, { service: 'Haircut + styling', day: 'Saturday, January 2', time: '11:30 AM' }], ['restaurant', { place: 'Inside', guests: 2 }, { place: 'Inside', day: 'Saturday, January 2', time: '11:30 AM', guests: 2 }]]) {
    const w = await world(), s = await w.press1(page, pick), [fill] = w.shows(); assert.deepEqual(fill.input, { do: 'fill', chrome: A, page, ...pick, press: 'press:plain' }); assert.deepEqual([fill.wait, kindOf(fill.number)], [100, 'f'])
    assert.deepEqual([s.phase, s.chosen, s.mail, s.front, s.picture, s.id], ['wait', rows, 'a7…43@gmail.com', true, true, w.id]); assert.ok(s.until - s.now > 118_000 && s.until - s.now <= 120_000)
    const end = await w.press2(), send = w.shows()[1]; assert.deepEqual(send.input, { do: 'send', show: SHOW, press: `press:${createHash('sha256').update(`chrome/show send ${SHOW}`).digest('hex')}` }); assert.notEqual(send.number, fill.number)
    assert.deepEqual([end.phase, end.outcome, end.mail, end.chosen, end.picture], ['done', 'sent', 'a7…43@gmail.com', null, false]); assert.deepEqual(w.tools(), ['fill', 'send'], 'a list a second old is not asked anew')
    assert.equal((await w.post({ do: 'end', id: w.id }))[1].ok, true); assert.deepEqual((await w.get())[1], { ok: true, given: true, show: null })
  }
  assert.match(whatOf(SHOW), /^[0-9a-f]{64}$/)
})
test('🔒 success is the word `outcome` alone: «Done. This was a test.» stands over all three ends', async () => { for (const o of ['sent', 'not_sent', 'unknown']) { const w = await world({ send: () => ended(o) }); await w.press1(); const s = await w.press2(); assert.deepEqual([s.phase, s.outcome], ['done', o]) } })
test('🔒 one sending: two taps, two windows, a reload and a tap after the end — one `send`; the same without the swap sends twice', async () => {
  const slow = { send: async () => { await new Promise((ok) => setTimeout(ok, 120)); return ended('sent') } }, w = await world(slow); await w.press1()
  const both = Promise.all([w.press2(), w.press2(), w.press2()]); await new Promise((ok) => setTimeout(ok, 40)); assert.equal((await w.get())[1].show.phase, 'sending', 'a reload sees the press'); for (const s of await both) assert.deepEqual([s.phase, s.outcome], ['done', 'sent']); await w.press2(); assert.equal(w.sends(), 1)
  // the negative control: a store that says «yours» to everybody
  const v = await world(slow); await v.press1(); const raw = (await showOf(v.sql)).raw, lying = { ...v.io, sql: async (t, p) => (/^UPDATE/.test(t) && p[3] === 'show' ? v.sql(t.replace(' AND data = ?', ''), p.slice(0, 4)) : v.sql(t, p)) }, sql0 = v.sql
  const step = async () => { const s = JSON.parse(raw), next = { ...s, raw, phase: 'sending', sends: [newNumber('s')] }; if (await swapShow(lying.sql, raw, next)) await fetch(`${process.env.ARCHITECT_URL}/api/callers/kub97/tools/chrome/show`, { method: 'POST', headers: { 'x-node-key': PAIR_KEY }, body: JSON.stringify({ number: next.sends[0], input: { do: 'send' } }) }) }
  await step(); await step(); assert.equal(v.sends(), 2, 'without the swap the same two taps send twice'); assert.ok(sql0)
})
test('the first press twice is one show, and a second window finds the one that goes on', async () => {
  const w = await world(); await Promise.all([w.press1(), w.press1()]); const mine = w.id; w.id = randomUUID(); const s = await w.press1('restaurant', { place: 'Inside', guests: 1 }); assert.deepEqual([s.id, s.page, w.tools()], [mine, 'barbershop', ['fill']])
})
test('🔒 the Chrome comes from a list a minute old at most: an older one is asked anew BEFORE the press is signed; a Chrome that is gone — nothing is asked of the show; between the two presses nobody asks for a list or an opening', async () => {
  const w = await world({ age: 50_000 }); await w.press1(); const order = w.asked.map((x) => x.call); assert.deepEqual(w.tools(), ['list', 'fill']); assert.ok(order.indexOf('chrome/list') < order.indexOf('node/press') && order.indexOf('node/press') < order.indexOf('chrome/show'), order)
  const n = w.asked.length; for (const b of [{ do: 'list' }, { do: 'open', chrome: A }]) { const [status, r] = await w.chrome(b); assert.deepEqual([status, r.error], [429, 'chair_taken']); assert.ok(r.after > 110 && r.after <= 120) } assert.equal(w.asked.length, n); await w.press2(); assert.equal((await w.chrome({ do: 'list' }))[1].state, 'done', 'after its end the Chrome is free')
  const gone = await world({ age: 50_000 }); gone.list = () => ({ answer: { chromes: [] } }); const s = await gone.press1(); assert.deepEqual([s.phase, s.word, gone.tools(), gone.asked.some((x) => x.call === 'node/press')], ['refused', 'chrome_gone', ['list'], false]); const others = await world({ age: 50_000 }); others.list = () => ({ answer: { chromes: [{ id: 'b-2' }] } }); const o = await others.press1(); assert.deepEqual([o.phase, o.word, others.tools()], ['refused', 'others', ['list']], 'never in the one that joined last: the person chooses (part V)')
  const out = await world({ age: 50_000 }); out.list = () => no('not_signed_in: x', 'service_refused'); assert.equal((await out.press1()).word, 'not_signed_in'); assert.equal((await lastOf(out.sql)).out, true)
})
test('🔒 the time over: by the server\'s moment, no sending after it, the picture is gone with it; an ended show is remembered ten minutes', async () => {
  const w = await world({ fill: (i) => filled(i, 90) }); assert.equal((await w.press1()).phase, 'wait'); await new Promise((ok) => setTimeout(ok, 110)); const s = await w.press2(); assert.deepEqual([s.phase, s.picture, s.chosen, w.sends()], ['late', false, null, 0]); assert.equal((await w.raw(`picture=${w.id}`)).status, 404)
  w.id = randomUUID(); w.fill = (i) => filled(i); assert.equal((await w.press1()).phase, 'wait', 'shown once more')
  const old = await showOf(w.sql); await swapShow(w.sql, old.raw, { ...old, until: Date.now() - 11 * 60_000 }); assert.equal((await w.get())[1].show, null); assert.equal(await showOf(w.sql), null)
  // the neighbour's clock was a little ahead: its «gone» after the two minutes is the time that is over
  const v = await world({ fill: (i) => filled(i, 150), send: async () => { await new Promise((ok) => setTimeout(ok, 200)); return no('show_gone: x') } }); await v.press1(); assert.equal((await v.press2()).phase, 'late')
})
test('the picture passes through to its person while the show is live, and not a byte of it is kept', async () => {
  const w = await world(); await w.press1(); const r = await w.raw(`picture=${w.id}`); assert.deepEqual([r.status, r.headers.get('content-type'), r.headers.get('cache-control'), Buffer.from(await r.arrayBuffer()).equals(JPG)], [200, 'image/jpeg', 'no-store', true]); assert.match(w.asked.at(-1).call, /^f-[\w-]+\/page\.jpg$/)
  for (const q of [`picture=${randomUUID()}`, 'picture=../x']) assert.equal((await w.raw(q)).status, 404); await w.press2(); assert.equal((await w.raw(`picture=${w.id}`)).status, 404); w.admin = 403; assert.equal((await w.raw(`picture=${w.id}`)).status, 403)
  const bare = await world({ fill: (i) => ({ ...filled(i), files: [] }) }); assert.equal((await bare.press1()).picture, false)
})

const CONTRACT = { both: ['press_none', 'press_bad', 'press_late', 'press_used', 'press_foreign', 'page_changed', 'chrome_gone', 'plan_limit', 'claude_silent', 'cut_short', 'asker_unknown'], fill: ['page_failed', 'chair_taken', 'mail_none', 'not_signed_in', 'no_claude', 'app_foreign'], send: ['show_gone', 'show_foreign'] }
test('🔒 every refusal of section 3: of the first press — the show is over; of the second — a `press_*` leaves it waiting and the button comes back, the rest end it', async () => {
  for (const word of [...CONTRACT.both, ...CONTRACT.fill]) { const w = await world({ fill: () => no(`${word}: x`, 'service_refused', { retryAfter: 30 }) }), s = await w.press1(); assert.deepEqual([s.phase, s.word, w.sends()], ['refused', word, 0], word); assert.ok(s.after >= 29 && s.after <= 30) }
  for (const word of [...CONTRACT.both, ...CONTRACT.send]) {
    const w = await world({ send: () => no(`${word}: x`) }); await w.press1(); const s = await w.press2(); assert.deepEqual([s.phase, s.word], [word.startsWith('press_') ? 'wait' : 'refused', word], word)
    if (s.phase === 'wait') { w.send = () => ended('sent'); assert.equal((await w.press2()).outcome, 'sent'); assert.equal(w.sends(), 2, 'a new press under a number of its own') } else { await w.press2(); assert.equal(w.sends(), 1) }
  }
  for (const [reason, word] of [['stale', 'stale'], ['not-owner', 'not_owner'], ['x', 'no_press']]) { const w = await world(); await w.press1(); w.unsigned = reason; const s = await w.press2(); assert.deepEqual([s.phase, s.word, w.sends()], ['wait', word, 0]); w.unsigned = null; assert.equal((await w.press2()).outcome, 'sent') }
})
test('🔒 a sending nobody can tell the end of is `unknown`, never «nothing was sent» and never sent again', async () => {
  for (const r of [no('x', 'no_number'), no('x', 'stopped'), no('odd words', 'service_silent'), no('x', 'broken'), { answer: { outcome: 'fine' } }, { answer: null }]) { const w = await world({ send: () => r }); await w.press1(); const s = await w.press2(); assert.deepEqual([s.phase, s.outcome], ['done', 'unknown'], JSON.stringify(r)); await w.press2(); assert.equal(w.sends(), 1) }
  for (const [code, word] of [['busy', 'chair_taken'], ['bad_request', 'broken'], ['no_tool', 'none'], ['service_silent', UNSURE], ['answer_gone', UNSURE]]) assert.equal(wordOf({ code }, 's'), word)
})
test('🔒 the line breaks in the middle: the request is looked up by its number and never made a second time; «it was sent already» — the answer of that request', async () => {
  const w = await world(); let n = 0; w.fill = () => ({ drop: true }); w.job = () => (++n < 3 ? { working: true } : filled({ page: 'barbershop', service: 'Styling' })); await beginShow(w.io, { id: w.id, page: 'barbershop', pick: { service: 'Styling' }, initData: 'x' }); assert.equal((await w.over()).phase, 'wait'); assert.deepEqual(w.tools(), ['fill'])
  n = 0; w.send = () => ({ drop: true }); w.job = () => (++n < 3 ? { working: true } : ended('sent')); await sendShow(w.io, { id: w.id, initData: 'x' }); const s = await w.over(); assert.deepEqual([s.phase, s.outcome, w.sends()], ['done', 'sent', 1])
  const u = await world({ send: () => no('press_late: x') }); await u.press1(); await u.press2(); const first = (await showOf(u.sql)).sends[0]; u.send = () => no('show_used: x'); u.job = (number) => (number === first ? ended('not_sent') : no('x', 'no_number')); assert.equal((await u.press2()).outcome, 'not_sent')
  const v = await world({ send: () => no('show_used: x') }); await v.press1(); assert.equal((await v.press2()).outcome, 'unknown')
})
test('the server started again in the middle: the show is taken up by the number that was kept before it was asked', async () => {
  const w = await world(), s = { id: w.id, page: 'restaurant', pick: { place: 'Inside', guests: 2 }, phase: 'filling', fill: newNumber('f'), since: Date.now(), sends: [] }; await swapShow(w.sql, null, s); w.job = () => ({ working: true }); assert.equal((await w.get())[1].show.phase, 'filling')
  w.job = (number) => (number === s.fill ? filled({ page: 'restaurant', ...s.pick }) : no('x', 'no_number')); assert.equal((await w.get('wait=1'))[1].show.phase, 'wait'); assert.deepEqual(w.tools(), [])
  const half = await showOf(w.sql); await swapShow(w.sql, half.raw, { ...half, phase: 'sending', sends: [newNumber('s')] }); assert.deepEqual([(await w.get())[1].show.outcome, w.sends()], ['unknown', 0], 'nobody knows the number any more')
  const v = await world(); await swapShow(v.sql, null, { ...s, id: v.id }); const r = (await v.get())[1].show; assert.deepEqual([r.phase, r.word], ['refused', 'cut_short'])
})
test('🔒 «Мой браузер» off: neither press reaches anybody; the show that waits stays', async () => {
  const w = await world(); await keepSwitch(w.sql, false); const n = w.asked.length, [status, r] = await w.post({ do: 'fill', id: w.id, page: 'barbershop', pick: { service: 'Haircut' } }); assert.deepEqual([status, r.error, w.asked.length, await showOf(w.sql)], [409, 'switched_off', n, null]); assert.match(r.line, /^Браузер выключен/)
  await keepSwitch(w.sql, true); await w.press1(); await keepSwitch(w.sql, false); assert.equal((await w.post({ do: 'send', id: w.id }))[1].error, 'switched_off'); assert.equal(w.sends(), 0); await keepSwitch(w.sql, true); assert.equal((await w.press2()).outcome, 'sent')
})
test('🔒 the person alone, and only what the pages have: a stranger, another site, another service, five guests; an older element has no show; «Готово» never forgets a show that goes on', async () => {
  const w = await world(), fill = (page, pick) => w.post({ do: 'fill', id: w.id, page, pick }); for (const [p, k] of [['barbershop', { service: 'Shave' }], ['restaurant', { place: 'Inside', guests: 5 }], ['restaurant', { place: 'Inside' }], ['bank', {}], ['barbershop', null]]) assert.equal((await fill(p, k))[0], 400); assert.deepEqual(choiceOf('barbershop', { service: 'Styling', place: 'Inside', chrome: 'x' }), { page: 'barbershop', pick: { service: 'Styling' } })
  assert.equal((await w.post({ do: 'fill', id: 'x', page: 'barbershop', pick: { service: 'Haircut' } }))[0], 400); w.own = false; assert.equal((await fill('barbershop', { service: 'Haircut' }))[0], 403); w.own = true; w.admin = 401; assert.equal((await fill('barbershop', { service: 'Haircut' }))[0], 401); assert.equal((await w.get())[0], 401); w.admin = 200; assert.deepEqual(w.tools(), [])
  w.old = true; assert.equal((await w.get())[1].given, false); w.old = false; await w.press1(); await endShow(w.io, w.id); assert.equal((await w.get())[1].show.phase, 'wait'); assert.equal((await lastOf(w.sql)).show, true); await w.press2(); assert.equal((await lastOf(w.sql)).show, false); assert.deepEqual([SERVICES.length, PLACES.length], [3, 2])
})
test('🔒 every refusal has its words in both languages: what happened, that nothing was sent, one thing to do; no word of the contract is seen', () => {
  const all = [...new Set(Object.values(CONTRACT).flat())]; for (const word of [...all, 'silent', 'broken', 'none', 'stale', 'not_owner', 'no_press']) assert.ok(SHOW_WORDS.includes(word), word); for (const word of SHOW_STEADY) assert.ok(word === 'show_used' || SHOW_WORDS.includes(word), word)
  for (const lang of ['ru', 'en']) for (const word of SHOW_WORDS) {
    const r = refusedWords(word, lang, 120), line = waitingLine(word, lang), nothing = lang === 'ru' ? /ничего не отправлено/ : /nothing was sent/; assert.match(r.title, nothing); assert.match(line, nothing); assert.ok(r.text.length > 10)
    for (const t of [r.title, r.text, line]) { assert.doesNotMatch(t, /_|\{|undefined/, t); if (lang === 'ru') assert.doesNotMatch(t.replace(/Claude Code|Claude|Chrome|Telegram/g, ''), /[a-z]/i, t) }
  }
  for (const word of ['mail_none', 'not_signed_in', 'no_claude', 'app_foreign', 'asker_unknown']) assert.equal(refusedWords(word, 'ru').again, false, word); for (const word of ['chrome_gone', 'chair_taken', 'page_changed']) assert.equal(refusedWords(word, 'ru').again, true); assert.match(refusedWords('chair_taken', 'ru', 120).text, /через 2 минуты/); assert.match(refusedWords('odd', 'ru').title, /не поняли/)
  assert.ok(STEADY.length && STILL_WAITS.every((x) => SHOW_WORDS.includes(x)))
})
