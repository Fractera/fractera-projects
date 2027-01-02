// npm run test:chrome — the permissions of sites, a wish and the road that goes by itself (core step 1043, part W2, `1043/contract-sites.md`), over the very doors and the stand-in engine of `show.world.mjs`.
import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { kindOf, newNumber } from './neighbour.mjs'
import { askOf, sayWords } from './question.mjs'
import { PAGES as PAGES_OF } from './show.stand.mjs'
import { beginShow } from './show.mjs'
import { no, rest, world } from './show.world.mjs'
import { isSwitch, nameOf, PAGES, SWITCHES } from './site.mjs'
import { sitesIn, sitesLine } from './sites.mjs'
import { keepSwitch, lastOf, showOf, swapShow } from './store.mjs'
import { standsMessage } from './wish-bot.mjs'
import { pairsOf, settleDay, settleTime, soundWish, wishInput } from './wish.mjs'

const OFF = { steps: false, send: false, projects: false }, calls = (w, name) => w.asked.filter((x) => x.call === name).map((x) => x.body)

test('🔒 both sites stand always, all off at first; on — signed for that switch of that site, off — by no press; the first off takes the second with it and never gives it back', async () => {
  const w = await world(); assert.deepEqual(await w.switches(), [200, { ok: true, sites: { restaurant: OFF, barbershop: OFF } }])
  assert.deepEqual((await w.turn({ page: 'restaurant', switch: 'steps', on: true }))[1].sites, { restaurant: { ...OFF, steps: true }, barbershop: OFF })
  const [press] = calls(w, 'node/press'), set = calls(w, 'chrome/sites').at(-1); assert.equal(press.what, createHash('sha256').update('chrome/sites set fractera.ai/test-restaurant steps on').digest('hex')); assert.deepEqual([set.input, kindOf(set.number)], [{ do: 'set', site: 'fractera.ai/test-restaurant', switch: 'steps', to: 'on', press: `press:${press.what}` }, 'p'])
  await w.turn({ page: 'restaurant', switch: 'send', on: true }); await w.turn({ page: 'restaurant', switch: 'projects', on: true }); assert.deepEqual((await w.switches())[1].sites.restaurant, { steps: true, send: true, projects: true })
  const signed = calls(w, 'node/press').length, off = (await w.turn({ page: 'restaurant', switch: 'steps', on: false }))[1]; assert.deepEqual([off.sites.restaurant, calls(w, 'node/press').length, 'press' in calls(w, 'chrome/sites').at(-1).input], [{ ...OFF, projects: true }, signed, false])
  assert.deepEqual((await w.turn({ page: 'restaurant', switch: 'steps', on: true }))[1].sites.restaurant, { steps: true, send: false, projects: true })
})
test('🔒 a forged «on» turns nothing: no launch, a launch of another bot, a press of another switch, a page that is not ours; the second before the first', async () => {
  for (const reason of ['no-data', 'stale', 'not-owner']) { const w = await world({ unsigned: reason }), r = await w.turn({ page: 'restaurant', switch: 'steps', on: true }); assert.equal(r[1].ok, false); assert.equal(calls(w, 'chrome/sites').length, 0, 'the engine is not even asked') }
  const w = await world(), permits = w.permits; w.permits = (i) => permits(i.press ? { ...i, press: `press:${createHash('sha256').update('chrome/sites set fractera.ai/test-restaurant projects on').digest('hex')}` } : i); assert.deepEqual([(await w.turn({ page: 'restaurant', switch: 'steps', on: true }))[1].error, (await w.switches())[1].sites.restaurant.steps], ['press_foreign', false]); w.permits = permits
  assert.equal((await w.turn({ page: 'barbershop', switch: 'send', on: true }))[1].error, 'steps_first')
  const asked = w.asked.length; w.own = false; assert.equal((await w.turn({ page: 'restaurant', switch: 'steps', on: true }))[0], 403); w.own = true; w.admin = 403; assert.equal((await w.switches())[0], 403); w.admin = 200
  for (const b of [{ page: 'bank', switch: 'steps', on: true }, { page: 'restaurant', switch: 'pay', on: true }, { page: 'restaurant', switch: 'steps', on: 'true' }]) assert.equal((await w.turn(b))[0], 400); assert.equal(w.asked.length, asked)
})
test('🔒 nothing of the switches is kept here: every look asks the engine, and what cannot be read is off', async () => {
  const w = await world(); await w.switches(); await w.switches(); assert.equal(calls(w, 'chrome/sites').length, 2); assert.equal((await w.sql("SELECT what FROM tg_chrome_last WHERE data LIKE '%projects%' OR data LIKE '%\"steps\"%'")).length, 0)
  assert.deepEqual(sitesIn({ sites: [{ site: nameOf('restaurant'), steps: 'true', send: true, projects: 1 }] }), { restaurant: OFF, barbershop: OFF }); assert.deepEqual([PAGES, SWITCHES.every(isSwitch), isSwitch('pay')], [['restaurant', 'barbershop'], true, false])
  w.permits = () => no('x', 'no_tool'); const [status, r] = await w.switches(); assert.deepEqual([status, r.error, r.sites], [502, 'none', undefined])
  for (const word of ['none', 'silent', 'broken', 'steps_first', 'press_late', 'no_press', 'stale', 'not_owner', 'chair_taken', 'asker_unknown']) for (const l of ['ru', 'en']) { const line = sitesLine(word, l, 30); assert.ok(line.length > 10 && !line.includes('{') && !line.includes(word), line) }
})

