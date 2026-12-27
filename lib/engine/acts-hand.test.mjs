// Samples of the acts in the hand (core step 1024; npm run test:acts-hand): a real SQLite, a real calendar file, a head that answers by the script, a false Telegram. Matters are closed, moved, shown and taken back by
// words and by the key, through the very door of the planner's chat; the power goes off at every write. The negative stands beside each: what must not be touched is compared whole.   `1/4` as its argument — a fourth of the stops.
import assert from 'node:assert/strict'
import fs, { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire, syncBuiltinESMExports } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { saveMessage } from '../chat/store.mjs'
import { readSchedule, saveSchedule } from '../cron/pen.mjs'
import { sqlOnFile } from '../projects/store.mjs'
import { ensureTables } from '../projects/threads.mjs'
import { dropImages, mayUndo } from './acts-hand.mjs'
import { openNow, questionOf } from './answer.mjs'
import { seenNow, talkedHere } from './desk.mjs'
import { press, write } from './desk-door.mjs'
import { inMatter, takeIn } from './events.mjs'
import { finishOwed } from './hand.mjs'
import { liveIo } from './live.mjs'
import { planned, work } from './loop.mjs'
import { tickEvent } from './matter-sheet.mjs'
import { leadAt } from './moves.mjs'

const Database = createRequire(import.meta.url)('better-sqlite3'), ROOT = process.cwd()
const dirs = [], day = (d, h, mi = 0) => new Date(2031, 5, d, h, mi), D = (d) => `2031-06-${String(d).padStart(2, '0')}`
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
class PowerOff extends Error {}
const [SHARD, OF] = (process.argv[2] ?? process.env.SHARD ?? '1/1').split('/').map(Number)
let calendarWrite = null
const rename = fs.renameSync
fs.renameSync = (from, to) => { if (String(to).endsWith('cron.json')) calendarWrite?.(); return rename(from, to) }
syncBuiltinESMExports()
after(() => { fs.renameSync = rename; syncBuiltinESMExports() })

const ev = (title, more = {}) => ({ title, what: 'desk', day: D(9), minutes: 30, ...more })
/** What stands in the plan before the words: said whole, so nothing is asked. */
const SEEDS = {
  bbq: ['Барбекю', [ev('Барбекю', { at: '18:00', what: 'desk' })]], call: ['Созвон с Петром', [ev('Созвон с Петром', { at: '12:00', minutes: 30 })]], lesson: ['Мастер-класс', [ev('Мастер-класс', { at: '15:00' })]],
  shop: ['Продукты', [ev('Купить мясо', { at: '16:00', minutes: 30 }), ev('Купить овощи', { at: '17:00', minutes: 30 })]], trip: ['Отпуск', [ev('Билеты', { at: '14:00', minutes: 30 }), ev('Отель', { day: D(11), at: '10:00', minutes: 30 })]],
  car: ['Помыть машину', [ev('Помыть машину', { day: null })]], late: ['Созвон с банком', [ev('Созвон с банком', { day: D(10), at: '13:00', minutes: 30 })]],
}
async function world(seeds = [], { now = day(9, 9) } = {}) {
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
  const count = async (q) => { const me = q.matters.find((m) => m.id === q.ask), t = Date.parse(me?.from); return me ? { ok: true, asked: { fits: true, free: [{ from: new Date(t + 1_800_000).toISOString() }] }, thread: [], pairs: [] } : { ok: true, proposals: [], thread: [] } }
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
  /** Everything an act may touch, without its own records and its own rows. */
  w.stands = async (title = null) => {
    const files = (await w.files()).filter((f) => !title || f.title === title), ids = new Set(files.map((f) => f.id)), of = (list, k = 'matter') => list.filter((r) => ids.has(r[k]))
    return JSON.stringify({ files: files.map((f) => [f.title, f.state, f.next_step, f.next_entry]), events: of(await plain('SELECT * FROM tg_events ORDER BY rowid', [])).map((e) => [e.id, e.title, e.state, e.day, e.entry, e.ended_at, e.lead, e.mode]),
      rows: of(await plain('SELECT r.* FROM tg_thread_events r JOIN tg_events e ON e.id = r.id ORDER BY r.rowid', []), 'thread').map((r) => [r.id, r.kind, r.status, r.entry]), calendar: readSchedule(dir).schedules.filter((s) => ids.has(s.thread)).sort((a, b) => (a.id < b.id ? -1 : 1)),
      questions: of(await plain("SELECT * FROM tg_questions WHERE kind NOT IN ('acted', 'card') AND state = 'open' ORDER BY rowid", [])).map((q) => [q.kind, q.text]) }, null, 1)
  }
  seenNow(env, now)
  for (const k of seeds) { const [title, events] = SEEDS[k]; await w.say(`Запланируй: ${title}, на 30 минут`, { title, project: 'food/shopping', events, finish: false })
    if (!events[0].day) await w.say('Пока не решил, потом скажу', { events: [], finish: false, later: true })
    assert.equal((await plain("SELECT id FROM tg_questions WHERE state = 'open'", [])).length, 0, `«${title}» asks nothing`) }
  return w
}
/** The number the head's list gives to a matter or to one of its events. */
const numberOf = (input, name) => { const m = [...input.matchAll(/(?:^|; |\n)(\d+[a-z]?)\.? «([^»]+)»/g)].find((x) => x[2] === name); assert.ok(m, `«${name}» is not in the list of\n${input}`); return m[1] }
const act = (kind, more = {}) => ({ do: kind, ...more })

