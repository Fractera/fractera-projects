// npm run test:day — a day and an hour are counted by the clock the person confirmed and never by the zone of the process (core step 1043, the bridge): this process stands in Greenwich and its person nine hours to the east
// or to the west of it, on both sides of midnight. Every road that asks the day goes here with its real calendar and its real tables, only the engine of time is made up. Nobody confirmed a clock — no hour is offered.
import { confirmClock, personDir } from '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { wallZone, zoneNow } from '../clock.mjs'
import { momentAt } from '../cron/moment.cjs'
import { personClock, readSchedule } from '../cron/pen.mjs'
import { choicesOf, hoursFor, valueAt } from '../engine/choices.mjs'
import { inMatter } from '../engine/events.mjs'
import { pressed } from '../engine/loop.mjs'
import { ask } from '../engine/questions.mjs'
import { sqlOnFile } from '../projects/store.mjs'
import { addThread, ensureTables } from '../projects/threads.mjs'
import { dayAround, fitFor } from './fit.mjs'
import { newDayAsk } from './asks.mjs'
import { keepDay } from './keep.mjs'
import { offerFor } from './plan.mjs'
import { takeSaid } from './say.mjs'

process.env.TZ = 'UTC'
const EAST = 'Asia/Tokyo', WEST = 'America/Anchorage', Database = createRequire(import.meta.url)('better-sqlite3'), dirs = []
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const z = (s) => Date.parse(`${s}Z`) / 1000, lives = (tz) => confirmClock(personDir, tz)
async function world(schedules = []) {
  const dir = mkdtempSync(join(tmpdir(), 'their-clock-')), sql = sqlOnFile(new Database(':memory:')), asked = []
  dirs.push(dir); mkdirSync(join(dir, 'data')); mkdirSync(join(dir, 'OWN-SERVICE-PROPS')); writeFileSync(join(dir, 'OWN-SERVICE-PROPS', 'CRON.json'), JSON.stringify({ events: [{ id: 'node-notice' }, { id: 'agent-task' }] })); writeFileSync(join(dir, 'data', 'cron.json'), JSON.stringify({ repeatsPaused: false, schedules: schedules.map((s, i) => ({ id: `e${i}`, event: 'node-notice', name: `n${i}`, message: `n${i}`, minutes: 30, what: 'meal', enabled: true, saidAt: '2031-01-01T00:00:00.000Z', ...s })) }))
  await ensureTables(sql)
  const day = async (b) => { asked.push(b); const me = b.matters.find((m) => m.id === b.ask); return { ok: true, asked: { fits: true, free: me ? [{ from: new Date(Date.parse(me.from) + 1_800_000).toISOString() }] : [], leaveBy: null }, thread: [], pairs: [] } }
  return { dir, sql, asked, day }
}

test('🔒 the day around a moment is the day of their wall, over midnight both ways; the process counts by another one', () => {
  lives(EAST); assert.deepEqual([zoneNow(), wallZone()], ['UTC', EAST])
  // 20:00 in Greenwich is five in the morning of the next day in Tokyo; 05:00 there is the evening before in Anchorage
  assert.deepEqual(dayAround(z('2031-01-15T20:00:00')), { from: z('2031-01-15T15:00:00'), to: z('2031-01-16T15:00:00') })
  lives(WEST); assert.deepEqual(dayAround(z('2031-01-15T05:00:00')), { from: z('2031-01-14T09:00:00'), to: z('2031-01-15T09:00:00') })
  // the night their clocks go forward has an hour less, whatever Greenwich does that night
  const spring = dayAround(z('2031-03-09T20:00:00')); assert.equal(spring.to - spring.from, 23 * 3600)
})

