// THE WORLD THE TESTS OF THE SHOW LIVE IN (core step 1043, parts V-2 and W2): the very doors the screens ask, compiled in memory, a stand-in of the core and of the tools `chrome/list`, `chrome/show`, `chrome/sites` (`show.stand.mjs`). No Chrome, no model, no call of a live tool; the site never loads it.
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { after } from 'node:test'
import ts from 'typescript'
import { sqlOnFile } from '../projects/store.mjs'
import { computersOf } from './computers.mjs'
import { newNumber } from './neighbour.mjs'
import { seeShow } from './show.mjs'
import { engine } from './show.stand.mjs'
import { keepList, keepMine } from './store.mjs'

const PAIR_KEY = 'pair-key-5512'
export const A = 'c-1', rest = (ms) => new Promise((ok) => setTimeout(ok, ms))
export const no = (why, code = 'not_allowed', more = {}) => ({ status: 409, refusal: { code, why, ...more } })

const server = createServer(async (req, res) => {
  const w = globalThis.W, u = new URL(req.url, 'http://x'), out = (status, b) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(b)) }
  let raw = ''; for await (const c of req) raw += c
  const body = raw ? JSON.parse(raw) : null; w.asked.push({ call: u.pathname.split('/').slice(-2).join('/'), body })
  if (u.pathname === '/api/node/pair-key') return out(200, { ok: true, to: 'e7xco', port: server.address().port, key: PAIR_KEY })
  if (u.pathname === '/api/node/press') return w.unsigned ? out(403, { ok: false, reason: w.unsigned }) : out(200, { ok: true, token: `press:${body.what ?? 'plain'}` })
  if (u.pathname === '/api/agents/decide') return w.decide ? out(200, { ok: true, decision: w.decide }) : out(400, { ok: false, reason: 'pack' })
  if (req.headers['x-node-key'] !== PAIR_KEY) return out(401, { ok: false })
  if (u.pathname === '/.well-known/agent-card.json') return out(200, { skills: [{ id: 'tool:chrome/open' }, ...(w.old ? [] : [{ id: 'tool:chrome/show' }])] })
  const m = /^\/api\/callers\/kub97\/(?:tools\/chrome\/(list|show|sites)|jobs\/([\w-]+))$/.exec(u.pathname)
  if (!m) return out(404, { ok: false, refusal: { code: 'no_tool' } })
  const number = m[2] ?? body.number, r = m[2] ? await w.job(number) : m[1] === 'list' ? w.list() : m[1] === 'sites' ? w.permits(body.input) : await w.show(body.input, number)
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