const states = async (w) => Object.fromEntries((await w.files()).map((f) => [f.title, f.state]))
const close = (...names) => (n) => [act('close', { which: names.map(n) })], move = (name, to) => (n) => [act('move', { which: [n(name)], ...to })]
/** The next fact of a matter reads its records in: a planned row left behind would come alive or end something. */
const readIn = (w, id) => inMatter(w.sql, w.dir, { kind: 'x', matter: id, now: w.now }, async (h, file) => { await takeIn(h, [file]); return {} })
const hour = (w, name) => w.hours().find(([t]) => t === name)

test('closed by words, brought back by its key: every row and hour as it was; the second press does nothing; the next fact changes nothing', async () => {
  const w = await world(['bbq', 'call', 'shop']), before = await w.stands(), others = await w.stands('Продукты')
  await w.say('Барбекю отменяется, все заболели', (n) => [act('close', { which: [n('Барбекю')], came: false, why: 'все заболели' })])
  assert.match(await w.last(), /^«Барбекю»: закрыто в \d\d:\d\d · все заболели$/)
  assert.deepEqual([(await states(w)).Барбекю, (await w.events('Барбекю'))[0].state, await w.stands('Продукты'), hour(w, 'Барбекю')], ['cancelled', 'cancelled', others, undefined])
  const [q] = await w.acted(), records = await w.plain('SELECT text FROM tg_thread_events WHERE thread = ?', [q.matter])
  assert.ok(records.some((r) => r.text === 'Отменено словами: все заболели')); assert.ok(records.every((r) => !r.text.startsWith('Выполнено')), 'that word ends an entry for good')
  assert.deepEqual([JSON.parse(q.buttons), q.state, openNow(await questionOf(w.plain, q.id), w.now)], [[['back', 'Вернуть']], 'said', true])
  w.later(); assert.deepEqual(await w.key(), { ok: true, label: 'Вернуть', took: 'back' })
  assert.equal(await w.stands(), before); assert.equal(await w.last(), '«Барбекю»: снова открыто, сегодня в 18:00')
  assert.deepEqual([await press(w.door(), { question: q.id, v: 'b:0' }), await w.stands()], [{ ok: false, why: 'answered' }, before])
  for (const f of await w.files()) await readIn(w, f.id)
  assert.equal(await w.stands(), before, 'the records say the same as the events')
  assert.equal(JSON.parse((await w.acted()).at(-1).buttons)[0][1], 'Отменить'); w.later()
  assert.equal((await w.key()).ok, true); assert.equal((await states(w)).Барбекю, 'cancelled', 'what was brought back is closed again by its own key')
})

