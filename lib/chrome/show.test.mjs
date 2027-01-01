// npm run test:chrome — the show after the road (core step 1043, part V-2): its state, its moves and its words, over the very door the screens ask, compiled in memory, and a stand-in of the core and of `chrome/show` made by the contract
// (`1043/contract-steps.md`, `show.stand.mjs`). No Chrome, no model, no call of the live tool. 🔒 What a page asks is never written here: the expectations are read from the page the stand-in has made up.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { after, test } from 'node:test'
import ts from 'typescript'
import { sqlOnFile } from '../projects/store.mjs'
import { computersOf } from './computers.mjs'
import { kindOf, newNumber, UNSURE, wordOf } from './neighbour.mjs'
import { actOf, askOf, brokeIn, canSkip, endOf, sayChosen, sayIso, withGiven } from './question.mjs'
import { moveShow, seeShow } from './show.mjs'
import { engine, PAGES } from './show.stand.mjs'
import { refusedWords, SHOW_WORDS, STILL_WAITS, waitingLine } from './show-words.mjs'
import { addressOf, isPage, tongueOf } from './site.mjs'
import { keepList, keepMine, keepSwitch, lastOf, showOf, swapShow } from './store.mjs'
import { brokeWords, SHOW_STEADY } from './words.mjs'

const PAIR_KEY = 'pair-key-5512', A = 'c-1', rest = (ms) => new Promise((ok) => setTimeout(ok, ms))
const no = (why, code = 'not_allowed', more = {}) => ({ status: 409, refusal: { code, why, ...more } })

const server = createServer(async (req, res) => {
  const w = globalThis.W, u = new URL(req.url, 'http://x'), out = (status, b) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(b)) }
  let raw = ''; for await (const c of req) raw += c
  const body = raw ? JSON.parse(raw) : null; w.asked.push({ call: u.pathname.split('/').slice(-2).join('/'), body })
  if (u.pathname === '/api/node/pair-key') return out(200, { ok: true, to: 'e7xco', port: server.address().port, key: PAIR_KEY })
  if (u.pathname === '/api/node/press') return w.unsigned ? out(403, { ok: false, reason: w.unsigned }) : out(200, { ok: true, token: `press:${body.what ?? 'plain'}` })
  if (req.headers['x-node-key'] !== PAIR_KEY) return out(401, { ok: false })
  if (u.pathname === '/.well-known/agent-card.json') return out(200, { skills: [{ id: 'tool:chrome/open' }, ...(w.old ? [] : [{ id: 'tool:chrome/show' }])] })
  const m = /^\/api\/callers\/kub97\/(?:tools\/chrome\/(list|show)|jobs\/([\w-]+))$/.exec(u.pathname)
  if (!m) return out(404, { ok: false, refusal: { code: 'no_tool' } })
  const number = m[2] ?? body.number, r = m[2] ? await w.job(number) : m[1] === 'list' ? w.list() : await w.show(body.input, number)
  if (m[1] === 'show' && !r.drop) w.jobs.set(number, r)
  if (r.drop) return req.socket.destroy()
  return r.working ? out(202, { ok: true, number, state: 'working' }) : r.refusal ? out(r.status, { ok: false, number, refusal: r.refusal }) : out(200, { ok: true, number, state: 'done', ...r })
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
after(() => { server.close(); server.closeAllConnections() })
delete process.env.NODE_DOMAIN_FILE
Object.assign(process.env, { ARCHITECT_URL: `http://127.0.0.1:${server.address().port}`, SETTINGS_SECRET: 'own-key' })
// the site itself is never asked: which versions stand there is said by the world
const wire = globalThis.fetch
globalThis.fetch = async (url, init) => { const to = String(url); if (!to.startsWith('https://fractera.ai/')) return wire(url, init); globalThis.W.sites.push(to); return new Response('x', { status: globalThis.W.site(to) }) }

