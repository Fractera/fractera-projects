// npm run test:sites — the planner books on a site (core step 1043, the bridge, part 1): the real loop, its tables and calendar over SQLite, the real show over the stand-in engine of `show.stand.mjs`, a head that answers by the script in the
// very shape of the pack `planner`. No Chrome, no model, no Telegram. The time of this run is Monday, 4 January 2027, ten in the morning of its person, whatever day it is here.
const REAL = globalThis.Date, SHIFT = REAL.parse('2027-01-04T10:00:00Z') - REAL.now()
let moved = 0
globalThis.Date = class extends REAL { constructor(...a) { if (a.length) super(...a); else super(REAL.now() + SHIFT + moved) } static now() { return REAL.now() + SHIFT + moved } }
const { confirmClock, personDir } = await import('../cron/test-person.mjs'), { setClock, wallZone } = await import('../clock.mjs')
confirmClock(personDir, 'Atlantic/Canary'); setClock()
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
const { rest, no, world: chrome } = await import('../chrome/show.world.mjs'), { PAGES } = await import('../chrome/show.stand.mjs'), { holdShow, endShow, moveShow, beginShow } = await import('../chrome/show.mjs'), { showOf } = await import('../chrome/store.mjs'), { wishOf } = await import('../chrome/wish.mjs')
const { readSchedule, saveSchedule } = await import('../cron/pen.mjs'), { ensureTables } = await import('../projects/threads.mjs'), { ensureChatTables } = await import('../chat/store.mjs')
const { liveIo } = await import('./live.mjs'), { work } = await import('./loop.mjs'), { write, press } = await import('./desk-door.mjs'), { dayChat } = await import('./day-chat.mjs'), { stopMatter } = await import('./loop.mjs')
const { holdSite, openSite, siteLine, siteOver, siteStands, siteTool, soundSite, visitFor, wishId, endOfShow } = await import('./sites.mjs'), { soundPlan } = await import('./think.mjs'), { actionRow } = await import('./hand.mjs'), { inMatter } = await import('./events.mjs'), { over } = await import('./moves.mjs'), { moveAll } = await import('../day/move.mjs'), { clockCame } = await import('./loop.mjs')

const dirs = []
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const PHRASE = 'Закажи мне столик в тестовом ресторане на воскресенье на 11:30 на двоих, снаружи, на имя Роман, почта roman.b@example.org, нужен детский стул'
const BARE = PHRASE.replace(', нужен детский стул', '')
const SAID = [{ about: 'где сидеть', words: 'снаружи' }, { about: 'сколько человек', words: 'на двоих' }, { about: 'день', words: 'на воскресенье', day: '2027-01-10' }, { about: 'время', words: 'на 11:30', time: '11:30' }, { about: 'имя', words: 'Роман' }, { about: 'почта', words: '[mail 1]' }, { about: 'добавить', words: 'детский стул' }]
const visit = { title: 'Столик в ресторане', what: 'meal', day: '2027-01-10', at: '11:30', minutes: 30, place: 'Ресторан, тест' }, booking = { title: 'Забронировать столик', what: 'runs', action: { goal: 'Забронировать столик в ресторане', tool: 'site', gives: 'none', site: { name: 'restaurant', said: SAID } } }
const PLAN = { title: 'Столик в ресторане', project: 'food/shopping', events: [visit, booking], finish: false }
const ALL = { steps: true, send: true, projects: false }, STEPS = { ...ALL, send: false }, NONE = { steps: false, send: false, projects: false }