test('🔒 all of today: only what has an event of this very day; a draft is left and named, a matter with another day goes on, tomorrow is untouched; «верни» brings all back, «кроме» leaves one', async () => {
  const w = await world(['bbq', 'call', 'shop', 'trip', 'car', 'late']), before = await w.stands(), left = async () => [await w.stands('Помыть машину'), await w.stands('Созвон с банком')], stood = await left()
  await w.say('Закрывай все дела на сегодня', [act('close', { every: true })])
  assert.equal(await w.last(), 'Закрыто: «Барбекю», «Созвон с Петром», «Продукты»\n«Отпуск»: закрыто только на сегодня, дело продолжается\nНе трогал «Помыть машину»: у него нет дня.')
  assert.deepEqual([await states(w), w.hours()], [{ Барбекю: 'done', 'Созвон с Петром': 'done', Продукты: 'done', Отпуск: 'open', 'Помыть машину': 'open', 'Созвон с банком': 'open' }, [['Отель', D(11), '10:00'], ['Созвон с банком', D(10), '13:00']]])
  assert.deepEqual(await left(), stood)
  const rows = await w.acted(); assert.deepEqual([rows.length, rows.filter((q) => q.live).length, new Set(rows.map((q) => q.about.act)).size, JSON.parse(rows[0].buttons)[0][1]], [4, 1, 1, 'Вернуть всё'], 'one row a matter, one line in the chat')
  await w.say('Верни', [act('back')]); assert.equal(await w.stands(), before)
  await w.say('Закрой всё, кроме барбекю', (n) => [act('close', { every: true, but: [n('Барбекю')] })])
  assert.deepEqual([(await states(w)).Барбекю, (await states(w)).Продукты], ['open', 'done'])
  await w.say('Продукты верни', (n) => [act('back', { which: [n('Продукты')] })])
  assert.deepEqual([(await states(w)).Продукты, (await states(w))['Созвон с Петром']], ['open', 'done'], 'one of an act by its name')
  w.later(); assert.equal((await w.key(1)).ok, true); assert.equal(await w.stands(), before, 'the key of the act brings back what is left of it')
})

test('moved to a day with the hours kept, to an hour, one event alone, and back; the road counted for the old day goes and comes back', async () => {
  const w = await world(['bbq', 'call', 'shop', 'trip']), plan = readSchedule(w.dir)
  plan.schedules.find((s) => s.name === 'Барбекю').leave = { at: '17:40' }; saveSchedule(w.dir, plan)
  const before = await w.stands()
  await w.say('Всё на завтра', [act('move', { every: true, to_day: D(10) })])
  assert.equal(await w.last(), 'Перенесено на завтра\n12:00 Созвон с Петром\n14:00 Отпуск\n16:00 Продукты\n18:00 Барбекю')
  assert.deepEqual(w.hours(), [['Барбекю', D(10), '18:00'], ['Билеты', D(10), '14:00'], ['Купить мясо', D(10), '16:00'], ['Купить овощи', D(10), '17:00'], ['Отель', D(11), '10:00'], ['Созвон с Петром', D(10), '12:00']])
  assert.equal(readSchedule(w.dir).schedules.find((s) => s.name === 'Барбекю' && s.enabled !== false).leave, undefined)
  const moved = w.hours(); for (const f of await w.files()) await readIn(w, f.id); assert.deepEqual(w.hours(), moved, 'the next fact moves nothing back')
  w.later(); await w.key(); assert.equal(await w.stands(), before, 'the road with it')
  await w.say('Барбекю в 19:30', move('Барбекю', { to_hour: '19:30' })); assert.equal(await w.last(), '«Барбекю»: сегодня в 19:30, было сегодня в 18:00')
  await w.say('Билеты на завтра', move('Билеты', { to_day: D(10) })); assert.deepEqual([hour(w, 'Билеты'), hour(w, 'Отель')], [['Билеты', D(10), '14:00'], ['Отель', D(11), '10:00']])
})