const data = (code) => `data:text/javascript,${encodeURIComponent(code)}`, BRANCH = '../../app/%5Blang%5D/(protectedLayer)/browser/'
const compiled = (file) => data(ts.transpileModule(readFileSync(new URL(BRANCH + file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText.replace(/from "([^"]+)"/g, (_, s) => `from "${from(s)}"`))
const STUBS = {
  'next/server': 'export class NextResponse extends Response { static json(b, i) { return new Response(JSON.stringify(b), { status: i?.status ?? 200, headers: i?.headers }) } }', 'chat/server': 'export const chatSql = (...a) => globalThis.W.sql(...a)', 'browser/neighbour': 'export const browserState = async () => ({ here: false })',
  'lib/own-id': "export const ownId = () => 'kub97'", '_libs/admin-only': 'export const adminOfMiniApp = async () => globalThis.W.admin, fromOwnPage = () => globalThis.W.own', 'own-site': "export const ownSiteUrl = () => 'https://hq.example.com'", '_libs/link': 'export const writeTo = async () => true', 'remind.mjs': 'export const remindOfRoad = async () => true', 'cron/pen.mjs': "export const elementDirOf = () => ''", 'clock.mjs': "export const zoneHere = () => ({ from: 'person' })",
  'cron/telegram': 'export const personTongue = () => globalThis.W.tongue',
}
const from = (name) => { const stub = Object.keys(STUBS).find((k) => name.endsWith(k)); return stub ? data(STUBS[stub]) : name.endsWith('_libs/press') ? compiled('_libs/press.ts') : new URL(name.replace('@/lib/', '../'), import.meta.url).href }
const route = await import(compiled('api/show/route.ts')), chromeRoute = await import(compiled('api/chrome/route.ts'))

/** A world: one Chrome chosen, seen `age` ms ago; `story` — of the stand-in engine. */
async function world({ age = 1000, story = {}, ...more } = {}) {
  const e = engine(story), w = { asked: [], sites: [], jobs: new Map(), admin: 200, own: true, tongue: 'ru', site: () => 200, list: () => ({ answer: { account: 'a7…43@gmail.com', chromes: [{ id: A }] } }), show: (i) => e.act(i), job: (n) => w.jobs.get(n) ?? no('x', 'no_number'), sql: sqlOnFile(new (createRequire(import.meta.url)('better-sqlite3'))(':memory:')), engine: e, ...more }; globalThis.W = w
  await keepList(w.sql, newNumber('l'), w.list().answer, Date.now() - age); await keepMine(w.sql, A); await computersOf(w.sql)
  const ctx = { params: Promise.resolve({ lang: 'ru' }) }, read = async (r) => { const t = await r.text(); return [r.status, t ? JSON.parse(t) : null] }
  w.id = randomUUID(); w.post = async (b) => read(await route.POST({ json: async () => ({ id: w.id, initData: 'launch', ...b }), headers: new Headers() }, ctx)); w.get = async (q = '') => read(await route.GET({ nextUrl: new URL(`http://x/?${q}`) }))
  w.open = async (page = 'barbershop') => (await w.post({ do: 'open', page }))[1].show
  w.answer = async (s, b = byRule(s.ask)) => (await w.post({ move: s.ask.move, ...b }))[1].show
  w.chrome = async (b) => read(await chromeRoute.POST({ json: async () => ({ initData: 'launch', ...b }), headers: new Headers() }, ctx))
  w.shows = () => w.asked.filter((x) => x.call === 'chrome/show').map((x) => x.body); w.acts = (kind) => w.shows().filter((x) => x.input.do === kind).length
  w.io = { sql: w.sql, me: 'kub97', every: 5, sign: async (_, what) => ({ token: `press:${what ?? 'plain'}` }), off: async () => false }
  /** to the question that answers `is`, each one before it answered by the rule */
  w.to = async (is) => { let s = await w.open(); while (s.ask && !is(s.ask)) s = await w.answer(s); return s }
  w.over = async () => { for (let n = 0; n < 400; n++) { const s = await seeShow(w.io, 2000); if (!s || !['opening', 'moving'].includes(s.phase)) return s } throw new Error('it never ends') }
  return w
}
/** An answer to any question, by what stands in it and by nothing else. */
const byRule = (a) => (a.options.length ? { do: 'pick', options: a.kind === 'many' ? a.options.map((o) => o.name) : [a.options.at(-1).name] } : a.field ? { do: 'type', value: a.account ? 'account' : TYPED[a.field.type] } : a.go ? { do: 'press' } : { do: 'skip' })
const TYPED = { text: 'some words', number: '12.5', day: '2027-01-15', time: '18:30', mail: 'some.one@example.org' }
const sends = (a) => Boolean(a.go), ends = (s) => s.phase === 'done'

test('🔒 two pages nobody has described, every question to the end: each answer is the contract’s, signed for that very move, the names letter for letter', async () => {
  for (const page of Object.keys(PAGES)) {
    const w = await world({ story: { page } }), asks = PAGES[page].asks
    let s = await w.open(), n = 0
    for (; s.ask; n++) {
      const a = asks[n]
      assert.deepEqual([s.phase, s.ask.kind, s.ask.must, s.ask.question.page, s.ask.question.local, s.ask.options.map((o) => [o.name, o.local, o.iso, o.on]), s.ask.field, s.ask.go, s.ask.chosen.length], ['asks', a.kind, a.must, a.question.page, a.question.local, a.options.map((o) => [o.name, o.local, o.iso, o.on]), a.field, a.go, n], `${page} ${n}`)
      s = await w.answer(s)
    }
    assert.equal(n, asks.length); assert.deepEqual([s.phase, s.outcome, s.said.page, s.said.local, s.pressed, s.ask], ['done', 'told', PAGES[page].end.page, PAGES[page].end.local, true, null])
    const [first, ...moves] = w.shows(); assert.deepEqual([first.wait, kindOf(first.number), Object.keys(first.input).sort()], [100, 'o', ['chrome', 'do', 'lang', 'press', 'url']]); assert.equal(first.input.press, 'press:plain')
    assert.equal(moves.length, asks.length, 'one press — one move'); assert.equal(new Set(w.shows().map((x) => x.number)).size, asks.length + 1)
    for (const m of moves) { const f = { pick: ['options'], type: ['value'], skip: [], press: ['button'] }[m.input.do]; assert.deepEqual(Object.keys(m.input).sort(), ['do', 'move', 'press', 'show', ...f].sort()); assert.equal(kindOf(m.number), m.input.do === 'press' ? 's' : 'm') }
    assert.equal((await w.post({ do: 'end' }))[1].ok, true); assert.deepEqual((await w.get())[1], { ok: true, given: true, show: null })
  }
})
test('a whole set, none of it, a question passed over: `[]` and «пропустить» only where it need not be answered; two of one, a name that is not there, a field that is not there — nobody is asked', async () => {
  const w = await world(), free = await w.to((a) => a.kind === 'many' && !a.must); const s = await w.answer(free, { do: 'pick', options: [] }); assert.deepEqual([w.shows().at(-1).input.options, s.ask.chosen.at(-1).none, s.ask.chosen.at(-1).answers], [[], true, []])
  const one = s.ask, asked = w.shows().length; for (const b of [{ do: 'pick', options: [] }, { do: 'pick', options: one.options.map((o) => o.name) }, { do: 'pick', options: [`${one.options[0].name} `] }, { do: 'pick', options: 'x' }, { do: 'type', value: 'x' }, { do: 'skip' }, { do: 'press' }]) assert.equal((await w.post({ move: one.move, ...b }))[0], 400, JSON.stringify(b)); assert.equal(w.shows().length, asked)
  const v = await world({ story: { page: 'studio' } }), must = await v.to((a) => a.kind === 'many'); assert.equal((await v.post({ move: must.ask.move, do: 'pick', options: [] }))[0], 400)
  const odd = await v.to((a) => a.kind === 'unknown'); assert.equal(canSkip(odd.ask), true); for (const [type, no] of [['day', '15.01.2027'], ['time', '6 PM'], ['number', 'ten'], ['mail', 'nobody']]) assert.equal(actOf({ ...odd.ask, field: { name: 'x', type } }, { do: 'type', value: no }), null, type); const on = await v.answer(odd, { do: 'skip' }); assert.equal(on.ask.chosen.at(-1).passed, true)
})
test('🔒 a kind nobody has heard of is led by what stands in it, and an answer that is not whole is no question', () => {
  const a = askOf({ show: 's', move: 3, until: new Date(Date.now() + 1000).toISOString(), question: 'x', kind: 'hologram', options: [{ name: 'a' }, { local: 'nameless' }] }).ask; assert.deepEqual([a.kind, a.must, a.options.length, actOf(a, { do: 'pick', options: ['a'] }).value], ['hologram', true, 1, '["a"]'])
  for (const x of [null, {}, { show: 's', until: 'x', move: 1 }, { show: 's', move: 1 }, { show: 's', until: new Date().toISOString() }]) assert.equal(askOf(x), null); for (const x of [null, { ended: true, outcome: 'sent' }, { outcome: 'told' }]) assert.equal(endOf(x), null); assert.equal(endOf({ ended: true, outcome: 'told', said: null }).outcome, 'unknown', 'nothing was said: nothing is claimed')
})
test('🔒 one press, one move: three taps, two windows, an old screen and a reload — one move; the same without the swap moves twice', async () => {
  const w = await world(), act = w.show; w.show = async (i, n) => { if (i.do !== 'open') await rest(100); return act(i, n) }
  const s = await w.open(), three = Promise.all([w.answer(s), w.answer(s), w.answer(s)]); await rest(40); const seen = (await w.get())[1].show; assert.deepEqual([seen.phase, seen.ask.move], ['moving', s.ask.move], 'a reload sees the press, the question stands')
  for (const x of await three) assert.equal(x.ask.move, s.ask.move + 1); const next = (await w.get())[1].show; await w.answer(s); await w.post({ move: s.ask.move, ...byRule(next.ask) }); assert.equal(w.shows().length, 2, 'the screen of the question before moves nothing, whatever it says')
  // the negative control: a store that says «yours» to everybody
  const v = await world(), t = await v.open(), raw = (await showOf(v.sql)).raw, lying = { ...v.io, sql: async (q, p) => (/^SELECT data/.test(q) && p[0] === 'show' ? [{ data: v.lie ?? raw }] : /^UPDATE/.test(q) && p[3] === 'show' ? ((v.lie = p[2]), []) : v.sql(q, p)) }
  for (let n = 0; n < 2; n++) { await moveShow(lying, { id: v.id, move: t.ask.move, initData: 'x', ...byRule(t.ask) }); v.lie = null } await rest(150); assert.equal(v.shows().length, 3, 'without the swap the same two taps ask twice')
})
test('the first press twice is one show, and a second window finds the one that goes on', async () => {
  const w = await world(); await Promise.all([w.open(), w.open()]); const mine = w.id; w.id = randomUUID(); const s = await w.open('restaurant'); assert.deepEqual([s.id, s.page, w.acts('open')], [mine, 'barbershop', 1])
})
test('🔒 the address is chosen by the profile of the person: eighteen and no other, a version that is not there — the English one', async () => {
  const all = new Set(); for (const page of ['barbershop', 'restaurant']) for (const t of ['en', 'ru', 'de', 'es', 'fr', 'it', 'pt', 'tr', 'zh', 'pt-br', 'zh-hans', 'uk']) all.add(await addressOf(page, t, async () => true)); assert.equal(all.size, 18); assert.equal(await addressOf('restaurant', 'pt-br', async () => true), 'https://fractera.ai/pt/test-restaurant'); assert.equal(await addressOf('restaurant', 'uk', async () => assert.fail('nobody is asked of a language that is not among them')), 'https://fractera.ai/test-restaurant')
  for (const [tongue, status, url, lang] of [['ru', 200, 'https://fractera.ai/ru/test-barbershop', 'ru'], ['ru', 404, 'https://fractera.ai/test-barbershop', 'ru'], ['zh-Hans', 200, 'https://fractera.ai/zh/test-barbershop', 'zh-hans'], ['de', 307, 'https://fractera.ai/test-barbershop', 'de'], [null, 200, 'https://fractera.ai/ru/test-barbershop', 'ru']]) { const w = await world({ tongue, site: () => status }), s = await w.open(); assert.deepEqual([w.shows()[0].input.url, w.shows()[0].input.lang, s.tongue], [url, lang, lang]) }
  assert.deepEqual([tongueOf('pt_BR', 'ru'), tongueOf('<x>', 'ru'), tongueOf(undefined, 'en'), isPage('bank'), isPage('toString')], ['pt-br', 'ru', 'en', false, false])
})
test('🔒 the Chrome comes from a list a minute old at most: an older one is asked anew BEFORE the press is signed; while a show goes on nobody asks for a list or an opening', async () => {
  const w = await world({ age: 50_000 }), s = await w.open(), order = w.asked.map((x) => x.call); assert.ok(order.indexOf('chrome/list') < order.indexOf('node/press') && order.indexOf('node/press') < order.indexOf('chrome/show'), order)
  const n = w.asked.length; for (const b of [{ do: 'list' }, { do: 'open', chrome: A }]) { const [status, r] = await w.chrome(b); assert.deepEqual([status, r.error], [429, 'chair_taken']); assert.ok(r.after > 290 && r.after <= 300) } assert.equal(w.asked.length, n); assert.equal((await lastOf(w.sql)).show, true)
  // «Не отправлять»: the show is over, the engine keeps the page to its time, so the Chrome is still taken
  const held = (await w.post({ do: 'hold' }))[1].show; assert.deepEqual([held.phase, held.outcome, held.ask, w.shows().length], ['done', 'held', null, 1]); assert.equal((await w.chrome({ do: 'list' }))[1].error, 'chair_taken'); const last = await lastOf(w.sql); assert.deepEqual([last.show, last.busy], [false, true]); assert.equal((await w.answer(s)).phase, 'done'); assert.equal(w.shows().length, 1)
  const gone = await world({ age: 50_000 }); gone.list = () => ({ answer: { chromes: [] } }); const g = await gone.open(); assert.deepEqual([g.phase, g.word, gone.shows().length, gone.asked.some((x) => x.call === 'node/press')], ['refused', 'chrome_gone', 0, false]); const others = await world({ age: 50_000 }); others.list = () => ({ answer: { chromes: [{ id: 'b-2' }] } }); const o = await others.open(); assert.deepEqual([o.phase, o.word, others.shows().length], ['refused', 'others', 0], 'never in the one that joined last: the person chooses (part V)')
  const out = await world({ age: 50_000 }); out.list = () => no('not_signed_in: x', 'service_refused'); assert.equal((await out.open()).word, 'not_signed_in')
})
test('🔒 a break is no error: who broke it and what became of the answers comes to the phone; a move that was not made asks the same question under a new number', async () => {
  for (const back of ['same_tab', 'new_tab']) { const w = await world({ story: { breaks: { 1: { by: 'tab', back, left: true } } } }), s = await w.to((a) => a.move === 3); assert.deepEqual([s.broke, s.ask.chosen.length], [{ by: 'tab', back, again: null, left: true }, 2]); assert.equal((await w.answer(s)).broke, null) }
  const w = await world({ story: { breaks: { 1: { back: null } } } }), s = await w.to((a) => a.move === 2), same = await w.answer(s); assert.deepEqual([same.broke.back, same.ask.question, same.ask.move, same.ask.chosen], [null, s.ask.question, 3, s.ask.chosen]); assert.equal((await w.answer(same)).ask.chosen.length, 2)
  // a button whose press was not made has sent nothing
  const v = await world({ story: { page: 'studio', breaks: { 5: { back: null } } } }), b = await v.answer(await v.to(sends)); assert.deepEqual([b.broke.back, b.pressed], [null, false]); assert.equal((await v.answer(b)).pressed, true)
  for (const lang of ['ru', 'en']) for (const by of ['chrome', 'tab', 'claude', 'page', 'moon']) for (const back of ['same_tab', 'new_tab', 'x']) { const k = brokeWords(brokeIn({ by, back, again: 'Q', left: true }), lang); assert.equal(k.text.length, 3); assert.doesNotMatch([k.title, ...k.text].join(' '), /_|\{|undefined|moon/) } assert.equal(brokeWords(brokeIn({ by: 'chrome' }), 'ru').title, 'Chrome отключился, возвращаюсь на ваш шаг'); assert.equal(brokeWords(null, 'ru'), null); assert.equal(brokeWords(brokeIn({ by: 'chrome', left: false }), 'ru', true), null)
})

const OVER = ['show_gone', 'show_foreign', 'chrome_gone', 'page_failed', 'page_changed', 'mail_none', 'not_signed_in', 'no_claude', 'app_foreign', 'asker_unknown'], PRESSES = ['press_none', 'press_bad', 'press_late', 'press_used', 'press_foreign']
test('🔒 refusals: of the opening — the show is over; of an answer — a press, a taken chair and a spent limit leave the same question, the rest end it', async () => {
  for (const word of [...OVER, ...PRESSES, 'chair_taken', 'plan_limit', 'claude_silent', 'cut_short']) { const w = await world({ show: () => no(`${word}: x`, 'service_refused', { retryAfter: 30 }) }), s = await w.open(); assert.deepEqual([s.phase, s.word], ['refused', word], word); assert.ok(s.after >= 29 && s.after <= 30) }
  for (const word of [...OVER, ...PRESSES, 'chair_taken', 'plan_limit', 'claude_silent', 'cut_short']) {
    const w = await world(), s = await w.open(), act = w.show; w.show = () => no(`${word}: x`, 'service_refused', { retryAfter: 30 }); const r = await w.answer(s), stays = STILL_WAITS.includes(word); assert.deepEqual([r.phase, r.word, r.ask?.move], [stays ? 'asks' : 'refused', word, stays ? s.ask.move : undefined], word); assert.equal(stays, !OVER.includes(word))
    if (stays) { w.show = act; const on = await w.answer(r); assert.deepEqual([on.ask.move, on.word], [s.ask.move + 1, null], 'the same answer again, by a fresh press') }
  }
  for (const [reason, word] of [['stale', 'stale'], ['not-owner', 'not_owner'], ['x', 'no_press']]) { const w = await world(), s = await w.open(); w.unsigned = reason; const r = await w.answer(s); assert.deepEqual([r.phase, r.word, w.shows().length], ['asks', word, 1]); w.unsigned = null; assert.equal((await w.answer(r)).ask.move, s.ask.move + 1) }
  assert.deepEqual([wordOf({ code: 'busy' }, 's'), wordOf({ code: 'bad_request' }, 's'), wordOf({ code: 'service_silent' }, 's'), wordOf({ code: 'no_number' }, 's'), wordOf({ code: 'no_tool' }, 'o'), wordOf({ code: 'no_number' }, 'm')], ['chair_taken', 'broken', UNSURE, UNSURE, 'none', 'cut_short'])
})
test('🔒 a button of the page nobody can tell the end of is `unknown`: never «nothing was sent», and nothing is pressed after it', async () => {
  for (const r of [no('x', 'no_number'), no('odd words', 'service_silent'), no('x', 'broken'), no('claude_silent: x', 'service_silent'), no('cut_short: x', 'service_silent'), no('show_used: x'), no('move_old: x'), { answer: { ended: true, outcome: 'fine' } }, { answer: null }]) {
    const w = await world(), s = await w.to(sends); w.show = () => r; w.job = () => no('x', 'no_number'); const e = await w.answer(s); assert.deepEqual([e.phase, e.outcome], ['done', 'unknown'], JSON.stringify(r)); await w.answer(s); assert.equal(w.acts('press'), 1)
  }
  const w = await world({ story: { outcome: 'unknown' } }), s = await w.to(sends), e = await w.answer(s); assert.deepEqual([e.outcome, e.said], ['unknown', null]); await w.answer(s); assert.equal(w.acts('press'), 1)
  const p = await world(), t = await p.to(sends); p.show = () => no('press_late: x'); const back = await p.answer(t); assert.deepEqual([back.phase, back.word, back.act, back.pressed], ['asks', 'press_late', 'press', false], 'surely not pressed: the button comes back')
})
test('🔒 the line breaks in the middle: the move is looked up by its number and never made a second time; «an old move» — the answer that was lost is found', async () => {
  const w = await world(), s = await w.open(), act = w.show; let n = 0, made = null; w.show = (i) => { made = act(i); return { drop: true } }; w.job = () => (++n < 3 ? { working: true } : made)
  await moveShow(w.io, { id: w.id, move: s.ask.move, initData: 'x', ...byRule(s.ask) }); const on = await w.over(); assert.deepEqual([on.ask.move, w.shows().length], [s.ask.move + 1, 2])
  const v = await world(), t = await v.open(), real = v.show, lost = new Map(); v.show = (i, number) => { lost.set(number, real(i)); return no('cut_short: x', 'service_silent') }; const stays = await v.answer(t); assert.deepEqual([stays.phase, stays.word, stays.ask.move], ['asks', 'cut_short', t.ask.move])
  v.show = real; v.job = (number) => lost.get(number) ?? no('x', 'no_number'); const found = await v.answer(stays); assert.deepEqual([found.phase, found.ask.move], ['asks', t.ask.move + 1], 'the page had gone on: its last answer is shown'); v.job = () => no('x', 'no_number')
  const u = await world(), x = await u.open(); u.show = () => no('move_old: x'); const end = await u.answer(x); assert.deepEqual([end.phase, end.word], ['refused', 'move_old'])
})
test('🔒 the time over: by the server’s moment, no move after it; an ended show is remembered ten minutes', async () => {
  const w = await world({ story: { until: 80 } }), s = await w.open(); await rest(110); const late = await w.answer(s); assert.deepEqual([late.phase, late.ask, w.shows().length], ['late', null, 1]); w.id = randomUUID(); assert.equal((await w.open()).phase, 'asks', 'shown once more')
  const old = await showOf(w.sql); await swapShow(w.sql, old.raw, { ...old, until: Date.now() - 11 * 60_000 }); assert.equal((await w.get())[1].show, null); assert.equal(await showOf(w.sql), null)
  const v = await world({ story: { until: 150 } }), t = await v.open(); v.show = async () => { await rest(200); return no('show_gone: x') }; assert.equal((await v.answer(t)).phase, 'late', 'the neighbour’s clock was a little ahead')
})
test('the server started again in the middle: the move is taken up by the number that was kept before it was asked; a show of the older way is forgotten', async () => {
  const w = await world(), s = await w.open(), row = await showOf(w.sql), number = newNumber('m'); await swapShow(w.sql, row.raw, { ...row, phase: 'moving', act: 'pick', number, sends: [...row.sends, number] }); w.job = () => ({ working: true }); assert.equal((await w.get())[1].show.phase, 'moving')
  w.job = () => no('x', 'no_number'); const back = (await w.get())[1].show; assert.deepEqual([back.phase, back.word, back.ask.move], ['asks', 'cut_short', s.ask.move], 'nobody knows the number: the same question stands')
  const press = newNumber('s'), now = await showOf(w.sql); await swapShow(w.sql, now.raw, { ...now, phase: 'moving', act: 'press', number: press, sends: [...now.sends, press] }); assert.deepEqual([(await w.get())[1].show.outcome, w.shows().length], ['unknown', 1])
  const v = await world(); await swapShow(v.sql, null, { id: v.id, page: 'restaurant', pick: {}, phase: 'wait', until: Date.now() + 9e4, sends: [] }); assert.equal((await v.get())[1].show, null); assert.equal(await showOf(v.sql), null)
})
test('🔒 before a button that may send everything answered stands there: the typed words, which the engine does not repeat, a day and an hour by their date, a mail masked; a pressed button is no answer', async () => {
  for (const page of Object.keys(PAGES)) {
    const w = await world({ story: { page } }), s = await w.to((a) => a.kind === 'send'), asks = PAGES[page].asks, given = s.ask.chosen.filter((c) => !c.button); assert.deepEqual(s.ask.chosen.map((c) => c.button), asks.slice(0, -1).map((a) => Boolean(a.go)))
    asks.filter((a) => !a.go).forEach((a, i) => { const c = given[i], b = byRule(a); assert.equal(c.question.page, a.question.page); assert.equal(c.text?.page ?? null, b.do !== 'type' ? null : a.kind === 'mail' ? 'ad…@example.com' : b.value, a.kind); if (b.do === 'pick') assert.deepEqual(c.answers.map((x) => [x.page, x.iso]), a.options.filter((o) => b.options.includes(o.name)).map((o) => [o.name, o.iso])); if (b.do !== 'skip') assert.ok(sayChosen(c, 'ru', '2027-01-01'), a.kind) })
  }
})
test('🔒 the typed words are kept by their question and only until the show ends: given anew after a break they are replaced, never doubled; a mail is kept nowhere', async () => {
  const typed = PAGES.boat.asks.findIndex((a) => a.field?.type === 'number'), w = await world({ story: { breaks: { [typed + 1]: { back: 'new_tab', again: typed } } } }), texts = async () => ((await showOf(w.sql))?.given ?? []).map((g) => g.typed).filter(Boolean)
  let s = await w.to((a) => a.field?.type === 'number'); const name = s.ask.question.page; s = await w.answer(s, { do: 'type', value: '71' }); assert.equal(s.ask.chosen.at(-1).text.page, '71'); s = await w.answer(s); assert.deepEqual([s.ask.question.page, s.broke.again, s.ask.chosen.some((c) => c.question.page === name), await texts()], [name, name, false, [TYPED.text]], 'asked anew: the old words are gone')
  s = await w.answer(s, { do: 'type', value: '83' }); assert.deepEqual([s.ask.chosen.filter((c) => c.question.page === name).map((c) => c.text.page), (await texts()).sort()], [['83'], ['83', TYPED.text]]); const secret = 'someone.else@example.org'; assert.ok(s.ask.account); const act = w.show, rows = []; w.show = async (i, n) => { rows.push(JSON.stringify(await w.sql('SELECT * FROM tg_chrome_last', []))); return act(i, n) }; s = await w.answer(s, { do: 'type', value: secret }); assert.ok(rows.length === 1 && !rows[0].includes(secret), 'not for the time of the move either'); assert.equal(w.shows().at(-1).input.value, secret); assert.ok(!JSON.stringify(await w.sql('SELECT * FROM tg_chrome_last', [])).includes(secret)); await w.answer(s); const raw = (await showOf(w.sql)).raw; for (const x of ['"ask"', '"given"', '"giving"', '"83"', TYPED.text]) assert.ok(!raw.includes(x), x)
  // refused, or not made: the words of that move are not among the answers
  const v = await world({ story: { breaks: { [typed]: { back: null } } } }); let t = await v.to((a) => a.field?.type === 'number'); t = await v.answer(t, { do: 'type', value: '71' }); assert.ok(!(await showOf(v.sql)).raw.includes('"71"')); v.unsigned = 'x'; await v.answer(t, { do: 'type', value: '72' }); assert.ok(!(await showOf(v.sql)).raw.includes('"72"')); v.unsigned = null
  // two questions of one name, the second answer not made: the first one's words stand
  const q = { page: 'Q', local: null }, el = { question: q, answers: [], typed: true, text: null, passed: false }, says = (move, chosen, broke = null) => ({ answer: { show: 's', move, question: q, kind: 'text', must: true, options: [], field: { name: 'x', type: 'text' }, go: null, other: [], chosen, until: new Date(Date.now() + 9e4).toISOString(), broke } }), x = await world({ show: (i) => (i.do === 'open' ? says(1, []) : i.move === 1 ? says(2, [el]) : says(3, [el], { by: 'chrome', back: null, again: null, left: false })) }); let y = await x.open(); for (const value of ['first', 'second']) y = await x.answer(y, { do: 'type', value }); assert.deepEqual(y.ask.chosen.map((c) => c.text.page), ['first'])
  // the time over with nobody looking
  const u = await world({ story: { page: 'studio', until: 700 } }), first = await u.open(); await rest(600); await u.answer(first); await rest(620); assert.ok((await showOf(u.sql)).raw.includes(TYPED.day), 'the time of the question before is not its own'); await rest(800); assert.ok(!(await showOf(u.sql)).raw.includes(TYPED.day))
  // two questions of one name, one of them given anew: which is which nobody can tell, so nothing is guessed
  const c = { question: { page: 'Q', local: null }, answers: [], text: null, typed: true, passed: false, none: false, button: false }, g = (x) => ({ question: 'Q', names: null, typed: x, button: false }); assert.deepEqual(withGiven([c, c], [g('1'), g('2')]).chosen.map((x) => x.text.page), ['1', '2']); assert.deepEqual(withGiven([c, c], [g('1'), g('2'), g('3')]).chosen.map((x) => x.text), [null, null])
})
test('🔒 «Мой браузер» off: no press reaches anybody; the question that waits stays', async () => {
  const w = await world(); await keepSwitch(w.sql, false); const n = w.asked.length, [status, r] = await w.post({ do: 'open', page: 'barbershop' }); assert.deepEqual([status, r.error, w.asked.length, await showOf(w.sql)], [409, 'switched_off', n, null]); assert.match(r.line, /^Браузер выключен/)
  await keepSwitch(w.sql, true); const s = await w.open(); await keepSwitch(w.sql, false); assert.equal((await w.post({ move: s.ask.move, ...byRule(s.ask) }))[1].error, 'switched_off'); assert.equal(w.shows().length, 1); await keepSwitch(w.sql, true); assert.equal((await w.answer(s)).ask.move, s.ask.move + 1)
})
test('🔒 the person alone, and our two sites alone; an older element has no show; «Готово» never forgets a show that goes on', async () => {
  const w = await world(); for (const b of [{ do: 'open', page: 'bank' }, { do: 'open', page: 'https://example.com' }, { do: 'fill', page: 'restaurant' }, { do: 'open', page: 'restaurant', id: 'x' }]) assert.equal((await w.post(b))[0], 400); w.own = false; assert.equal((await w.post({ do: 'open', page: 'restaurant' }))[0], 403); w.own = true; w.admin = 401; assert.equal((await w.post({ do: 'open', page: 'restaurant' }))[0], 401); assert.equal((await w.get())[0], 401); w.admin = 200; assert.equal(w.shows().length, 0)
  w.old = true; assert.equal((await w.get())[1].given, false); w.old = false; let s = await w.open(); await w.post({ do: 'end' }); assert.equal((await w.get())[1].show.phase, 'asks'); while (!ends(s)) s = await w.answer(s); assert.equal((await lastOf(w.sql)).show, false)
})
test('🔒 a day and an hour in the person’s own way, «today» by the wall that is given and never by the machine; words where there is no date', () => {
  const T = '2027-01-01'; assert.deepEqual([sayIso('2027-01-02', 'ru', T), sayIso(T, 'ru', T), sayIso('2027-01-02', 'en', T), sayIso('2027-01-02', 'de', T), sayIso('11:30', 'ru', T)], ['Суббота, 2 января', 'Сегодня, 1 января', 'Saturday, January 2', 'Samstag, 2. Januar', '11:30']); assert.match(sayIso('18:05', 'en', T), /^6:05\sPM$/); assert.match(sayIso('2028-01-02', 'ru', T), /2028/); assert.equal(sayIso('2027-01-02', 'ru', '2027-01-02'), 'Сегодня, 2 января'); assert.equal(sayIso('2027-01-02T18:30', 'ru', T), 'Суббота, 2 января, 18:30')
  for (const x of [null, 'Sat', '2027-13-45', '25:00']) assert.equal(sayIso(x, 'ru', T), null)
  const said = (c) => sayChosen(askOf({ show: 's', move: 1, until: '2027-01-02T00:00:00Z', chosen: [c] }).ask.chosen[0], 'ru', T); assert.equal(said({ answers: ['a', { name: 'b', local: 'б' }, { page: 'c', iso: '2027-01-02' }] }), 'a, б, Суббота, 2 января'); assert.equal(said({ typed: 'x…y' }), 'x…y'); assert.equal(said({ typed: true, text: { page: 'p', local: 'л' } }), 'л'); assert.equal(said({ typed: true }), null, 'not known: never said as «nothing»')
})
test('🔒 no question of a page stands in the code or the words of the show (the architect, 6810)', () => {
  const W = '_widgets/dynamic/widget-dynamic-browser-connect/', files = [...['show.i18n.ts', 'show.client.tsx', 'question.client.tsx'].map((f) => BRANCH + W + f), `${BRANCH}api/show/route.ts`, './show.mjs', './question.mjs', './show-words.mjs', './show.client.ts', './site.mjs']
  for (const f of files) assert.doesNotMatch(readFileSync(new URL(f, import.meta.url), 'utf8'), /гост[ея]|столик|стрижк|укладк|курящ|guests?\b|haircut|styling|\boutside\b|\binside\b|smok|\btable\b/i, f)
})
test('🔒 every refusal has its words in both languages: what happened, one thing to do, «nothing was sent» only while no button was pressed; no word of the contract is seen', () => {
  for (const word of [...OVER, ...PRESSES, ...SHOW_STEADY, ...STILL_WAITS]) assert.ok(SHOW_WORDS.includes(word), word)
  for (const lang of ['ru', 'en']) for (const word of SHOW_WORDS) {
    const r = refusedWords(word, lang, 120), p = refusedWords(word, lang, 120, true), nothing = lang === 'ru' ? /ничего не отправлено/ : /nothing was sent/; assert.match(r.title, nothing); assert.doesNotMatch(p.title + p.text, nothing); assert.match(p.text, lang === 'ru' ? /уже нажимал/ : /already pressed/)
    for (const t of [r.title, r.text, p.text, waitingLine(word, lang, { after: 120 }), waitingLine(word, lang, { press: true })]) { assert.doesNotMatch(t, /_|\{|undefined/, t); assert.ok(t.length > 10); if (lang === 'ru') assert.doesNotMatch(t.replace(/Claude Code|Claude|Chrome|Telegram/g, ''), /[a-z]/i, t) }
  }
  for (const word of ['mail_none', 'not_signed_in', 'no_claude', 'app_foreign', 'asker_unknown']) assert.equal(refusedWords(word, 'ru').again, false, word); assert.match(waitingLine('plan_limit', 'ru', { after: 7200 }), /через 2 часа/); assert.match(waitingLine('press_late', 'ru', { press: true }), /не нажал/)
})