/** The HQ with its browser. `fits` — does the engine of time lay the hour into the day; `given` — is there a Chrome of this person. */
async function world({ switches = ALL, forms = {}, fits = true, given = true, lang = 'ru', story = {}, zone = null, ...more } = {}) {
  const c = await chrome({ story: { page: 'table', switches, ...story }, ...more }), dir = mkdtempSync(join(tmpdir(), 'sites-test-')), data = join(dir, 'svc'), sql = c.sql
  dirs.push(dir); mkdirSync(join(dir, 'OWN-SERVICE-PROPS'), { recursive: true }); mkdirSync(join(data, 'channel', 'telegram'), { recursive: true })
  writeFileSync(join(dir, 'OWN-SERVICE-PROPS', 'CRON.json'), JSON.stringify({ events: [{ id: 'node-notice' }, { id: 'agent-task' }] }))
  writeFileSync(join(data, 'channel', 'telegram', '.env'), 'TELEGRAM_BOT_TOKEN=test\n'); writeFileSync(join(data, 'channel', 'telegram', 'access.json'), JSON.stringify({ allowFrom: ['77'] })); confirmClock(data, zone ?? 'Atlantic/Canary')
  saveSchedule(dir, { repeatsPaused: false, schedules: [] }); await ensureTables(sql); await ensureChatTables(sql)
  const env = { SERVICE_DATA_DIR: data, NEXT_PUBLIC_SUPPORTED_LANGUAGES: 'ru,en' }, w = { c, dir, sql, env, inputs: [], asked: [], given, clockAsked: 0, maps: [] }
  const day = async (q) => { w.asked.push(q); const me = q.matters.find((m) => m.id === q.ask), ok = typeof fits === 'function' ? fits(me) : fits; return ok === null ? { ok: false, away: 'silent' } : { ok: true, asked: { id: q.ask, fits: ok, against: ok ? [] : [{ id: q.matters[0].id, why: 'places' }], free: [], leaveBy: null }, thread: [], pairs: [], proposals: [] } }
  w.io = { ...c.io, stands: (s) => siteStands(sql, dir, s), over: async (s) => { w.ended = (w.ended ?? 0) + 1; await siteOver(sql, dir, s, { lang }) } }; c.over = w.io.over
  const think = async (_p, input) => { w.inputs.push(input); const t = /the person said: «([^]*)»$/.exec(input)?.[1]; return { ok: true, decision: structuredClone(forms[t] ?? ([PHRASE, BARE].includes(t) ? PLAN : { events: [], finish: false })) } }
  w.sites = siteTool({ sql, dir, io: w.io, given: async () => w.given, tongue: () => lang, lang, zone: wallZone(), day })
  w.loop = { ...liveIo({ sql, dir, env, lang, think, day, find: async (q) => { w.maps.push(q.text); return { ok: false, reason: 'not-found' } }, sites: w.sites, fetchImpl: async () => new Response('{"ok":true,"result":{"message_id":1}}') }), tools: { has: async () => true }, say: async () => ({ ok: true }) }
  const askClock = w.loop.askClock; w.loop.askClock = async (f) => { w.clockAsked += 1; return askClock(f) }
  w.at = () => ({ sql, dir, env, lang, zone: wallZone(), person: { who: '77', alone: true }, now: new Date(), day, fetchImpl: async () => new Response('{"ok":true,"result":{"message_id":1}}') })
  w.turn = () => work(sql, dir, w.loop)
  w.write = async (text) => { const r = await write(w.at(), { text }); await w.turn(); return r }
  w.open = async () => (await sql("SELECT * FROM tg_questions WHERE state = 'open' ORDER BY rowid DESC", [])).filter((q) => !['news', 'card'].includes(q.kind))
  w.tap = async (label) => { const q = (await w.open()).find((x) => JSON.parse(x.buttons).some(([, l]) => l === label)); assert.ok(q, `no key «${label}»`); const n = JSON.parse(q.buttons).findIndex(([, l]) => l === label), r = await press(w.at(), { question: q.id, v: `b:${n}` }); await w.turn(); return r }
  w.acts = async () => (await sql("SELECT * FROM tg_actions ORDER BY rowid", [])).map(actionRow); w.act = async () => (await w.acts()).at(-1)
  w.events = async () => sql('SELECT * FROM tg_events ORDER BY rowid', [])
  w.cards = async (q = {}) => (await dayChat(sql, { dir, lang, href: lang, zone: wallZone(), tongue: lang, there: async () => true, ...q })).sites ?? []
  w.card = async () => (await w.cards())[0] ?? null
  w.shows = () => c.shows().map((x) => x.input); w.opening = () => w.shows().find((x) => x.do === 'open') /* the «stop» of the test before may still be on its way */; w.does = (kind) => w.shows().filter((x) => x.do === kind).length
  /** until the show stands at `phase`, the loop turned after it */
  w.until = async (ok) => { for (let n = 0; n < 600; n++) { const s = await showOf(sql); if (await ok(s)) { await w.turn(); return s } await rest(5) } throw new Error(`never: ${JSON.stringify(await showOf(sql)).slice(0, 400)}`) }
  w.begin = async (length = '30 минут', words = PHRASE) => { await w.write(words); return w.tap(lang === 'ru' ? length : '30 min') }
  return w
}
const keys = (c) => c.keys.map((k) => k.label), spoil = (base, more) => ({ ...structuredClone(base), ...more })
const FIVE = 5 * 60_000 + 2000, later = async (ms, f) => { moved += ms; return f() } // the clock only goes forward: the names of the rows are made of it
const entry = (w) => readSchedule(w.dir).schedules.find((s) => s.name === 'Столик в ресторане' && !s.ask)

const told = (o) => o.said.map((p) => [p.words, p.iso ?? null])
const record = async (w) => (await w.sql("SELECT text FROM tg_thread_events WHERE kind = 'found' ORDER BY rowid DESC LIMIT 1", []))[0]?.text

