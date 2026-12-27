// The bench of the acts (core step 1024), no samples of its own: shared by `acts-hand.test.mjs` and `acts-ask.test.mjs`. A real SQLite, a real calendar file, the very door of the planner's chat, a head that answers by the script, a false Telegram.
import assert from 'node:assert/strict'
import fs, { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire, syncBuiltinESMExports } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after } from 'node:test'
import { readSchedule, saveSchedule } from '../cron/pen.mjs'
import { sqlOnFile } from '../projects/store.mjs'
import { ensureTables } from '../projects/threads.mjs'
import { seenNow } from './desk.mjs'
import { press, write } from './desk-door.mjs'
import { inMatter, takeIn } from './events.mjs'
import { ASIDES } from './hand.mjs'
import { liveIo } from './live.mjs'
import { work } from './loop.mjs'

const Database = createRequire(import.meta.url)('better-sqlite3'), ROOT = process.cwd()
const dirs = []
export const day = (d, h, mi = 0) => new Date(2031, 5, d, h, mi), D = (d) => `2031-06-${String(d).padStart(2, '0')}`
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
export class PowerOff extends Error {}
export const [SHARD, OF] = (process.argv[2] ?? process.env.SHARD ?? '1/1').split('/').map(Number)
/** What is called before the calendar is written: the power may go off there too. */
let calendarWrite = null
export const onCalendar = (f) => { calendarWrite = f }
const rename = fs.renameSync
fs.renameSync = (from, to) => { if (String(to).endsWith('cron.json')) calendarWrite?.(); return rename(from, to) }
syncBuiltinESMExports()
after(() => { fs.renameSync = rename; syncBuiltinESMExports() })