const data = (code) => `data:text/javascript,${encodeURIComponent(code)}`; export const BRANCH = '../../app/%5Blang%5D/(protectedLayer)/browser/'
const compiled = (file) => data(ts.transpileModule(readFileSync(new URL(BRANCH + file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText.replace(/from "([^"]+)"/g, (_, s) => `from "${from(s)}"`))
const STUBS = {
  'next/server': 'export class NextResponse extends Response { static json(b, i) { return new Response(JSON.stringify(b), { status: i?.status ?? 200, headers: i?.headers }) } }', 'chat/server': 'export const chatSql = (...a) => globalThis.W.sql(...a)', 'browser/neighbour': 'export const browserState = async () => ({ here: false })',
  'lib/own-id': "export const ownId = () => 'kub97'", '_libs/admin-only': 'export const adminOfMiniApp = async () => globalThis.W.admin, fromOwnPage = () => globalThis.W.own', 'own-site': "export const ownSiteUrl = () => 'https://hq.example.com'", '_libs/link': 'export const writeTo = async () => true', 'remind.mjs': 'export const remindOfRoad = async () => true', 'cron/pen.mjs': "export const elementDirOf = () => ''", 'clock.mjs': "export const zoneHere = () => ({ from: 'person' }), dayOf = () => globalThis.W.today", 'clock-asked.mjs': 'export const sureZone = () => globalThis.W.zone',
  'projects/telegram.mjs': "export const linkLang = () => 'ru', sendWithButtons = async (_, m) => (globalThis.W.bot.push(m), { ok: true })", 'lib/node-key': "export const nodeOnly = (k) => k === 'own-key'", 'projects/threads.mjs': 'export const getNode = async (_, id) => globalThis.W.matters[id] ?? null',
  'events/thread-bound': 'export const siteEnded = async (s) => globalThis.W.over?.(s), siteStandsNow = async (s) => globalThis.W.stands?.(s) ?? null', 'cron/telegram': 'export const personTongue = () => globalThis.W.tongue',
}
const from = (name) => { const stub = Object.keys(STUBS).find((k) => name.endsWith(k)); return stub ? data(STUBS[stub]) : name.endsWith('/press') ? compiled('_libs/press.ts') : name.endsWith('_libs/io') ? compiled('_libs/io.ts') : new URL(name.replace('@/lib/', '../'), import.meta.url).href }
const route = await import(compiled('api/show/route.ts')), chromeRoute = await import(compiled('api/chrome/route.ts')), sitesRoute = await import(compiled('api/sites/route.ts')), wishRoute = await import(compiled('api/wish/route.ts'))

/** A world: one Chrome chosen, seen `age` ms ago; `story` — of the stand-in engine. */
export async function world({ age = 1000, story = {}, ...more } = {}) {
  const e = engine(story), w = { asked: [], sites: [], jobs: new Map(), admin: 200, own: true, bot: [], matters: {}, zone: 'Europe/Madrid', today: '2027-01-02', tongue: 'ru', site: () => 200, list: () => ({ answer: { account: 'a7…43@gmail.com', chromes: [{ id: A }] } }), show: (i) => e.act(i), permits: (i) => e.sites(i), job: (n) => w.jobs.get(n) ?? no('x', 'no_number'), sql: sqlOnFile(new (createRequire(import.meta.url)('better-sqlite3'))(':memory:')), engine: e, ...more }; globalThis.W = w
  await keepList(w.sql, newNumber('l'), w.list().answer, Date.now() - age); await keepMine(w.sql, A); await computersOf(w.sql)
  const ctx = { params: Promise.resolve({ lang: 'ru' }) }, read = async (r) => { const t = await r.text(); return [r.status, t ? JSON.parse(t) : null] }
  w.id = randomUUID(); w.post = async (b) => read(await route.POST({ json: async () => ({ id: w.id, initData: 'launch', ...b }), headers: new Headers() }, ctx)); w.get = async (q = '') => read(await route.GET({ nextUrl: new URL(`http://x/?${q}`) }))
  w.open = async (page = 'barbershop') => (await w.post({ do: 'open', page }))[1].show
  w.answer = async (s, b = byRule(s.ask)) => (await w.post({ move: s.ask.move, ...b }))[1].show
  w.chrome = async (b) => read(await chromeRoute.POST({ json: async () => ({ initData: 'launch', ...b }), headers: new Headers() }, ctx))
  w.turn = async (b) => read(await sitesRoute.POST({ json: async () => ({ initData: 'launch', ...b }), headers: new Headers() }, ctx)); w.switches = async () => read(await sitesRoute.GET({}, ctx))
  w.wish = async (b, key = 'own-key') => read(await wishRoute.POST({ json: async () => b, headers: new Headers(key ? { 'x-node-key': key } : {}) }, ctx))
  w.shows = () => w.asked.filter((x) => x.call === 'chrome/show').map((x) => x.body); w.acts = (kind) => w.shows().filter((x) => x.input.do === kind).length
  w.io = { sql: w.sql, me: 'kub97', every: 5, sign: async (_, what) => ({ token: `press:${what ?? 'plain'}` }), off: async () => false }
  /** to the question that answers `is`, each one before it answered by the rule */
  w.to = async (is) => { let s = await w.open(); while (s.ask && !is(s.ask)) s = await w.answer(s); return s }
  w.over = async () => { let at = null; for (let n = 0; n < 400; n++) { const s = await seeShow(w.io, 2000, at); at = s?.turn ?? null; if (s) w.id = s.id; if (!s || !['opening', 'moving'].includes(s.phase)) return s } throw new Error('it never ends') }
  return w
}
/** An answer to any question, by what stands in it and by nothing else. */
export const byRule = (a) => (a.options.length ? { do: 'pick', options: a.kind === 'many' ? a.options.map((o) => o.name) : [a.options.at(-1).name] } : a.field ? { do: 'type', value: a.account ? 'account' : TYPED[a.field.type] } : a.go ? { do: 'press' } : { do: 'skip' })
export const TYPED = { text: 'some words', number: '12.5', day: '2027-01-15', time: '18:30', mail: 'some.one@example.org' }
