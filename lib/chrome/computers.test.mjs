// npm run test:chrome — the choice of a computer (core step 1043, part V): its signs, the secret of one opening, the press made on the computer, the rounds, what is kept and for how long. The very door of the page, compiled in memory, over a database of its own. No Chrome, no model.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import ts from 'typescript'
import { sqlOnFile } from '../projects/store.mjs'
import { beginRound, choiceOf, computersOf, KEY_LIVES, keepFresh, newKey, seePage, seeRound, SIGNS_LIVE, takeOldChoice, waitChoice } from './computers.mjs'
import { lineOfComputer, shortOf, signsLine, signsOf, titleOf } from './signs.mjs'
import { keepList, keepMine, lastOf, rowOf } from './store.mjs'
import { askOf, whereTo } from './which.mjs'
import { othersWords } from './words.mjs'

const MIN = 60_000, DAY = 86_400_000, T = Date.parse('2027-01-01T16:00:00Z')
const WIN = { platform: 'Windows', version: '15.0.0', memory: 16, width: 1920, height: 1080, gpu: 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)' }
const OLD = { platform: 'Windows', version: '10.0.0', memory: 8, width: 1366, height: 768, gpu: 'ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00003EA0) Direct3D11 vs_5_0 ps_5_0, D3D11)' }
const MAC = { platform: 'macOS', version: '12.7.6', memory: 16, width: 2880, height: 1800, gpu: 'ANGLE (Intel Inc., Intel(R) HD Graphics 530, OpenGL 4.1)' }
const sqlNew = () => sqlOnFile(new (createRequire(import.meta.url)('better-sqlite3'))(':memory:'))
let n = 0; const number = () => `n-${++n}`, listOf = (print, ...ids) => ({ account: 'a7…43@gmail.com', print, chromes: ids.map((id, i) => ({ id, name: 'Browser 1', system: 'macOS', since: new Date(T - i * MIN).toISOString() })) })
/** One press of the phone: a page on each, in their order. */
async function round(sql, ids, now = T, name = `r-${++n}`) { const out = []; for (const [i, chrome] of ids.entries()) { const num = number(); out.push({ chrome, number: num, k: await newKey(sql, { number: num, chrome, round: name }, now + i * 20_000) }) } return out }
const mine = async (sql) => (await lastOf(sql)).mine?.chrome ?? null