test('the shops of one errand keep their gaps when the first of them gets an hour', async () => {
  const w = await world()
  await w.say('Продукты, на 30 минут', { title: 'Продукты', project: 'food/shopping', events: [ev('Закупка', { at: '10:00' }), ev('Закупка: Лидл', { at: '11:15' }), ev('Забрать торт', { at: '15:00' })], finish: false })
  await w.say('Продукты в субботу к двенадцати', move('Продукты', { to_day: D(14), to_hour: '12:00' }))
  assert.deepEqual(w.hours(), [['Забрать торт', D(14), '15:00'], ['Закупка', D(14), '12:00'], ['Закупка: Лидл', D(14), '13:15']])
})

test('🔒 one event closed alone: its sisters live; brought back it lives through the next fact (P1)', async () => {
  const w = await world(['shop', 'trip']), before = await w.stands()
  for (const [name, of] of [['Купить мясо', 'Продукты'], ['Купить овощи', 'Продукты'], ['Билеты', 'Отпуск']]) {
    await w.say(`${name}: готово`, close(name)); assert.match(await w.last(), new RegExp(`^«${name}»: закрыто в `))
    assert.deepEqual([(await states(w))[of], hour(w, name), w.hours().length], ['open', undefined, 3], name)
    const { id } = await w.file(of); await readIn(w, id)
    w.later(); assert.equal((await w.key()).ok, true); await readIn(w, id); assert.equal(await w.stands(), before, name)
  }
})

test('brought back late: an hour that went by stays off and is said, something holds the matter', async () => {
  const w = await world(['bbq', 'call'])
  await w.say('Закрой созвон', close('Созвон с Петром')); w.now = day(9, 12, 40)
  assert.equal((await w.key()).ok, true)
  assert.match((await w.acted()).at(-1).text, /^«Созвон с Петром»: снова открыто[^]*прежний час уже прошёл$/)
  const f = await w.file('Созвон с Петром'), s = readSchedule(w.dir).schedules
  assert.deepEqual([f.state === 'done', hour(w, 'Созвон с Петром')], [false, undefined])
  assert.ok((await w.plain("SELECT id FROM tg_questions WHERE matter = ? AND state = 'open'", [f.id])).length || s.some((x) => x.id === f.next_entry && x.enabled !== false), 'nobody forgets it')
})

test('🔒 what they changed since is theirs: moved again by hand it is left alone and said; the others of the act come back', async () => {
  const w = await world(['bbq', 'call', 'shop'])
  await w.say('Всё на завтра', [act('move', { every: true, to_day: D(10) })])
  const f = await w.file('Созвон с Петром'); w.later()
  await leadAt(w.sql, w.dir, f.id, { step: 'Созвон с Петром', at: { start: D(11), time: '15:00' } }, { now: w.now }); w.later()
  assert.deepEqual(hour(w, 'Созвон с Петром'), ['Созвон с Петром', D(11), '15:00']); assert.equal((await w.key()).ok, true)
  assert.match(await w.last(), /^Вернул 2 из 3\n[^]*«Созвон с Петром» с тех пор изменилось, не трогал$/)
  assert.deepEqual(w.hours(), [['Барбекю', D(9), '18:00'], ['Купить мясо', D(9), '16:00'], ['Купить овощи', D(9), '17:00'], ['Созвон с Петром', D(11), '15:00']])
})

test('🔒 what was done since stays done, though its hour and day are the same', async () => {
  const w = await world(['bbq', 'call']), NAME = 'Созвон с Петром'
  await w.say('Созвон на полчаса позже', move(NAME, { to_hour: '12:30' })); w.now = day(9, 12, 45)
  const [e] = await w.events(NAME); assert.equal((await tickEvent(w.sql, w.dir, { matter: e.matter, event: e.id, zone: w.at.zone, now: w.now })).ok, true); w.later()
  const { ended_at } = (await w.events(NAME))[0]; await w.key()
  assert.deepEqual([(await w.events(NAME))[0].state, (await w.events(NAME))[0].ended_at], ['done', ended_at])
  assert.match((await w.acted()).at(-1)?.text ?? await w.last(), /с тех пор изменилось, не трогал/)
})

