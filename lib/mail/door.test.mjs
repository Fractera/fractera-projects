// npm run test:mail — the branch's own door (`mail/api/mail/route.ts`; core step 1015, part 2), the very file the screens ask, compiled in memory: its neighbours are stand-ins, its base and its folder are real and empty. The eight examples of
// the trial, who may press, a letter with a key in it — and that nothing of the trial stays in any table, file or log. Every sample has its negative.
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
const one = (name) => world(() => example(name))

test('🔒 the trial by the contract, each question and each press word for word: offered, begun, running, ready, a press, the press taken back, the end, a box that reads already', async () => {
  const row = (r) => [r.id, r.part, r.kind, r.from, r.subject, r.line, r.whyText, r.wrong === true]
  for (const name of ['the trial is offered', 'the trial runs', 'the trial is ready']) {
    const e = example(name), w = await one(name), [status, b] = await w.get('trial=1'); assert.deepEqual([status, w.asked], [200, [{ who: 'provides:mailbox', call: e.call, query: e.query }]], name)
    for (const k of ['state', 'total', 'done', 'trouble', 'until', 'counts', 'answered', 'next']) assert.deepEqual(b[k], e.answer[k], `${name}: ${k}`); assert.deepEqual(b.list.map(row), e.answer.list.map(row), name)
  }
  const letter = 'k7m2qa-1850001000000000206'
  for (const [name, press] of [['the trial begins', { do: 'trial-begin' }], ['a dropped letter was important', { do: 'trial-wrong', letter, wrong: true }], ['the press is taken back', { do: 'trial-wrong', letter, wrong: null }], ['the trial ends', { do: 'trial-end' }], ['a trial on a box that works', { do: 'trial-begin' }]]) {
    const e = example(name), w = await one(name), [status, b] = await w.post(press); assert.deepEqual([status, w.asked], [e.status, [{ who: 'provides:mailbox', call: e.call, body: e.body }]], name)
    for (const [k, v] of Object.entries(e.answer ?? e.answerHas)) if (k !== 'hold') assert.deepEqual(b[k], k === 'wrong' ? v === true : v, `${name}: ${k}`)
  }
  // the pages: the mail's own mark goes back as it came, nothing else does
  const e = example('the trial is ready'), p = await world(() => ({ status: 200, body: { ...e.answer, next: 'p2' } })); assert.equal((await p.get('trial=1'))[1].next, 'p2'); await p.get('trial=1&cursor=p2'); await p.get('trial=1&cursor=../x'); assert.deepEqual(p.asked.map((a) => a.query.cursor), [undefined, 'p2', undefined])
})
test('🔒 the person alone: a stranger is refused, a page of another site is, a body that is no press asks nothing; the refusals of the mail come as they are, a silence is a silence', async () => {
  const w = await one('the trial begins'); w.admin = 401; assert.deepEqual([(await w.get('trial=1'))[0], (await w.post({ do: 'trial-begin' }))[0]], [401, 401]); w.admin = 200; w.own = false; assert.equal((await w.post({ do: 'trial-end' }))[0], 403); w.own = true
  for (const b of [{ do: 'trial-wrong' }, { do: 'trial-wrong', letter: 'x', wrong: true }, { do: 'trial-wrong', letter: 'k7m2qa-1', wrong: false }, { do: 'trial-wrong', letter: 'k7m2qa-1' }, { do: 'trial-stop' }]) assert.equal((await w.post(b))[0], 400, JSON.stringify(b)); assert.deepEqual(w.asked, [])
  const said = ([status, b]) => [status, b.error]
  for (const [status, error] of [[404, 'no_trial'], [409, 'not_ready'], [409, 'no_hold']]) { const x = await world(() => ({ status, body: { ok: false, error } })); assert.deepEqual([said(await x.get('trial=1')), said(await x.post({ do: 'trial-end' }))], [[status, error], [status, error]]) }
  const dead = await world(() => { throw new Error('fetch failed') }), none = await world(() => { throw new Error('no element on this node gives «mailbox»') }), odd = await world(() => ({ status: 200, body: { ok: true, state: 'dreaming' } }))
  assert.deepEqual([said(await dead.get('trial=1')), await none.get('trial=1'), said(await odd.get('trial=1'))], [[502, 'silent'], [200, { ok: true, here: false }], [502, 'silent']])
})
test('🔒 the trial leaves no trace: a word that stands in its rows alone is in no table, no file and no log after the whole way, a silence and a refusal in the middle; a word that is kept is found — the negative', async () => {
  const ready = example('the trial is ready').answer, marked = { ...ready, list: ready.list.map((r) => ({ ...r, from: `${MARK} ${r.from}`, address: `${MARK}@x.example`, subject: `${MARK} subject`, line: `${MARK} line`, whyText: `${MARK} why` })) }; let state = 'waiting', dead = false
  const w = await world((method, _p, _q, b) => {
    if (dead) throw new Error(`${MARK} fetch failed`)
    if (method === 'GET') return { status: 200, body: state === 'ready' ? marked : { ok: true, state, total: 9, done: 4, list: [], next: null } }
    if (b.begin) state = 'ready'; if (b.end) state = 'ended'
    return { status: 200, body: b.letter ? { ok: true, letter: b.letter, wrong: b.wrong, counts: ready.counts, line: MARK } : { ok: true, state: state === 'ended' ? 'ended' : 'running', total: null, done: 0 } }
  })
  // looked for after every single step: what is kept for a moment is kept
  const step = async (act) => { const r = await act; assert.equal(kept(w).includes(MARK), false); return r }
  await step(w.get('trial=1')); await step(w.post({ do: 'trial-begin' })); const [, seen] = await step(w.get('trial=1')); assert.ok(JSON.stringify(seen).includes(MARK), 'the person does see it'); assert.equal(seen.list.find((r) => r.kind === 'access').subject, null, 'but never the subject of a closed letter')
  const id = seen.list.at(-1).id, [, pressed] = await step(w.post({ do: 'trial-wrong', letter: id, wrong: true })); assert.equal(JSON.stringify(pressed).includes(MARK), false); await step(w.post({ do: 'trial-wrong', letter: id, wrong: null })); dead = true; await step(w.get('trial=1')); await step(w.post({ do: 'trial-end' })); dead = false; await step(w.post({ do: 'trial-end' })); assert.deepEqual((await step(w.get('trial=1')))[1].list, [])
  await saveMessage(w.sql, 'mail-2026-12-28', { role: 'assistant', parts: [{ type: 'text', text: seen.list[0].line }], metadata: { via: 'miniapp', author: 'agent', at: 1 } }); assert.ok(kept(w).includes(MARK))
})
test('🔒 a letter through the same door: asked with its talk, the reminder is of the talk; one with a key in it comes without its words, even when they were sent', async () => {
  const talk = example('the talk around a letter'), L = talk.answerHas, letters = [{ id: L.record.id, mine: true, from: 'Анна', at: 1, text: 'Hola' }], w = await world(() => ({ status: 200, body: { ...L, letters } })), ask = async () => (await w.get(`letter=${talk.query.id}`))[1]
  const b = await ask(); assert.deepEqual([w.asked[0].query, b.letters[0].text, 'remind' in b], [talk.query, 'Hola', false])
  const day = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10), entry = (letter) => writeFileSync(join(w.dir, 'data', 'cron.json'), JSON.stringify({ schedules: [{ id: `mail-${letter}`, event: 'mail-reminder', letter, start: day, time: '10:00', repeat: 'once', enabled: true }] }))
  entry(L.card.id); assert.match((await ask()).remind ?? '', /Напомню/); entry(talk.query.id); assert.equal('remind' in await ask(), false, 'a reminder of another talk')
  const shut = example('one letter the lock closed'), x = await world(() => ({ status: 200, body: { ...shut.answer, card: example('the day with closed letters').answerHas.rest[0], letters: [{ ...shut.answer.letters[0], text: `пароль ${MARK}` }] } })), [, c] = await x.get(`letter=${shut.query.id}`); assert.deepEqual([c.letters[0].text, JSON.stringify(c).includes(MARK), c.record.gmail], [null, false, shut.answer.gmail])
})