test('🔒 free in both: one phrase bears the visit and its booking, its length is asked first, the road goes by what was said, the site’s own words come into the matter and the visit lives on', async () => {
  const w = await world(); await w.write(PHRASE)
  assert.match(w.inputs[0], /\nThe sites that book for them: restaurant — «Ресторан, тест», a table; barbershop — «Парикмахерская, тест», a haircut or styling\nThe new fact: /)
  assert.deepEqual([(await w.open()).map((q) => q.kind), w.does('open'), await w.cards()], [['long'], 0, []], 'nothing of it begins while its length is asked')
  await w.tap('30 минут'); const first = await w.card(); assert.deepEqual([first.state, first.title, first.when, first.dot, first.line, keys(first), first.look > 0], ['goes', 'Столик в ресторане', 'воскресенье, 11:30–12:00', 'orange', 'Предварительно, ресторан ещё не подтвердил', ['Смотреть, как бронирую', 'Не отправлять'], true])
  assert.deepEqual([first.site.name, first.site.host, first.site.url, first.go], ['Ресторан, тест', 'fractera.ai', 'https://fractera.ai/ru/test-restaurant', 'Перейти на сайт ↗'])
  await w.until((s) => s?.phase === 'done'); const o = w.opening(), a = await w.act()
  assert.deepEqual(told(o), [['снаружи', null], ['на двоих', null], ['Роман', null], ['roman.b@example.org', null], ['детский стул', null], ['на воскресенье', '2027-01-10'], ['на 11:30', '11:30']])
  assert.deepEqual([a.state, a.result.at, w.does('open'), w.c.acts('go') > 0, w.c.asked.filter((x) => x.call === 'node/press').length], ['done', { day: '2027-01-10', time: '11:30' }, 1, true, 0])
  const card = await w.card(); assert.deepEqual([card.state, card.dot, card.line, card.quiet, card.when, keys(card), card.look], ['booked', 'green', 'Забронировано', 'Ответ ресторана записан в дело', 'воскресенье, 11:30–12:00', [], null])
  assert.match(await record(w), /^Ресторан, тест: Спасибо, Роман\. Столик за вами\.$/); assert.deepEqual((await w.events()).map((e) => [e.title, e.state]).sort(), [['Забронировать столик', 'done'], ['Столик в ресторане', 'open']]); assert.equal(entry(w).time, '11:30')
  assert.deepEqual([(await w.open()).length, w.maps.length], [0, 0], 'nothing more is asked, and the site is looked for on no map')
  assert.equal((await w.sql("SELECT COUNT(*) AS n FROM tg_actions WHERE input LIKE '%roman.b@%'", []))[0].n, 0, 'the address is in no action'); assert.equal((await w.sql("SELECT COUNT(*) AS n FROM tg_chrome_last WHERE data LIKE '%roman.b@%'", []))[0].n, 0)
  // told again, by a second look or after a restart: one record, one end
  await siteOver(w.sql, w.dir, await showOf(w.sql)); await siteOver(w.sql, w.dir, { ...await showOf(w.sql), id: 'another-show' }); assert.equal((await w.sql("SELECT COUNT(*) AS n FROM tg_thread_events WHERE text LIKE '%Столик за вами%'", []))[0].n, 1)
  // something newer is said in the talk: the matter's own card speaks for it
  await later(5000, async () => { await w.write('Спасибо'); assert.deepEqual(await w.cards(), []) })
})
test('🔒 the other order of the two events is the same plan: the booking is found by its tool, the visit by its kind', async () => {
  const w = await world({ forms: { [PHRASE]: spoil(PLAN, { events: [booking, visit] }) } }); await w.begin(); await w.until((s) => s?.phase === 'done')
  const ev = await w.events(), a = await w.act(); assert.deepEqual([ev.find((e) => e.id === a.input.visit).title, ev.find((e) => e.id === a.event).title, a.state, ev.find((e) => e.id === a.event).day], ['Столик в ресторане', 'Забронировать столик', 'done', null])
  const call = { what: 'call', title: 'Позвонить' }, meal = { what: 'meal', title: 'Стол' }, cut = { what: 'visit', title: 'Стрижка' }; assert.deepEqual([visitFor([call, booking, meal], 'restaurant'), visitFor([booking, call, cut], 'barbershop'), visitFor([booking], 'restaurant')], [meal, cut, null])
})
test('🔒 no day was said: the visit is asked when, the booking never, and nothing opens until the hour stands', async () => {
  const words = 'Закажи столик в тестовом ресторане на двоих', form = { ...PLAN, events: [{ ...visit, day: null, at: null }, { ...booking, action: { ...booking.action, site: { name: 'restaurant', said: [SAID[1]] } } }], ask: { about: 'when', text: 'Когда?' } }, when = 'В воскресенье в 11:30'
  const w = await world({ forms: { [words]: form, [when]: { events: [{ ...visit, title: 'Столик в ресторане' }], finish: false } } }); await w.write(words)
  const q = (await w.open()); assert.deepEqual([q.map((x) => x.kind), w.does('open'), await w.cards()], [['when'], 0, []]); const about = JSON.parse(q[0].about).event, ev = await w.events(); assert.equal(ev.find((e) => e.id === about).title, 'Столик в ресторане')
  await w.write(when); await w.tap('30 минут'); await w.until((s) => s?.phase === 'asks' && !s.auto && s.ask && !s.ask.goOn); assert.deepEqual(told(w.opening()), [['на двоих', null], ['2027-01-10', '2027-01-10'], ['11:30', '11:30']])
  // words that waited are not live, and the matter asks all the same: a booking that has not begun holds nothing
  const late = await world({ forms: { [words]: { ...form, ask: null } } }); await write(late.at(), { text: words }); await later(20 * 60_000, late.turn); assert.deepEqual((await late.open()).map((x) => x.kind), ['when'])
})
test('🔒 a restaurant with no name of its own: «where» is asked, nothing of a site', async () => {
  const words = 'Закажи столик на воскресенье', w = await world({ forms: { [words]: { title: 'Столик', events: [{ ...visit, place: null }], ask: { about: 'where', text: 'В каком ресторане?' }, finish: false } } }); await w.write(words); await w.turn()
  assert.deepEqual([await w.acts(), w.does('open'), await w.cards()], [[], 0, []]); assert.ok((await w.open()).length)
})
test('🔒 a meeting with a partner opens no browser, though the sites stand in the input', async () => {
  const words = 'Запиши встречу с партнёром в среду в 15:00 на час', w = await world({ forms: { [words]: { title: 'Встреча с партнёром', events: [{ title: 'Встреча с партнёром', what: 'meeting', day: '2027-01-06', at: '15:00', minutes: 60 }], finish: false } } }); await w.write(words); await w.turn()
  assert.match(w.inputs[0], /The sites that book/); assert.deepEqual([(await w.acts()).length, w.c.asked.length, await w.cards()], [0, 0, []])
})
test('🔒 no browser here: no line, and a tool named «site» is never accepted; the visit is planned as today', async () => {
  const w = await world({ given: false }); await w.write(PHRASE); await w.turn(); assert.doesNotMatch(w.inputs[0], /sites that book|fractera|Ресторан, тест/); assert.deepEqual([(await w.acts()).length, (await w.events()).map((e) => e.title), w.c.shows().length], [0, ['Столик в ресторане'], 0])
  assert.deepEqual(soundPlan(PLAN).events.map((e) => [e.title, e.action ?? null]), [['Столик в ресторане', null]]); const site = (raw) => soundSite(raw, PHRASE, '2027-01-04'); assert.equal(soundPlan(PLAN, { site }).events[1].action.tool, 'site')
  for (const name of ['bank', null, 'Restaurant']) assert.equal(soundPlan(spoil(PLAN, { events: [visit, { ...booking, action: { ...booking.action, site: { name, said: [] } } }] }), { site }).events.length, 1, 'a site that is not in the list')
  assert.match(siteLine('en'), /^The sites that book for them: restaurant — «Restaurant, test», a table; barbershop — «Barbershop, test», a haircut or styling$/)
})
test('🔒 what he did not say is dropped, letter for letter', () => {
  const s = soundSite({ name: 'restaurant', said: [...SAID, { about: 'курить', words: 'для некурящих' }, { about: 'имя', words: 'Анна' }] }, BARE, '2027-01-04'); assert.deepEqual(s.pairs.map((p) => p.words), ['снаружи', 'на двоих', 'Роман', 'ro…@example.org']); assert.deepEqual(s.when.map((p) => p.iso), ['2027-01-10', '11:30'])
})
test('🔒 the day does not hold this hour, or nobody could check it: the hour never goes into «said», in no pair of them, and the site asks for it — the plain question; nothing of his is moved', async () => {
  const both = [{ about: 'когда', words: 'на воскресенье на 11:30', day: '2027-01-10', time: '11:30' }, { about: 'заметка', words: 'ресторане на воскресенье на 11:30' }, SAID[0], SAID[1]]
  for (const [fits, quiet] of [[false, null], [null, 'День не проверил']]) for (const said of [SAID, both]) {
    const w = await world({ fits, forms: { [PHRASE]: spoil(PLAN, { events: [visit, { ...booking, action: { ...booking.action, site: { name: 'restaurant', said } } }] }) } }); saveSchedule(w.dir, { repeatsPaused: false, schedules: [{ id: 'gym', event: 'node-notice', name: 'Спортзал', message: 'Спортзал', start: '2027-01-10', time: '10:30', repeat: 'once', minutes: 90, what: 'sport', enabled: true, saidAt: '2027-01-01T00:00:00.000Z', tz: 'Atlantic/Canary' }] })
    const gym = () => JSON.stringify(readSchedule(w.dir).schedules.find((s) => s.id === 'gym')), was = gym(); await w.begin(); const s = await w.until((x) => x?.phase === 'asks' && x.ask && !x.ask.goOn && !x.auto); assert.equal(s.ask.kind, 'time')
    assert.doesNotMatch(JSON.stringify(w.opening().said), /11:30|на 11/); assert.equal(told(w.opening()).some(([, iso]) => iso === '2027-01-10'), true)
    const c = await w.card(); assert.deepEqual([c.state, c.more, c.quiet, keys(c)], ['asks', 'Ресторан спрашивает: В какое время?', quiet, ['Ответить']]); assert.equal(gym(), was)
  }
})
test('🔒 a taken hour ends in the same plain question; the hour chosen on the site is where the visit stands then, and nothing else has moved', async () => {
  const words = PHRASE.replace('11:30', '13:00'), said = SAID.map((p) => (p.time ? { ...p, words: 'на 13:00', time: '13:00' } : p)), w = await world({ forms: { [words]: spoil(PLAN, { events: [{ ...visit, at: '13:00' }, { ...booking, action: { ...booking.action, site: { name: 'restaurant', said } } }] }) } })
  await w.begin('30 минут', words); let s = await w.until((x) => x?.phase === 'asks' && x.ask?.kind === 'time' && !x.ask.goOn); assert.equal((await w.card()).more, 'Ресторан спрашивает: В какое время?'); assert.equal(entry(w).time, '13:00')
  await moveShow(w.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'pick', options: ['6:30 PM'] }); await w.until((x) => x?.phase === 'done'); assert.deepEqual([(await w.act()).result.at, entry(w).start, entry(w).time], [{ day: '2027-01-10', time: '18:30' }, '2027-01-10', '18:30']); assert.equal((await w.card()).when, 'воскресенье, 18:30–19:00')
})
test('🔒 B, the first switch is off: one key opens the window with what was said; the press there begins the show, and its end comes into the matter', async () => {
  const w = await world({ switches: NONE }); await w.begin(); const a = await w.act(), c = await w.card(); assert.deepEqual([c.state, c.line, keys(c), a.state, a.result.waits, w.does('open')], ['open', 'Предварительно, ресторан ещё не подтвердил', ['Открыть ресторан'], 'running', 'open', 0])
  const r = await openSite(w.sql, a.id, w.sites); assert.deepEqual(r, { ok: true, href: `/browser/connect?wish=${wishId(a)}` }); const wish = await wishOf(w.sql, wishId(a)); assert.equal(wish.action, a.id)
  const show = async () => showOf(w.sql); await beginShow(w.io, { id: 'of-the-phone', page: wish.page, tongue: 'ru', initData: 'launch', wish }); await w.until((s) => s?.phase === 'asks'); assert.equal(w.opening().press, 'press:plain')
  for (let n = 0; n < 12; n++) { const s = await show(); if (s.phase === 'done') break; if (s.phase === 'asks') await moveShow(w.io, { id: s.id, move: s.ask.move, initData: 'launch', ...(s.ask.said ? { do: 'said' } : s.ask.go ? { do: 'press' } : { do: 'pick', options: [s.ask.options[0].name] }) }); await w.until((x) => ['asks', 'done'].includes(x.phase)) }
  assert.deepEqual([(await show()).phase, (await w.act()).state, (await w.card()).state], ['done', 'done', 'booked'])
})
test('🔒 B, the second switch is off: all is chosen and nothing is sent until the press; B, the site asks what was not said', async () => {
  const w = await world({ switches: STEPS }); await w.begin(); await w.until((s) => s?.phase === 'asks' && s.ask?.kind === 'send'); let c = await w.card(); assert.deepEqual([c.state, c.more, keys(c)], ['send', 'Всё выбрано, осталось отправить', ['Проверить и отправить']]); assert.equal(w.shows().some((x) => x.do === 'press'), false); assert.equal((await w.act()).state, 'running')
  const v = await world({ switches: ALL }); await v.begin('30 минут', BARE); await v.until((s) => s?.phase === 'asks' && !s.ask?.goOn && s.ask); c = await v.card(); assert.deepEqual([c.state, c.more, keys(c), c.dot], ['asks', 'Ресторан спрашивает: Что-нибудь добавить?', ['Ответить'], 'orange'])
})
test('🔒 E: «Не отправлять» leaves the table not booked and says so until he presses; «Ещё раз» is a new show of his press alone, «Сделаю сам» is his, «Снять из дня» takes the visit away', async () => {
  const held = async () => { const w = await world({ switches: STEPS }); await w.begin(); await w.until((s) => s?.phase === 'asks' && s.ask?.kind === 'send'); assert.equal((await holdSite(w.sql, w.dir, (await w.act()).id, w.sites)).ok, true); await w.until(async () => (await w.act()).state === 'failed'); return w }
  const w = await held(), c = await w.card(); assert.deepEqual([c.state, c.dot, c.line, c.more, keys(c)], ['failed', 'gray', 'Столик не забронирован', 'Не вышло. Ты нажал «Не отправлять».', ['Ещё раз', 'Сделаю сам', 'Снять из дня']]); assert.doesNotMatch(JSON.stringify(c), /редварительно/)
  const begun = w.does('open'); await w.turn(); await w.turn(); assert.equal(w.does('open'), begun, 'nothing goes again by itself'); await w.tap('Ещё раз'); await w.until((s) => s?.phase === 'asks' && s.ask?.kind === 'send'); assert.deepEqual([w.does('open'), (await w.act()).round, (await w.card()).state], [begun + 1, 1, 'send'])
  // a second press of the very same key moves nothing
  const q = (await w.sql("SELECT id FROM tg_questions WHERE kind = 'site' ORDER BY rowid DESC LIMIT 1", []))[0]; assert.equal((await press(w.at(), { question: q.id, v: 'b:0' })).ok, false); await w.turn(); assert.equal(w.does('open'), begun + 1)
  const mine = await held(); await mine.tap('Сделаю сам'); assert.deepEqual([(await mine.act()).tool, await mine.cards(), entry(mine).enabled, (await mine.open()).length], ['person', [], true, 0])
  const off = await held(); await off.tap('Снять из дня'); assert.deepEqual([(await off.events()).map((e) => e.state), entry(off)?.enabled ?? false, (await off.cards()).length, (await off.sql('SELECT state FROM tg_nodes', []))[0].state], [['cancelled', 'cancelled'], false, 0, 'cancelled'])
})
test('🔒 a break in the middle leaves no «предварительно»: the question whose time is over, a Chrome that is gone, a show that vanished, the browser switched off — each says what came of it', async () => {
  const w = await world(); await w.begin('30 минут', BARE); await w.until((s) => s?.phase === 'asks' && s.ask && !s.ask.goOn)
  await later(FIVE, async () => { const c = await w.card(); assert.deepEqual([c.state, c.line], ['failed', 'Столик не забронирован'], 'before anybody has told the matter'); await later(60_000, async () => { await w.turn(); assert.deepEqual([(await w.act()).state, (await w.card()).more], ['failed', 'Не вышло. Сайт ждал ответа пять минут, время вышло.']) }) })
  const gone = await world({ show: () => no('chrome_gone: x') }); await gone.begin(); await gone.until(async () => (await gone.act()).state === 'failed'); assert.deepEqual([(await gone.card()).more, keys(await gone.card())], ['Не вышло. Chrome сейчас не на связи.', ['Ещё раз', 'Сделаю сам', 'Снять из дня']])
  const lost = await world(); await lost.begin('30 минут', BARE); await lost.until((s) => s?.phase === 'asks' && s.ask && !s.ask.goOn); await lost.sql("DELETE FROM tg_chrome_last WHERE what = 'show'", []); assert.doesNotMatch(JSON.stringify(await lost.card()), /редварительно/); await later(70_000, lost.turn); assert.deepEqual([(await lost.act()).result.end, lost.does('open')], ['unknown', 1])
  const off = await world(); await off.write(PHRASE); off.given = false; await off.tap('30 минут'); assert.deepEqual([(await off.card()).more, off.does('open')], ['Не вышло. Браузер выключен.', 0])
})
test('🔒 F: a pressed button whose end nobody saw is «unknown»: nothing is pressed again, «Пришло» books it, «Не пришло» leads to the three keys', async () => {
  for (const key of ['Пришло', 'Не пришло']) {
    const w = await world({ story: { outcome: 'unknown' } }); await w.begin(); await w.until((s) => s?.phase === 'done'); const c = await w.card(), moves = w.shows().length; assert.deepEqual([c.state, c.line, keys(c)], ['unknown', 'Кнопку нажал, ответа сайта не увидел. Посмотри вкладку и почту', ['Пришло', 'Не пришло']]); await w.turn(); await later(120_000, w.turn); assert.equal(w.shows().length, moves)
    await w.tap(key); const now = await w.card(); assert.deepEqual([now.state, now.more, w.shows().length], key === 'Пришло' ? ['booked', null, moves] : ['failed', 'Не вышло. Подтверждение не пришло.', moves]); if (key === 'Не пришло') assert.deepEqual(keys(now), ['Ещё раз', 'Сделаю сам', 'Снять из дня'])
  }
  const s = { phase: 'refused', word: 'chrome_gone', pressed: true }; assert.equal(endOfShow(s, 0).end, 'unknown'); assert.equal(endOfShow({ ...s, pressed: false }, 0).end, 'failed'); assert.equal(endOfShow({ phase: 'done', outcome: 'told', said: { page: 'Closed today', local: null } }, 0).end, 'failed', 'no button was pressed: nobody booked')
})
test('🔒 the same words twice, and what is booked already: one booking, one show', async () => {
  const w = await world({ forms: { 'Забронируй его ещё раз': { events: [{ ...booking }], finish: false } } }); await w.begin(); await w.until((s) => s?.phase === 'done'); const m = (await w.acts())[0].matter, { said } = await import('./loop.mjs'); await said(w.sql, w.dir, { id: 'twice', matter: m, text: 'Забронируй его ещё раз', now: new Date(), live: true, desk: {} }); await w.turn(); assert.deepEqual([(await w.acts()).length, w.does('open')], [1, 1])
})
test('🔒 one show at a time: a second booking waits and its card says so; the first is never pushed out, and when it is over the second begins by itself', async () => {
  const other = PHRASE.replace('воскресенье', 'субботу'), day = { title: 'Второй столик', day: '2027-01-09' }, said = SAID.map((p) => (p.day ? { ...p, words: 'на субботу', day: '2027-01-09' } : p)), form = spoil(PLAN, { title: 'Второй столик', events: [{ ...visit, ...day }, { ...booking, title: 'Забронировать второй', action: { ...booking.action, site: { name: 'restaurant', said } } }] })
  const w = await world({ forms: { [other]: form } }); await w.begin('30 минут', BARE); const s = await w.until((x) => x?.phase === 'asks' && x.ask && !x.ask.goOn); await w.write(other); await w.tap('30 минут'); const cards = await w.cards()
  assert.deepEqual([cards.map((c) => [c.title, c.state, c.quiet, keys(c)]), w.does('open')], [[['Столик в ресторане', 'asks', null, ['Ответить']], ['Второй столик', 'goes', 'Chrome занят другой бронью, начну после неё', ['Не отправлять']]], 1])
  assert.ok(await wishOf(w.sql, s.wish), 'what was said for the first one is kept while it goes')
  await holdShow(w.io, s.id); await w.until((x) => x?.phase === 'done'); await later(30_000, w.turn); await w.until((x) => x?.phase === 'done' && x.outcome === 'told'); assert.deepEqual([w.does('open'), (await w.acts()).map((a) => a.state)], [2, ['failed', 'done']])
})
test('🔒 «стоп» stops the show and nothing of it stands on', async () => {
  const w = await world({ switches: STEPS }); await w.begin(); await w.until((s) => s?.phase === 'asks' && s.ask?.kind === 'send'); await stopMatter(w.sql, w.dir, (await w.act()).matter, { id: 'stop' }); await w.turn(); await w.until(async () => (await w.act()).state === 'cancelled'); assert.deepEqual([(await showOf(w.sql))?.outcome, await w.cards(), w.shows().some((x) => x.do === 'press')], ['held', [], false])
})
test('🔒 a clock nine hours off, both ways: «в воскресенье в 11:30» is theirs on the site, in the calendar and on the card, whatever the process lives by', async () => {
  const was = process.env.TZ
  try { for (const tz of ['Asia/Tokyo', 'America/Anchorage']) { confirmClock(personDir, tz); process.env.TZ = 'UTC'; const w = await world({ zone: tz }); await w.begin(); await w.until((s) => s?.phase === 'done'); const s = readSchedule(w.dir, tz).schedules.find((x) => x.name === 'Столик в ресторане' && !x.ask), me = w.asked.at(-1).matters.at(-1)
    assert.deepEqual([told(w.opening()).slice(-2).map(([, iso]) => iso), `${s.start} ${s.time}`, (await w.card()).when], [['2027-01-10', '11:30'], '2027-01-10 11:30', 'воскресенье, 11:30–12:00'], tz); assert.ok(w.asked.some((q) => q.matters.some((m) => m.from === (tz === 'Asia/Tokyo' ? '2027-01-10T02:30:00.000Z' : '2027-01-10T20:30:00.000Z'))), JSON.stringify(me)) } } finally { confirmClock(personDir, 'Atlantic/Canary'); process.env.TZ = was }
})
test('🔒 nobody has confirmed the clock: it is asked, the words wait and no site is opened; confirmed — they go on by themselves', async () => {
  confirmClock(personDir, null)
  try { const w = await world(); await w.write(PHRASE); assert.deepEqual([w.clockAsked, (await w.acts()).length, (await w.events()).length, w.does('open')], [1, 0, 0, 0]); confirmClock(personDir, 'Atlantic/Canary'); await clockCame(w.sql, w.dir); await w.turn(); await w.tap('30 минут'); await w.until((s) => s?.phase === 'done'); assert.equal((await w.act()).state, 'done') } finally { confirmClock(personDir, 'Atlantic/Canary') }
})