test('🔒 «верни» said twice closes nothing: the second takes back the act before, and with none left does nothing; by the name of an open one it says so', async () => {
  const w = await world(['bbq', 'call']), before = await w.stands()
  await w.say('Созвон в 13', move('Созвон с Петром', { to_hour: '13:00' })); const moved = await w.stands()
  await w.say('Закрой барбекю', close('Барбекю'))
  await w.say('Верни', [act('back')]); assert.equal(await w.stands(), moved)
  await w.say('Барбекю верни', (n) => [act('back', { which: [n('Барбекю')] })]); assert.deepEqual([await w.last(), await w.stands()], ['«Барбекю»: и так открыто', moved])
  await w.say('Верни ещё', [act('back')]); assert.equal(await w.stands(), before)
  await w.say('И ещё верни', [act('back')]); assert.equal(await w.stands(), before)
})

test('a card in the matter\'s chat goes thin with the act and is whole again with «Вернуть»; one made thin by something else stays thin', async () => {
  const w = await world(['bbq', 'call']), { id } = await w.file('Барбекю'), thin = async () => (await w.plain('SELECT id, metadata FROM chat_messages WHERE chat_id = ? ORDER BY at', [id])).map((m) => JSON.parse(m.metadata ?? '{}')).filter((m) => m.card).map((m) => m.cardSettled?.did ?? null)
  for (const [k, more] of [[1, { cardSettled: { at: 5, did: 'moved' } }], [2, {}]]) await saveMessage(w.plain, id, { role: 'assistant', parts: [{ type: 'text', text: 'Ответ' }], metadata: { via: 'telegram', author: 'agent', at: day(9, 8, 30 + k).getTime(), tg: { chat: 77, msg: k }, card: true, ...more } })
  await w.say('Закрой барбекю', close('Барбекю')); assert.deepEqual(await thin(), ['moved', 'closed'])
  w.later(); await w.key(); assert.deepEqual(await thin(), ['moved', null])
})

test('the key lives a day, words thirty; then the image goes, the row stays, and the name opens it with a check of its own', async () => {
  const w = await world(['bbq', 'late']), NAME = 'Созвон с банком'
  await w.say('Закрой созвон с банком', close(NAME)); const [q] = await w.acted()
  w.now = day(10, 9, 3); seenNow(w.env, w.now)
  assert.deepEqual([mayUndo(q, day(10, 9, 0)), mayUndo(q, w.now), await press(w.door(), { question: q.id, v: 'b:0' })], [true, false, { ok: false, why: 'answered' }])
  await w.say('Верни созвон с банком', (n) => [act('back', { which: [n(NAME)] })])
  assert.deepEqual([(await states(w))[NAME], hour(w, NAME)], ['open', [NAME, D(10), '13:00']], 'the next day, by words')
  await w.say('Закрой созвон с банком снова', close(NAME))
  const n = (await w.acted()).length, later = new Date(2031, 6, 12, 9)
  assert.equal(await dropImages(w.sql, w.dir, day(10, 10)), 0); assert.ok(await dropImages(w.sql, w.dir, later) > 0)
  assert.deepEqual([(await w.acted()).length, (await w.acted()).some((x) => x.about.image)], [n, false])
  w.now = later; seenNow(w.env, w.now); await w.say('Верни созвон с банком опять', [act('back', { name: NAME })])
  const f = await w.file(NAME); assert.deepEqual([f.state, readSchedule(w.dir).schedules.some((s) => s.thread === f.id && s.enabled !== false)], ['open', true])
})

