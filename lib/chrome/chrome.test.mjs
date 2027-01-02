// npm run test:chrome — the door of the person's Chromes (core step 1042): the very file the screens ask, compiled in memory, over the real road to a
// neighbour (`lib/neighbour.mjs`) and a stand-in of the core and of the two tools on a port of its own, made by the contract and the first real answers. No Chrome, no model.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import ts from 'typescript'
import { sqlOnFile } from '../projects/store.mjs'
import { askList, askLook, askOpen, CUT_MS, HOLD_S, kindOf, newNumber } from './neighbour.mjs'
import { holdsBack, isOff, stateOf } from './home.mjs'
import { FIRST, watchOf } from './watch.mjs'
import { computersOf } from './computers.mjs'
import { begun, cutShort, enough, heldBy, KEYS, keysOf, looked, MAIN, nowhere, picked, press as pressAt, returned, whose } from './road.mjs'
import { keepGone, keepList, keepMine, keepOpen, keepStop, lastOf, liftStop, limitOf } from './store.mjs'
import { lineOf, REFUSALS, STEADY, typedLine } from './words.mjs'
import { roomCame } from './room.mjs'
import { ENGINE_TABLES } from '../engine/tables.mjs'

const OWN_KEY = 'own-key-7391', PAIR_KEY = 'pair-key-5512', PRESS = 'signed.press-8846', JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])
const A = '69919417-aaaa', B = 'b-2', C = 'c-3', chromeOf = (id) => ({ id, name: 'Browser 1', system: 'macOS', since: '2026-12-31T00:21:29.181Z' })
const FAR = () => new Date(Date.now() + 3 * 3600_000).toISOString()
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
  const m = /^\/api\/callers\/kub97\/(?:tools\/chrome\/(list|open)|jobs\/([\w-]+))$/.exec(u.pathname)
  if (!m) return out(404, { ok: false, refusal: { code: 'no_tool' } })
  const number = m[2] ?? body.number, r = m[1] ? await w.tool(m[1], body.input, body) : await w.job(number)
  if (r.drop) return req.socket.destroy()
  if (r.working) return out(202, { ok: true, number, state: 'working', look: `/api/callers/kub97/jobs/${number}` })
  return r.refusal ? out(r.status, { ok: false, number, refusal: r.refusal }) : out(200, { ok: true, number, state: 'done', ...r })
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
after(() => { server.close(); server.closeAllConnections() })
delete process.env.NODE_DOMAIN_FILE
const DIR = mkdtempSync(join(tmpdir(), 'chrome-test-')); mkdirSync(join(DIR, 'data')); mkdirSync(join(DIR, 'OWN-SERVICE-PROPS')); writeFileSync(join(DIR, 'OWN-SERVICE-PROPS', 'CRON.json'), readFileSync(new URL('../../OWN-SERVICE-PROPS/CRON.json', import.meta.url)))
Object.assign(process.env, { ELEMENT_DIR: DIR, SERVICE_DATA_DIR: join(DIR, 'data'), ARCHITECT_URL: `http://127.0.0.1:${server.address().port}`, SETTINGS_SECRET: OWN_KEY })