test('🔒 «в воскресенье не раньше 11:00» is eleven of their wall: the hour the engine is asked about, the one on the key and the one the press keeps are one moment', async () => {
  for (const [tz, eleven] of [[EAST, '2031-01-19T02:00:00'], [WEST, '2031-01-19T20:00:00']]) {
    lives(tz); const w = await world(), now = new Date(z('2031-01-15T20:00:00') * 1000), ev = { day: '2031-01-19', not_before: '11:00', what: 'meal', minutes: 30 }
    const got = await hoursFor({ sql: w.sql, dir: w.dir, now, day: w.day }, ev)
    assert.deepEqual(got, [z(eleven), z(eleven) + 1800], tz); assert.deepEqual([w.asked[0].date, w.asked[0].matters.at(-1).from], ['2031-01-19', new Date(z(eleven) * 1000).toISOString()])
    const { buttons } = await choicesOf({ sql: w.sql, dir: w.dir, now, day: w.day, lang: 'en' }, { kind: 'when', about: {}, buttons: [] }, ev), [v, label] = buttons[0]
    assert.deepEqual([v, label], ['at:2031-01-19 11:00', '🕐 Jan 19 11:00'])
    assert.equal(momentAt('2031-01-19', '11:00', personClock()), got[0] * 1000); assert.equal(valueAt(got[0]), v)
  }
})

test('🔒 their evening is over, or has not begun: «today» is theirs, not of the process', async () => {
  const w = await world(), ev = { what: 'meal', minutes: 30 }, first = async (now) => valueAt((await hoursFor({ sql: w.sql, dir: w.dir, now: new Date(z(now) * 1000), day: w.day }, ev))[0])
  lives(EAST); assert.equal(await first('2031-01-15T13:30:00'), 'at:2031-01-16 08:00', '22:30 in Tokyo: tomorrow'); assert.equal(await first('2031-01-15T23:00:00'), 'at:2031-01-16 08:10', 'eight in the morning of the sixteenth there')
  lives(WEST); assert.equal(await first('2031-01-16T01:00:00'), 'at:2031-01-15 16:10', 'four in the afternoon of the day before')
})

test('🔒 the day an hour is laid into holds what stands on their day: one-time and repeating entries by their wall, a neighbour day out of it', async () => {
  const w = await world([{ start: '2031-01-19', time: '09:00', repeat: 'once', tz: EAST }, { start: '2031-01-10', time: '20:00', repeat: 'daily', tz: EAST }, { start: '2031-01-20', time: '01:00', repeat: 'once', tz: EAST }])
  lives(EAST); await fitFor(w.sql, w.dir, { at: z('2031-01-19T02:00:00'), minutes: 30, what: 'meal', now: z('2031-01-15T20:00:00') }, { day: w.day })
  assert.deepEqual([w.asked[0].date, w.asked[0].matters.map((m) => m.from)], ['2031-01-19', ['2031-01-19T00:00:00.000Z', '2031-01-19T11:00:00.000Z', '2031-01-19T02:00:00.000Z']])
})

test('🔒 today counted again is their today, and the minute to set off stands on their wall', async () => {
  const w = await world(), file = (await addThread(w.sql, { project: 'home/repairs', title: 'Врач', text: 'врач', at: z('2031-01-15T10:00:00') })).id
  const day = async (b) => { w.asked.push(b); return { ok: true, thread: [{ kind: 'trip', between: [null, b.matters[0].id], by: 'car', minutes: 20, source: 'map', buffer: 10, state: 'fits', spare: 5, short: 0, leaveBy: new Date(Date.parse(b.matters[0].from) - 1_800_000).toISOString() }], pairs: [], proposals: [] } }
  writeFileSync(join(w.dir, 'data', 'cron.json'), JSON.stringify({ repeatsPaused: false, schedules: [{ id: 'dr', event: 'node-notice', name: 'Врач', message: 'Врач', minutes: 30, what: 'visit', place: { name: 'x', lat: 35.6, lon: 139.7 }, enabled: true, saidAt: '2031-01-01T00:00:00.000Z', start: '2031-01-16', time: '12:00', repeat: 'once', tz: EAST, thread: file }] }))
  await w.sql('UPDATE tg_nodes SET next_entry = ? WHERE id = ?', ['dr', file])
  lives(EAST); await keepDay(w.sql, w.dir, { now: new Date(z('2031-01-15T22:00:00') * 1000), env: {} }, { day })
  const { leave } = readSchedule(w.dir, EAST).schedules[0]; assert.deepEqual([leave.day, leave.for, leave.time], ['2031-01-16', '12:00', '11:30'])
})