const SAID = 'Закажи столик в тестовом ресторане: снаружи, на двоих, 9 января в 11:30, на имя Роман, почта roman.b@example.org'
const FORM = { site: 'restaurant', said: [{ about: 'где сидеть', words: 'снаружи' }, { about: 'сколько человек', words: 'на двоих' }, { about: 'день', words: '9 января', day: '01-09' }, { about: 'время', words: 'в 11:30', time: '11:30' }, { about: 'имя', words: 'Роман' }, { about: 'почта', words: 'roman.b@example.org' }] }
const TABLE = PAGES_OF.table.asks, road = async (switches, more = {}) => { const { form = FORM, words = SAID, story = {}, ...rest } = more, w = await world({ story: { page: 'table', switches: { ...OFF, ...switches }, ...story }, ...rest }); w.said = await w.wish({ words, form, chat: '77' }); return w }
const id = (w) => /wish=([\w-]+)/.exec(w.bot.at(-1).buttons[0].href)?.[1], open = async (w) => (await w.post({ do: 'open', wish: id(w) }))[1].show, does = (w) => w.shows().map((x) => x.input.do)

test('🔒 switch 1 off: the bot answers with one key and nothing is asked of the engine; the key opens the show by a press, and what was said stands marked on every question, one press confirms it', async () => {
  const w = await road({}); assert.deepEqual([w.said[1].kind, w.shows().length, w.bot.length, w.bot[0].buttons.length], ['button', 0, 1, 1])
  let s = await open(w); const { said, press } = w.shows()[0].input; assert.equal(press, 'press:plain')
  assert.deepEqual(said, [{ about: 'где сидеть', words: 'снаружи' }, { about: 'сколько человек', words: 'на двоих' }, { about: 'день', words: '9 января', iso: '2027-01-09' }, { about: 'время', words: 'в 11:30', iso: '11:30' }, { about: 'имя', words: 'Роман' }, { about: 'почта', words: 'roman.b@example.org' }])
  for (const a of TABLE) {
    assert.equal(s.auto, false); const mine = a.about && a.kind !== 'many'; assert.equal(Boolean(s.ask.said), Boolean(mine), a.question.page)
    if (!mine) { s = await w.answer(s, a.go ? { do: 'press' } : { do: 'pick', options: [] }); continue }
    if (a.kind === 'text') assert.deepEqual(s.mark, { value: 'Роман', words: 'Роман' }); if (a.kind === 'mail') assert.deepEqual(s.mark, { value: null, words: 'ro…@example.org' })
    s = await w.answer(s, { do: 'said' })
  }
  assert.deepEqual([s.phase, s.outcome, s.did], ['done', 'told', null], 'the person pressed everything: nothing is told as done without them'); assert.equal(w.shows().every((x) => x.input.press), true); assert.equal(w.shows().filter((x) => x.input.do === 'type').at(-1).input.value, 'roman.b@example.org')
})
test('🔒 switch 1 on, switch 2 off: the road begins with no press and goes by the words, one request for one move; what was not said comes as its question, after the press it goes on; the summary waits for a press', async () => {
  const w = await road({ steps: true }); assert.equal(w.said[1].kind, 'goes'); let s = await w.over(); assert.deepEqual([s.ask.question.page, s.auto, s.ask.chosen.map((c) => c.by)], ['Anything to add?', false, ['steps', 'steps', 'steps', 'steps']])
  assert.deepEqual(does(w), ['open', 'go', 'go', 'go', 'go']); for (const x of w.shows()) assert.equal('press' in x.input, false); for (const x of w.shows().slice(1)) assert.deepEqual(Object.keys(x.input).sort(), ['do', 'move', 'show']); assert.equal(w.asked.filter((x) => x.call === 'node/press').length, 0)
  s = await w.answer(s, { do: 'pick', options: ['High chair'] }); if (s.auto) s = await w.over(); assert.deepEqual([s.ask.kind, s.auto, s.ask.goOn, does(w).slice(5)], ['send', false, null, ['pick', 'go', 'go']])
  assert.deepEqual(s.ask.chosen.map((c) => c.by), ['steps', 'steps', 'steps', 'steps', null, 'steps', 'steps']); assert.equal(s.ask.chosen.at(-1).text.page, 'ro…@example.org')
  s = await w.answer(s, { do: 'press' }); assert.deepEqual([s.outcome, s.did.length, s.did.at(-1).button, s.did.at(-1).by], ['told', 8, true, null])
})
test('🔒 both on: it sends by itself and the end tells what was done without the person; nobody looked, so the bot says it once', async () => {
  const w = await road({ steps: true, send: true }, { form: { ...FORM, said: [...FORM.said, { about: 'добавить', words: 'детский стул' }] }, words: `${SAID}, добавить детский стул` }); while ((await showOf(w.sql))?.phase !== 'done') await rest(5); await rest(20)
  const s = (await w.get())[1].show; assert.deepEqual([s.outcome, s.did.map((c) => c.by), s.did.at(-1).button, s.pressed], ['told', [...Array(7).fill('steps'), 'send'], true, true]); assert.equal(does(w).filter((x) => x === 'go').length, 8); assert.equal(w.asked.filter((x) => x.call === 'node/press').length, 0)
  assert.equal(w.bot.length, 2); assert.match(w.bot[1].text, /Спасибо, Роман/); assert.equal(w.bot[1].buttons.length, 1)
})
test('🔒 the other test site goes the same road, and a switch of one is no right on the other', async () => {
  const w = await world({ story: { page: 'table' } }); await w.turn({ page: 'restaurant', switch: 'steps', on: true }); await w.turn({ page: 'restaurant', switch: 'send', on: true }); const form = { site: 'barbershop', said: FORM.said }
  assert.equal((await w.wish({ words: SAID, form, chat: '77' }))[1].kind, 'button'); await w.turn({ page: 'barbershop', switch: 'steps', on: true }); assert.equal((await w.wish({ words: SAID, form, chat: '77' }))[1].kind, 'goes'); const s = await w.over(); assert.deepEqual([s.page, s.ask.question.page, w.shows()[0].input.url], ['barbershop', 'Anything to add?', 'https://fractera.ai/ru/test-barbershop'])
})
test('🔒 not free: nothing is guessed, that one question comes as today’s screen', async () => {
  const w = await road({ steps: true, send: true }, { form: { site: 'restaurant', said: FORM.said.map((x) => (x.time ? { ...x, words: 'в 13:00', time: '13:00' } : x)) }, words: SAID.replace('11:30', '13:00') }), s = await w.over(); assert.deepEqual([s.ask.kind, s.ask.said, s.auto, does(w).length], ['time', null, false, 4])
})
test('🔒 a switch turned off on the way: the engine refuses, nothing is pressed and `go` is never sent again by itself; the person’s press goes on', async () => {
  const w = await world({ story: { page: 'table', switches: { ...OFF, steps: true } } }), act = w.show; let n = 0; w.show = (i, k) => { if (i.do === 'go' && ++n === 3) w.engine.turned.get(nameOf('restaurant')).steps = false; return act(i, k) }
  await w.wish({ words: SAID, form: FORM, chat: '77' }); let s = await w.over(); assert.deepEqual([s.phase, s.ask.question.page, s.auto, s.word, does(w).filter((x) => x === 'go').length], ['asks', 'Which day?', false, null, 3]); await rest(50); assert.equal(does(w).length, 4)
  w.engine.turned.get(nameOf('restaurant')).steps = true; s = await w.answer(s, { do: 'said' }); if (s.auto) s = await w.over(); assert.equal(s.ask.question.page, 'Anything to add?')
  // the negative control: whatever is refused, one `go` alone is sent
  for (const why of ['press_needed', 'chair_taken', 'claude_silent', 'page_changed', 'plan_limit']) { const v = await world({ story: { page: 'table', switches: { ...OFF, steps: true } } }), does1 = v.show; v.show = (i, k) => (i.do === 'go' ? no(`${why}: x`) : does1(i, k)); await v.wish({ words: SAID, form: FORM, chat: '77' }); const end = await v.over(); await rest(40); assert.equal(v.acts('go'), 1, why); assert.equal(end.phase, why === 'page_changed' ? 'refused' : 'asks', why) }
})
test('🔒 «Не отправлять» on the road: the move that is being made ends, nothing goes after it, the engine is told and the Chrome is free', async () => {
  const w = await world({ story: { page: 'table', switches: { ...OFF, steps: true, send: true } } }), act = w.show; w.show = async (i, n) => { if (i.do === 'go') await rest(80); return act(i, n) }
  await w.wish({ words: SAID, form: FORM, chat: '77' }); while (w.acts('go') < 2) await rest(5); w.id = (await showOf(w.sql)).id; const first = (await w.get())[1].show; assert.deepEqual([first.auto, first.phase, first.stopping], [true, 'moving', false])
  let s = (await w.post({ do: 'hold' }))[1].show; while (s.phase === 'moving') s = (await w.get(`wait=1&at=${s.turn}`))[1].show; await rest(60); assert.deepEqual([s.outcome, w.acts('go'), w.acts('stop'), (await lastOf(w.sql)).busy], ['held', 2, 1, false]); assert.equal(w.bot.length, 1, 'they ended it themselves: the bot says nothing')
})
test('🔒 switch 3: a project’s wish is refused before the show is asked of the engine, and the person hears which project; on — the same road under the same two switches', async () => {
  const matters = { m1: { title: 'День рождения' } }, b = { words: SAID, form: FORM, chat: '77', matter: 'm1' }
  const off = await world({ matters, story: { page: 'table', switches: { ...OFF, steps: true, send: true } } }); assert.equal((await off.wish(b))[1].kind, 'project'); assert.deepEqual([off.shows().length, off.bot.length, off.bot[0].buttons[0].href, (await off.sql("SELECT what FROM tg_chrome_last WHERE what IN ('wish', 'show')")).length], [0, 1, '/ru/browser/sites/restaurant', 0]); assert.match(off.bot[0].text, /День рождения.*отказал/)
  const deaf = await world({ matters, story: { page: 'table' } }); deaf.permits = () => no('x', 'no_tool'); assert.equal((await deaf.wish(b))[1].kind, 'unread'); assert.equal(deaf.shows().length, 0)
  const on = await world({ matters, story: { page: 'table', switches: { ...OFF, steps: true, projects: true } } }); assert.equal((await on.wish(b))[1].kind, 'goes'); assert.equal((await on.over()).ask.question.page, 'Anything to add?'); const ask = await world({ matters, story: { page: 'table', switches: { ...OFF, projects: true } } }); assert.equal((await ask.wish(b))[1].kind, 'button')
  globalThis.W = off; assert.equal((await off.wish({ ...b, matter: 'nobody' }))[0], 404); for (const key of [null, 'another']) { off.admin = 401; assert.equal((await off.wish(b, key))[0], 401) }
})
test('🔒 a show that waits is never pushed out, and «Мой браузер» off goes nowhere', async () => {
  const w = await world({ story: { page: 'table', switches: { ...OFF, steps: true } } }); await w.open(); const n = w.shows().length; assert.equal((await w.wish({ words: SAID, form: FORM, chat: '77' }))[1].kind, 'waits'); assert.equal(w.shows().length, n); assert.match(w.bot[0].text, /Парикмахерская, тест ждёт вашего ответа/)
  const off = await world({ story: { page: 'table', switches: { ...OFF, steps: true } } }); await keepSwitch(off.sql, false); assert.equal((await off.wish({ words: SAID, form: FORM, chat: '77' }))[1].kind, 'off'); assert.equal(off.asked.length, 0)
})
test('🔒 a server started again on the way: the move is looked up, never made twice, and the road goes on', async () => {
  const w = await world({ story: { page: 'table', switches: { ...OFF, steps: true } } }), s = await w.show({ do: 'open', url: 'https://fractera.ai/ru/test-restaurant', lang: 'ru', said: soundWish(FORM, SAID, '2027-01-02').pairs.slice(0, 5).map(({ about, words, iso }) => ({ about, words, ...(iso ? { iso } : {}) })) }), number = newNumber('m'), at = await w.show({ do: 'go', show: s.answer.show, move: 1 }); w.jobs.set(number, at)
  await swapShow(w.sql, null, { v: 2, id: w.id, page: 'restaurant', tongue: 'ru', phase: 'moving', number, sends: ['o-x', number], since: Date.now(), show: s.answer.show, act: 'pick', auto: true, ask: askOf(s.answer).ask, until: Date.now() + 60_000, told: soundWish(FORM, SAID, '2027-01-02').pairs.slice(0, 5) }); let v = (await w.get())[1].show; if (v.auto) v = await w.over(); assert.deepEqual([v.ask.question.page, w.acts('go')], ['Anything to add?', 3])
})
test('🔒 «в субботу» is the person’s Saturday: by their own wall nine hours off; read two ways or with no clock known — no date, and the question comes', async () => {
  const sat = (today) => settleDay('sat', today); assert.deepEqual([sat('2027-01-01'), sat('2027-01-03'), sat('2027-01-02')], ['2027-01-02', '2027-01-09', null], 'said on a Saturday it may be today or a week on')
  assert.deepEqual(['today', 'tomorrow', '+2', '15', '2', '01-15', '12-31', '01-01', '02-30', '2027-02-03', '2026-12-01', 'x', ''].map((d) => settleDay(d, '2027-01-02')), ['2027-01-02', '2027-01-03', '2027-01-04', '2027-01-15', null, '2027-01-15', '2027-12-31', '2028-01-01', null, '2027-02-03', null, null, null])
  assert.deepEqual([['11:30', 'в 11:30'], ['18:00', 'в 6 вечера'], ['18:00', 'at 6 pm'], ['18:00', 'в 6'], ['19:00', 'в 11:30'], ['12:00', 'в полдень'], ['11:30', 'в 11'], ['25:00', 'в 25']].map(([t, w]) => settleTime(t, w)), ['11:30', '18:00', '18:00', null, null, null, null, null])
  const now = Date.now; try { for (const [zone, day] of [['Asia/Tokyo', '2027-01-03'], ['America/Los_Angeles', '2027-01-02']]) { const w = await world({ zone, story: { page: 'table' } }); Date.now = () => Date.parse('2027-01-02T20:00:00Z'); await w.wish({ words: 'в тестовый ресторан завтра', form: { site: 'restaurant', said: [{ about: 'день', words: 'завтра', day: 'tomorrow' }] }, chat: '77' }); Date.now = now; const [r] = await w.sql("SELECT data FROM tg_chrome_last WHERE what = 'wish'"); assert.equal(JSON.parse(r.data).pairs[0].iso, settleDay('tomorrow', day)) } } finally { Date.now = now }
  const w = await world({ zone: null, story: { page: 'table', switches: { ...OFF, steps: true } } }); await w.wish({ words: SAID, form: FORM, chat: '77' }); const s = await w.over(); assert.deepEqual([s.ask.kind, s.ask.said, w.shows()[0].input.said.some((p) => p.iso)], ['day', null, false])
})
test('🔒 the reader is believed only as far as the words go: an invented answer is dropped, two in one are two, and no address reaches a model or the base', async () => {
  const r = soundWish({ site: 'restaurant', said: [{ about: 'имя', words: 'Пётр' }, { about: 'когда', words: '9 января в 11:30', day: '01-09', time: '11:30' }, { about: 'почта', words: 'account' }, { about: 'x', words: '' }, { words: 'снаружи' }] }, SAID, '2027-01-02'); assert.deepEqual(r.pairs.map((p) => [p.about, p.iso]), [['day', '2027-01-09'], ['time', undefined], ['почта', undefined]])
  assert.equal(soundWish({ site: 'bank', said: [] }, SAID, null), null); assert.equal(wishInput(SAID).includes('@'), false)
  const w = await world({ decide: { ...FORM, said: FORM.said.map((x) => (x.about === 'почта' ? { ...x, words: '[mail 1]' } : x)) }, story: { page: 'table' } }), got = (await w.wish({ words: SAID, tz: 'Asia/Tokyo' }, null))[1]; assert.equal(got.wish.page, 'restaurant'); assert.equal(JSON.stringify(w.asked.filter((x) => x.call === 'agents/decide')).includes('roman.b'), false)
  w.id = randomUUID(); let s = (await w.post({ do: 'open', wish: got.wish.id }))[1].show; assert.equal(w.shows()[0].input.said.at(-1).words, 'roman.b@example.org'); const base = async () => JSON.stringify(await w.sql('SELECT data FROM tg_chrome_last')); for (; s.ask; s = await w.answer(s, s.ask.said ? { do: 'said' } : undefined)) { assert.equal((await base()).includes('roman.b'), false); assert.equal(JSON.stringify(s).includes('roman.b'), false) }
  await rest(30); assert.equal((await w.sql("SELECT what FROM tg_chrome_last WHERE what = 'wish'")).length, 0, 'forgotten with the end'); const v = await world(); assert.deepEqual((await v.wish({ words: SAID }, null))[1], { ok: true, wish: null }, 'nobody reads words on this node: the window answers as before')
})
test('🔒 every door of the site has modules of its own: a wish kept by one is whole at another, and a road begun by one is waited for there, never begun twice', async () => {
  const other = await import(`./wish.mjs?door=${randomUUID()}`), two = await import(`./show.mjs?door=${randomUUID()}`), w = await world({ story: { page: 'table', switches: { ...OFF, steps: true } } }), wish = await other.keepWish(w.sql, other.soundWish(FORM, SAID, '2027-01-02')); assert.equal(pairsOf(wish).length, FORM.said.length)
  const act = w.show; w.show = async (i, n) => { await rest(25); return act(i, n) }; await two.beginShow(w.io, { id: wish.id, page: wish.page, tongue: 'ru', initData: null, wish, auto: true }); const s = await w.over(); assert.deepEqual([s.ask.question.page, w.acts('open'), w.acts('go'), w.asked.some((x) => x.call.startsWith('jobs/'))], ['Anything to add?', 1, 4, false])
})
test('🔒 a new wish right after «Не отправлять» begins, though the ended show is being written at that very moment', async () => {
  const w = await world({ story: { page: 'table' } }); await w.open(); await w.post({ do: 'hold' }); await rest(40); let twice = 0; const sql = w.sql, racing = { ...w.io, sql: async (q, p) => { if (/^UPDATE/.test(q) && p[3] === 'show' && !twice++) { const r = await showOf(sql); await swapShow(sql, r.raw, { ...r, until: 1 }) } return sql(q, p) } }
  const fresh = randomUUID(); await beginShow(racing, { id: fresh, page: 'restaurant', tongue: 'ru', initData: 'x' }); await w.over(); assert.deepEqual([(await showOf(sql)).id, w.acts('open')], [fresh, 2])
})
test('🔒 no whole mail where the page’s own words are shown, its question and its end among them', () => {
  for (const w of [{ page: 'We wrote to roman.b@example.org.', local: null }, { page: 'x', local: 'Написали на roman.b@example.org, спасибо' }, { name: 'roman.b@example.org', local: null, iso: null, on: false }]) { const t = sayWords(w, 'ru', '2027-01-02'); assert.equal(t.includes('roman.b'), false, t); assert.match(t, /ro…@example\.org/) }
  const m = standsMessage({ page: 'restaurant', tongue: 'ru', phase: 'done', outcome: 'told', said: { page: 'x', local: 'Письмо ушло на roman.b@example.org' } }, 'ru', '2027-01-02'); assert.match(m.text, /ro…@example\.org/)
})
