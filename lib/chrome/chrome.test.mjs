// npm run test:chrome — the door of the person's Chromes (core step 1042, part 2, plan 11, part A): the very file the screens ask, compiled in memory, over the real road to a
// neighbour (`lib/neighbour.mjs`) and a stand-in of the core and of the two tools on a port of its own, made by the contract and the first real answers. No Chrome, no model.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { after, test } from 'node:test'
import ts from 'typescript'
import { sqlOnFile } from '../projects/store.mjs'
import { mailOf } from './mail.mjs'
import { askList, askLook, askOpen, CUT_MS, HOLD_S, kindOf, newNumber } from './neighbour.mjs'
import { CODE_MS, CODE_TRIES, keepList, lastOf, nameChrome, namesOf, newCode, saveByCode } from './store.mjs'
import { keyOf, lineOf, REFUSALS, STEADY, typedLine } from './words.mjs'

const OWN_KEY = 'own-key-7391', PAIR_KEY = 'pair-key-5512', PRESS = 'signed.press-8846', JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])
const A = '69919417-aaaa', B = 'b-2', C = 'c-3', chromeOf = (id) => ({ id, name: 'Browser 1', system: 'macOS', since: '2026-12-31T00:21:29.181Z' })
const listed = (...ids) => ({ answer: { account: 'a7…43@gmail.com', print: '5660e3ad6d17', chromes: ids.map(chromeOf), tries: ids.length ? 1 : 3, why: ids.length ? null : 'none_seen' } })
const opened = (chrome, url = 'https://fractera.ai/ru') => ({ answer: { opened: true, chrome, url, title: 'Fractera TITLE-WORD', sentence: 'SENTENCE-WORD.' }, files: [{ name: 'page.jpg', type: 'image/jpeg', bytes: JPG.length, url: '/x/page.jpg' }] })
/** The first real press, 31 December 2026, 09:36: the browser tools of Claude hide the value of `code` in the address they give back. */
const pressed = (chrome, url) => { const a = opened(chrome, url.replace(/code=.*/, 'code=REDACTED')); return { ...a, answer: { ...a.answer, title: 'Браузер вашего агента | Fractera' } } }
const no = (code, status, why, more = {}) => ({ status, refusal: { code, whose: 'x', why, todo: 'y', ...more } })

/** The stand-in: the core's two doors and the neighbour's. `W.tool(name, input, body)`, `W.job(number)` → { answer, files } · { working } · { status, refusal }. */
const server = createServer(async (req, res) => {
  const w = globalThis.W, u = new URL(req.url, 'http://x'), key = req.headers['x-node-key'], out = (status, b) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(b)) }
  let raw = ''; for await (const c of req) raw += c
  const body = raw ? JSON.parse(raw) : null; w.asked.push({ call: `${req.method} ${u.pathname}`, key, body })
  if (u.pathname === '/api/node/pair-key') return w.nobody ? out(404, { ok: false, reason: `no element on this node gives «${u.searchParams.get('provides')}»` }) : out(200, { ok: true, to: 'e7xco', port: server.address().port, key: PAIR_KEY })
  if (u.pathname === '/api/node/press') return w.unsigned ? out(403, { ok: false, reason: w.unsigned }) : out(200, { ok: true, token: PRESS })
  if (key !== PAIR_KEY) return out(401, { ok: false, refusal: { code: 'bad_key' } })
  const m = /^\/api\/callers\/kub97\/(?:tools\/chrome\/(list|open)|jobs\/([\w-]+)(?:\/(page\.\w+))?)$/.exec(u.pathname)
  if (!m) return out(404, { ok: false, refusal: { code: 'no_tool' } })
  if (m[3]) { res.writeHead(w.picture?.status ?? 200, { 'content-type': w.picture?.type ?? 'image/jpeg' }); return res.end(JPG) }
  const number = m[2] ?? body.number, r = m[1] ? await w.tool(m[1], body.input, body) : await w.job(number)
  if (r.drop) return req.socket.destroy()
  if (r.working) return out(202, { ok: true, number, state: 'working', look: `/api/callers/kub97/jobs/${number}` })
  return r.refusal ? out(r.status, { ok: false, number, refusal: r.refusal }) : out(200, { ok: true, number, state: 'done', ...r })
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
after(() => { server.close(); server.closeAllConnections() })
delete process.env.NODE_DOMAIN_FILE
Object.assign(process.env, { ARCHITECT_URL: `http://127.0.0.1:${server.address().port}`, SETTINGS_SECRET: OWN_KEY })