test('🔒 nobody has confirmed a clock: no hour stands on a key and the engine is not asked, whatever this process lives by; confirmed — it is', async () => {
  const w = await world(), ev = { day: '2031-01-19', what: 'meal', minutes: 30 }, at = { sql: w.sql, dir: w.dir, now: new Date(z('2031-01-15T20:00:00') * 1000), day: w.day, zone: 'UTC' }
  lives(null); assert.deepEqual([await hoursFor(at, ev), w.asked.length, wallZone()], [[], 0, 'UTC'])
  lives(EAST); assert.equal((await hoursFor(at, ev)).length, 2)
})

test('🔒 a key with an hour is over by their wall: one still ahead there is taken and stands at its very moment, one behind there is refused', async () => {
  for (const [tz, now, ahead, behind, moment] of [[WEST, '2031-01-15T20:00:00', '2031-01-15 12:00', '2031-01-15 10:00', '2031-01-15T21:00:00'], [EAST, '2031-01-15T20:00:00', '2031-01-16 06:00', '2031-01-16 04:00', '2031-01-15T21:00:00']]) {
    lives(tz); const w = await world(), at = new Date(z(now) * 1000), file = (await addThread(w.sql, { project: 'food/eating', title: 'Завтрак', text: 'завтрак', at: z(now) - 60 })).id
    const { id } = await inMatter(w.sql, w.dir, { id: 'q', kind: 'said', matter: file, now: at }, async (h, f) => { const ev = await h.event(f, { title: 'Завтрак', what: 'meal', minutes: 30 }), q = await ask(h, f, { kind: 'when', text: 'Когда?', buttons: [], about: { event: ev.id }, present: 'live' }); return { id: q.id } })
    await assert.rejects(pressed(w.sql, w.dir, { question: id, value: `at:${behind}`, now: at }), /past/)
    assert.equal((await pressed(w.sql, w.dir, { question: id, value: `at:${ahead}`, now: at })).ok, true)
    const s = readSchedule(w.dir, tz).schedules.find((x) => x.name === 'Завтрак' && !x.ask); assert.deepEqual([`${s.start} ${s.time}`, s.at], [ahead, `${moment}.000Z`])
  }
})

test('🔒 a proposal is for their day, and its key opens that very day: also where their noon is another date of the process', async () => {
  // five in the morning of the sixteenth there, and an hour after their midnight now: «today» for them, «tomorrow» for the process
  for (const [tz, dawn, now] of [[EAST, '2031-01-15T20:00:00', '2031-01-15T16:00:00'], ['Pacific/Auckland', '2031-01-15T16:00:00', '2031-01-15T12:00:00']]) {
    const w = await world([{ start: '2031-01-16', time: '05:00', repeat: 'once', tz, what: 'visit', minutes: 120, wait: 110 }, { start: '2031-01-16', time: '10:00', repeat: 'once', tz, what: 'desk', minutes: 30, timeless: true }]), iso = (t) => new Date(t * 1000).toISOString()
    const day = async (b) => { const q = b.matters.find((m) => m.what === 'wait'), free = b.matters.find((m) => !m.from), t = Date.parse(q.from) / 1000; return { ok: true, thread: [], proposals: [{ id: 'p', kind: 'bundle', group: [free.id], moves: [{ id: free.id, from: iso(t), to: iso(t + 1800) }], beside: [{ id: free.id, with: q.id }], road: { before: 16, after: 16 }, trips: { before: 1, after: 1 }, assumed: ['hours'] }] } }
    lives(tz); const { offer } = await offerFor(w.sql, w.dir, { at: z(dawn), env: process.env, lang: 'ru', now: z(now) }, { day })
    assert.equal(offer.day, '2031-01-16'); assert.match(JSON.stringify(offer), /сегодня/i); assert.doesNotMatch(JSON.stringify(offer), /завтра/i)
    await newDayAsk(w.sql, { kind: 'plan', key: 'k', day: dayAround(z(dawn)).from, data: { file: 'f', chat: 'x' } })
    const { asks } = await takeSaid(w.sql, { files: ['f'], lang: 'ru' }); assert.equal(asks[0].buttons[0].href, '/ru/tg/geochron?day=2031-01-16')
  }
})