export const ev = (title, more = {}) => ({ title, what: 'desk', day: D(9), minutes: 30, ...more })
/** What stands in the plan before the words: said whole, so nothing is asked. */
const SEEDS = {
  bbq: ['Барбекю', [ev('Барбекю', { at: '18:00', what: 'desk' })]], call: ['Созвон с Петром', [ev('Созвон с Петром', { at: '12:00', minutes: 30 })]], lesson: ['Мастер-класс', [ev('Мастер-класс', { at: '15:00' })]],
  shop: ['Продукты', [ev('Купить мясо', { at: '16:00', minutes: 30 }), ev('Купить овощи', { at: '17:00', minutes: 30 })]], trip: ['Отпуск', [ev('Билеты', { at: '14:00', minutes: 30 }), ev('Отель', { day: D(11), at: '10:00', minutes: 30 })]],
  car: ['Помыть машину', [ev('Помыть машину', { day: null })]], late: ['Созвон с банком', [ev('Созвон с банком', { day: D(10), at: '13:00', minutes: 30 })]],
}
export async function world(seeds = [], { now = day(9, 9) } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'acts-hand-')), data = join(dir, 'svc')
  dirs.push(dir)
  mkdirSync(join(dir, 'OWN-SERVICE-PROPS'), { recursive: true }); mkdirSync(join(data, 'channel', 'telegram'), { recursive: true })
  writeFileSync(join(dir, 'OWN-SERVICE-PROPS', 'CRON.json'), JSON.stringify({ events: ['node-notice', 'agent-task'].map((id) => ({ id })) }))
  writeFileSync(join(data, 'domain.json'), JSON.stringify({ url: 'https://hq.example.com' }))
  writeFileSync(join(data, 'channel', 'telegram', '.env'), 'TELEGRAM_BOT_TOKEN=test\n')
  writeFileSync(join(data, 'channel', 'telegram', 'access.json'), JSON.stringify({ allowFrom: ['77'] }))
  writeFileSync(join(data, 'channel', 'telegram', 'person.json'), JSON.stringify({ lang: 'ru' }))
  saveSchedule(dir, { repeatsPaused: false, schedules: [] })
  const plain = sqlOnFile(new Database(':memory:')), env = { SERVICE_DATA_DIR: data, NEXT_PUBLIC_SUPPORTED_LANGUAGES: 'ru,en' }, w = { dir, env, plain, writes: 0, off: [], inputs: [], sent: [], now, n: 100, runs: [], forms: {} }
  await ensureTables(plain)
  w.tick = () => { if (w.off.includes(++w.writes)) throw new PowerOff('the power is off') }
  w.sql = async (text, params) => { if (!/^\s*(select|with|pragma|create)\b/i.test(text)) w.tick(); return plain(text, params) }
  const fetchImpl = async (url, init) => { w.sent.push([String(url).split('/').pop(), init.body]); return new Response(JSON.stringify({ ok: true, result: { message_id: ++w.n } })) }
  const count = async (q) => { if (w.day) return w.day(q); const me = q.matters.find((m) => m.id === q.ask), t = Date.parse(me?.from); return me ? { ok: true, asked: { fits: true, free: [{ from: new Date(t + 1_800_000).toISOString() }] }, thread: [], pairs: [] } : { ok: true, proposals: [], thread: [] } }
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  w.at = { sql: w.sql, dir, env, lang: 'ru', zone, day: count }
  // a form that is a function reads the numbers of its own input, as the head does
  const head = async (p, input) => { if (p === 'people') return { ok: true, decision: { people: [] } }; w.inputs.push(input); const t = /the person said: «([^]*)»$/.exec(input)[1], f = w.forms[t]; assert.ok(f, `no form for «${t}»`); return { ok: true, decision: structuredClone(typeof f === 'function' ? f((name) => numberOf(input, name)) : f) } }
  w.io = { ...liveIo({ sql: w.sql, dir, root: ROOT, env, lang: 'ru', fetchImpl, clock: () => w.now, find: async () => ({ ok: false, reason: 'not-found' }), day: count, think: head }), run: async (file, text) => { w.runs.push([file.id, text]); return { ok: true } }, tools: undefined, say: async () => ({ ok: true }) }
  w.turn = () => work(w.sql, dir, w.io, { live: true })
  w.door = () => ({ ...w.at, person: { who: '77', alone: true }, now: w.now, fetchImpl })
  w.later = (min = 1) => { w.now = new Date(w.now.getTime() + min * 60_000) }
  w.put = async (text, more = {}) => { w.later(); return write(w.door(), { text, ...more }) }
  /** Words with the head's answer to them: acts, or a whole form. */
  w.say = async (text, form, more = {}) => { if (form) w.forms[text] = Array.isArray(form) || typeof form === 'function' ? (n) => { const a = typeof form === 'function' ? form(n) : form; return Array.isArray(a) ? { events: [], finish: false, acts: a } : a } : form; const r = await w.put(text, more); await w.turn(); return r }
  w.files = async () => plain('SELECT * FROM tg_nodes ORDER BY rowid', [])
  w.file = async (title) => (await plain('SELECT * FROM tg_nodes WHERE title = ?', [title]))[0]
  w.events = async (title) => plain('SELECT e.* FROM tg_events e JOIN tg_nodes n ON n.id = e.matter WHERE n.title = ? ORDER BY e.rowid', [title])
  w.hours = () => readSchedule(dir).schedules.filter((s) => s.enabled !== false && !s.check && !s.ask).map((s) => [s.name, s.start, s.time]).sort()
  w.lines = async () => { const l = (await plain("SELECT * FROM chat_messages WHERE chat_id LIKE 'day-%' ORDER BY at, rowid", [])); for (const m of l) assert.doesNotMatch(m.text, /undefined|null|NaN|\[object/, `a broken word in «${m.text}»`); return l }
  w.last = async () => (await w.lines()).at(-1).text
  w.acted = async () => (await plain("SELECT * FROM tg_questions WHERE kind = 'acted' ORDER BY rowid", [])).map((q) => ({ ...q, about: JSON.parse(q.about) }))
  w.key = async (n = 0) => { const q = (await w.acted()).filter((x) => x.live).at(-1 - n); const r = await press(w.door(), { question: q.id, v: 'b:0' }); await w.turn(); return r }
  /** The questions about acts that stand open, and one press of a key by its name. */
  w.asks = async (state = 'open') => (await plain(`SELECT * FROM tg_questions WHERE kind IN (${ASIDES}) AND state = '${state}' ORDER BY rowid`, [])).map((q) => ({ ...q, about: JSON.parse(q.about), buttons: JSON.parse(q.buttons) }))
  w.press = async (label, q = null) => { const of = q ?? (await w.asks()).at(-1), n = of.buttons.findIndex(([, l]) => l === label); assert.ok(n >= 0, `no key «${label}» under «${of.text}»: ${of.buttons.map(([, l]) => l).join(', ')}`); w.later(); const r = await press(w.door(), { question: of.id, v: `b:${n}` }); await w.turn(); return r }
  /** Everything an act may touch, without its own records and its own rows. */
  w.stands = async (title = null) => {
    const files = (await w.files()).filter((f) => !title || f.title === title), ids = new Set(files.map((f) => f.id)), of = (list, k = 'matter') => list.filter((r) => ids.has(r[k]))
    return JSON.stringify({ files: files.map((f) => [f.title, f.state, f.next_step, f.next_entry]), events: of(await plain('SELECT * FROM tg_events ORDER BY rowid', [])).map((e) => [e.id, e.title, e.state, e.day, e.entry, e.ended_at, e.lead, e.mode]),
      rows: of(await plain('SELECT r.* FROM tg_thread_events r JOIN tg_events e ON e.id = r.id ORDER BY r.rowid', []), 'thread').map((r) => [r.id, r.kind, r.status, r.entry]), calendar: readSchedule(dir).schedules.filter((s) => ids.has(s.thread)).sort((a, b) => (a.id < b.id ? -1 : 1)),
      questions: of(await plain(`SELECT * FROM tg_questions WHERE kind NOT IN ('acted', 'card', ${ASIDES}) AND state = 'open' ORDER BY rowid`, [])).map((q) => [q.kind, q.text]) }, null, 1)
  }
  seenNow(env, now)
  for (const k of seeds) { const [title, events] = SEEDS[k]; await w.say(`Запланируй: ${title}, на 30 минут`, { title, project: 'food/shopping', events, finish: false })
    if (!events[0].day) await w.say('Пока не решил, потом скажу', { events: [], finish: false, later: true })
    assert.equal((await plain("SELECT id FROM tg_questions WHERE state = 'open'", [])).length, 0, `«${title}» asks nothing`) }
  return w
}
/** The number the head's list gives to a matter or to one of its events. */
export const numberOf = (input, name) => { const m = [...input.matchAll(/(?:^|; |\n)(\d+[a-z]?)\.? «([^»]+)»/g)].find((x) => x[2] === name); assert.ok(m, `«${name}» is not in the list of\n${input}`); return m[1] }
export const act = (kind, more = {}) => ({ do: kind, ...more })

export const states = async (w) => Object.fromEntries((await w.files()).map((f) => [f.title, f.state]))
export const close = (...names) => (n) => [act('close', { which: names.map(n) })], move = (name, to) => (n) => [act('move', { which: [n(name)], ...to })]
/** The next fact of a matter reads its records in: a planned row left behind would come alive or end something. */
export const readIn = (w, id) => inMatter(w.sql, w.dir, { kind: 'x', matter: id, now: w.now }, async (h, file) => { await takeIn(h, [file]); return {} })
export const hour = (w, name) => w.hours().find(([t]) => t === name)