test('a closed one named again is said to be closed, with its hour and why; opened and moved by one phrase it is one line; a name nobody has shows the day', async () => {
  const w = await world(['bbq', 'call'])
  await w.say('Закрой барбекю', (n) => [act('close', { which: [n('Барбекю')], why: 'дождь' })])
  const shut = await w.stands(), at = /в (\d\d:\d\d)/.exec(await w.last())[1]
  await w.say('Закрой барбекю ещё раз', close('Барбекю')); assert.equal(await w.last(), `«Барбекю»: уже закрыто, в ${at}: дождь`)
  await w.say('Закрой теннис', [act('close', { name: 'теннис' })]); assert.equal(await w.last(), `Не нашёл дела «теннис».\nДела: сегодня\n✓ Барбекю, ${at}\n12:00 Созвон с Петром\nЗакрыто 1, осталось 1`)
  assert.deepEqual([await w.stands(), (await w.acted()).length], [shut, 1], 'said, nothing done, no key')
  await w.say('Хотя нет, барбекю верни, сделаем завтра', (n) => [act('back', { which: [n('Барбекю')] }), act('move', { which: [n('Барбекю')], to_day: D(10) })])
  assert.deepEqual([await w.last(), (await states(w)).Барбекю, hour(w, 'Барбекю')], ['«Барбекю»: снова открыто, завтра в 18:00', 'open', ['Барбекю', D(10), '18:00']])
  w.later(); await w.key(); assert.deepEqual([(await states(w)).Барбекю, hour(w, 'Барбекю')], ['done', undefined], '«Отменить» takes back both')
  await w.say('Перенеси барбекю на субботу', move('Барбекю', { to_day: D(14) })); assert.deepEqual([(await states(w)).Барбекю, hour(w, 'Барбекю')], ['open', ['Барбекю', D(14), '18:00']], 'moved, a closed one opens')
})

test('what else was said is planned as something new, and orders nothing', async () => {
  const w = await world(['bbq']), REST = 'запиши к врачу завтра в 11, на 30 минут'
  w.forms[REST] = { title: 'Врач', project: 'food/shopping', events: [ev('Врач', { day: D(10), at: '11:00' })], finish: false }
  await w.say(`Барбекю закрой, и ${REST}`, (n) => ({ events: [], finish: false, acts: [act('close', { which: [n('Барбекю')] })], rest: REST }))
  assert.deepEqual([await states(w), w.hours(), (await w.acted()).length], [{ Барбекю: 'done', Врач: 'open' }, [['Врач', D(10), '11:00']], 1])
  assert.doesNotMatch(w.inputs.at(-1), /Their matters by number/)
})

test('🔒 the red phrases: what needs a question first does nothing at all, not even its clear half, and is not met with silence', async () => {
  const w = await world(['bbq', 'call', 'shop', 'late'])
  await w.say('Каждый день в 20:00 зарядка, на 30 минут', { title: 'Зарядка', project: 'food/shopping', events: [ev('Зарядка', { at: '20:00', repeat: 'daily' }), ev('Купить коврик', { day: D(12), at: '11:00' })], finish: false })
  const before = await w.stands(), repeats = readSchedule(w.dir).schedules.find((s) => s.repeat === 'daily')
  const red = {
    'Я заболел': [act('day_off', { why: 'заболел' })], 'Перенеси барбекю': move('Барбекю', {}), 'Закрой созвон': [act('close', { name: 'созвон' })], 'Барбекю на утро': move('Барбекю', { to_hour: '08:00' }), 'Барбекю на вчера': move('Барбекю', { to_day: D(8) }), 'Барбекю в шесть': move('Барбекю', { to_hour: '18:00' }), 'Верни как было': [act('back')],
    'Барбекю закрой, а созвон с Петром куда-нибудь': (n) => [act('close', { which: [n('Барбекю')] }), act('move', { which: [n('Созвон с Петром')] })], 'Закрой, наверное, барбекю или продукты': (n) => ({ events: [], finish: false, sure: false, acts: [act('close', { which: [n('Барбекю'), n('Продукты')] })] }),
    ...(repeats?.thread ? { 'Зарядку закрой': close('Зарядка') } : {}),
  }
  for (const [text, form] of Object.entries(red)) { const n = (await w.lines()).length; await w.say(text, form); assert.deepEqual([await w.stands(), (await w.acted()).length], [before, 0], text); assert.ok((await w.lines()).length > n + 1, `«${text}» is met with silence`) }
})