const at = (f) => new URL(f, import.meta.url).href, data = (code) => `data:text/javascript,${encodeURIComponent(code)}`, BRANCH = '../../app/%5Blang%5D/(protectedLayer)/browser/'
const compiled = (file, from, branch = BRANCH) => data(ts.transpileModule(readFileSync(new URL(branch + file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText.replace(/from "([^"]+)"/g, (_, s) => `from "${from(s)}"`))
const STUBS = {
  'next/server': 'export class NextResponse extends Response { static json(b, i) { return new Response(JSON.stringify(b), { status: i?.status ?? 200, headers: i?.headers }) } }', 'chat/server': 'export const chatSql = (...a) => globalThis.W.sql(...a)',
  'browser/neighbour': 'export const browserState = async () => { globalThis.W.older = (globalThis.W.older ?? 0) + 1; return globalThis.W.gate ?? { here: false } }', 'lib/own-id': "export const ownId = () => 'kub97'", 'lib/own-site': 'export const ownSiteUrl = () => globalThis.W.home', '_libs/link': 'export const writeTo = async (...a) => { globalThis.W.wrote = a; return globalThis.W.sent !== false }', '_libs/admin-only': 'export const adminOfMiniApp = async () => globalThis.W.admin, fromOwnPage = () => globalThis.W.own',
}
const from = (name) => { const stub = Object.keys(STUBS).find((k) => name.endsWith(k)); return stub ? data(STUBS[stub]) : name.endsWith('_libs/press') ? compiled('_libs/press.ts', from) : at(name.replace('@/lib/', '../')) }
const route = await import(compiled('api/chrome/route.ts', from))

const phone = await import(compiled('door.client.ts', from, './'))

const sqlNew = () => { const db = new (createRequire(import.meta.url)('better-sqlite3'))(':memory:'); db.exec(ENGINE_TABLES.split(';')[0]); return sqlOnFile(db) }
async function world(tool = () => listed(), job = () => ({ working: true })) {
  const w = { tool, job, sql: sqlNew(), admin: 200, own: true, home: 'https://hq.example.com', asked: [], heard: [] }; globalThis.W = w; await lastOf(w.sql); await computersOf(w.sql) // the tables: the door makes them once a process, here every world has a base of its own
  const ctx = (lang) => ({ params: Promise.resolve({ lang }) }), read = async (r) => { const t = await r.text(); w.heard.push(t); return [r.status, t ? JSON.parse(t) : null] }
  w.get = async (q, lang = 'ru') => read(await route.GET({ nextUrl: new URL(`http://x/?${q}`) }, ctx(lang)))
  w.post = async (b, lang = 'ru') => read(await route.POST({ json: async () => b, headers: new Headers() }, ctx(lang)))
  w.open = (chrome = A, lang) => w.post({ do: 'open', chrome, initData: 'launch' }, lang)
  w.calls = () => w.asked.map((x) => x.call).filter((c) => c.includes('/tools/')); w.kept = async () => { const out = []; for (const { name } of await w.sql("SELECT name FROM sqlite_master WHERE type = 'table'", [])) out.push(await w.sql(`SELECT * FROM ${name}`, [])); return JSON.stringify(out) }
  return w
}

test('the list: empty, one, three; the newest first; the masked mail and the limit; the last answer asks nobody, and nothing of the older road is read or touched', async () => {
  let ids = [], more = {}; const w = await world(() => { const l = listed(...ids); return { answer: { ...l.answer, ...more } } }), ask = async () => { const [status, b] = await w.post({ do: 'list' }); assert.deepEqual([status, b.state, b.account, typeof b.at], [200, 'done', 'a7…43@gmail.com', 'number']); return b }
  await w.sql('CREATE TABLE tg_chromes (chrome TEXT PRIMARY KEY, mail TEXT, at INTEGER)', []); await w.sql("INSERT INTO tg_chromes VALUES ('old-9', 'studio@gmail.com', 1)", [])
  assert.deepEqual({ ...(await w.get('last=1'))[1], now: 0 }, { ok: true, now: 0, list: null, mine: null, allowed: null, self: false, out: false, outAt: null, check: null, show: false, busy: false, stop: null, clock: false, here: true }); assert.deepEqual((await ask()).chromes, [])
  ids = [A, B, C]; const l = listed(A, B, C).answer.chromes; l[1].since = '2026-12-31T09:00:00Z'; l[2].since = null; more = { chromes: l, limit: { used: 70, resetsAt: FAR(), window: 'seven_day' } }
  const b = await ask(); assert.deepEqual([b.chromes, b.limit], [[B, A, C], more.limit]); const n = w.asked.length; assert.deepEqual([(await w.get('last=1'))[1].list.chromes, w.asked.length], [[B, A, C], n])
  assert.equal(w.asked.some((x) => x.call.endsWith('/press')), false, 'a list needs no press'); assert.equal((await w.sql('SELECT COUNT(*) AS n FROM tg_chromes', []))[0].n, 1); assert.equal(w.heard.join().includes('studio@'), false)
  assert.match(typedLine(b, 'только что', 'ru'), /только что: Chrome на связи: 3\. Вопрос словами/); assert.match(typedLine(null, '', 'en'), /not checked/); assert.match(typedLine({ chromes: [] }, 'x', 'ru'), /ни одного/)
  // the service of before this step names no mail or no limit: null, never an invented one
  more = { account: undefined, limit: undefined }; const [, old] = await w.post({ do: 'list' }); assert.deepEqual([old.account, old.limit], [null, null])
})
test('🔒 the limit: only what is known for certain and still ahead; anything odd claims nothing', () => {
  const now = Date.parse('2026-12-31T12:00:00Z'), good = { used: 97, resetsAt: '2026-12-31T15:00:00.000Z', window: 'five_hour' }; assert.deepEqual(limitOf({ limit: good }, now), good)
  for (const l of [undefined, null, 97, { ...good, used: 97.5 }, { ...good, used: 101 }, { ...good, used: -1 }, { ...good, used: '97' }, { ...good, window: 'day' }, { ...good, resetsAt: 'soon' }, { ...good, resetsAt: 1 }, { ...good, resetsAt: '2026-12-31T12:00:00Z' }]) assert.equal(limitOf({ limit: l }, now), null, JSON.stringify(l)); assert.equal(limitOf({}, now), null)
})
test('🔒 one press opens our own page with the house, whatever the phone says: no other address, its secret after `#` is told to nobody; what is kept of it is the Chrome alone', async () => {
  const w = await world((name, input) => opened(input.chrome, input.url)), [status, b] = await w.post({ do: 'open', chrome: B, initData: 'launch', url: 'https://evil.example', what: 'site' }, 'en'), sent = w.asked.find((x) => x.call.includes('/tools/')); assert.equal(status, 200)
  const [bare, key] = sent.body.input.url.split('#k='); assert.match(key, /^[\w-]{32}$/); assert.equal((await w.kept()).includes(key) || w.heard.join().includes(key), false, 'the secret goes to that Chrome alone')
  assert.deepEqual([sent.call, sent.key, { ...sent.body.input, url: bare }, sent.body.wait, sent.body.number], ['POST /api/callers/kub97/tools/chrome/open', PAIR_KEY, { chrome: B, url: 'https://hq.example.com/en/chrome-page', press: PRESS, lang: 'en' }, HOLD_S, b.number]); assert.deepEqual({ ...b, number: kindOf(b.number) }, { ok: true, state: 'done', number: 'n', chrome: B, front: false })
  const kept = await w.kept(); for (const word of ['TITLE-WORD', 'SENTENCE-WORD', 'chrome-page', PRESS]) assert.equal(kept.includes(word), false, word)
  const n = w.asked.length; w.home = null; assert.equal((await w.open())[1].error, 'no_address'); assert.equal(w.asked.length, n); for (const t of w.heard) for (const secret of [OWN_KEY, PAIR_KEY, PRESS, String(server.address().port)]) assert.equal(t.includes(secret), false)
})
test('what their own presses leave: the chosen Chrome while it is seen, the switch, the stop of the road, one reminder, the link to the store', async () => {
  let ids = [A, B]; const w = await world(() => listed(...ids)); await w.post({ do: 'list' }); const last = async () => (await w.get('last=1'))[1]
  await keepMine(w.sql, B); assert.equal((await w.post({ do: 'mine', chrome: A }))[0], 400, 'nobody chooses a Chrome but on its own computer (part V)'); assert.deepEqual((await last()).mine, { chrome: B, on: true }); ids = [A]; await w.post({ do: 'list' }); assert.deepEqual((await last()).mine, { chrome: B, on: false }, 'not seen any more: the plate returns')
  for (const on of [true, false, true]) { await w.post({ do: 'self', on }); assert.equal((await last()).self, on) }
  const stop = { at: 'hello', until: 5, began: 97 }; await w.post({ do: 'stop', stop: { ...stop, more: 'x' } }); assert.deepEqual((await last()).stop, stop); await w.post({ do: 'stop', stop: { at: 'hello', until: 'x', began: 700 } }); assert.deepEqual((await last()).stop, { at: 'hello', until: null, began: null }); await w.post({ do: 'stop', stop: null }); assert.equal((await last()).stop, null)
  const plan = () => JSON.parse(readFileSync(join(DIR, 'data', 'cron.json'), 'utf8')).schedules, at = Date.now() + 3 * 3600_000 + 1234
  for (const more of [0, 60_000]) assert.equal((await w.post({ do: 'remind', at: at + more }))[1].ok, true); const [one, ...rest] = plan(); assert.deepEqual([rest.length, one.event, one.repeat, one.enabled], [0, 'browser-reminder', 'once', true]); const rings = Date.parse(one.at); assert.ok(rings >= at + 60_000 && rings < at + 120_000, one.at)
  assert.equal((await w.post({ do: 'link', initData: 'launch' }))[1].ok, true); assert.equal(w.wrote[0], 'launch'); assert.match(w.wrote[1], /https:\/\/chromewebstore\.google\.com\/detail\/claude\/fcoeoabgfenejglbffodgkkbkcdhcgfn$/); assert.equal(w.wrote[2].href, '/ru/browser/connect'); w.sent = false; assert.equal((await w.post({ do: 'link' }))[0], 502)
  assert.equal(w.calls().length, 2, 'none of it asks the neighbour')
})

test('nobody is signed in to Claude: known by the last refusal until a list comes; nobody gives `chrome-open`: said, and a silent core is no such word', async () => {
  let r = no('service_refused', 502, 'not_signed_in: x'); const w = await world(() => r), last = async () => (await w.get('last=1'))[1]; assert.equal((await last()).out, false); await w.post({ do: 'list' }); assert.equal((await last()).out, true)
  r = no('service_refused', 502, 'plan_limit: x'); await w.post({ do: 'list' }); assert.equal((await last()).out, true); await new Promise((ok) => setTimeout(ok, 3)); r = listed(A); await w.post({ do: 'list' }); assert.equal((await last()).out, false)
  assert.equal((await last()).here, true); const n = w.calls().length; await last(); assert.equal(w.calls().length, n, 'no Chrome and no Claude is asked')
})

test('🔒 one word for every screen: off by their switch before the rest; nobody signed in — out; the chosen Chrome in the last list — on; not in it, an empty list, never asked — none; nobody gives `chrome-open` — former', () => {
  const never = { here: true, out: false, mine: null }, gone = { ...never, mine: { on: false } }, live = { ...never, mine: { on: true } }, on = { here: true, allowed: true }, off = { here: true, allowed: false, checkedAt: 1798700000 }
  assert.deepEqual([never, live, gone].map((l) => stateOf(l, on)), ['none', 'on', 'none']); for (const l of [never, live, gone, { ...gone, out: true }]) assert.equal(stateOf(l, off), 'off'); assert.equal(stateOf(null, off), null, 'whose the switch is, is not known yet')
  for (const l of [live, gone]) assert.equal(stateOf({ ...l, out: true }, on), 'out', 'nobody is signed in to Claude'); for (const g of [on, off, null, undefined]) assert.equal(stateOf({ ...never, here: false }, g), 'former')
  assert.deepEqual([stateOf(gone, undefined), stateOf(null, on), stateOf(null, null)], [null, null, null], 'not known yet: the place is held'); for (const g of [null, { here: false }]) assert.deepEqual([stateOf(gone, g), stateOf(live, g)], ['none', 'on'])
  // a new person: the switch reads «off», nobody has ever looked at a browser — the way to Chrome, not «выключен» (1043, part 0)
  for (const checkedAt of [null, undefined]) assert.deepEqual([never, live, gone].map((l) => stateOf(l, { ...off, checkedAt })), ['none', 'on', 'none'])
  for (const ready of ['yes', 'no', 'checking']) for (const reason of ['choose', 'away', 'forbidden', null]) for (const stale of [true, false]) assert.equal(stateOf(live, { ...on, ready, reason, stale }), 'on', 'of the older element the switch alone is read')
})

// THE THREE SCREENS, the very files, over one answer of each element: what a person reads on them. Everything but the state and the words is a stand-in that writes out what it was given
const SCREENS = { home: ['tg/_widgets/static/widget-static-tg-home/plates.client.tsx', 'HomePlates', 'tg/_widgets/static/widget-static-tg-home/ui.i18n.ts', 'homeUi'], work: ['browser/_widgets/dynamic/widget-dynamic-browser-work/work.client.tsx', 'Work', 'browser/_libs/words.i18n.ts', 'browserWords'], row: ['tg/_widgets/static/widget-static-tg-settings/browser-row.client.tsx', 'TgBrowserRow', 'tg/_widgets/static/widget-static-tg-settings/ui.i18n.ts', 'settingsUi'] }
async function screens(last, gate, { lang = 'ru', word = stateOf, view = {}, real = {} } = {}) {
  const need = createRequire(import.meta.url), React = need('react'), { renderToStaticMarkup } = need('react-dom/server'), root = new URL('../../app/[lang]/(protectedLayer)/', import.meta.url), ago = await import('../browser/ago.mjs'), words = await import('./words.mjs')
  const box = ({ title, text, hint, children }) => React.createElement('div', null, [title, text, hint].filter((t) => typeof t === 'string').join(' | '), children), fill = (s, v) => s.replace(/\{(\w+)\}/g, (h, k) => v[k] ?? h)
  const load = (path, real = {}) => {
    const m = { exports: {} }, js = ts.transpileModule(readFileSync(typeof path === 'string' ? new URL(path, root) : path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText
    const other = new Proxy({}, { get: (_, k) => (k === '__esModule' ? true : k === 'cn' || k === 'buttonVariants' ? () => '' : k === 'TgTurn' ? () => null : box) })
    new Function('require', 'module', 'exports', js)((id) => real[id.split('/').at(-1)] ?? (id.startsWith('react') ? need(id) : other), m, m.exports)
    return m.exports
  }
  const face = load(new URL('../browser/face.ts', import.meta.url), { 'clock-window.mjs': await import('../clock-window.mjs') }), old = { state: gate, look: 'none', asked: true, now: Date.now(), took() {}, check() {} }, out = {}
  const known = { last, gate, is: word(last, gate), asked: true, slow: false, check() {}, again() {}, tookGate() {}, ...view }
  for (const [name, [file, part, dict, pick]] of Object.entries(SCREENS)) {
    const w = load(dict)[pick](lang), C = load(file, { 'open.client': { useOpening: () => ({ phase: 'idle', stands: false }), OpenBrowser: () => null }, 'state.client': { useBrowserIs: () => known }, 'ago.mjs': ago, 'words.mjs': words, words: { fill }, 'words.i18n': load('browser/_libs/words.i18n.ts'), face, 'fresh.client': { useFreshBrowser: () => old }, navigation: { useRouter: () => ({ replace() {} }) } })[part]
    out[name] = renderToStaticMarkup(React.createElement(C, name === 'home' ? { lang, browser: w.browser, go: w.go, mail: w.mail } : name === 'work' ? { lang, words: w } : { lang, ui: w.browser })).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  }
  return out
}
test('🔒 three screens can never differ: the older element says «choose», the new road says connected — all three say connected; and so in every other state (1043, part W)', async () => {
  const list = { at: Date.now(), account: 'a7…43@gmail.com', chromes: [A], limit: null }, live = { here: true, out: false, self: false, list, mine: { chrome: A, on: true } }, gate = { here: true, allowed: true, ready: 'no', reason: 'choose', checkedAt: 1798700000 }
  const ON = /(Браузер подключён|Подключён) \|?|\| Подключён/, NOT = /Не подключён|Перейдите в браузер/, all = async (last, g, yes, no) => { const s = await screens(last, g); for (const [name, text] of Object.entries(s)) { assert.match(text, yes, `${name}: ${text}`); assert.doesNotMatch(text, no, `${name}: ${text}`) } return s }
  const s = await all(live, gate, ON, NOT); for (const name of ['home', 'work']) assert.match(s[name], /a7…43@gmail\.com.*проверен сегодня в \d\d:\d\d/, name); assert.match((await screens(live, gate, { lang: 'en' })).row, /\| Connected/)
  await all({ ...live, list: { ...list, chromes: [] }, mine: { chrome: A, on: false } }, { ...gate, ready: 'yes', reason: null }, NOT, ON)
  // part V, C: others are seen, so nobody is told «Не подключён. Откройте Chrome» — the chosen one is not there, or none was ever chosen
  for (const mine of [{ chrome: B, on: false }, null]) { const s = await all({ ...live, list: { ...list, chromes: [A, C] }, mine }, gate, /Выберите свой/, /Не подключён|Откройте Chrome|Перейдите в браузер|Подключён/); for (const name of ['home', 'work']) assert.match(s[name], /Вижу другие ваши компьютеры/) }; await all({ ...live, mine: null, list: null }, gate, NOT, ON); await all(live, { ...gate, allowed: false }, /[Вв]ыключен/, ON)
  // the negative control: a screen that listens to the older element, as two of them did on 1 January, is caught by the very same words
  const was = await screens(live, gate, { word: () => 'former' }); for (const name of ['work', 'row']) assert.doesNotMatch(was[name], ON, was[name])
})

test('🔒 «Мой браузер» turns both ways whatever the older element says (1043): it answers «choose», off, then on — the home says «Браузер подключён»; off — nothing is opened and nobody is asked; the older word holds only until the first turn', async () => {
  const w = await world((name, input) => (name === 'list' ? listed(A) : opened(input.chrome))); await w.post({ do: 'list' }); await keepMine(w.sql, A)
  // the older element as it stood on 1 January: it refuses to turn on while it says «choose»
  const gate = (allowed) => ({ here: true, allowed, ready: 'no', reason: 'choose', checkedAt: 1798700000 }), last = async () => (await w.get('last=1'))[1], home = async (word) => (await screens(await last(), w.gate, word ? { word } : {})).home
  w.gate = gate(true); assert.match(await home(), /Браузер подключён/)
  assert.deepEqual(await w.post({ do: 'switch', on: false }), [200, { ok: true }]); w.gate = gate(false); assert.match(await home(), /Браузер выключен/); const n = w.asked.length, [status, no2] = await w.open(); assert.deepEqual([status, no2.error, w.asked.length], [409, 'switched_off', n]); assert.match(no2.line, /^Браузер выключен/)
  await w.post({ do: 'switch', on: true }); const s = await screens(await last(), w.gate); for (const [name, text] of Object.entries(s)) assert.match(text, /подключён|Подключён/, `${name}: ${text}`); assert.match(s.home, /Браузер подключён/); assert.equal((await w.open())[1].state, 'done'); assert.equal(w.older, undefined, 'our own record is enough')
  // the negative control: the word of before this order, by the older element's switch, keeps it off for good
  const before = (l, g) => (g?.here && g.allowed === false && g.checkedAt ? 'off' : l.mine?.on ? 'on' : 'none'); assert.match(await home(before), /Браузер выключен/)
  const v = await world((name, input) => opened(input.chrome)); v.gate = gate(false); assert.equal((await v.open())[1].error, 'switched_off'); v.gate = { ...gate(false), checkedAt: null }; assert.equal((await v.open())[1].state, 'done', 'nobody has ever touched it: no refusal'); v.gate = null; assert.equal((await v.open())[1].state, 'done')
  assert.deepEqual([isOff(true, gate(false)), isOff(false, gate(true)), isOff(null, gate(false)), isOff(undefined, null)], [false, true, true, false]); for (const on of ['yes', null, 1]) assert.equal((await v.post({ do: 'switch', on }))[0], 400)
})

// ORDER T (core step 1043): the home never says an old answer as a fresh one, and a check never looks hung. The very watch of the screens over the very door, a stand-in of the element behind it
const ago = (ms) => Date.now() - ms, MIN = 60_000, seenAt = async (w, ms, ...ids) => { await keepList(w.sql, newNumber('l'), listed(...ids).answer, ago(ms)); await keepMine(w.sql, A) }, lists = (w) => w.calls().filter((c) => c.endsWith('/list')).length
/** One window: its watch over the real door, its own storage; `frames` — every word it has shown, `steps` — without repeats. */
function windowOf(w, { kept = null, make = watchOf, cut = () => false } = {}) {
  const v = { frames: [], kept, steps: () => v.frames.filter((x, i) => x !== v.frames[i - 1]) }, body = async (r) => (cut() ? null : (await r)[1])
  v.watch = make({ last: () => body(w.get('last=1')), gate: async () => w.gate ?? { here: false }, check: async (how) => (await body(how === 'wait' ? w.get('check=1') : w.post({ do: 'check', auto: how.auto })))?.last ?? null, kept: () => v.kept, keep: (k) => { v.kept = structuredClone(k) }, pause: 2 })
  v.watch.hear(() => v.frames.push(v.watch.get().is)); return v
}
const spoiled = (file, was, now) => { const s = readFileSync(new URL(file, import.meta.url), 'utf8'); assert.ok(s.includes(was), was); return data(s.replace(was, now).replace(/from '\.\/([\w.-]+)'/g, (_, f) => `from '${at(`./${f}`)}'`)) }

test('🔒 agreed with the architect on purpose (6709, 6711): the app is opened — the card with the pulsing frame stands BEFORE any state; take the frame out and this is red', async () => {
  const real = async (edit = (x) => x) => {
    const need = createRequire(import.meta.url), React = need('react'), js = (f, map) => { const m = { exports: {} }; new Function('require', 'module', 'exports', ts.transpileModule(edit(readFileSync(new URL(f, import.meta.url), 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText)((id) => map[id.split('/').at(-1)] ?? need(id), m, m.exports); return m.exports }
    const link = (C) => ({ __esModule: true, default: C }), plain = ({ children, calm: _, variant: _v, size: _s, ...p }) => React.createElement('div', p, children), plate = js('../../components/tg/tg-plate.tsx', { 'tg-link.client': link(plain), button: { Button: plain }, utils: { cn: (...c) => c.filter(Boolean).join(' ') } })
    const C = js('../../app/[lang]/(protectedLayer)/tg/_widgets/static/widget-static-tg-home/plates.client.tsx', { 'tg-link.client': link(plain), 'tg-plate': plate, button: { buttonVariants: () => '' }, 'ago.mjs': await import('../browser/ago.mjs'), 'show.client': { broughtBack: () => false }, 'state.client': { useBrowserIs: () => ({ ...FIRST, check() {} }) }, 'words.mjs': await import('./words.mjs'), utils: { cn: () => '' }, words: { fill: (x) => x }, 'browser-plate.client': { BrowserPlate: () => null }, 'mail-plate.client': { MailPlateView: () => null }, navigation: { useRouter: () => ({ replace() {} }) } })
    const ui = js('../../app/[lang]/(protectedLayer)/tg/_widgets/static/widget-static-tg-home/ui.i18n.ts', {}).homeUi('ru'); return need('react-dom/server').renderToStaticMarkup(React.createElement(C.HomePlates, { lang: 'ru', browser: ui.browser, go: ui.go, mail: ui.mail }))
  }
  const pulses = (html) => /aria-busy="true"/.test(html) && /animate-\[frame-breathe_2s_ease-in-out_infinite\][^"]*border-\(--tg-tile-orange\)/.test(html) && /Проверяю браузер…/.test(html) && !/подключён|Перейдите/i.test(html)
  const html = await real(); assert.ok(pulses(html), html); assert.match(readFileSync(new URL('../../styles/globals.css', import.meta.url), 'utf8'), /@keyframes frame-breathe \{ 0%, 100% \{ opacity: 1 \} 50% \{ opacity: \.5 \} \}/)
  // the negative control: the same page without its frame
  assert.equal(pulses(await real((s) => s.replace('{busy ? <TgFrame /> : null}', ''))), false)
  // seen at 16:18, the Chrome is closed after it, the app is opened again: first the frame, then what is true now — never the old green
  const w = await world(() => listed()); await seenAt(w, 6 * MIN, A); const kept = { last: (await w.get('last=1'))[1], gate: null, came: ago(6 * MIN) }, v = windowOf(w, { kept }); await v.watch.open(); assert.deepEqual([v.steps(), lists(w)], [['checking', 'none'], 1])
  const html2 = await screens(v.watch.get().last, null, { view: v.watch.get() }); assert.match(html2.home, /Перейдите в браузер/); assert.match(html2.work, /Не подключён \| Откройте Chrome на компьютере\. Открыли только что\? Проверьте ещё раз через полминуты/); assert.match(html2.row, /Не подключён/)
  // the negative control: a window that begins with what was kept, as it stood on 1 January
  const old = await import(spoiled('./watch.mjs', 'asking = !young()', 'asking = false')), u = await world(() => listed()); await seenAt(u, 6 * MIN, A); const bad = windowOf(u, { kept, make: old.watchOf }); await bad.watch.open(); assert.equal(bad.steps()[0], 'on')
})
test('🔒 back within a minute — as it is and nobody is asked; later, on every opening and every return — asked again; nothing by itself while the page lies open', async () => {
  const w = await world(() => listed(A)); await seenAt(w, 5 * MIN, A); const v = windowOf(w); await v.watch.open(); assert.deepEqual([v.steps(), lists(w)], [['checking', 'on'], 1]); v.frames.length = 0
  await v.watch.open(); const other = windowOf(w, { kept: v.kept }); await other.watch.open(); assert.deepEqual([v.steps(), other.steps(), lists(w)], [['on'], ['on'], 1], 'a walk between two screens, a reload'); await new Promise((ok) => setTimeout(ok, 60)); assert.equal(lists(w), 1)
  const real = Date.now; try { Date.now = () => real() + 2 * MIN; v.frames.length = 0; await v.watch.open(); assert.deepEqual([v.steps(), lists(w)], [['checking', 'on'], 2]) } finally { Date.now = real }
  // a press is a check of this minute whatever is known
  await v.watch.check(); assert.equal(lists(w), 3)
})
test('🔒 one check for the whole HQ: two windows at once, a press beside them, the road — ONE call; without the swap of the store — two', async () => {
  const slow = async () => { await new Promise((ok) => setTimeout(ok, 150)); return listed(A) }, w = await world(slow); await seenAt(w, 5 * MIN, A); const [a, b] = [windowOf(w), windowOf(w)], both = [a.watch.open(), b.watch.open()]; await new Promise((ok) => setTimeout(ok, 50))
  const press = w.post({ do: 'list', number: newNumber('l') }), c = windowOf(w), third = c.watch.open(); assert.equal((await w.get('last=1'))[1].check.runs, true); await Promise.all([...both, third]); const [, road] = await press; assert.deepEqual([a.steps(), b.steps(), c.steps(), road.state, road.chromes, lists(w)], [['checking', 'on'], ['checking', 'on'], ['checking', 'on'], 'done', [A], 1])
  const v = await world(slow); await seenAt(v, 5 * MIN, A); const { beginCheck } = await import(spoiled('./check.mjs', "if (await swapRow(io.sql, 'check', number, c?.raw ?? null, { number, since: now }, now))", 'if (true)')), io = { sql: v.sql, me: 'kub97', off: async () => false }; await Promise.all([1, 2].map(() => beginCheck(io, { number: newNumber('l'), auto: true }))); await new Promise((ok) => setTimeout(ok, 60)); assert.equal(lists(v), 2)
})
test('🔒 what holds a check back: the switch, a show or an opening, the plan at 95 % — and a press checks all the same; nobody is told «не подключён» by it', async () => {
  const w = await world((name, input) => (name === 'list' ? listed(A) : opened(input.chrome))), opens = async (v = windowOf(w)) => { await v.watch.open(); return [v.steps().at(-1), lists(w)] }, home = async (v) => (await screens(v.last, null, { view: v })).home
  await seenAt(w, 5 * MIN, A); await w.post({ do: 'switch', on: false }); assert.deepEqual(await opens(), ['off', 0]); await w.post({ do: 'switch', on: true })
  await w.sql("INSERT INTO tg_chrome_last VALUES ('show', 'x', 1, ?)", [JSON.stringify({ id: 'x', phase: 'asks', until: Date.now() + MIN, sends: [] })]); const s = windowOf(w); assert.deepEqual(await opens(s), ['busy', 0]); assert.match(await home(s.watch.get()), /Был на связи сегодня в \d\d:\d\d \| Chrome сейчас занят/); await s.watch.check(); assert.deepEqual([s.watch.get().is, lists(w)], ['busy', 0]); await w.sql("DELETE FROM tg_chrome_last WHERE what = 'show'", [])
  await w.sql("INSERT INTO tg_chrome_last VALUES ('opening', 'x', 1, ?)", [JSON.stringify({ number: 'x', chrome: A, page: 'house', since: Date.now() })]); assert.deepEqual(await opens(), ['busy', 0]); await w.sql("DELETE FROM tg_chrome_last WHERE what = 'opening'", [])
  for (const [used, is, n] of [[94, 'on', 1], [95, 'plan', 1], [96, 'plan', 1]]) { await keepList(w.sql, newNumber('l'), { ...listed(A).answer, limit: { used, resetsAt: FAR(), window: 'five_hour' } }, ago(5 * MIN)); const v = windowOf(w); assert.deepEqual(await opens(v), [is, n], `${used} %`); if (is === 'plan') { const t = await screens(v.watch.get().last, null, { view: v.watch.get() }); for (const x of Object.values(t)) assert.match(x, /Был на связи сегодня в \d\d:\d\d/); assert.match(t.home, /Нажмите, и я проверю/) } if (used === 96) { await v.watch.check(); assert.deepEqual([v.watch.get().is, lists(w)], ['on', 2]) } }
  // the limit is spent: its own word; within a minute nobody asks without a press, later the next opening asks, for the account may be another one (17)
  w.tool = () => no('service_refused', 502, 'plan_limit: x', { retryAfter: 7200 }); await seenAt(w, 5 * MIN, A); const p = windowOf(w); await p.watch.open(); assert.match(await home(p.watch.get()), /Был на связи .* \| Лимит Claude исчерпан\. Приходите через 2 часа/); const n = lists(w); await p.watch.open(); assert.equal(lists(w), n); await pass(w, 61_000); w.tool = () => ROOM(); await keepMine(w.sql, B); const q = windowOf(w); await q.watch.open(); assert.deepEqual([q.steps(), lists(w)], [['checking', 'none'], n + 1])
})
test('🔒 no answer is never «не подключён»: claude_silent — «Не получилось проверить» with the last hour, chair_taken — calm and grey; nobody signed in — out; the numbers of a watch are never shown', async () => {
  let r; const w = await world(() => r), NEVER = /Не подключён|Перейдите в браузер|Браузер подключён|\| Подключён/, run = async (refusal) => { r = refusal; await seenAt(w, 5 * MIN, A); const v = windowOf(w); await v.watch.open(); const x = v.watch.get(); return [x.is, await screens(x.last, null, { view: x })] }
  for (const [refusal, word, home, work] of [[no('service_silent', 504, 'claude_silent: 41 seconds, asks 3'), 'unknown', /Не получилось проверить \| Был на связи сегодня в \d\d:\d\d/, /Не получилось проверить \| Claude не ответил вовремя\. Попробуйте ещё раз\. Был на связи сегодня/], [no('busy', 429, 'chair_taken: a show', { retryAfter: 40 }), 'busy', /Был на связи сегодня в \d\d:\d\d \| Chrome сейчас занят другой работой/, /Не получилось проверить \| Chrome сейчас занят другой работой\. Был на связи/]]) {
    const [is, s] = await run(refusal); assert.equal(is, word); assert.match(s.home, home); assert.match(s.work, work); for (const t of Object.values(s)) { assert.doesNotMatch(t, NEVER, t); assert.doesNotMatch(t, /(?<!:)41|seconds|asks|claude_silent|chair_taken/) }
  }
  assert.equal((await run(no('service_refused', 502, 'not_signed_in: x')))[0], 'out'); r = { answer: { ...listed(A).answer, watch: { ready: 77123, asks: [{ at: 1, took: 2, seen: 1 }], firstSeen: null, ms: 77123, joined: false }, tries: 4 } }; await w.post({ do: 'check' }); assert.equal((await w.kept()).includes('77123'), false); assert.equal(w.heard.join().includes('77123'), false)
  // our own door is not reached at all: calm, with what the phone remembers
  const v = windowOf(w, { kept: { last: { ...(await w.get('last=1'))[1], now: ago(5 * MIN) }, gate: null, came: ago(5 * MIN) }, cut: () => true }); await v.watch.open(); assert.deepEqual(v.steps(), ['checking', 'unknown'])
})
test('🔒 it always ends: held a hundred seconds, looked up by its number, and at two minutes the third word; a server started again finds its check by the number', async (t) => {
  let done = null; const w = await world(() => ({ working: true }), () => done ?? { working: true }); await seenAt(w, 5 * MIN, A); await w.post({ do: 'check' }); await new Promise((ok) => setTimeout(ok, 60)); const [{ body }] = w.asked.filter((x) => x.call.endsWith('/list')); assert.equal(body.wait, 100)
  const real = Date.now; t.after(() => { Date.now = real }); const since = async (ms) => { const [row] = await w.sql("SELECT data FROM tg_chrome_last WHERE what = 'check'", []), c = JSON.parse(row.data); await w.sql("UPDATE tg_chrome_last SET data = ? WHERE what = 'check'", [JSON.stringify({ ...c, since: real() - ms })]); return c }
  await since(75_000); let last = (await w.get('last=1'))[1]; assert.ok(last.check.runs && last.check.ran >= 75_000); assert.equal(stateOf(last, null), 'checking'); done = listed(A); await w.get(`look=${body.number}`); last = (await w.get('last=1'))[1]; assert.deepEqual([last.check, stateOf(last, null), lists(w)], [null, 'on', 1], '75 seconds, and it came')
  done = null; await seenAt(w, 5 * MIN, A); await w.post({ do: 'check', auto: true }); await since(121_000); last = (await w.get('last=1'))[1]; assert.deepEqual([last.check.word, stateOf(last, null)], ['claude_silent', 'unknown']); w.tool = () => listed(A); await w.post({ do: 'check' }); await new Promise((ok) => setTimeout(ok, 50)); assert.equal(stateOf((await w.get('last=1'))[1], null), 'on', '«Проверить сейчас» stands again the moment it has ended'); done = listed(A)
  // the words while it runs: twenty seconds are promised, after them it is said that the Chrome is not seen
  for (const [slow, words] of [[false, /Проверяю \| Это до двадцати секунд/], [true, /Проверяю \| Пока не вижу ваш Chrome\. Он открыт на компьютере\?/]]) { const s = await screens({ ...last, check: { runs: true, ran: 1 } }, null, { view: { is: 'checking', slow } }); assert.match(s.work, words); assert.match(s.home, slow ? /Пока не вижу/ : /Проверяю браузер… \| Это до двадцати/); assert.match(s.row, /Проверяю…/) }
})
test('🔒 «Открыть браузер»: our own page with no mail, by a list of this minute; a double tap and two windows — one tab; `front` comes as it is; a Chrome that is gone — «Не подключён» at once', async (t) => {
  const w = await world(async (name, input) => { if (name === 'list') return listed(A); await new Promise((ok) => setTimeout(ok, 80)); const a = opened(input.chrome, input.url); return { ...a, answer: { ...a.answer, ...w.front } } }, () => ({ working: true })), opens = () => w.asked.filter((x) => x.call.endsWith('/open')); w.front = { front: false }; await seenAt(w, 5 * MIN, A)
  const [r] = await onPhone(t, (n, answer) => answer(), () => phone.openHere('ru', A)); assert.deepEqual([r.ok, r.front, w.calls().map((c) => c.split('/').at(-1))], [true, false, ['list', 'open']], 'an old list is asked anew before the press is signed'); assert.equal(opens()[0].body.input.url, 'https://hq.example.com/ru/chrome-page/hq')
  const number = newNumber('n'), two = await Promise.all([w.post({ do: 'open', chrome: A, page: 'hq', initData: 'x', number }), w.post({ do: 'open', chrome: A, page: 'hq', initData: 'x', number: newNumber('n') })]); assert.equal(opens().length, 2, 'two presses at once, one more tab'); assert.deepEqual(two.map(([, b]) => b.number), [two[0][1].number, two[0][1].number])
  w.front = { front: true }; assert.equal((await w.post({ do: 'open', chrome: A, page: 'hq', initData: 'x' }))[1].front, true); w.front = {}; assert.equal((await w.post({ do: 'open', chrome: A, page: 'hq', initData: 'x' }))[1].front, false, 'not said — the words lead to it')
  w.tool = () => no('service_refused', 502, 'chrome_gone: x', { retryAfter: 30 }); const [, gone] = await w.post({ do: 'open', chrome: A, page: 'hq', initData: 'x' }); assert.equal(gone.error, 'chrome_gone'); assert.equal(stateOf((await w.get('last=1'))[1], null), 'none'); assert.equal((await w.post({ do: 'open', chrome: A, page: 'elsewhere', initData: 'x' }))[0], 400)
  // the negative control: a door that does not hold the opening gives a tab a press
  const v = await world(async (name, input) => { await new Promise((ok) => setTimeout(ok, 40)); return opened(input.chrome, input.url) }), { beginOpen } = await import(spoiled('./check.mjs', "return { number, joined: false }\n", 'return { number, joined: false }\n  return { number, joined: false }\n')), io = { sql: v.sql, me: 'kub97', off: async () => false }; const got = await Promise.all([1, 2].map(() => beginOpen(io, { number: newNumber('n'), chrome: A, page: 'hq' }))); assert.deepEqual(got.map((x) => x.joined), [false, false])
  const said = { ru: ['Личный Штаб', 'Ваш Личный Штаб будет работать с этим браузером'], en: ['Personal HQ', 'Your Personal HQ will work with this browser'] }, branch = new URL('../../app/[lang]/(guestLayer)/chrome-page/', import.meta.url), page = readFileSync(new URL('_widgets/static/widget-static-chrome-hq/index.tsx', branch), 'utf8').split('const WORDS')[1]; for (const [l, [title, words]] of Object.entries(said)) { assert.equal(JSON.parse(readFileSync(new URL(`_pages/hq/${l}.json`, branch))).title, title); assert.ok(page.includes(words)) } assert.doesNotMatch(page, /@|account|fetch/)
})
test('🔒 the server is the measure (6727): every screen that opens a tab leads to it by words alone, and nothing says «your computer» of the machine of the node', async () => {
  const branch = new URL('../../app/[lang]/(protectedLayer)/browser/', import.meta.url), read = (f) => readFileSync(new URL(f, branch), 'utf8'), show = read('_widgets/dynamic/widget-dynamic-browser-connect/show.i18n.ts'), open = read('_libs/words.i18n.ts')
  for (const t of ['Не видите вкладку? Она справа, последняя.', "Don't see the tab? It is the last one on the right.", 'Вкладка стоит за другой: перейдите к ней в Chrome.']) assert.ok(show.includes(t), t); assert.match(read('_widgets/dynamic/widget-dynamic-browser-connect/show.client.tsx'), /say\(ui\.watch\.text\)\}\s*\{say\(ui\.watch\.find\)/)
  const pick = readFileSync(new URL('../../_tools/tool-computer-pick/types/computer-pick.i18n.ts', import.meta.url), 'utf8'); for (const t of ['Она справа, последняя.', 'It is on the right, the last one.']) assert.ok(pick.includes(t), t); for (const t of ['Она могла открыться позади других', 'ищите её справа, последней', 'look for the last one on the right', 'Она на компьютере, с домиком и словами «Личный Штаб».']) assert.ok(open.includes(t), t)
})

test('🔒 the page with the house calls from the strip of tabs by the very word its picture shows (1043, r3 and R4)', () => {
  const said = { ru: 'Нажмите сюда', en: 'Click here' }, root = new URL('../../app/[lang]/', import.meta.url), read = (p) => readFileSync(new URL(p, root), 'utf8'), words = readFileSync(new URL('../../_tools/tool-computer-pick/types/computer-pick.i18n.ts', import.meta.url), 'utf8'), page = read('(guestLayer)/chrome-page/_widgets/static/widget-static-chrome-page/index.tsx')
  for (const [lang, title] of Object.entries(said)) { assert.equal(JSON.parse(read(`(guestLayer)/chrome-page/_data/${lang}.json`)).title, title); assert.ok(words.includes(`tab: "${title}"`), lang) }
  for (const t of ['Это ваш компьютер', 'Управлять этим компьютером', 'This is your computer', 'Control this computer']) assert.ok(words.includes(t) && page.includes(t), t)
  assert.match(read('(guestLayer)/chrome-page/_libs/tab.ts'), /icons: \{ icon: \[\{ url: HOUSE/)
})

// THE ROAD (`road.mjs`), pure
const NOW = Date.parse('2026-12-31T12:00:00Z'), LIMIT = (used, more = {}) => ({ used, resetsAt: '2026-12-31T15:00:00.000Z', window: 'five_hour', ...more }), list = (chromes, limit = null) => ({ ok: true, chromes, limit }), refusal = (error, after) => ({ ok: false, error, after }), walk = (p, ...keys) => keys.reduce((q, k) => { assert.ok(keysOf(q).includes(k), `${q.at} has no key ${k}`); return pressAt(q, k).place }, p)
test('the road: every key of every screen leads somewhere, and the story is read or skipped', () => {
  for (const [at, keys] of Object.entries(KEYS)) for (const k of keys) { const r = pressAt({ at }, k); assert.ok(r.act || r.place.at !== at || k === 'other', `${at} ${k}`); assert.ok(r.place.at in KEYS) }
  assert.equal(walk({ at: 'welcome' }, 'why', 'further', 'further').at, 'why3'); for (const at of ['welcome', 'why1', 'why2', 'why3']) assert.equal(pressAt({ at }, 'start').act, 'begin')
  assert.equal(walk({ at: 'account' }, 'unclear', 'further', 'absent', 'further', 'further').at, 'mail'); assert.deepEqual(pressAt({ at: 'mail' }, 'notGot'), { place: { at: 'avatar' }, told: 'without' }); assert.equal(walk({ at: 'avatar' }, 'got').at, 'ext')
  assert.equal(walk({ at: 'ext' }, 'none', 'further', 'further', 'further', 'further', 'further', 'further', 'further', 'further', 'further').at, 'hello'); assert.equal(walk({ at: 'ext' }, 'asks', 'further').at, 'before'); assert.equal(walk({ at: 'ext' }, 'chat').at, 'hello')
})
test('🔒 the limit before the first step: 95 and more — 52, less, unknown or a window that has passed — 54; spent — 53 with its hour, or with none and no «Напомни»', () => {
  const at = (a) => begun({ at: 'welcome' }, a, NOW).place; assert.deepEqual([94, 95, 97, 100].map((n) => at(list([], LIMIT(n))).at), ['account', 'almost', 'almost', 'almost']); assert.equal(at(list([], LIMIT(97, { window: 'seven_day' }))).at, 'almost')
  assert.deepEqual([at(list([])).at, at(list([], LIMIT(99, { resetsAt: '2026-12-31T11:59:00Z' }))).at, at(list([], LIMIT(99, { resetsAt: '2026-12-31T11:59:00Z' }))).began], ['account', 'account', null], 'a kept answer gets old: it claims nothing')
  const spent = at(refusal('plan_limit', 7200)); assert.deepEqual([spent.at, spent.spentAt, spent.until, spent.began, keysOf(spent)], ['spent', 'welcome', NOW + 7_200_000, null, ['recheck', 'remind']]); assert.ok(Number.isInteger(begun({ at: 'welcome' }, refusal('plan_limit', 60), NOW + 0.37).place.until), 'the clock of a window counts in parts of a millisecond'); const nobody = at(refusal('plan_limit')); assert.deepEqual([nobody.at, nobody.until, keysOf(nobody)], ['spent', null, ['recheck', 'home']])
  for (const e of ['not_signed_in', 'no_claude', 'app_foreign', 'asker_unknown', 'none']) assert.deepEqual(begun({ at: 'why2' }, refusal(e), NOW), { place: { at: 'why2' }, line: true }, e); for (const e of ['silent', 'claude_silent', 'broken', 'chair_taken', 'cut_short']) assert.equal(begun({ at: 'welcome' }, refusal(e), NOW).place.at, 'account', e)
})
test('hello: a Chrome is seen — 70; none — 64, then whether the account is here; «Пишет про лимит» — 69 only while the limit of the node is not spent', () => {
  const p = { at: 'hello', began: 97 }; assert.deepEqual(looked(p, list([B, A]), NOW).place, { at: 'ready', began: 97, again: false }); const none = looked(p, list([]), NOW); assert.deepEqual([none.place.at, none.told], ['authorize', 'foreign'])
  const here = walk(none.place, 'further'); assert.deepEqual([here.at, here.again], ['here', false], 'from 64 — is the account here, never straight to 55 (1043, part W)'); assert.deepEqual([walk(here, 'there').at, walk(here, 'inList', 'right').at, walk(here, 'absent', 'got').at, walk(here, 'absent', 'further', 'further', 'got').at], ['ext', 'ext', 'ext', 'ext']); assert.equal(walk({ at: 'authorize' }, 'further').at, 'before', 'on the first walk 64 goes on'); assert.deepEqual(looked(p, refusal('silent'), NOW), { place: p, line: true }); const spent = looked(p, refusal('plan_limit', 60), NOW).place; assert.deepEqual([spent.at, spent.spentAt, spent.began], ['spent', 'hello', 97])
  assert.equal(whose(p, list([]), NOW).place.at, 'limit'); assert.equal(whose(p, refusal('silent'), NOW).place.at, 'limit'); assert.equal(whose(p, refusal('plan_limit'), NOW).place.at, 'spent'); assert.deepEqual([enough(LIMIT(40), NOW), enough(LIMIT(96), NOW), enough(null, NOW), enough(LIMIT(40), NOW + 1e8)], [true, false, false, false]); assert.equal(walk({ at: 'limit' }, 'further').at, 'here', 'from 69 too')
})
test('is their account here (1043, r1 and r2): open already — 58; in the list — the switch, name after name, and from the second on «Его нет»; none — 55', () => {
  const here = walk({ at: 'account' }, 'unclear', 'further'); assert.deepEqual([here.at, keysOf(here), MAIN.here], ['here', ['there', 'inList', 'absent'], 'inList']); assert.equal(walk(here, 'there').at, 'ext'); assert.equal(walk(here, 'absent').at, 'menu')
  const into = walk(here, 'inList'); assert.deepEqual([into.at, keysOf(into), walk(into, 'right').at], ['into', ['right', 'other'], 'ext']); const next = walk(into, 'other'); assert.deepEqual([next.at, keysOf(next)], ['into', ['right', 'other', 'absent']])
  assert.deepEqual([walk(next, 'other').at, walk(next, 'right').at, walk(next, 'absent').at], ['into', 'ext', 'menu']); assert.deepEqual(keysOf(walk({ ...next, at: 'here' }, 'inList')), ['right', 'other'], 'begun anew')
})
test('the road and the computer (part V): «Открывай» — the one choice of the whole HQ, which has screens of its own; pressed there — 72; none left — the first step; a spent limit keeps the step', () => {
  const p = pressAt({ at: 'ready', began: 97, show: true }, 'open'); assert.deepEqual([p.act, p.place, keysOf(p.place)], [undefined, { at: 'pick', began: 97, show: true }, []]); assert.deepEqual(picked(p.place), { at: 'self', began: 97, show: true }); assert.deepEqual(nowhere(p.place), { place: { at: 'account', began: 97, show: true }, told: 'elsewhere' })
  const spent = cutShort(p.place, 60, NOW); assert.deepEqual([spent.at, spent.spentAt, spent.until, spent.began], ['spent', 'ready', NOW + 60_000, 97]); for (const at of ['ready', 'pick']) assert.equal(returned({ at, until: NOW, began: 97 }, NOW).at, 'hello')
  for (const old of ['seen', 'beside']) assert.equal(old in KEYS, false); assert.deepEqual([pressAt({ at: 'self' }, 'further').act, pressAt({ at: 'self' }, 'further').place.at], ['self', 'done'])
})
test('they come back: always to the welcome, but a road a spent limit stopped waits for its hour and goes on from its step', async () => {
  assert.deepEqual(returned(null, NOW), { at: 'welcome' }); const kept = { at: 'hello', until: NOW + 1000, began: 97 }; assert.deepEqual(returned(kept, NOW), { at: 'spent', spentAt: 'hello', until: NOW + 1000, began: 97 }); assert.deepEqual(returned(kept, NOW + 1000), { at: 'hello', began: 97 })
  assert.equal(returned({ ...kept, at: 'ready' }, NOW + 1000).at, 'hello', 'its Chromes are asked anew'); assert.equal(returned({ ...kept, until: null }, NOW).at, 'hello'); assert.equal(returned({ ...kept, at: 'welcome' }, NOW).at, 'spent'); assert.equal(returned({ ...kept, at: 'welcome' }, NOW + 1000).at, 'welcome'); assert.equal(returned({ at: 'x', until: null }, NOW).at, 'welcome')
  const sql = sqlNew(); await keepStop(sql, kept); assert.deepEqual((await lastOf(sql)).stop, kept); await keepList(sql, 'l-1', listed(A).answer); await keepStop(sql, null); assert.deepEqual([(await lastOf(sql)).stop, (await lastOf(sql)).list.chromes], [null, [A]])
})
test('🔒 the person alone, and one press is one opening: a stranger, another site, an unsigned press, a body that is no press — the neighbour is not asked', async () => {
  const w = await world(() => opened(A)); w.admin = 401; for (const r of [await w.get('last=1'), await w.get(`look=${newNumber('n')}`), await w.post({ do: 'list' }), await w.open()]) assert.equal(r[0], 401); w.admin = 200
  w.own = false; assert.equal((await w.open())[0], 403); w.own = true; assert.deepEqual(w.asked, [])
  for (const b of [null, {}, { do: 'open' }, { do: 'open', chrome: '../x' }, { do: 'open', chrome: 7 }, { do: 'mine', chrome: 'nobody-1' }, { do: 'self' }, { do: 'stop' }, { do: 'stop', stop: { at: 'elsewhere' } }, { do: 'remind', at: 1 }, { do: 'remind', at: Date.now() + 90 * 86_400_000 }]) assert.equal((await w.post(b))[0], 400, JSON.stringify(b))
  assert.equal((await w.get('look=../../x'))[0], 400); assert.deepEqual(w.asked, [])
  for (const [reason, word] of [['stale', 'stale'], ['not-owner', 'not_owner'], ['whatever', 'no_press']]) { w.unsigned = reason; const [status, b] = await w.open(); assert.deepEqual([status, b.error, b.line], [409, word, lineOf(word, 'ru')]) }
  assert.deepEqual(w.calls(), []); w.unsigned = null; await w.open(); await w.open(); const sent = w.asked.filter((x) => x.call.includes('/tools/')).map((x) => x.body.number); assert.equal(new Set(sent).size, 2); assert.equal(w.asked.filter((x) => x.call.endsWith('/press')).length, 3 + 2)
})
test('every steady word of the contract comes to the phone as itself with a line of its own, in two languages; the template\'s own codes too', async () => {
  let r; const w = await world(() => r)
  for (const word of STEADY) for (const lang of ['ru', 'en']) { r = no('service_refused', 502, `${word}: some words of a program`, word === 'plan_limit' ? { retryAfter: 7200 } : {}); const [, b] = await w.open(A, lang); assert.deepEqual([b.ok, b.error, b.line], [false, word, lineOf(word, lang, word === 'plan_limit' ? 7200 : null)]); assert.equal(JSON.stringify(b).includes('some words'), false) }
  for (const lang of ['ru', 'en']) { const lines = REFUSALS.map((x) => lineOf(x, lang)); assert.equal(new Set(lines).size, REFUSALS.length); for (const l of lines) assert.equal(/undefined|\{/.test(l), false, l); assert.equal(lines.every((l) => /[а-я]/i.test(l) === (lang === 'ru')), true) }
  assert.match(lineOf('plan_limit', 'ru', 7200), /через 2 часа/); assert.match(lineOf('chair_taken', 'en', 30), /in 30 seconds/)
  const said = async (refusal) => { r = refusal; const [status, b] = await w.open(); return [status, b.error, b.after ?? null] }
  assert.deepEqual(await said(no('busy', 429, 'chair_taken: another page', { retryAfter: 40 })), [429, 'chair_taken', 40]); assert.deepEqual(await said(no('busy', 429, 'Too many requests wait', { retryAfter: 60 })), [429, 'chair_taken', 60])
  assert.deepEqual(await said(no('service_silent', 504, 'The outside service did not answer')), [409, 'claude_silent', null]); assert.deepEqual(await said(no('bad_request', 422, 'made_up word')), [409, 'broken', null]); assert.deepEqual(await said({ answer: { opened: false } }), [409, 'broken', null])
})
test('a long answer: `working`, then the same request by its number; looked at twice, the hour of the check stays; a cut call is looked up and never sent again', async () => {
  let done = null; const w = await world(() => ({ working: true }), () => done ?? { working: true }), [, first] = await w.post({ do: 'list' }); assert.deepEqual([first.state, kindOf(first.number)], ['working', 'l'])
  assert.equal((await w.get(`look=${first.number}`))[1].state, 'working'); done = listed(A); const [, b] = await w.get(`look=${first.number}`); assert.deepEqual([b.state, b.chromes.length], ['done', 1]); await new Promise((ok) => setTimeout(ok, 5)); assert.equal((await w.get(`look=${first.number}`))[1].at, b.at); assert.equal(w.calls().length, 1)
  const [, o] = await w.open(); done = opened(A); assert.equal((await w.get(`look=${o.number}`))[1].chrome, A); done = no('no_number', 404, 'You have no request with this number.')
  assert.deepEqual([(await w.get(`look=${o.number}`))[1].error, (await w.get(`look=${first.number}`))[1].state], ['cut_short', 'done'], 'the end of a check is known here; an opening is asked of its element')
  let count = 0, let_go; w.tool = () => { count++; return new Promise((ok) => { let_go = () => ok(opened(A)) }) }; assert.deepEqual(await askOpen(newNumber('n'), { chrome: A, url: 'https://x.example', press: PRESS, lang: 'ru' }, { me: 'kub97', ms: 60 }), { state: 'working' }); let_go(); assert.equal(count, 1)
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
test('🔒 the answer of the first real press: our page counts as opened, though its address came back as code=REDACTED', async (t) => {
  const w = await world((name, input) => pressed(input.chrome, input.url)), [r] = await onPhone(t, (n, answer) => answer(), () => phone.openIn('ru', B))
  assert.deepEqual([r.ok, kindOf(r.number), r.chrome], [true, 'n', B]); assert.equal(w.heard.join().includes('REDACTED'), false)
})
test('🔒 a success is never told as a break: the wait of the phone is cut, the request goes on, and the phone asks by its number before it speaks', async (t) => {
  const done = new Map(), w = await world((name, input, body) => { const r = name === 'list' ? listed(A) : pressed(input.chrome, input.url); done.set(body.number, r); return r }, (number) => done.get(number) ?? no('no_number', 404, 'You have no request with this number.'))
  const cut = (how) => async (n, answer) => { if (n > 1) return answer(); await answer(); return how() }
  // the network of the phone falls while the answer comes; or a machine between them answers in the door's place, by a page or by words of its own
  for (const how of [LOST, async () => new Response('<html>524</html>', { status: 524 }), async () => Response.json({ ok: false, error: 'offline' }, { status: 503 })]) {
    const n = w.calls().length, [r, went] = await onPhone(t, cut(how), () => phone.openIn('ru', B)); assert.deepEqual([r.ok, r.chrome, went], [true, B, ['POST', 'GET']], JSON.stringify(r)); assert.equal(w.calls().length, n + 1, 'never opened twice')
  }
  const [l] = await onPhone(t, cut(LOST), () => phone.askChromes('ru')); assert.equal(l.ok && l.chromes.length, 1)
  // cut before the request reached the browser: it is not there yet, a moment later it is
  let late; const [r] = await onPhone(t, async (n, answer) => { if (n === 1) { late = answer; return LOST() } if (n === 3) await late(); return answer() }, () => phone.openIn('ru', B)); assert.deepEqual([r.ok, r.chrome], [true, B])
  // the phone slept for ten minutes with the window open: it looks before it says that the time is over
  const clock = performance.now; t.after(() => { performance.now = clock }); let ahead = 0; performance.now = () => clock.call(performance) + ahead
  const [s] = await onPhone(t, async (n, answer) => { if (n > 1) return answer(); await answer(); ahead += 600_000; return LOST() }, () => phone.openIn('ru', B)); assert.equal(s.ok, true, JSON.stringify(s))
})
test('what is a break is still told as one: the request never came, the phone stays without a network; a refusal, a silence of Claude come as themselves', async (t) => {
  const w = await world(() => ({ working: true }), () => no('no_number', 404, 'You have no request with this number.')), clock = performance.now; t.after(() => { performance.now = clock })
  const [never, went] = await onPhone(t, (n, answer) => (n === 1 ? LOST() : answer()), () => phone.openIn('ru', B)); assert.deepEqual([never.error, never.line, went.filter((x) => x === 'POST').length, w.calls().length], ['cut_short', lineOf('cut_short', 'ru'), 1, 0])
  let ahead = 0; performance.now = () => clock.call(performance) + (ahead += 5000); assert.equal((await onPhone(t, LOST, () => phone.openIn('ru', B)))[0].error, 'cut_short')
  w.job = () => ({ working: true }); assert.equal((await onPhone(t, (n, answer) => answer(), () => phone.openIn('ru', B)))[0].error, 'claude_silent')
  await w.sql("DELETE FROM tg_chrome_last WHERE what = 'opening'", []); w.tool = () => no('service_refused', 502, 'chrome_gone: x'); const [gone, asked] = await onPhone(t, (n, answer) => answer(), () => phone.openIn('ru', B)); assert.deepEqual([gone.error, asked], ['chrome_gone', ['POST']])
})
test('the number of the phone is taken only when it is one, and of this very kind', async () => {
  const w = await world((name, input) => (name === 'list' ? listed(A) : opened(input.chrome, input.url))), mine = newNumber('n'); assert.equal((await w.post({ do: 'open', chrome: A, initData: 'x', number: mine }))[1].number, mine)
  const n = w.asked.length; for (const number of ['x', 7, null, '../n', `o${mine.slice(1)}`, newNumber('l'), `${mine}/page.jpg`]) assert.equal((await w.post({ do: 'open', chrome: A, initData: 'x', number }))[0], 400, String(number)); assert.equal((await w.post({ do: 'list', number: mine }))[0], 400); assert.equal(w.asked.length, n)
})
test('nobody gives `chrome-open`, it hangs up, this element has no name: a line, never a crash', async () => {
  const w = await world(() => ({ drop: true })); assert.deepEqual((await w.post({ do: 'list' })).map((x) => x.error ?? x), [502, 'silent'])
  w.nobody = true; const [status, b] = await w.post({ do: 'list' }); assert.deepEqual([status, b.error], [502, 'none']); assert.equal((await askLook(newNumber('l'), { me: 'kub97' })).word, 'none')
  assert.equal((await askList(newNumber('l'), { me: null })).word, 'silent')
})

// THE CARD OF A SPENT LIMIT THAT GOES AWAY BY ITSELF (core step 1043, 17; the architect, 2 January 2027, 6983). The very window of the connection over the very door; a small stand-in of React's hooks runs it, so its effects run too
const stopRow = async (w) => { const [r] = await w.sql("SELECT at, data FROM tg_chrome_last WHERE what = 'stop'", []); return r ? { when: r.at, ...JSON.parse(r.data) } : null }
/** Everything known here becomes older by `ms`, as if that time had passed. */
const pass = async (w, ms) => { await w.sql('UPDATE tg_chrome_last SET at = at - ?', [ms]); const [c] = await w.sql("SELECT data FROM tg_chrome_last WHERE what = 'check'", []); if (c) { const d = JSON.parse(c.data); await w.sql("UPDATE tg_chrome_last SET data = ? WHERE what = 'check'", [JSON.stringify({ ...d, since: d.since - ms, ...(d.ended ? { ended: d.ended - ms } : {}) })]) } }
const LIMITED = (after) => no('service_refused', 502, 'plan_limit: x', after ? { retryAfter: after } : {}), ROOM = (used = 30, ...ids) => ({ answer: { ...listed(...ids).answer, print: 'e6fcfeb46b69', limit: { used, resetsAt: FAR(), window: 'five_hour' } } })
const WINDOW = new URL('../../app/[lang]/(protectedLayer)/browser/_widgets/dynamic/widget-dynamic-browser-connect/', import.meta.url), require_ = createRequire(import.meta.url)
const words = (file, real = {}) => { const m = { exports: {} }; new Function('require', 'module', 'exports', ts.transpileModule(readFileSync(new URL(file, WINDOW), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText)((id) => real[id] ?? real[id.split('/').at(-1)] ?? {}, m, m.exports); return m.exports }
/** The window opened. `shows` — what the door of the show says, `older` — the answer of a model. `w.v.at()` — the screen that stands, `frames` — every one that stood, `said()` — the lines. */
async function openWindow(t, w, { shows = { given: true, show: null, wish: null }, older = { ok: false }, search = '', lang = 'ru', edit = (x) => x } = {}) {
  const heard = new Map(), v = { frames: [], clouds: [], went: [] }; let hooks = [], i = 0, tree, queued = false, gone = false
  Object.assign(globalThis, { window: { location: { search, pathname: '/ru/browser/connect' }, history: { replaceState() {} } }, document: { visibilityState: 'visible', addEventListener: (n, f) => heard.set(n, f), removeEventListener: (n, f) => { if (heard.get(n) === f) heard.delete(n) } }, requestAnimationFrame: () => 0, cancelAnimationFrame() {} }); t.after(() => { gone = true; for (const k of ['window', 'document', 'requestAnimationFrame', 'cancelAnimationFrame']) delete globalThis[k] })
  await onPhone(t, (n, answer) => { v.went.push(n); return answer() }, async () => {})
  const same = (a, b) => Boolean(a && b && a.length === b.length && a.every((x, n) => Object.is(x, b[n]))), at = (make) => (hooks[i++] ??= make()), draw = () => { queued = false; if (gone) return; i = 0; tree = C(props); const p = v.props(); if (p.bottom) v.frames.push(v.at()); if (p.thinking) v.clouds.push(p.thinking.text); for (const h of hooks) if (h?.run) { const f = h.run; h.run = null; h.end?.(); h.end = f() } }, later = () => { if (!queued) { queued = true; queueMicrotask(draw) } }
  const memo = (f, deps) => { const h = at(() => ({})); if (!same(h.deps, deps)) { h.v = f(); h.deps = deps } return h.v }
  const react = { useState: (first) => { const h = at(() => { const h = { v: typeof first === 'function' ? first() : first }; h.set = (x) => { const next = typeof x === 'function' ? x(h.v) : x; if (!Object.is(next, h.v)) { h.v = next; later() } }; return h }); return [h.v, h.set] }, useRef: (first) => at(() => ({ current: first })), useMemo: memo, useCallback: (f, deps) => memo(() => f, deps), useEffect: (f, deps) => { const h = at(() => ({})); if (!same(h.deps, deps)) { h.deps = deps; h.run = f } } }
  const Part = (name) => Object.assign(() => null, { part: name }), Chat = Part('chat'), Show = Part('show'), Pick = Part('pick'), Road = Part('road'), box = { __esModule: true }
  const C = (() => { const m = { exports: {} }; new Function('require', 'module', 'exports', ts.transpileModule(edit(readFileSync(new URL('connect.client.tsx', WINDOW), 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText)((id) => ({
    react, 'react/jsx-runtime': require_('react/jsx-runtime'), 'next/navigation': { useRouter: () => v.router }, '@/_tools/chat/client/chat.client': { ...box, default: Chat }, '@/_tools/tool-computer-pick/client/computer-pick.client': { ...box, default: Pick }, '@/components/ui/card': { Card: 'div' }, '@/components/tg/tg-dock': { TG_DOCK: '' },
    '@/lib/browser/ago.mjs': ours.ago, '@/lib/browser/door.client': { hearMessage: async () => false, press: async (_, b) => { v.asked = [...(v.asked ?? []), b.words]; return typeof older === 'function' ? older() : older } }, '@/lib/chat/one-keyboard.mjs': ours.keyboard, '@/lib/chrome/door.client': phone, '@/lib/chrome/pick.client': { pickDoors: () => ({ where: async () => 'gone' }) }, '@/lib/chrome/question.mjs': ours.question,
    '@/lib/chrome/show.client': { seeShow: async () => shows, moving: (s) => ['opening', 'moving'].includes(s.phase), sayWish: async () => null, lookShow: async () => null, pressShow: async () => ({}) }, '@/lib/chrome/site.mjs': ours.site, '@/lib/chrome/road.mjs': ours.road, '@/lib/chrome/words.mjs': ours.words, '@/lib/clock-window.mjs': ours.clock, './photo.client': {}, './screen.client': { RoadScreen: Road }, './show.client': { Show }, './top.client': { ConnectTop: () => null },
  })[id] ?? {}, m, m.exports); return m.exports.Connect })()
  const ui = words('ui.i18n.ts').connectUi(lang), road = words('road.i18n.ts').roadUi(lang), props = { lang, ui, road, show: {}, pick: {}, pictures: {}, workWord: 'x' }; v.router = { push: (to) => { v.to = to } }
  const find = (e) => (!e || typeof e !== 'object' ? null : Array.isArray(e) ? e.map(find).find(Boolean) ?? null : e.type === Chat ? e.props : find(e.props?.children)); v.props = () => find(tree)
  v.at = () => { const b = v.props().bottom; return !b ? null : b.type === Road ? b.props.place.at : b.type === Show ? 'show' : 'pick' }; v.place = () => v.props().bottom?.props.place ?? null; v.when = () => v.props().bottom?.props.when?.words ?? null; v.said = () => v.props().messages.filter((m) => m.from === 'assistant').map((m) => m.text); v.ui = ui; v.road = road
  v.still = async (is = () => v.at() !== null && !v.props().thinking) => { let quiet = 0; for (let n = 0; n < 600; n++) { await new Promise((ok) => setTimeout(ok, 5)); quiet = is() ? quiet + 1 : 0; if (quiet > 5) return v } throw new Error(`it never stands still: ${v.at()} ${JSON.stringify(v.said())}`) }
  v.key = async (k) => { v.props().bottom.props.onKey(k, road.keys[k] ?? k); await v.still() }; v.type = async (text) => { await v.props().onSend({ text, files: [] }); await v.still() }; v.back = async () => { heard.get('visibilitychange')?.(); await v.still() }; v.close = () => { gone = true }
  draw(); await v.still(); return v
}
const ours = { ago: await import('../browser/ago.mjs'), keyboard: await import('../chat/one-keyboard.mjs'), question: await import('./question.mjs'), site: await import('./site.mjs'), road: await import('./road.mjs'), words: await import('./words.mjs'), clock: await import('../clock-window.mjs') }
const CHECKS = 'Проверяю, не обновился ли лимит, до 20 секунд', THERE = 'Лимит снова есть, продолжаем.', hourOf = (ms) => ours.clock.theClock().hour(ms, 'ru')

test('🔒 that very night (2 January 2027): the limit is refused for 8630 seconds, he signs in to another account, the list answers — no card on the next opening, and no row is left of it', async (t) => {
  const w = await world(() => LIMITED(8630)), v = await openWindow(t, w); await v.key('start'); assert.equal(v.at(), 'spent'); const row = await stopRow(w); assert.ok(row.at === 'welcome' && Math.abs(row.until - Date.now() - 8_630_000) < 2000, JSON.stringify(row)); assert.equal(v.when(), hourOf(row.until)); v.close()
  // nobody else has asked: the window itself does, before any card
  await pass(w, 2 * MIN); w.tool = () => ROOM(36); const n = lists(w), u = await openWindow(t, w); assert.deepEqual([u.at(), u.frames.includes('spent'), u.said(), u.clouds.at(-1), lists(w) - n, await stopRow(w)], ['welcome', false, [THERE], CHECKS, 1, null])
  u.close(); const again = await openWindow(t, w); assert.deepEqual([again.at(), again.said(), lists(w) - n], ['welcome', [], 1], 'and nothing is said twice'); again.close()
  // the same answer brought by another screen of the HQ: the row is gone before the window is opened
  await keepStop(w.sql, { at: 'welcome', until: Date.now() + 8_630_000, began: null }); await pass(w, 2 * MIN); await w.post({ do: 'check' }); await new Promise((ok) => setTimeout(ok, 60)); assert.equal(await stopRow(w), null)
})
test('🔒 the two moments of the server alone: a good answer newer than the stop lifts it, an older one and one of the very same moment do not; a Chrome that fell silent is no answer', async () => {
  const sql = sqlNew(), stop = { at: 'welcome', until: NOW + 1e7, began: null }, stands = async () => (await lastOf(sql, NOW)).stop !== null
  await keepList(sql, 'l-1', listed(A).answer, NOW - 1000); await keepStop(sql, stop, NOW); await liftStop(sql, 'list'); assert.equal(await stands(), true, 'older')
  await keepList(sql, 'l-2', listed(A).answer, NOW); await liftStop(sql, 'list'); assert.equal(await stands(), true, 'the same moment'); await keepList(sql, 'l-3', listed(A).answer, NOW + 1); await liftStop(sql, 'list'); assert.equal(await stands(), false, 'newer')
  await keepStop(sql, stop, NOW); await keepOpen(sql, 'n-1', A, NOW - 1); await liftStop(sql, 'open'); assert.equal(await stands(), true); await keepOpen(sql, 'n-2', A, NOW + 1); await liftStop(sql, 'open'); assert.equal(await stands(), false, 'an opening is an answer too')
  await keepStop(sql, stop, NOW + 1e6); await liftStop(sql); assert.equal(await stands(), false, 'the word of the core about another account needs no answer')
  // through the door: a second look at an answer of before the stop, and a tab that did not answer
  const w = await world((name, input) => (name === 'list' ? listed(A) : opened(input.chrome))); const [, o] = await w.open(); await keepStop(w.sql, stop, Date.now() + 5); w.job = () => opened(A); await w.get(`look=${o.number}`); assert.ok(await stopRow(w)); await keepGone(w.sql, A, Date.now() + 10); assert.ok(await stopRow(w)); await keepStop(w.sql, stop, Date.now() - 5); await w.open(); assert.equal(await stopRow(w), null, 'a page that opened')
})
test('🔒 the card promises «Продолжим с этого же шага»: another screen of the HQ learns of the room, and the step is kept; the row goes with the next press', async (t) => {
  const w = await world(() => LIMITED(7200)); await w.post({ do: 'list' }); await keepStop(w.sql, { at: 'hello', until: Date.now() + 7_200_000, began: 97 }); await pass(w, 2 * MIN); w.tool = () => ROOM(30, A); await w.post({ do: 'check' }); await new Promise((ok) => setTimeout(ok, 60))
  assert.deepEqual((await lastOf(w.sql)).stop, { at: 'hello', until: null, began: 97, free: true }); const n = lists(w), v = await openWindow(t, w); assert.deepEqual([v.at(), v.said(), v.frames.includes('spent'), lists(w) - n], ['hello', [THERE], false, 0]); assert.ok(await stopRow(w)); await v.key('answered'); assert.deepEqual([v.at(), await stopRow(w)], ['ready', null])
})
test('🔒 still spent: asked once, the card with the hour of this very refusal; within a minute nobody is asked again; «Проверить сейчас» asks at any moment and says what it heard; a second refusal, no hour, a silence — the card stands', async (t) => {
  const w = await world(() => LIMITED(7200)); await w.post({ do: 'list' }); await keepStop(w.sql, { at: 'hello', until: Date.now() + 9_000_000, began: 97 }); await pass(w, 2 * MIN)
  const n = lists(w), v = await openWindow(t, w), until = () => v.place().until; assert.deepEqual([v.at(), v.place().spentAt, v.place().began, v.said(), lists(w) - n], ['spent', 'hello', 97, [], 1]); assert.ok(Math.abs(until() - Date.now() - 7_200_000) < 2000, 'the new hour'); assert.ok(Math.abs((await stopRow(w)).until - until()) < 2); v.close()
  const u = await openWindow(t, w); assert.deepEqual([u.at(), u.clouds, lists(w) - n], ['spent', [], 1], 'a reload: nobody is asked'); await u.back(); assert.equal(lists(w) - n, 1, 'nor when they come back within the minute')
  w.tool = () => LIMITED(3600); await u.key('recheck'); assert.deepEqual([u.at(), u.place().spentAt, lists(w) - n, u.clouds.at(-1)], ['spent', 'hello', 2, CHECKS]); assert.deepEqual(u.said(), [`Пока нет, обновится в ${hourOf(u.place().until)}.`]); assert.ok(u.place().until < Date.now() + 3_700_000)
  w.tool = () => LIMITED(); await u.key('recheck'); assert.deepEqual([u.at(), u.place().until, keysOf(u.place()), u.said().at(-1)], ['spent', null, ['recheck', 'home'], 'Пока нет. Когда обновится, Claude не сказал.']); u.close(); const h = await openWindow(t, w); assert.deepEqual([h.at(), h.place().until], ['spent', null], 'no hour: the card stands'); h.close()
  await pass(w, 2 * MIN); w.tool = () => LIMITED(3 * 86_400); const d = await openWindow(t, w); assert.equal(d.at(), 'spent'); await d.key('recheck'); assert.match(d.said().at(-1), /^Пока нет, обновится \d+ [а-я]+\.$/, 'days away: its day'); d.close()
  // nobody could say: the card as it stood, with the reason after a press
  await pass(w, 2 * MIN); w.tool = () => no('service_silent', 504, 'claude_silent: x'); const s = await openWindow(t, w); assert.deepEqual([s.at(), s.said()], ['spent', []]); await s.key('recheck'); assert.deepEqual([s.at(), s.said()], ['spent', [lineOf('claude_silent', 'ru')]]); w.tool = () => ROOM(30, A); await s.key('recheck'); assert.deepEqual([s.at(), s.said().at(-1)], ['hello', THERE])
})
test('🔒 they come back to the app, or a model has answered them: asked once, and the card goes; a model that found the limit spent too is no reason to ask', async (t) => {
  const w = await world(() => LIMITED(7200)), v = await openWindow(t, w, { older: () => answer }); let answer = { ok: false, error: 'claude_limit' }; await v.key('start'); const n = lists(w); await v.back(); assert.equal(lists(w), n); await pass(w, 2 * MIN); await v.back(); assert.deepEqual([v.at(), lists(w) - n], ['spent', 1]); await pass(w, 2 * MIN)
  w.tool = () => ROOM(); await v.type('ты здесь?'); assert.deepEqual([v.at(), lists(w) - n, v.said().at(-1)], ['spent', 1, v.ui.limit]); answer = { ok: true, answer: 'Я здесь.' }; await v.type('ты здесь?'); assert.deepEqual([v.at(), lists(w) - n, v.said().slice(-2), await stopRow(w)], ['welcome', 2, ['Я здесь.', THERE], null]); v.close()
  // another window of the HQ has learnt of it meanwhile: nobody is asked at all
  w.tool = () => LIMITED(7200); await pass(w, 11 * MIN); const u = await openWindow(t, w); await u.key('start'); assert.equal(u.at(), 'spent'); await pass(w, 2 * MIN); w.tool = () => ROOM(); await w.post({ do: 'check' }); await new Promise((ok) => setTimeout(ok, 60)); const m = lists(w); await u.back(); assert.deepEqual([u.at(), u.said().at(-1), lists(w) - m], ['welcome', THERE, 0])
})
test('🔒 nobody is asked by itself while nobody may be: the switch off, a show that holds the Chrome, a node with no such element; at 95 % the limit is the very question, so it is asked', () => {
  const stop = { at: 'hello', until: NOW + 1e6, began: null }, last = { now: NOW, here: true, out: false, allowed: true, mine: null, busy: false, check: null, list: null, stop }, asks = (more) => heldBy({ ...last, ...more }, NOW)?.ask ?? null
  assert.equal(asks({}), true); for (const more of [{ allowed: false }, { busy: true }, { here: false }, { list: { at: NOW - 1000, limit: null } }, { check: { runs: false, word: 'plan_limit', after: 9, at: NOW - 59_000 } }]) { assert.equal(asks(more), false, JSON.stringify(more)); assert.equal(heldBy({ ...last, ...more }, NOW).place.at, 'spent') }
  for (const more of [{ check: { runs: true, ran: 5 } }, { check: { runs: false, word: 'plan_limit', after: 9, at: NOW - 61_000 } }, { list: { at: NOW - 1e6, limit: LIMIT(97) } }]) assert.equal(asks(more), true, JSON.stringify(more)); for (const gone of [null, { ...stop, until: NOW }, { ...stop, until: null, free: true }]) assert.equal(asks({ stop: gone }), null); assert.equal(heldBy({ ...last, allowed: false, stop: { ...stop, until: null } }, NOW).place.at, 'hello', 'no hour and nobody may ask: the step, as ever')
})
test('🔒 the show and the wish keep their places (1043, 17): a stop hides a show that has just ended, not one that goes on; the key of the bot begins its wish whatever the limit is; the show a limit had stopped is gone back to', async (t) => {
  const ended = { id: 's1', page: 'restaurant', phase: 'done', wish: null }, w = await world(() => LIMITED(7200)), stop = { at: 'hello', until: Date.now() + 7_200_000, began: null }
  const a = await openWindow(t, w, { shows: { given: true, show: ended, wish: null } }); assert.equal(a.at(), 'show', 'no stop: it stands'); a.close(); await w.post({ do: 'list' }); await keepStop(w.sql, stop); const b = await openWindow(t, w, { shows: { given: true, show: ended, wish: null } }); assert.equal(b.at(), 'spent'); b.close()
  await pass(w, 2 * MIN); const n = lists(w), c = await openWindow(t, w, { shows: { given: true, show: null, wish: { id: 'w1', page: 'restaurant' } }, search: '?wish=w1' }); assert.deepEqual([c.at(), c.props().bottom.props.wish.id, c.frames.includes('spent'), lists(w) - n], ['show', 'w1', false, 0]); c.close()
  await w.sql("INSERT INTO tg_chrome_last VALUES ('show', 'x', 1, ?)", [JSON.stringify({ id: 'x', phase: 'moving', sends: [] })]); const d = await openWindow(t, w, { shows: { given: true, show: { ...ended, phase: 'moving' }, wish: null } }); assert.deepEqual([d.at(), lists(w) - n], ['show', 0]); d.close(); await w.sql("DELETE FROM tg_chrome_last WHERE what = 'show'", [])
  w.tool = () => ROOM(); for (const [given, at] of [[true, 'show'], [false, 'done']]) { await keepStop(w.sql, { ...stop, at: 'show' }); await pass(w, 2 * MIN); const e = await openWindow(t, w, { shows: { given, show: null, wish: null } }); assert.deepEqual([e.at(), e.said()], [at, [THERE]]); e.close() }
})
test('🔒 the home after a spent limit (1043, 17): the per cent of the answer before it holds nothing any more, once a minute is the measure, with an hour or with none; an old 97 % with no refusal after it holds as ever', () => {
  const list = { at: NOW - 1e6, limit: LIMIT(97) }, last = { now: NOW, here: true, out: false, allowed: true, mine: null, busy: false, list }, spentAt = (ms, after) => ({ runs: false, word: 'plan_limit', after, at: NOW - ms })
  for (const after of [7200, null]) assert.deepEqual([59_000, 60_000].map((ms) => holdsBack({ ...last, check: spentAt(ms, after) }, false)), ['plan', null], String(after)); assert.equal(holdsBack({ ...last, check: null }, false), 'plan')
  assert.equal(stateOf({ ...last, check: spentAt(61_000, 7200) }, null), 'plan', 'its word stands until the answer')
})
test('🔒 the words that wait for the limit of the planner (1043, 17): a good answer or the word of the core sets them free, what waits for another reason waits on', async () => {
  const w = await world(() => ROOM()), held = async () => Object.fromEntries((await w.sql('SELECT why, held FROM tg_facts', [])).map((f) => [f.why, f.held])); w.sql(`INSERT INTO tg_facts (id, kind, at, why, held) VALUES ('a', 'said', 1, 'limit', 9), ('b', 'said', 1, 'clock', 9)`, [])
  await w.post({ do: 'list' }); assert.deepEqual(await held(), { limit: null, clock: 9 }); await w.sql("UPDATE tg_facts SET held = 9", []); w.tool = () => LIMITED(7200); await w.post({ do: 'list' }); assert.deepEqual(await held(), { limit: 9, clock: 9 }, 'a refusal frees nobody'); await roomCame({ sql: w.sql, dir: DIR }); assert.deepEqual(await held(), { limit: null, clock: 9 })
})
test('🔒 the reminder stays while the limit is spent and after it has come back, for it was promised; it goes when they went on with the road, or their Chrome is connected', async () => {
  const w = await world(() => LIMITED(7200)), rings = () => JSON.parse(readFileSync(join(DIR, 'data', 'cron.json'), 'utf8')).schedules.filter((s) => s.id === 'browser-reminder').length, remind = async () => { assert.equal((await w.post({ do: 'remind', at: Date.now() + 7_200_000 }))[1].ok, true); assert.equal(rings(), 1) }, stop = { at: 'hello', until: Date.now() + 7_200_000, began: null }
  await remind(); await w.post({ do: 'stop', stop }); await w.post({ do: 'list' }); assert.equal(rings(), 1, 'spent'); w.tool = () => ROOM(30, B); await w.post({ do: 'list' }); assert.equal(rings(), 1, 'there is room, they have not gone on'); await w.post({ do: 'stop', stop: null }); assert.equal(rings(), 0)
  await remind(); await keepMine(w.sql, A); await w.post({ do: 'list' }); assert.equal(rings(), 1, 'the Chrome that is seen is not theirs'); w.tool = () => ROOM(30, A); await w.post({ do: 'list' }); assert.equal(rings(), 0)
})
