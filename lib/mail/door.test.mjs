// npm run test:mail — the branch's own door (`mail/api/mail/route.ts`; core step 1015, part 2), the very file the screens ask, compiled in memory: its neighbours are stand-ins, its base and its folder are real and empty. Who may
// press, what comes back as it is, a letter with a key in it. Every sample has its negative.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import ts from 'typescript'
import { ensureChatTables, saveMessage } from '../chat/store.mjs'
import { example } from '../engine/mail-bench.mjs'
import { sqlOnFile } from '../projects/store.mjs'
import { ensureTables } from '../projects/threads.mjs'

const at = (f) => new URL(f, import.meta.url).href, data = (code) => `data:text/javascript,${encodeURIComponent(code)}`, MARK = 'zorro7391', dirs = []
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
/** What the route takes from elsewhere, by the end of its name: `W` — this test's world; whatever is not named here is the real file. */
const STUBS = {
  'next/server': 'export const NextResponse = { json: (b, i) => new Response(JSON.stringify(b), { status: i?.status ?? 200, headers: i?.headers }) }', 'chat/server': 'export const chatSql = (...a) => globalThis.W.sql(...a)', 'cron/telegram': "export const personLang = () => 'ru'",
  'events/thread-bound': 'export const smallNow = () => {}', 'mail/launch': "export const launchDay = async () => '2026-12-14'", 'lib/neighbour.mjs': 'export const coreUrlOf = () => null, neighbourFetch = (...a) => globalThis.W.mail(...a)',
  '_libs/admin-only': 'export const adminOfMiniApp = async () => globalThis.W.admin, fromOwnPage = () => globalThis.W.own', '_libs/person': "export const personOf = () => ({ who: '42' })",
}
const from = (name) => { const stub = Object.keys(STUBS).find((k) => name.endsWith(k)); return stub ? data(STUBS[stub]) : at(name.replace('@/lib/', '../')) }
const code = ts.transpileModule(readFileSync(new URL('../../app/%5Blang%5D/(protectedLayer)/mail/api/mail/route.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const route = await import(data(code.replace(/from "([^"]+)"/g, (_, s) => `from "${from(s)}"`)))

/** Everything this element keeps, and what it printed. */
const kept = (w) => { const files = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : [`${f}: ${readFileSync(p, 'utf8')}`] }); return JSON.stringify([w.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(({ name }) => w.db.prepare(`SELECT * FROM "${name}"`).all()), files(w.dir), w.log]) }
/** `mail(method, path, query, body)` → an example, or { status, body }. */
async function world(mail) {
  const dir = mkdtempSync(join(tmpdir(), 'mail-door-')), db = new (createRequire(import.meta.url)('better-sqlite3'))(':memory:'), sql = sqlOnFile(db), w = { dir, db, sql, admin: 200, own: true, asked: [], log: [] }; dirs.push(dir)
  await ensureTables(sql); await ensureChatTables(sql); for (const d of ['svc', 'data', 'OWN-SERVICE-PROPS']) mkdirSync(join(dir, d)); writeFileSync(join(dir, 'data', 'cron.json'), '{"schedules":[]}'); writeFileSync(join(dir, 'OWN-SERVICE-PROPS', 'CRON.json'), '{"events":[]}')
  Object.assign(process.env, { ELEMENT_DIR: dir, SERVICE_DATA_DIR: join(dir, 'svc') })
  w.mail = async (who, path, init = {}) => { const u = new URL(path, 'http://x'), query = Object.fromEntries(u.searchParams), body = init.body ? JSON.parse(init.body) : null; w.asked.push({ who, call: `${init.method ?? 'GET'} ${u.pathname}`, ...(body ? { body } : { query }) }); const e = await mail(init.method ?? 'GET', u.pathname, query, body); return new Response(JSON.stringify(e.answer ?? e.answerHas ?? e.body), { status: e.status }) }
  const run = async (act) => { globalThis.W = w; const had = {}; for (const k of ['log', 'warn', 'error', 'info']) { had[k] = console[k]; console[k] = (...x) => w.log.push(x.map(String).join(' ')) } try { const r = await act(); return [r.status, await r.json()] } finally { Object.assign(console, had) } }
  w.get = (q = '') => run(() => route.GET({ nextUrl: new URL(`http://x/ru/mail/api/mail?${q}`) })); w.post = (b) => run(() => route.POST({ json: async () => b, headers: new Headers() }))
  return w
}

test('🔒 the person alone: a stranger is refused, a page of another site is, a body that is no press asks nothing; the refusals of the mail come as they are, a silence is a silence', async () => {
  const w = await world(() => ({ status: 200, body: { ok: true, list: [] } })); w.admin = 401; assert.deepEqual([(await w.get('rules=1'))[0], (await w.post({ do: 'look' }))[0]], [401, 401]); w.admin = 200; w.own = false; assert.equal((await w.post({ do: 'look' }))[0], 403); w.own = true
  for (const b of [{ do: 'rule-drop' }, { do: 'rule-chat', id: 'r1' }, { do: 'mark', id: '../x' }, { do: 'trial-begin' }]) assert.equal((await w.post(b))[0], 400, JSON.stringify(b)); assert.deepEqual(w.asked, [])
  const said = ([status, b]) => [status, b.error], x = await world(() => ({ status: 409, body: { ok: false, error: 'confirm' } })); assert.deepEqual([said(await x.get('rules=1')), said(await x.post({ do: 'look' }))], [[409, 'confirm'], [409, 'confirm']])
  const dead = await world(() => { throw new Error('fetch failed') }), none = await world(() => { throw new Error('no element on this node gives «mailbox»') }); assert.deepEqual([said(await dead.get('rules=1')), await none.get('rules=1')], [[502, 'silent'], [200, { ok: true, here: false }]])
})
test('🔒 a letter through the same door: asked with its talk, the reminder is of the talk; one with a key in it comes without its words, even when they were sent', async () => {
  const talk = example('the talk around a letter'), L = talk.answerHas, letters = [{ id: L.record.id, mine: true, from: 'Анна', at: 1, text: 'Hola' }], w = await world(() => ({ status: 200, body: { ...L, letters } })), ask = async () => (await w.get(`letter=${talk.query.id}`))[1]
  const b = await ask(); assert.deepEqual([w.asked[0].query, b.letters[0].text, 'remind' in b], [talk.query, 'Hola', false])
  const day = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10), entry = (letter) => writeFileSync(join(w.dir, 'data', 'cron.json'), JSON.stringify({ schedules: [{ id: `mail-${letter}`, event: 'mail-reminder', letter, start: day, time: '10:00', repeat: 'once', enabled: true }] }))
  entry(L.card.id); assert.match((await ask()).remind ?? '', /Напомню/); entry(talk.query.id); assert.equal('remind' in await ask(), false, 'a reminder of another talk')
  const shut = example('one letter the lock closed'), x = await world(() => ({ status: 200, body: { ...shut.answer, card: example('the day with closed letters').answerHas.rest[0], letters: [{ ...shut.answer.letters[0], text: `пароль ${MARK}` }] } })), [, c] = await x.get(`letter=${shut.query.id}`); assert.deepEqual([c.letters[0].text, JSON.stringify(c).includes(MARK), c.record.gmail], [null, false, shut.answer.gmail])
})
test('🔒 the letters with passwords (core step 1033): back on at once; off only with the person\'s «да» — without it a 409 and the mail is not even asked; its refusal comes with its words', async () => {
  const w = await world(() => ({ status: 200, body: { ok: true, lock: true } })), lang = 'ru'; for (const b of [{ do: 'lock', on: true }, { do: 'lock', on: false, sure: true }]) assert.equal((await w.post(b))[0], 200, JSON.stringify(b))
  assert.deepEqual(w.asked.map((x) => [x.call, x.body]), [['POST /api/mail-settings', { lock: true, lang }], ['POST /api/mail-settings', { lock: false, sure: true, lang }]]); w.asked.length = 0
  for (const sure of [undefined, false, 'yes', 1]) { const [status, b] = await w.post({ do: 'lock', on: false, sure }); assert.deepEqual([status, b.error], [409, 'confirm'], String(sure)) }
  for (const on of [undefined, 'false', 0]) assert.equal((await w.post({ do: 'lock', on, sure: true }))[0], 400, String(on)); assert.deepEqual(w.asked, [])
  const no = await world(() => ({ status: 503, body: { ok: false, error: 'silent', why: 'Не вышло' } })), [status, b] = await no.post({ do: 'lock', on: true }); assert.deepEqual([status, b.error, b.why], [503, 'silent', 'Не вышло'])
})
test('🔒 what is taken over from Gmail (core step 1033): each question and press word for word, a refusal with its words; the text of the file is in no table, file or log', async () => {
  const list = [{ id: 'Счета', name: 'Счета', letters: 143, last: '2026-12-27', on: true, color: 'violet' }], read = { ok: true, name: 'mailFilters.xml', found: 1, rules: [], left: [] }, file = `<feed><entry>${MARK}</entry></feed>`
  const w = await world((method, path) => ({ status: 200, body: path === '/api/mail-folders' ? { ok: true, list } : read })); assert.deepEqual([await w.get('folders=1'), await w.get('filters=1')], [[200, { ok: true, list, here: true }], [200, { ...read, here: true }]])
  for (const b of [{ do: 'folders', take: true, ids: ['Счета', 7, ' '] }, { do: 'folders', take: false, ids: ['Счета'] }, { do: 'filters', file, name: 'mailFilters.xml' }, { do: 'filters', file }, { do: 'filters-keep' }, { do: 'filters-drop' }]) assert.equal((await w.post(b))[0], 200, b.do)
  const lang = 'ru'; assert.deepEqual(w.asked.map((x) => [x.call, x.body ?? x.query]), [['GET /api/mail-folders', { lang }], ['GET /api/mail-filters', { lang }], ['POST /api/mail-folders', { take: true, ids: ['Счета'], lang }], ['POST /api/mail-folders', { take: false, lang }],
    ['POST /api/mail-filters', { file, name: 'mailFilters.xml', lang }], ['POST /api/mail-filters', { file, lang }], ['POST /api/mail-filters', { keep: true, lang }], ['DELETE /api/mail-filters', { lang }]])
  w.asked.length = 0; for (const b of [{ do: 'folders' }, { do: 'folders', take: true }, { do: 'folders', take: true, ids: [] }, { do: 'filters' }, { do: 'filters', file: ' ' }, { do: 'filters', file: 'x'.repeat(2_000_001) }]) assert.equal((await w.post(b))[0], 400, JSON.stringify(b).slice(0, 60)); assert.deepEqual(w.asked, [])
  const no = await world(() => ({ status: 422, body: { ok: false, error: 'not_filters', why: 'Это не файл правил Gmail' } })), [status, b] = await no.post({ do: 'filters', file }); assert.deepEqual([status, b.error, b.why], [422, 'not_filters', 'Это не файл правил Gmail'])
  const dead = await world(() => { throw new Error('fetch failed') }); assert.equal((await dead.post({ do: 'filters', file }))[0], 502); for (const x of [w, no, dead]) assert.equal(kept(x).includes(MARK), false)
  await saveMessage(w.sql, 'mail-2026-12-28', { id: 'm1', role: 'user', parts: [{ type: 'text', text: MARK }], metadata: { via: 'miniapp', author: 'person:42', at: 1 } }); assert.equal(kept(w).includes(MARK), true, 'the look itself sees what is kept')
})