test('🔒 the answer stands in no queue: another matter\'s question is open, the act is answered at once, the question stays', async () => {
  const w = await world(['bbq'])
  await w.say('Надо помыть машину', { title: 'Помыть машину', project: 'food/shopping', events: [ev('Помыть машину', { day: null })], finish: false })
  const open = async () => (await w.plain("SELECT id FROM tg_questions WHERE state = 'open'", [])).map((x) => x.id), asked = await open(); assert.equal(asked.length, 1)
  await w.say('Закрой барбекю', close('Барбекю')); assert.match(await w.last(), /^«Барбекю»: закрыто/)
  assert.deepEqual([await open(), (await states(w))['Помыть машину']], [asked, 'open'])
  // brought back late, it asks when: its question waits for its turn, what the act did does not
  const c = await world(['call']); await c.say('Закрой созвон', close('Созвон с Петром')); c.now = day(9, 12, 40)
  await c.say('Надо помыть машину', { title: 'Помыть машину', project: 'food/shopping', events: [ev('Помыть машину', { day: null })], finish: false })
  await c.plain("UPDATE tg_questions SET shown = 0, show_at = ? WHERE state = 'open'", [Math.floor(c.now / 1000) + 90]) // the other one is on its way to them this very moment
  await c.say('Верни созвон', (n) => [act('back', { which: [n('Созвон с Петром')] })]); assert.match(await c.last(), /^«Созвон с Петром»: снова открыто[^]*прежний час уже прошёл$/)
  assert.ok((await c.plain("SELECT id FROM tg_questions WHERE state = 'open' AND live = 1", [])).length === 2, 'both questions stand')
  // an act is no talk of the matter: one that nobody talked of here is not talked of by it
  const { matter } = (await w.acted())[0]; await w.sql("UPDATE tg_facts SET data = '{}' WHERE matter = ?", [matter]); await w.sql("DELETE FROM tg_questions WHERE matter = ? AND kind != 'acted'", [matter])
  assert.equal(await talkedHere(w.plain, matter), false)
})

test('the list as it stands: what is done first, then by the hour, eight rows and how many more; a matter whose next day is ahead is not of today', async () => {
  const w = await world(['bbq', 'call', 'trip', 'car'])
  await w.say('Билеты куплены', close('Билеты'))
  await w.say('Закрой созвон и покажи, что осталось', (n) => [act('show'), act('close', { which: [n('Созвон с Петром')] })])
  assert.equal((await w.last()).replace(/09:\d\d/g, 'T'), '«Созвон с Петром»: закрыто в T\nДела: сегодня\n✓ Созвон с Петром, T\n18:00 Барбекю\n· Помыть машину\nЗакрыто 1, осталось 2')
  await w.say('Что в среду?', [act('show', { of_day: D(11) })]); assert.match(await w.last(), /\n10:00 Отпуск$/)
  await w.say('Когда барбекю?', (n) => [act('show', { which: [n('Барбекю')] })]); assert.equal(await w.last(), '«Барбекю»: сегодня в 18:00')
  for (let i = 0; i < 8; i++) await w.say(`Дело ${i}, на 30 минут`, { title: `Дело ${i}`, project: 'food/shopping', events: [ev(`Дело ${i}`, { at: `1${i}:15` })], finish: false })
  await w.say('Что сегодня?', [act('show')]); assert.match(await w.last(), /\nи ещё 3\n/)
})

test('🔒 one of an act is erased for good: the images of the others live, they come back', async () => {
  const w = await world(['bbq', 'call'])
  await w.say('Закрывай всё', [act('close', { every: true })])
  await w.put('Сотри дело созвон с Петром'); await w.put('Да'); await w.turn(); assert.equal(await w.file('Созвон с Петром'), undefined)
  await w.say('Верни барбекю', (n) => [act('back', { which: [n('Барбекю')] })])
  assert.deepEqual([await states(w), w.hours()], [{ Барбекю: 'open' }, [['Барбекю', D(9), '18:00']]])
})