test('the signs as the drawings have them: the system by its version, the real memory and screen, the graphics card by its plain name; what is not said is left out, in two languages', () => {
  const said = (raw, lang = 'ru') => { const s = signsOf(raw); return [s.system, signsLine(s, lang)] }
  assert.deepEqual(said(WIN), ['Windows 11', '16 ГБ · экран 1920 × 1080 · Intel Iris Xe']); assert.deepEqual(said(OLD), ['Windows 10', '8 ГБ · экран 1366 × 768 · Intel UHD 620']); assert.deepEqual(said(MAC, 'en'), ['macOS 12.7', '16 GB · screen 2880 × 1800 · Intel HD 530'])
  for (const [raw, name] of [['ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'GeForce RTX 3060'], ['ANGLE (Apple, ANGLE Metal Renderer: Apple M1 Pro, Unspecified Version)', 'Apple M1 Pro'], ['ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)', 'AMD Radeon'], ['ANGLE (Intel, Vulkan 1.3.255 (Intel(R) UHD Graphics 620 (0x00003EA0)), Intel open-source Mesa driver)', 'Intel UHD 620'], ['', null]]) assert.equal(signsOf({ ...WIN, gpu: raw }).gpu, name)
  assert.deepEqual(said({ platform: 'Windows' }), ['Windows', '']); assert.deepEqual(said({ platform: 'Linux', version: '6.8.0', memory: 8 }), ['Linux', '8 ГБ'])
  const c = { id: 'a', system: 'macOS', since: T, signs: null, mine: false }, when = () => 'сегодня в 16:18'; assert.deepEqual([titleOf(c, 'ru'), lineOfComputer(c, 'ru', when), shortOf(c, 'ru')], ['macOS', 'подключился сегодня в 16:18', 'macOS'], 'not known by its signs: the system and the hour (A5)'); assert.equal(lineOfComputer({ ...c, since: null }, 'en', when), 'connected now'); assert.equal(shortOf({ ...c, signs: signsOf(WIN) }, 'ru'), 'Windows 11, 16 ГБ')
})
test('🔒 the page is anybody\'s, so what it sends is measured again: odd values are dropped, a long or a marked word is cut and plain', () => {
  for (const bad of [null, 7, 'x', {}, { platform: '' }, { platform: { a: 1 } }]) assert.equal(signsOf(bad), null)
  const s = signsOf({ platform: 'Mac<script>\u0000\u202e', version: 'x', memory: '16', width: 1e9, height: -1, gpu: 'x'.repeat(9000) }); assert.deepEqual(s, { system: 'macOS', memory: null, width: null, height: null, gpu: 'x'.repeat(60) }); assert.doesNotMatch(signsOf({ platform: '<b>Be\u0007OS</b>' }).system, /[<>\u0007]/)
})
test('🔒 which Chrome: the chosen one while it is connected and never the one that joined last; others — the person chooses; the first time — all of them', () => {
  const at = (chromes, mine) => whereTo({ list: { chromes }, mine }); assert.deepEqual([at(['b', 'a'], { chrome: 'a', on: true }), at(['b', 'c'], { chrome: 'a', on: false }), at(['b'], null), at([], { chrome: 'a', on: false }), whereTo(null)], ['mine', 'others', 'others', 'none', 'none'])
  const c = (known) => ({ known }); assert.deepEqual([askOf([]), askOf([c(false)]), askOf([c(false), c(false), c(false)]), askOf([c(false), c(true)])], ['none', 'list', 'all', 'list']); assert.deepEqual([othersWords('ru', 2), othersWords('ru', 1).title], [{ title: 'Вижу другие ваши компьютеры', text: 'Выберите свой' }, 'Вижу другой ваш компьютер'])
})
test('🔒 «Открыть на всех», three and five computers: every one is written down, the button pressed on one is the choice at once; a second one on another computer changes nothing', async () => {
  for (const ids of [['a', 'b', 'c'], ['a', 'b', 'c', 'd', 'e']]) {
    const sql = sqlNew(), raw = [WIN, OLD, MAC, { ...WIN, memory: 32 }, { ...OLD, memory: 4 }]; await keepList(sql, 'l-1', listOf('p1', ...ids), T); assert.equal((await computersOf(sql, T)).every((c) => !c.signs && c.system === 'macOS' && c.since), true)
    const pages = await round(sql, ids); assert.equal(await seePage(sql, { k: pages[0].k, signs: raw[0] }, T + 1000), 'live'); assert.deepEqual(await choiceOf(sql, pages[0].number, T + 1000), { chosen: null, live: true })
    assert.equal(await seePage(sql, { k: pages[1].k, signs: raw[1] }, T + 21_000), 'live'); assert.equal(await seePage(sql, { k: pages[1].k, signs: raw[1], press: true }, T + 22_000), 'done'); assert.equal((await choiceOf(sql, pages[0].number, T + 22_000)).chosen, 'b', 'seen by any number of the round')
    for (const [i, p] of pages.entries()) if (i > 1) assert.equal(await seePage(sql, { k: p.k, signs: raw[i] }, T + i * 20_000 + 1000), 'live', 'the others are still written down'); assert.equal(await seePage(sql, { k: pages[2].k, signs: raw[2], press: true }, T + 90_000), 'other'); assert.equal(await mine(sql), 'b')
    const rows = await computersOf(sql, T + 90_000); assert.deepEqual([rows.length, rows[0].id, rows[0].mine, rows.every((c) => c.signs)], [ids.length, 'b', true, true], 'the chosen one stands first')
    // a new press of the phone is a new choice
    const [again] = await round(sql, ['c'], T + 5 * MIN); assert.equal(await seePage(sql, { k: again.k, signs: MAC, press: true }, T + 5 * MIN + 1000), 'done'); assert.equal(await mine(sql), 'c'); assert.equal(await seePage(sql, { k: pages[0].k, signs: WIN, press: true }, T + 6 * MIN), 'other', 'a tab of the round before'); assert.equal(await mine(sql), 'c')
  }
})
test('🔒 two buttons pressed at the same moment: one choice, and both pages are told the truth', async () => {
  const sql = sqlNew(); await keepList(sql, 'l-1', listOf('p1', 'a', 'b'), T); const [a, b] = await round(sql, ['a', 'b']), said = await Promise.all([seePage(sql, { k: a.k, signs: WIN, press: true }, T + 30_000), seePage(sql, { k: b.k, signs: MAC, press: true }, T + 30_000)]); assert.deepEqual([...said].sort(), ['done', 'other']); assert.equal(await mine(sql), said[0] === 'done' ? 'a' : 'b')
  const sql2 = sqlNew(), [c] = await round(sql2, ['a']); assert.deepEqual((await Promise.all([1, 2].map(() => seePage(sql2, { k: c.k, signs: WIN, press: true }, T + 1000)))).sort(), ['done', 'used'], 'a double tap')
})
test('🔒 a stranger, a used and an old secret: nothing is chosen, nothing is kept; the secret itself is nowhere in the base', async () => {
  const sql = sqlNew(), all = async () => JSON.stringify([await sql('SELECT * FROM tg_chrome_signs', []), await sql("SELECT * FROM tg_chrome_last WHERE what = 'mine'", [])]); await keepList(sql, 'l-1', listOf('p1', 'a'), T); await computersOf(sql, T)
  for (const k of [undefined, '', 'x', 'A'.repeat(32), "' OR 1=1 --", { a: 1 }]) assert.equal(await seePage(sql, { k, signs: WIN, press: true }, T), 'none'); assert.equal(await all(), '[[],[]]')
  const [old, good] = [(await round(sql, ['a']))[0], (await round(sql, ['a'], T + 9 * MIN))[0]]; assert.equal(await seePage(sql, { k: old.k, signs: WIN, press: true }, T + KEY_LIVES + 1), 'none'); assert.equal(await all(), '[[],[]]', 'ten minutes are over'); assert.deepEqual(await choiceOf(sql, old.number, T + KEY_LIVES + 1), { chosen: null, live: false })
  assert.equal(await seePage(sql, { k: good.k, signs: WIN, press: true }, T + 10 * MIN), 'done'); const kept = await all(); assert.equal(await seePage(sql, { k: good.k, signs: MAC, press: true }, T + 11 * MIN), 'used'); assert.equal(await seePage(sql, { k: good.k, signs: MAC }, T + 11 * MIN), 'used'); assert.equal(await all(), kept)
  const base = JSON.stringify(await sql('SELECT * FROM tg_chrome_keys', [])); for (const { k } of [old, good]) assert.equal(base.includes(k), false); await round(sql, ['a'], T + 40 * MIN); assert.equal((await sql('SELECT COUNT(*) AS n FROM tg_chrome_keys', []))[0].n, 1, 'old ones are swept away')
})
test('the phone waits by one held request: the press ends it at once, a press just before it is not lost, and with nobody left to press it answers without waiting', async () => {
  const sql = sqlNew(), now = Date.now(), [a] = await round(sql, ['a'], now), t = Date.now(), held = waitChoice(sql, a.number, 5000); setTimeout(() => void seePage(sql, { k: a.k, signs: WIN, press: true }), 60); assert.deepEqual([(await held).chosen, Date.now() - t < 2000], ['a', true]); assert.equal((await waitChoice(sql, a.number, 5000)).chosen, 'a')
  const [b] = await round(sql, ['b'], Date.now() + 5), t2 = Date.now(); assert.deepEqual(await waitChoice(sql, b.number, 80), { chosen: null, live: true }); assert.ok(Date.now() - t2 >= 70); const t3 = Date.now(); assert.deepEqual(await waitChoice(sql, 'n-nobody', 5000), { chosen: null, live: false }); assert.ok(Date.now() - t3 < 1000)
})
test('🔒 a new Claude account gives new numbers: the old choice goes on with the same signs, only when every one is known and exactly one matches; twins, one not known yet, the same account — the person chooses', async () => {
  const began = async () => { const sql = sqlNew(); await keepList(sql, 'l-1', listOf('p1', 'a', 'b'), T); const pages = await round(sql, ['a', 'b']); await seePage(sql, { k: pages[0].k, signs: MAC, press: true }, T + 1000); await seePage(sql, { k: pages[1].k, signs: WIN }, T + 21_000); return sql }
  const later = T + 30 * MIN, see = async (sql, ids, raws) => { const pages = await round(sql, ids, later); for (const [i, p] of pages.entries()) await seePage(sql, { k: p.k, signs: raws[i] }, later + i * 20_000 + 1) }
  let sql = await began(); await keepList(sql, 'l-2', listOf('p2', 'x', 'y'), later); await see(sql, ['x'], [MAC]); assert.equal(await mine(sql), 'a', 'y is not known yet: it may be the twin'); await see(sql, ['y'], [WIN]); assert.equal(await mine(sql), 'x')
  // a button pressed after that is the person's own word, and stands over it
  const [p] = await round(sql, ['y'], later + 2 * MIN); assert.equal(await seePage(sql, { k: p.k, signs: WIN, press: true }, later + 3 * MIN), 'done'); assert.equal(await mine(sql), 'y')
  // back under the first account: its numbers are known already, a list is enough
  await keepList(sql, 'l-3', listOf('p1', 'a', 'b'), later + 4 * MIN); await takeOldChoice(sql, later + 4 * MIN); assert.equal(await mine(sql), 'b')
  sql = await began(); await keepList(sql, 'l-2', listOf('p2', 'x', 'y'), later); await see(sql, ['x', 'y'], [MAC, MAC]); assert.equal(await mine(sql), 'a', 'twins'); sql = await began(); await keepList(sql, 'l-2', listOf('p1', 'x'), later); await see(sql, ['x'], [MAC]); assert.equal(await mine(sql), 'a', 'the same account: another Chrome of the same computer')
})
test('the signs are forgotten after ninety days without an opening, and each opening renews them', async () => {
  const sql = sqlNew(); await keepList(sql, 'l-1', listOf('p1', 'a', 'b'), T); const [a, b] = await round(sql, ['a', 'b']); await seePage(sql, { k: a.k, signs: WIN }, T); await seePage(sql, { k: b.k, signs: MAC }, T + 21_000); await keepFresh(sql, 'a', T + 60 * DAY)
  const known = async (at) => (await computersOf(sql, at)).filter((c) => c.signs).map((c) => c.id); assert.deepEqual(await known(T + 89 * DAY), ['a', 'b']); assert.deepEqual(await known(T + SIGNS_LIVE + MIN), ['a']); assert.deepEqual(await known(T + 60 * DAY + SIGNS_LIVE + MIN), [])
})
test('a list of before this part has neither systems nor a print: the computers stand with what is known, and nothing is taken for another', async () => {
  const sql = sqlNew(); await lastOf(sql); await sql("INSERT INTO tg_chrome_last VALUES ('list', 'l-0', 1, ?)", [JSON.stringify({ account: null, limit: null, chromes: ['a'] })]); await keepMine(sql, 'z'); await takeOldChoice(sql); assert.equal(await mine(sql), 'z'); const [c] = await computersOf(sql); assert.deepEqual([c, titleOf(c, 'ru'), lineOfComputer(c, 'ru', () => 'x')], [{ id: 'a', system: null, since: null, signs: null, mine: false }, 'Компьютер', 'подключён сейчас']); assert.equal((await rowOf(sql, 'list')).print, undefined)
})

const data = (code) => `data:text/javascript,${encodeURIComponent(code)}`, root = new URL('../../', import.meta.url), read = (f) => readFileSync(new URL(f.replaceAll('[', '%5B').replaceAll(']', '%5D'), root), 'utf8')
test('🔒 the door of the page: another site and a body that is no body are refused, a stranger hears «none» and not a word more', async () => {
  const js = ts.transpileModule(read('app/[lang]/(guestLayer)/chrome-page/api/computer/route.ts'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText.replace(/from "([^"]+)"/g, (_, f) => `from "${f === 'next/server' ? data('export class NextResponse extends Response { static json(b, i) { return new Response(JSON.stringify(b), { status: i?.status ?? 200, headers: i?.headers }) } }') : f.endsWith('chat/server') ? data('export const chatSql = (...a) => globalThis.V(...a)') : f.endsWith('admin-only') ? data('export const fromOwnPage = (r) => r.own !== false') : new URL(`./${f.split('/').at(-1)}`, import.meta.url).href}"`)
  const { POST } = await import(data(js)), sql = sqlNew(); globalThis.V = sql; await keepList(sql, 'l-1', listOf('p1', 'a')); await computersOf(sql); const [a] = await round(sql, ['a'], Date.now())
  const ask = async (b, more = {}) => { const t = typeof b === 'string' ? b : JSON.stringify(b), r = await POST({ headers: new Headers({ 'content-length': String(t.length) }), text: async () => t, ...more }); return [r.status, await r.json()] }
  assert.equal((await ask({ k: a.k }, { own: false }))[0], 403); for (const b of ['', '{', 'null', '[]', '7', {}]) assert.equal((await ask(b))[0], 400, String(b)); assert.equal((await ask({ k: 'x'.repeat(3000) }))[0], 413); assert.equal((await ask({ k: 'x'.repeat(3000) }, { headers: new Headers() }))[0], 400, 'a length that is not named is measured')
  assert.deepEqual(await ask({ k: 'A'.repeat(32), signs: WIN, press: true }), [200, { ok: true, state: 'none' }]); assert.deepEqual(await ask({ k: a.k, signs: WIN }), [200, { ok: true, state: 'live' }]); assert.deepEqual(await ask({ k: a.k, signs: WIN, press: 'yes' }), [200, { ok: true, state: 'live' }], 'only a press is a press'); assert.deepEqual(await ask({ k: a.k, signs: WIN, press: true }), [200, { ok: true, state: 'done' }])
})
test('🔒 one piece in every opening: the road, «Открыть браузер» and the show take the same choice by the same doors; no second list of computers stands anywhere', () => {
  const B = 'app/[lang]/(protectedLayer)/browser/_widgets/dynamic/', hosts = ['widget-dynamic-browser-connect/connect.client.tsx', 'widget-dynamic-browser-connect/show.client.tsx', 'widget-dynamic-browser-work/open.client.tsx']; for (const f of hosts) assert.match(read(B + f), /<ComputerPick\b/, f)
  const files = (dir) => readdirSync(new URL(`${dir}/`, root), { recursive: true }).map((f) => `${dir}/${f}`).filter((f) => /\.tsx?$|\.mjs$/.test(f) && !f.includes('.test.')), has = (re) => ['app', '_tools', 'components', 'lib/chrome'].flatMap(files).filter((f) => re.test(read(f))).sort()
  assert.deepEqual(has(/<ComputerList\b/), ['_tools/tool-computer-pick/client/computer-pick.client.tsx']); assert.deepEqual(has(/\?computers=1`/), ['lib/chrome/pick.client.ts']); assert.deepEqual(has(/\bopenIn\(/), ['lib/chrome/door.client.ts', 'lib/chrome/pick.client.ts'], 'nobody opens a page past the one rule'); assert.deepEqual(has(/chromes\??\.?\[0\]/), [], 'never the one that joined last')
})

// THE FIVE MENDINGS OF THE WALK OF 2 JANUARY 2027, one sample each. A screen is run as it is, over a small stand-in of the hooks of React: its keys are pressed, what it draws is read
const settle = (ms = 0) => new Promise((ok) => setTimeout(ok, ms)), deferred = () => { let end; const p = new Promise((ok) => { end = ok }); return { p, end } }
async function screen(file, name, props, real = {}) {
  const need = createRequire(import.meta.url), slots = [], effects = []; let at = 0, tree = null
  const slot = (make) => { const i = at++; if (!(i in slots)) slots[i] = make(); return i }
  const hooks = { useState: (v) => { const i = slot(() => (typeof v === 'function' ? v() : v)); return [slots[i], (n) => { slots[i] = typeof n === 'function' ? n(slots[i]) : n; draw() }] }, useRef: (v) => slots[slot(() => ({ current: v }))], useCallback: (f) => f, useMemo: (f) => f(), useId: () => 'id', useEffect: (f) => { const i = at++; if (!(i in slots)) { slots[i] = true; effects.push(f) } } }
  const load = (path) => { const m = { exports: {} }, other = new Proxy({}, { get: (_, k) => (k === '__esModule' ? true : k === 'cn' ? (...a) => a.filter(Boolean).join(' ') : k === 'put' ? (s, v) => s.replace(/\{(\w+)\}/g, (_h, x) => v[x]) : Object.assign(({ children, words }) => children ?? words ?? null, { part: k })) }); new Function('require', 'module', 'exports', ts.transpileModule(read(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText)((id) => (id === 'react' ? hooks : id.startsWith('react/') ? need(id) : real[id.split('/').at(-1)] ?? other), m, m.exports); return m.exports }
  const C = load(file)[name], draw = () => { at = 0; tree = C(props) }, walk = (e, see) => { if (Array.isArray(e)) for (const x of e) walk(x, see); else if (e && typeof e === 'object' && e.props) { see(e); walk(typeof e.type === 'function' && !e.type.part?.startsWith('Question') ? e.type(e.props) : e.props.children, see) } else if (typeof e === 'string' || typeof e === 'number') see(String(e)) }
  globalThis.document ??= { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} }; draw(); for (const f of effects.splice(0)) f()
  const all = () => { const out = []; walk(tree, (e) => out.push(e)); return out }
  return { text: () => all().filter((e) => typeof e === 'string').join(' '), keys: () => all().filter((e) => e.props?.['data-pick-key']).map((e) => e.props['data-pick-key']), press: (k) => all().find((e) => e.props?.['data-pick-key'] === k).props.onClick(), find: (see) => all().find((e) => typeof e === 'object' && see(e)) }
}
const wordsOf = (file, pick) => { const m = { exports: {} }; new Function('require', 'module', 'exports', ts.transpileModule(read(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(() => ({}), m, m.exports); return m.exports[pick]('ru') }
const PICK = '_tools/tool-computer-pick/', rowOfPick = (id) => ({ id, title: id, line: id, short: `компьютер ${id}`, known: true, mine: id === 'a' })
async function picker(doors, ids = ['a', 'b']) { const on = []; const s = await screen(`${PICK}client/computer-pick.client.tsx`, 'default', { lang: 'ru', words: wordsOf(`${PICK}types/computer-pick.i18n.ts`, 'computerPickWords'), doors: { computers: async () => ids.map(rowOfPick), where: async () => 'gone', wait: () => new Promise(() => {}), ...doors }, on: { done: (id) => on.push(`done ${id}`), none: () => on.push('none') } }); await settle(); return { ...s, on } }

test('🔒 1, the press leaves a trace: with the tap itself, before any answer, the question is away and the card says what was pressed; a break brings it back with its reason', async () => {
  const answer = deferred(), ask = { move: 1, question: { page: 'Q', local: null }, options: [], chosen: [] }, view = { id: 's', page: 'restaurant', tongue: 'ru', phase: 'asks', now: 0, until: 9e5, came: Date.now(), ask, act: null, broke: null, pressed: false, word: null }, sent = [], W = 'app/[lang]/(protectedLayer)/browser/_widgets/dynamic/widget-dynamic-browser-connect/'
  const s = await screen(`${W}show.client.tsx`, 'Show', { lang: 'ru', ui: wordsOf(`${W}show.i18n.ts`, 'showUi'), going: view, on: { chose() {}, turned() {} }, doors: {}, pick: {} }, { 'show.client': { pressShow: (_l, b) => { sent.push(b); return answer.p }, lookShow: async () => view, moving: (v) => v.phase === 'moving', leftOf: () => 1, endShow() {} }, 'clock-window.mjs': { theClock: () => ({ today: () => '2027-01-02' }) } })
  const q = () => s.find((e) => e.type?.part === 'Question'), box = () => s.find((e) => e.props?.['data-block'] === 'brshw5').props.className; assert.equal(box(), 'contents'); assert.doesNotMatch(s.text(), /Спасибо/)
  q().props.onAnswer({ do: 'pick', options: ['x'] }, 'Не курю'); assert.equal(box(), 'hidden'); assert.match(s.text(), /Спасибо, вы выбрали: Не курю.*Передаю ответ сайту…/); q().props.onAnswer({ do: 'pick', options: ['x'] }, 'Не курю'); assert.equal(sent.length, 1, 'a second press goes nowhere')
  answer.end({ lost: true }); await settle(5); assert.equal(box(), 'contents'); assert.deepEqual([q().props.view.word, q().props.quiet], ['silent', false]); assert.doesNotMatch(s.text(), /Спасибо/)
})
test('🔒 2, «Не вижу домик»: the hint with its picture and no second tab; only «Такой вкладки нет» leads to the other computers', async () => {
  const opens = [], s = await picker({ open: async (id) => { opens.push(id); return { ok: true, number: 'n-1', front: true } } }); s.press('one'); await settle(); assert.deepEqual(s.keys(), ['cannot']); s.press('cannot'); assert.match(s.text(), /Вкладка открылась рядом Она справа, последняя\. Нажмите на неё, и увидите домик\..*Новая вкладка.*Нажмите сюда/); assert.deepEqual(s.keys(), ['seen', 'no-tab'])
  s.press('seen'); assert.match(s.text(), /Нажмите кнопку на компьютере/); s.press('cannot'); s.press('no-tab'); await settle(); assert.match(s.text(), /Попробуем другой компьютер/); assert.deepEqual([opens, s.keys()], [['a'], ['one', 'all']])
})
test('🔒 3, the circle: the engine\'s early word ends the held call at once and comes to the phone as `tab`; an engine without it keeps the former way', async () => {
  const was = globalThis.fetch, env = { ARCHITECT_URL: 'http://127.0.0.1:9', SETTINGS_SECRET: 'k' }, { askOpen, askLook } = await import('./neighbour.mjs'), whole = { ok: true, state: 'done', answer: { opened: true, chrome: 'a', front: true } }; let items = [{ id: 'open', at: '2027-01-02T02:00:00Z' }]; const json = (b, status = 200) => new Response(JSON.stringify(b), { status })
  globalThis.fetch = async (url) => (String(url).includes('pair-key') ? json({ ok: true, to: 'e', port: 9, key: 'p' }) : String(url).includes('/jobs/') ? json({ ok: true, state: 'working', ...(items ? { items } : {}) }) : (await settle(1600), json(whole)))
  const num = `n-${'0'.repeat(8)}-0000-0000-0000-${'0'.repeat(12)}`, input = { chrome: 'a', url: 'https://x.example', press: 'p', lang: 'ru' }
  try { const t = Date.now(); assert.deepEqual(await askOpen(num, input, { me: 'kub97', env }), { state: 'working', tab: true }); assert.ok(Date.now() - t < 1500); items = null; assert.deepEqual(await askLook(num, { me: 'kub97', env }), { state: 'working' }); assert.equal((await askOpen(num, input, { me: 'kub97', env })).state, 'done') } finally { globalThis.fetch = was }
  const end = deferred(), s = await picker({ open: (_i, _r, tab) => { tab('n-1'); return end.p } }); s.press('one'); await settle(); assert.match(s.text(), /Нажмите кнопку на компьютере Вкладка «Нажмите сюда» уже открыта/, 'the phone is on already, and says nothing of «in front»'); end.end({ ok: true, number: 'n-1', front: true }); await settle(); assert.match(s.text(), /Нажмите кнопку на компьютере/)
})
test('🔒 the drawing of «Нажмите кнопку на компьютере» is a picture: a laptop, no ring round its key, and a tap on it lights the line for two seconds and asks nobody', async () => {
  const asked = [], s = await picker({ open: async () => { asked.push('open'); return { ok: true, number: 'n-1', front: true } } }); s.press('one'); await settle()
  assert.match(s.text(), /Вкладка «Нажмите сюда» уже открыта\. Если таких вкладок несколько, нужна та, где есть чёрная кнопка\..*Это картинка\. Нажимать надо на компьютере\./); const block = (n) => s.find((e) => e.props?.['data-block'] === n), line = () => block('pick-picture-line').props
  assert.equal(block('pick-laptop').props.role, 'img'); assert.equal(s.find((e) => /outline/.test(e.props?.className ?? '')), undefined, 'no ring'); assert.doesNotMatch(line().className, /text-primary/)
  block('pick-laptop').props.onClick(); assert.match(line().className, /text-primary/); assert.deepEqual([asked, s.keys(), s.on], [['open'], ['cannot'], []]); await settle(1200); block('pick-laptop').props.onClick(); await settle(1200); assert.match(line().className, /text-primary/, 'a second tap begins the two seconds anew'); await settle(900); assert.doesNotMatch(line().className, /text-primary/)
})
test('🔒 4, `front` is not true: said at once with the hint, and nothing is opened a second time', async () => {
  for (const front of [false, undefined]) { const opens = [], s = await picker({ open: async (id) => { opens.push(id); return { ok: true, number: 'n-1', front } } }); s.press('one'); await settle(); assert.match(s.text(), /Вкладка открыта, но не вышла вперёд Она справа, последняя\./); assert.deepEqual([opens, s.keys()], [['a'], ['seen', 'no-tab']]) }
})
test('🔒 5, «Открыть на всех» is led by the server: with no phone it goes to the last one; a phone that comes back finds it, and after a restart it says that it was broken off and turns no more', async () => {
  const opened = [], go = [deferred(), deferred(), deferred()], r = beginRound('r-5', ['a', 'b', 'c'], async (id, heard) => { opened.push(id); const i = opened.length - 1; if (!i) heard('n-a'); await go[i].p; return i === 1 ? { ok: false, error: 'page_failed', line: 'x' } : { ok: true, number: `n-${id}`, front: true } })
  assert.equal(beginRound('r-6', ['a'], async () => assert.fail()), r, 'one round at a time'); assert.deepEqual([(await seeRound('', 0, 50)).round, r.number, r.i], ['r-5', 'n-a', 1], 'found by a phone opened anew'); const held = seeRound('r-5', r.step, 5000); go[0].end(); assert.equal((await held).i, 2); go[1].end(); go[2].end(); await settle(5); assert.deepEqual([opened, r.ended, r.missed, r.number, r.stop], [['a', 'b', 'c'], true, 1, 'n-a', null]); assert.deepEqual([await seeRound('', 0, 50), await seeRound('r-4', 0, 50)], [null, null])
  const s = await picker({ where: async (round) => (round ? 'gone' : { ...r, ended: false }) }); await settle(5); assert.match(s.text(), /Открытие прервалось на полпути/); assert.ok(s.keys().includes('one')); const back = await picker({ where: async () => ({ ...r, missed: 0 }) }); await settle(5); assert.match(back.text(), /Нажмите кнопку на компьютере/)
})