const at = (f) => new URL(f, import.meta.url).href, data = (code) => `data:text/javascript,${encodeURIComponent(code)}`, BRANCH = '../../app/%5Blang%5D/(protectedLayer)/browser/'
const compiled = (file, from, branch = BRANCH) => data(ts.transpileModule(readFileSync(new URL(branch + file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText.replace(/from "([^"]+)"/g, (_, s) => `from "${from(s)}"`))
const STUBS = {
  'next/server': 'export class NextResponse extends Response { static json(b, i) { return new Response(JSON.stringify(b), { status: i?.status ?? 200, headers: i?.headers }) } }', 'chat/server': 'export const chatSql = (...a) => globalThis.W.sql(...a)',
  'lib/own-id': "export const ownId = () => 'kub97'", 'lib/own-site': 'export const ownSiteUrl = () => globalThis.W.home', '_libs/admin-only': 'export const adminOfMiniApp = async () => globalThis.W.admin, fromOwnPage = () => globalThis.W.own',
}
const from = (name) => { const stub = Object.keys(STUBS).find((k) => name.endsWith(k)); return stub ? data(STUBS[stub]) : name.endsWith('_libs/press') ? compiled('_libs/press.ts', from) : at(name.replace('@/lib/', '../')) }
const route = await import(compiled('api/chrome/route.ts', from)), nameDoor = await import(compiled('chrome-name/api/name/route.ts', from, '../../app/%5Blang%5D/(guestLayer)/'))

const phone = await import(compiled('door.client.ts', from, './'))

const sqlNew = () => { const db = new (createRequire(import.meta.url)('better-sqlite3'))(':memory:'); return sqlOnFile(db) }
async function world(tool = () => listed(), job = () => ({ working: true })) {
  const w = { tool, job, sql: sqlNew(), admin: 200, own: true, home: 'https://hq.example.com', asked: [], heard: [] }; globalThis.W = w; await namesOf(w.sql) // the tables: the door makes them once a process, here every world has a base of its own
  const ctx = (lang) => ({ params: Promise.resolve({ lang }) }), read = async (r) => { const t = await r.text(); w.heard.push(t); return [r.status, t ? JSON.parse(t) : null] }
  w.get = async (q, lang = 'ru') => read(await route.GET({ nextUrl: new URL(`http://x/?${q}`) }, ctx(lang)))
  w.post = async (b, lang = 'ru') => read(await route.POST({ json: async () => b, headers: new Headers() }, ctx(lang)))
  w.open = (what, chrome = A, lang) => w.post({ do: 'open', chrome, what, initData: 'launch' }, lang)
  w.calls = () => w.asked.map((x) => x.call).filter((c) => c.includes('/tools/')); w.kept = async () => { const out = []; for (const { name } of await w.sql("SELECT name FROM sqlite_master WHERE type = 'table'", [])) out.push(await w.sql(`SELECT * FROM ${name}`, [])); return JSON.stringify(out) }
  return w
}

test('the list: empty, one, three; names of ours, the unseen ones grey; an empty list is an answer and keeps the account', async () => {
  let ids = []; const w = await world(() => listed(...ids)); const rows = async () => { const [status, b] = await w.post({ do: 'list' }); assert.deepEqual([status, b.state, b.account, typeof b.at], [200, 'done', 'a7…43@gmail.com', 'number']); return b.chromes }
  assert.deepEqual((await w.get('last=1'))[1], { ok: true, list: null, opened: null }); assert.deepEqual(await rows(), [])
  ids = [A]; assert.deepEqual(await rows(), [{ id: A, mail: null, on: true }])
  await nameChrome(w.sql, A, 'anna@gmail.com'); await nameChrome(w.sql, 'old-9', 'studio@gmail.com'); ids = [B, A, C]
  const three = await rows(); assert.deepEqual(three, [{ id: B, mail: null, on: true }, { id: A, mail: 'anna@gmail.com', on: true }, { id: C, mail: null, on: true }, { id: 'old-9', mail: 'studio@gmail.com', on: false }])
  assert.deepEqual(three.map((r) => keyOf(r, 'ru')), ['🟢 Новый Chrome, ещё без имени', '🟢 anna@gmail.com', '🟢 Новый Chrome, ещё без имени', '⚪ studio@gmail.com · нет связи'])
  const n = w.asked.length, last = (await w.get('last=1'))[1]; assert.deepEqual([last.list.chromes, last.opened, w.asked.length], [three, null, n], 'the last answer asks nobody')
  assert.match(typedLine(last.list, 'только что', 'ru'), /только что: 🟢 .*studio@gmail\.com · нет связи\. Вопрос словами/); assert.match(typedLine(null, '', 'en'), /not checked/); assert.match(typedLine({ chromes: [] }, 'x', 'ru'), /ни одного/)
  assert.equal(w.asked.some((x) => x.call.endsWith('/press')), false, 'a list needs no press')
})
test('a site is opened by one press: what goes there, what the phone reads, the record of it, the picture', async () => {
  const w = await world((name, input) => opened(input.chrome)); await nameChrome(w.sql, A, 'anna@gmail.com')
  const [status, b] = await w.open('site'), sent = w.asked.find((x) => x.call.includes('/tools/')); assert.equal(status, 200)
  assert.deepEqual([sent.call, sent.key, sent.body.input, sent.body.wait, sent.body.number], ['POST /api/callers/kub97/tools/chrome/open', PAIR_KEY, { chrome: A, url: 'https://fractera.ai/ru', press: PRESS, lang: 'ru' }, HOLD_S, b.number])
  assert.deepEqual({ ...b, number: kindOf(b.number) }, { ok: true, state: 'done', number: 'o', chrome: A, mail: 'anna@gmail.com', host: 'fractera.ai', title: 'Fractera TITLE-WORD', sentence: 'SENTENCE-WORD.', picture: 'page.jpg' })
  const p = await route.GET({ nextUrl: new URL(`http://x/?picture=${b.number}&file=page.jpg`) }, { params: Promise.resolve({ lang: 'ru' }) }); assert.deepEqual([p.status, p.headers.get('content-type'), p.headers.get('x-content-type-options'), Buffer.from(await p.arrayBuffer())], [200, 'image/jpeg', 'nosniff', JPG])
  assert.equal((await w.get('last=1'))[1].opened.mail, 'anna@gmail.com'); const kept = await w.kept(); for (const word of ['TITLE-WORD', 'SENTENCE-WORD', 'fractera.ai', PRESS]) assert.equal(kept.includes(word), false, word)
  const n = w.asked.length; for (const q of [`picture=${b.number}&file=../x`, `picture=${b.number}&file=page.html`, `picture=../../x&file=page.jpg`, `picture=${newNumber('n')}&file=page.jpg`]) assert.equal((await route.GET({ nextUrl: new URL(`http://x/?${q}`) }, { params: Promise.resolve({ lang: 'ru' }) })).status, 404, q); assert.equal(w.asked.length, n)
  for (const picture of [{ type: 'text/html' }, { status: 410 }]) { w.picture = picture; assert.equal((await route.GET({ nextUrl: new URL(`http://x/?picture=${b.number}&file=page.jpg`) }, { params: Promise.resolve({ lang: 'ru' }) })).status, 404) }
})
test('🔒 the person alone, and one press is one opening: a stranger, another site, an unsigned press, a body that is no press — the neighbour is not asked', async () => {
  const w = await world(() => opened(A)); w.admin = 401; for (const r of [await w.get('last=1'), await w.get(`look=${newNumber('o')}`), await w.get(`picture=${newNumber('o')}&file=page.jpg`), await w.post({ do: 'list' }), await w.open('site')]) assert.equal(r[0], 401); w.admin = 200
  w.own = false; assert.equal((await w.open('site'))[0], 403); w.own = true; assert.deepEqual(w.asked, [])
  for (const b of [null, {}, { do: 'open' }, { do: 'open', chrome: A }, { do: 'open', chrome: A, what: 'https://evil.example' }, { do: 'open', chrome: '../x', what: 'site' }, { do: 'open', chrome: 7, what: 'site' }]) assert.equal((await w.post(b))[0], 400, JSON.stringify(b))
  assert.equal((await w.get('look=../../x'))[0], 400); assert.deepEqual(w.asked, [])
  for (const [reason, word] of [['stale', 'stale'], ['not-owner', 'not_owner'], ['whatever', 'no_press']]) { w.unsigned = reason; const [status, b] = await w.open('site'); assert.deepEqual([status, b.error, b.line], [409, word, lineOf(word, 'ru')]) }
  assert.deepEqual(w.calls(), []); w.unsigned = null; await w.open('site'); await w.open('site'); const sent = w.asked.filter((x) => x.call.includes('/tools/')).map((x) => x.body.number); assert.equal(new Set(sent).size, 2); assert.equal(w.asked.filter((x) => x.call.endsWith('/press')).length, 3 + 2)
})
test('every steady word of the contract comes to the phone as itself with a line of its own, in two languages; the template\'s own codes too', async () => {
  let r; const w = await world(() => r)
  for (const word of STEADY) for (const lang of ['ru', 'en']) { r = no('service_refused', 502, `${word}: some words of a program`, word === 'plan_limit' ? { retryAfter: 7200 } : {}); const [, b] = await w.open('site', A, lang); assert.deepEqual([b.ok, b.error, b.line], [false, word, lineOf(word, lang, word === 'plan_limit' ? 7200 : null)]); assert.equal(JSON.stringify(b).includes('some words'), false) }
  for (const lang of ['ru', 'en']) { const lines = REFUSALS.map((x) => lineOf(x, lang)); assert.equal(new Set(lines).size, REFUSALS.length); for (const l of lines) assert.equal(/undefined|\{/.test(l), false, l); assert.equal(lines.every((l) => /[а-я]/i.test(l) === (lang === 'ru')), true) }
  assert.match(lineOf('plan_limit', 'ru', 7200), /через 2 часа/); assert.match(lineOf('chair_taken', 'en', 30), /in 30 seconds/)
  const said = async (refusal) => { r = refusal; const [status, b] = await w.open('site'); return [status, b.error, b.after ?? null] }
  assert.deepEqual(await said(no('busy', 429, 'chair_taken: another page', { retryAfter: 40 })), [429, 'chair_taken', 40]); assert.deepEqual(await said(no('busy', 429, 'Too many requests wait', { retryAfter: 60 })), [429, 'chair_taken', 60])
  assert.deepEqual(await said(no('service_silent', 504, 'The outside service did not answer')), [409, 'claude_silent', null]); assert.deepEqual(await said(no('bad_request', 422, 'made_up word')), [409, 'broken', null]); assert.deepEqual(await said({ answer: { opened: false } }), [409, 'broken', null])
})
test('a long answer: `working`, then the same request by its number; looked at twice, the hour of the check stays; a cut call is looked up and never sent again', async () => {
  let done = null; const w = await world(() => ({ working: true }), () => done ?? { working: true }), [, first] = await w.post({ do: 'list' }); assert.deepEqual([first.state, kindOf(first.number)], ['working', 'l'])
  assert.equal((await w.get(`look=${first.number}`))[1].state, 'working'); done = listed(A); const [, b] = await w.get(`look=${first.number}`); assert.deepEqual([b.state, b.chromes.length], ['done', 1]); await new Promise((ok) => setTimeout(ok, 5)); assert.equal((await w.get(`look=${first.number}`))[1].at, b.at); assert.equal(w.calls().length, 1)
  const [, o] = await w.open('site'); done = opened(A); assert.equal((await w.get(`look=${o.number}`))[1].host, 'fractera.ai'); done = no('no_number', 404, 'You have no request with this number.')
  assert.deepEqual([(await w.get(`look=${o.number}`))[1].error, (await w.get(`look=${first.number}`))[1].error], ['cut_short', 'silent'])
  let count = 0, let_go; w.tool = () => { count++; return new Promise((ok) => { let_go = () => ok(opened(A)) }) }; assert.deepEqual(await askOpen(newNumber('o'), { chrome: A, url: 'https://x.example', press: PRESS, lang: 'ru' }, { me: 'kub97', ms: 60 }), { state: 'working' }); let_go(); assert.equal(count, 1)
  assert.equal(CUT_MS + 5000 + 8000 < 90_000 && HOLD_S * 1000 < CUT_MS, true)
})
/** The phone's own side over the real door. `road(n, answer)` stands between them: n — which request of the phone it is, `answer()` — what the door says. Its pauses take a moment. */
async function onPhone(t, road, run) {
  const real = { fetch: globalThis.fetch, setTimeout: globalThis.setTimeout }, went = []; t.after(() => Object.assign(globalThis, real))
  globalThis.setTimeout = (f, ms, ...a) => real.setTimeout(f, ms === 3000 ? 1 : ms, ...a)
  globalThis.fetch = async (url, o) => {
    if (!String(url).startsWith('/ru/')) return real.fetch(url, o)
    went.push(o?.method ?? 'GET')
    const ctx = { params: Promise.resolve({ lang: 'ru' }) }, req = { nextUrl: new URL(url, 'http://x'), headers: new Headers(), json: async () => JSON.parse(o.body) }
    return road(went.length, () => (o?.method === 'POST' ? route.POST(req, ctx) : route.GET(req, ctx)))
  }
  return [await run(), went]
}
const LOST = async () => { throw new TypeError('Load failed') }
test('🔒 the answer of the first real press: the page of a name counts as opened, though its address came back as code=REDACTED', async (t) => {
  const w = await world((name, input) => pressed(input.chrome, input.url)), [r] = await onPhone(t, (n, answer) => answer(), () => phone.openIn('ru', B, 'name'))
  assert.deepEqual([r.ok, kindOf(r.number), r.chrome], [true, 'n', B]); assert.equal(w.heard.join().includes('REDACTED'), false)
})
test('🔒 a success is never told as a break: the wait of the phone is cut, the request goes on, and the phone asks by its number before it speaks', async (t) => {
  const done = new Map(), w = await world((name, input, body) => { const r = name === 'list' ? listed(A) : pressed(input.chrome, input.url); done.set(body.number, r); return r }, (number) => done.get(number) ?? no('no_number', 404, 'You have no request with this number.'))
  const cut = (how) => async (n, answer) => { if (n > 1) return answer(); await answer(); return how() }
  // the network of the phone falls while the answer comes; or a machine between them answers in the door's place, by a page or by words of its own
  for (const how of [LOST, async () => new Response('<html>524</html>', { status: 524 }), async () => Response.json({ ok: false, error: 'offline' }, { status: 503 })]) {
    const n = w.calls().length, [r, went] = await onPhone(t, cut(how), () => phone.openIn('ru', B, 'name')); assert.deepEqual([r.ok, r.chrome, went], [true, B, ['POST', 'GET']], JSON.stringify(r)); assert.equal(w.calls().length, n + 1, 'never opened twice')
  }
  const [l] = await onPhone(t, cut(LOST), () => phone.askChromes('ru')); assert.equal(l.ok && l.chromes.length, 1)
  // cut before the request reached the browser: it is not there yet, a moment later it is
  let late; const [r] = await onPhone(t, async (n, answer) => { if (n === 1) { late = answer; return LOST() } if (n === 3) await late(); return answer() }, () => phone.openIn('ru', B, 'site')); assert.deepEqual([r.ok, r.host], [true, 'fractera.ai'])
  // the phone slept for ten minutes with the window open: it looks before it says that the time is over
  const clock = performance.now; t.after(() => { performance.now = clock }); let ahead = 0; performance.now = () => clock.call(performance) + ahead
  const [s] = await onPhone(t, async (n, answer) => { if (n > 1) return answer(); await answer(); ahead += 600_000; return LOST() }, () => phone.openIn('ru', B, 'name')); assert.equal(s.ok, true, JSON.stringify(s))
})
test('what is a break is still told as one: the request never came, the phone stays without a network; a refusal, a silence of Claude come as themselves', async (t) => {
  const w = await world(() => ({ working: true }), () => no('no_number', 404, 'You have no request with this number.')), clock = performance.now; t.after(() => { performance.now = clock })
  const [never, went] = await onPhone(t, (n, answer) => (n === 1 ? LOST() : answer()), () => phone.openIn('ru', B, 'name')); assert.deepEqual([never.error, never.line, went.filter((x) => x === 'POST').length, w.calls().length], ['cut_short', lineOf('cut_short', 'ru'), 1, 0])
  let ahead = 0; performance.now = () => clock.call(performance) + (ahead += 5000); assert.equal((await onPhone(t, LOST, () => phone.openIn('ru', B, 'name')))[0].error, 'cut_short')
  w.job = () => ({ working: true }); assert.equal((await onPhone(t, (n, answer) => answer(), () => phone.openIn('ru', B, 'name')))[0].error, 'claude_silent')
  w.tool = () => no('service_refused', 502, 'chrome_gone: x'); const [gone, asked] = await onPhone(t, (n, answer) => answer(), () => phone.openIn('ru', B, 'name')); assert.deepEqual([gone.error, asked], ['chrome_gone', ['POST']])
})
test('the number of the phone is taken only when it is one, and of this very kind', async () => {
  const w = await world((name, input) => (name === 'list' ? listed(A) : opened(input.chrome, input.url))), mine = newNumber('n'); assert.equal((await w.post({ do: 'open', chrome: A, what: 'name', initData: 'x', number: mine }))[1].number, mine)
  const n = w.asked.length; for (const number of ['x', 7, null, '../n', newNumber('o'), newNumber('l'), `${mine}/page.jpg`]) assert.equal((await w.post({ do: 'open', chrome: A, what: 'name', initData: 'x', number }))[0], 400, String(number)); assert.equal((await w.post({ do: 'list', number: mine }))[0], 400); assert.equal(w.asked.length, n)
})
test('nobody gives `chrome-open`, it hangs up, this element has no name: a line, never a crash', async () => {
  const w = await world(() => ({ drop: true })); assert.deepEqual((await w.post({ do: 'list' })).map((x) => x.error ?? x), [502, 'silent'])
  w.nobody = true; const [status, b] = await w.post({ do: 'list' }); assert.deepEqual([status, b.error], [502, 'none']); assert.equal((await askLook(newNumber('l'), { me: 'kub97' })).word, 'none')
  assert.equal((await askList(newNumber('l'), { me: null })).word, 'silent')
})
test('🔒 the page of a name: opened with a code of this very Chrome, the phone sees neither the code nor its address; no public address — one line and no press spent', async () => {
  const w = await world((name, input) => opened(input.chrome, input.url)), [, b] = await w.open('name', B, 'en'), sent = w.asked.find((x) => x.call.includes('/tools/')).body.input
  const m = /^https:\/\/hq\.example\.com\/en\/chrome-name\?code=([0-9a-f]{16}\.[\w-]{32})$/.exec(sent.url); assert.ok(m, sent.url); assert.deepEqual({ ...b, number: kindOf(b.number) }, { ok: true, state: 'done', number: 'n', chrome: B, mail: null }); assert.equal((await w.kept()).includes(m[1].split('.')[1]), false)
  assert.equal((await w.get('last=1'))[1].opened, null, 'the page of a name is no work done'); assert.deepEqual(await saveByCode(w.sql, m[1], ' Anna@Gmail.com '), { ok: true, mail: 'anna@gmail.com' }); assert.equal((await namesOf(w.sql)).get(B), 'anna@gmail.com')
  const n = w.asked.length; w.home = null; assert.equal((await w.open('name'))[1].error, 'no_address'); assert.equal(w.asked.length, n)
  for (const t of w.heard) for (const secret of [OWN_KEY, PAIR_KEY, PRESS, String(server.address().port), m[1]]) assert.equal(t.includes(secret), false)
})
test('🔒 a code: wrong, late, used, of another Chrome, tried too often — refused; a mistyped mail leaves it good; two saves at once — one', async () => {
  const sql = sqlNew(), t = 1_800_000_000_000, no = { ok: false, why: 'no' }, one = await newCode(sql, A, t), wrong = `${one.slice(0, -1)}${one.endsWith('A') ? 'B' : 'A'}`
  for (const c of [null, '', 'x', one.split('.')[0], wrong]) assert.deepEqual(await saveByCode(sql, c, 'a@b.co', t), no, String(c)); assert.deepEqual(await saveByCode(sql, one, 'not a mail', t), { ok: false, why: 'mail' })
  assert.deepEqual(await saveByCode(sql, one, 'a@b.co', t + CODE_MS), no); assert.equal((await namesOf(sql)).size, 0)
  assert.deepEqual((await Promise.all(['a@b.co', 'c@d.co'].map((x) => saveByCode(sql, one, x, t + 1)))).filter((r) => r.ok).length, 1); assert.deepEqual(await saveByCode(sql, one, 'e@f.co', t + 2), no); assert.equal((await namesOf(sql)).size, 1)
  const two = await newCode(sql, B, t), three = await newCode(sql, B, t); assert.deepEqual(await saveByCode(sql, two, 'e@f.co', t), no, 'a newer code of the same Chrome takes the older away')
  for (let i = 0; i < CODE_TRIES; i++) await saveByCode(sql, `${three.split('.')[0]}.${'z'.repeat(32)}`, 'e@f.co', t); assert.deepEqual(await saveByCode(sql, three, 'e@f.co', t), no, 'dead after its tries')
})
test('one mail is one line: said under a new number it takes the old one away; what is no mail is not kept', async () => {
  const sql = sqlNew(); await nameChrome(sql, 'old-1', 'anna@gmail.com'); await keepList(sql, 'l-1', listed(A).answer); assert.deepEqual((await lastOf(sql)).list.chromes.map((c) => c.on), [true, false])
  await nameChrome(sql, A, 'ANNA@gmail.com'); assert.deepEqual((await lastOf(sql)).list.chromes, [{ id: A, mail: 'anna@gmail.com', on: true }]); await nameChrome(sql, A, 'other@gmail.com'); assert.deepEqual([...await namesOf(sql)], [[A, 'other@gmail.com']])
  for (const x of ['', 'anna', 'a@b', 'a b@c.de', '<i>@c.de', 'a@b..de', `${'x'.repeat(250)}@c.de`, null, {}]) { assert.equal(mailOf(x), null, String(x)); assert.equal(await nameChrome(sql, B, x), null) } assert.equal(await nameChrome(sql, '../x', 'a@b.co'), null)
})
test('🔒 the door of the page «Чей это Chrome?» (part C): by its code alone; a stranger, a late, used or worn-out code hear one word; it gives back the mail it was told and nothing else', async () => {
  const w = await world((name, input) => opened(input.chrome, input.url)), ask = async (body, headers = {}) => { const r = await nameDoor.POST(new Request('http://x/ru/chrome-name/api/name', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) })); return [r.status, await r.json()] }, no = [403, { ok: false, error: 'no' }], mail = 'anna@gmail.com'
  await w.open('name', B); const code = new URL(w.asked.find((x) => x.call.includes('/tools/')).body.input.url).searchParams.get('code'); await nameChrome(w.sql, A, 'secret-of-another@gmail.com')
  for (const b of ['', 'null', '{', '[]', {}, { mail }, { code: '', mail }, { code: 7, mail }, { code: [code], mail: 'x' }, { code: `${'0'.repeat(16)}.${'z'.repeat(32)}`, mail }, { code, mail, long: 'x'.repeat(1000) }]) assert.deepEqual(await ask(b), no, JSON.stringify(b).slice(0, 60)); assert.deepEqual(await ask({ code, mail }, { 'content-length': '5000' }), no)
  assert.equal((await namesOf(w.sql)).has(B), false); assert.deepEqual(await ask({ code }), [422, { ok: false, error: 'mail' }], 'a good code: the page may ask'); assert.deepEqual(await ask({ code, mail: 'not a mail' }), [422, { ok: false, error: 'mail' }])
  assert.deepEqual(await ask({ code, mail: ' Anna@Gmail.com ' }), [200, { ok: true, mail }]); assert.equal((await w.get('last=1'))[0], 200); assert.equal((await namesOf(w.sql)).get(B), mail); assert.deepEqual([await ask({ code, mail: 'other@gmail.com' }), await ask({ code })], [no, no], 'used'); assert.equal((await namesOf(w.sql)).get(B), mail)
  const late = await newCode(w.sql, B, Date.now() - CODE_MS - 1); assert.deepEqual(await ask({ code: late, mail: 'late@gmail.com' }), no); const worn = await newCode(w.sql, B); for (let i = 0; i < CODE_TRIES; i++) await ask({ code: worn }); assert.deepEqual(await ask({ code: worn, mail: 'worn@gmail.com' }), no); assert.equal((await namesOf(w.sql)).get(B), mail)
  w.sql = async () => { throw new Error(`the base is away ${mail}`) }; assert.deepEqual(await ask({ code: worn, mail }), [502, { ok: false, error: 'silent' }])
})