/** One way with the power off at these writes: the words are a fact of a lasting id; whoever thinks or shows and dies leaves its lease, the next one comes later. */
const KEY = 'key', WAYS = {
  'closed all, brought back by the key': [['Закрывай все дела на сегодня', () => [act('close', { every: true })]], KEY],
  'moved all, brought back by words': [['Всё на завтра', () => [act('move', { every: true, to_day: D(10) })]], ['Верни', () => [act('back')]]],
  'one event closed, a matter opened and moved': [['Мясо куплено, барбекю закрой', close('Купить мясо', 'Барбекю')], ['Барбекю верни, на завтра', (n) => [act('back', { which: [n('Барбекю')] }), act('move', { which: [n('Барбекю')], to_day: D(10) })]]],
}
async function walk(way, off) {
  const w = await world(['bbq', 'shop', 'trip']), before = await w.stands()
  for (const [text, acts] of way.filter((s) => s !== KEY)) w.forms[text] = (n) => ({ events: [], finish: false, acts: acts(n) })
  w.writes = 0; w.off = off; calendarWrite = () => w.tick()
  try {
    for (const [i, s] of way.entries()) {
      w.later()
      const q = s === KEY ? (await w.acted()).find((x) => x.live).id : null, owed = async () => (await w.plain("SELECT id FROM tg_facts WHERE state != 'done' UNION SELECT id FROM tg_questions WHERE kind = 'acted' AND state = 'news'", [])).length
      for (let k = 0; k < 6; k++) {
        try { if (q) await press(w.door(), { question: q, v: 'b:0' }); else await planned(w.sql, w.dir, { id: `m${i}`, text: s[0], tg: '77', now: w.now, desk: {} }); await w.turn(); if (!(await owed())) break } catch (e) { if (!(e instanceof PowerOff)) throw e }
        w.now = new Date(w.now.getTime() + 125_000)
        for (;;) { try { await finishOwed(w.sql, w.dir); break } catch (e) { if (!(e instanceof PowerOff)) throw e } }
      }
    }
  } finally { calendarWrite = null }
  const stands = await w.stands(), end = JSON.parse(stands), names = new Map((await w.files()).map((f) => [f.id, f.title]))
  for (const e of end.events) e[5] = Boolean(e[5]); for (const s of end.calendar) delete s.saidAt
  const out = { end, records: (await w.plain('SELECT kind, text FROM tg_thread_events ORDER BY rowid', [])).map((r) => [r.kind, r.text]), acted: (await w.acted()).map((q) => [names.get(q.matter), q.state, q.live, q.about.image?.events.length, q.text]), said: [...new Set((await w.lines()).filter((m) => !m.author.startsWith('person:')).map((m) => m.text))] }
  return { writes: w.writes, same: stands === before, end: JSON.stringify(out).replace(/"my[a-z0-9]{12,}"/g, '"id"').replace(/закрыто в \d\d:\d\d/g, 'закрыто') }
}
for (const [name, way] of Object.entries(WAYS)) test(`the power goes off at every write — ${name}: the same end`, async (t) => {
  t.mock.method(console, 'error', () => {})
  const whole = await walk(way, [])
  assert.equal(whole.same, name.includes('brought'), 'as before the act')
  let n = 0
  for (let k = SHARD; k <= whole.writes; k += OF) { assert.equal((await walk(way, [k])).end, whole.end, `the power off at write ${k}`); n += 1 }
  for (let i = SHARD; i <= 24; i += OF) { const a = 1 + (i * 7919) % whole.writes, b = a + 1 + (i * 104729) % 9; assert.equal((await walk(way, [a, b])).end, whole.end, `the power off at writes ${a} and ${b}`); n += 1 }
  t.diagnostic(`${whole.writes} writes, ${n} stops of this shard come to the same end`)
})