// ── the visit is moved while its booking is on its way (the review of 2 January 2027) ──
const LATER = 'Давай лучше на 12:30', DAY_ON = 'Давай лучше в субботу', LONGER = 'Пусть будет на час', GONE = 'Не надо столика'
const MOVES = { [LATER]: { events: [{ ...visit, at: '12:30' }], finish: false }, [DAY_ON]: { events: [{ ...visit, day: '2027-01-09' }], finish: false }, [LONGER]: { events: [{ ...visit, minutes: 60 }], finish: false } }
/** They change the plan; `turn: false` — the loop has not turned yet. */
const change = async (w, text, { turn = true } = {}) => { const m = (await w.acts())[0].matter; await write(w.at(), { text, change: m }); if (turn) await w.turn() }
/** The hour is moved by another hand, with no loop after it: the map of the day, a command of another process. */
const byHand = async (w, at, day = '2027-01-10') => { const s = entry(w), r = await moveAll(w.sql, w.dir, [{ entry: s.id, at: Date.parse(`${day}T${at}:00Z`) / 1000 }], new Date()); assert.equal(r.length, 1) }
const stands = (w) => `${entry(w)?.start} ${entry(w)?.time}`, sent = (w) => w.shows().some((x) => x.do === 'press'), E12 = ['failed', 'воскресенье, 12:30–13:00', 'Столик не забронирован', 'Не вышло. Час этого дела уже другой.', ['Ещё раз', 'Сделаю сам', 'Снять из дня']]
const face = (c) => [c.state, c.when, c.line, c.more, keys(c)], SEND = (s) => s?.phase === 'asks' && s.ask?.kind === 'send', ASKS = (s) => s?.phase === 'asks' && s.ask && !s.ask.goOn

test('🔒 moved while all is chosen: held in the same turn, E with the words that are there and three keys, nothing is sent; nothing begins anew by itself, «Ещё раз» books the new hour', async () => {
  const note = { about: 'заметка', words: 'ресторане на воскресенье на 11:30' }, form = spoil(PLAN, { events: [visit, { ...booking, action: { ...booking.action, site: { name: 'restaurant', said: [note, ...SAID] } } }] })
  const w = await world({ switches: STEPS, forms: { ...MOVES, [PHRASE]: form } }); await w.begin(); const s = await w.until(SEND); await change(w, LATER)
  assert.deepEqual([(await showOf(w.sql)).outcome, (await showOf(w.sql)).why, (await w.act()).state, (await w.act()).why], ['held', 'hour', 'failed', 'hour']); assert.deepEqual(face(await w.card()), E12); assert.equal(stands(w), '2027-01-10 12:30'); assert.equal(sent(w), false)
  assert.doesNotMatch(JSON.stringify(await w.sql('SELECT text FROM tg_thread_events', [])), /Ты нажал/); await moveShow(w.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'press' }); await w.turn(); await later(90_000, w.turn); assert.deepEqual([sent(w), w.does('open')], [false, 1])
  await w.tap('Ещё раз'); await w.until(ASKS); const said = told(w.shows().filter((x) => x.do === 'open').at(-1)); assert.deepEqual(said.slice(-2), [['на воскресенье', '2027-01-10'], ['12:30', '12:30']]); assert.doesNotMatch(JSON.stringify(said), /11:30/)
})
test('🔒 moved while the site asks: the same end, in the same turn', async () => {
  const w = await world({ forms: MOVES }); await w.begin('30 минут', BARE); await w.until(ASKS); await change(w, LATER); assert.deepEqual(face(await w.card()), E12); assert.deepEqual([(await w.act()).why, sent(w), stands(w)], ['hour', false, '2027-01-10 12:30'])
})
test('🔒 moved while the road goes by itself, by a hand no loop has heard of: not a move more is made, and nothing is sent though both switches are on', async () => {
  const w = await world({ forms: MOVES }), act = w.c.show; let n = 0, at = null; w.c.show = async (i, k) => { if (i.do === 'go' && ++n === 3) { await byHand(w, '12:30'); at = await w.card() } return act(i, k) }
  await w.begin(); await w.until((s) => s?.phase === 'done'); assert.deepEqual([w.does('go'), (await showOf(w.sql)).outcome, (await showOf(w.sql)).pressed === true], [3, 'held', false]); assert.deepEqual([at.state, at.line, at.more, keys(at)], ['failed', 'Столик не забронирован', 'Не вышло. Час этого дела уже другой.', []]); assert.deepEqual(face(await w.card()), E12); assert.equal(stands(w), '2027-01-10 12:30')
})
test('🔒 a press of the person for the hour of before, when nobody has looked yet, sends nothing; until it is held the card promises nothing beside the new hour', async () => {
  const w = await world({ switches: STEPS }); await w.begin(); const s = await w.until(SEND); await byHand(w, '12:30'); const c = await w.card(); assert.deepEqual([c.state, c.when, c.more, keys(c)], ['failed', 'воскресенье, 12:30–13:00', 'Не вышло. Час этого дела уже другой.', []]); assert.doesNotMatch(JSON.stringify(c), /Всё выбрано|редварительно/)
  await moveShow(w.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'press' }); await w.until(async () => (await w.act()).state === 'failed'); assert.equal(sent(w), false); assert.deepEqual(face(await w.card()), E12)
})
test('🔒 only the day is moved: held too, though no hour was told', async () => {
  for (const fits of [true, false]) { const w = await world({ fits, forms: MOVES }); await w.begin('30 минут', BARE); await w.until(ASKS); await change(w, DAY_ON); assert.deepEqual([(await w.act()).why, stands(w), (await w.card()).when], ['hour', '2027-01-09 11:30', 'суббота, 11:30–12:00']); assert.equal(sent(w), false) }
})
test('🔒 no hour was told and none is chosen on the site: its question stands on, and the visit stays where the person put it; one that is chosen already is another hour', async () => {
  const w = await world({ fits: false, forms: MOVES }); await w.begin(); let s = await w.until(ASKS); assert.equal(s.ask.kind, 'time'); await change(w, LATER); let c = await w.card(); assert.deepEqual([c.state, c.when, c.more], ['asks', 'воскресенье, 12:30–13:00', 'Ресторан спрашивает: В какое время?'])
  s = await showOf(w.sql); await moveShow(w.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'pick', options: ['6:30 PM'] }); await w.until((x) => x?.phase === 'done'); assert.deepEqual([(await w.act()).state, (await w.act()).result.at, stands(w)], ['done', { day: '2027-01-10', time: '18:30' }, '2027-01-10 12:30']); assert.match(await record(w), /^Ресторан, тест \(воскресенье, 10 января, 18:30\): Спасибо/); assert.equal(await w.card(), null, 'no «Забронировано» beside an hour nobody booked')
  const v = await world({ fits: false, switches: STEPS, forms: MOVES }); await v.begin(); s = await v.until(ASKS); await moveShow(v.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'pick', options: ['6:30 PM'] }); await v.until(SEND); await change(v, LATER); assert.deepEqual([(await v.act()).why, sent(v)], ['hour', false])
  // moved to the very hour that was chosen there: nothing differs, it goes on
  const u = await world({ fits: false, switches: STEPS }); await u.begin(); s = await u.until(ASKS); await moveShow(u.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'pick', options: ['6:30 PM'] }); s = await u.until(SEND); await byHand(u, '18:30'); await u.turn(); assert.equal((await u.card()).state, 'send'); await moveShow(u.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'press' }); await u.until((x) => x?.phase === 'done'); assert.deepEqual([(await u.card()).state, stands(u)], ['booked', '2027-01-10 18:30'])
})
test('🔒 the button is pressed already: it is not called back, what is booked is booked, the visit stays where the person put it and the record names the hour of the table; its end unseen — «Пришло» says the same', async () => {
  for (const outcome of ['told', 'unknown']) {
    const w = await world({ switches: STEPS, story: { outcome } }), act = w.c.show; let card = null; await w.begin(); const s = await w.until(SEND); w.c.show = async (i, k) => { if (i.do === 'press') { await byHand(w, '12:30'); await w.turn(); card = await w.card() } return act(i, k) }
    await moveShow(w.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'press' }); await w.until((x) => x?.phase === 'done'); assert.deepEqual([card.state, keys(card)], ['unknown', []], 'pressed, and nobody knows yet'); assert.doesNotMatch(JSON.stringify(card), /редварительно|Всё выбрано/)
    if (outcome === 'unknown') { assert.equal((await w.card()).state, 'unknown'); await w.tap('Пришло') }
    assert.deepEqual([(await w.act()).state, (await w.act()).result.at, stands(w), await w.card()], ['done', { day: '2027-01-10', time: '11:30' }, '2027-01-10 12:30', null]); assert.match(await record(w), /^Ресторан, тест \(воскресенье, 10 января, 11:30\): /)
  }
})
test('🔒 an hour chosen on the site and an end nobody saw: «Пришло» puts the visit at that hour, for it stood where it stood', async () => {
  const w = await world({ fits: false, story: { outcome: 'unknown' } }); await w.begin(); const s = await w.until(ASKS); await moveShow(w.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'pick', options: ['6:30 PM'] }); await w.until((x) => x?.phase === 'done'); await w.tap('Пришло'); assert.deepEqual([(await w.act()).result.at, stands(w), (await w.card()).state], [{ day: '2027-01-10', time: '18:30' }, '2027-01-10 18:30', 'booked'])
})
test('🔒 it waits for «Открыть ресторан»: nothing ends, the site is told the new hour; begun from the phone and moved then, it is held like any other', async () => {
  const w = await world({ switches: NONE, forms: MOVES }); await w.begin(); await change(w, LATER); let c = await w.card(), a = await w.act(); assert.deepEqual([c.state, c.when, a.state, keys(c)], ['open', 'воскресенье, 12:30–13:00', 'running', ['Открыть ресторан']])
  await openSite(w.sql, a.id, w.sites); const wish = await wishOf(w.sql, wishId(a)); assert.deepEqual([wish.stood, wish.pairs.map((p) => p.iso).filter(Boolean)], [{ day: '2027-01-10', time: '12:30', told: true }, ['2027-01-10', '12:30']]); assert.doesNotMatch(JSON.stringify(wish.pairs), /11:30/)
  await beginShow(w.io, { id: 'of-the-phone', page: wish.page, tongue: 'ru', initData: 'launch', wish }); await w.until((s) => s?.phase === 'asks'); await byHand(w, '13:00'); await w.turn(); c = await w.card(); a = await w.act(); assert.deepEqual([c.state, c.more, a.why], ['failed', 'Не вышло. Час этого дела уже другой.', 'hour'])
})
test('🔒 the length alone ends nothing', async () => {
  const w = await world({ switches: STEPS, forms: MOVES }); await w.begin(); await w.until(SEND); await change(w, LONGER); const c = await w.card(); assert.deepEqual([c.state, c.when, (await w.act()).state, (await showOf(w.sql)).phase], ['send', 'воскресенье, 11:30–12:30', 'running', 'asks'])
})
test('🔒 the visit is taken away while its booking is on its way: held, nothing is sent, and nothing is asked', async () => {
  const w = await world({ switches: STEPS, forms: { [GONE]: { events: [], finish: false } } }); await w.begin(); const s = await w.until(SEND), a = await w.act()
  await inMatter(w.sql, w.dir, { id: 'gone', kind: 'mark', matter: a.matter }, async (h, file) => { await over(h, file, (await h.events(file.id)).find((e) => e.id === a.input.visit), 'cancelled'); return {} }); await moveShow(w.io, { id: s.id, move: s.ask.move, initData: 'launch', do: 'press' }); await w.turn(); await w.until(async () => (await w.act()).state === 'cancelled')
  assert.deepEqual([sent(w), await w.cards(), (await w.open()).filter((q) => q.kind === 'site').length], [false, [], 0])
})
