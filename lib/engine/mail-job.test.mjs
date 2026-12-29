// npm run test:mail-job — our letter as a job of the mail (core step 1015): whom it reached, whom it did not, whom it may have reached; nobody is written to twice, a refused start is no start, and «nobody answered» is said only of a box
// that was read. The mail here is a stand-in that speaks by the examples of the contract, behind the real door (`natives`).
import '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { quietFile } from '../projects/next.mjs'
import { setState } from '../projects/threads.mjs'
import { hashOf, LETTERS } from './actions.mjs'
import { asksNow } from './answer.mjs'
import { finishOwed } from './hand.mjs'
import { drawLetters, lettersAt } from './letter-cards.mjs'
import { boxCame, pressed, said, stopMatter, work } from './loop.mjs'
import { ACT, example, LUCIA, mailWorld, MARCOS, NOW, PEDRO, PowerOff, REPAIR } from './mail-bench.mjs'
import { natives } from './tools.mjs'

const dirs = [], REAL = `${REPAIR}0000`, H = 3600, T = Math.floor(NOW / 1000), of = (name) => example(name).answer, PART = 'one went, one may have gone, one did not', SENT = 'sent, and the box has not shown it yet'
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const at = (s) => new Date((T + s) * 1000), names = (list) => list.map((x) => x.address)
/** The mail: a job by its key; the same key sends nothing; `says(key, answer)` — how the job stands now. `first` — the answer of POST. */
function mail() {
  const jobs = new Map(), m = { jobs, bodies: [], calls: [], stopped: [], first: null, says: (key, a) => { jobs.get(key).view = a } }, reply = (body, status = 200) => new Response(JSON.stringify(body), { status })
  m.door = async (_id, path, init = {}) => {
    const method = init.method ?? 'GET', key = path.split('/')[3] ?? null; m.calls.push(`${method} ${key ?? ''}`)
    if (m.dead) throw new Error('fetch failed')
    if (path === '/api/mailbox') { m.calls.pop(); return reply({ ok: true, box: { address: 'anna.example@gmail.com' } }) }
    if (method === 'POST') {
      const b = JSON.parse(init.body), had = jobs.get(b.key)
      if (b.input.meaning?.length > 400) return reply({ ok: false, error: 'bad_input', reason: 'это не подходит: meaning' }, 422) // as her real door does (on her bench, 27 December 2026)
      if (had && JSON.stringify(had.input) !== JSON.stringify(b.input)) return reply(example('the same key with other words').answerHas, 409)
      if (!had) { m.bodies.push(b); jobs.set(b.key, { input: b.input, view: m.first ?? { ok: true, state: 'running' } }) }
      return reply({ ...jobs.get(b.key).view, key: b.key })
    }
    if (!jobs.has(key)) return reply(example('a job nobody knows').answerHas, 404)
    if (method === 'DELETE') { m.stopped.push(key); return reply({ ...of('the wait is ended by the HQ'), key }) }
    return reply({ ...jobs.get(key).view, key })
  }
  /** How many letters each address was given. */
  m.wrote = () => { const n = {}; for (const b of m.bodies) for (const t of b.input.to) n[t.address] = (n[t.address] ?? 0) + 1; return n }
  return m
}
async function world({ gives = 'branches', to = null } = {}) {
  const w = await mailWorld(); dirs.push(w.dir)
  for (const [t, by] of [['tg_nodes', 'id'], ['tg_actions', 'matter'], ['tg_events', 'matter']]) await w.plain(`UPDATE ${t} SET ${by} = ? WHERE ${by} = ?`, [REAL, REPAIR])
  const body = example('a letter to three masters begins').body.input, input = to ? { ...body, to } : body
  await w.plain("UPDATE tg_actions SET input = ?, allowed = ?, gives = ?, state = 'ready', until = NULL, look_at = NULL WHERE id = ?", [JSON.stringify(input), hashOf(input), gives, ACT])
  Object.assign(w, { mail: mail(), now: NOW, shown: [], inputs: [], plan: { events: [], ask: null, finish: false } })
  w.work = async (s = null) => { if (s !== null) w.now = at(s); return work(w.sql, w.dir, { lang: 'ru', clock: () => w.now, run: async () => ({ ok: true }), tools: natives({ fetchNeighbour: w.mail.door, lang: 'ru' }), think: async (_p, input) => { w.inputs.push(input); return { ok: true, decision: w.plan } }, say: async (l) => { w.shown.push(...l.map((x) => x.q.text)); return { ok: true } } }) }
  w.acts = async () => (await w.plain("SELECT * FROM tg_actions WHERE matter = ? ORDER BY rowid", [REAL])).map((a) => ({ ...a, input: JSON.parse(a.input), result: JSON.parse(a.result ?? 'null') }))
  w.lines = async (kind = 'sent') => (await w.plain('SELECT text FROM tg_thread_events WHERE thread = ? AND kind = ? ORDER BY rowid', [REAL, kind])).map((r) => r.text)
  w.open = async () => (await w.plain("SELECT * FROM tg_questions WHERE matter = ? AND state = 'open'", [REAL])).map((q) => ({ ...q, about: JSON.parse(q.about ?? 'null'), buttons: JSON.parse(q.buttons) }))
  w.press = async (value) => pressed(w.sql, w.dir, { question: (await w.open()).find((q) => q.buttons.some(([v]) => v === value)).id, value, now: w.now })
  w.on = (s) => w.work(w.now.getTime() / 1000 - T + s)
  w.event = async () => (await w.plain('SELECT state FROM tg_events WHERE id = ?', [`ev-${ACT}`]))[0].state
  /** The box is read once more, and what it does not show is not there still. */
  w.read = (key = ACT) => { const job = w.mail.jobs.get(key); job.view = { ...job.view, looked: w.now.getTime() / 1000 + 5 } }
  w.maybe = async () => { w.read(); await w.on(660) }
  w.cards = async () => (await drawLetters(w.plain, { messages: [], before: false }, { chat: REAL, lang: 'ru', href: 'ru', zone: 'Atlantic/Canary', now: w.now })).map((m) => m.metadata)
  return w
}
const lists = (sent, maybe = [], failed = [], more = {}) => ({ ok: true, state: 'waiting', result: { sent: sent.map((address) => ({ address, id: null, thread: null, at: T })), maybe: maybe.map((address) => ({ address, why: 'Связь оборвалась' })), failed: failed.map((address) => ({ address, why: 'Почта не приняла этот адрес' })) }, looked: T, untold: 0, ...more })

test('🔒 three recipients: one gone, one may have gone, one did not — each is said for what it is, and «Ещё раз» writes to one', async () => {
  const w = await world(); await w.work()
  assert.deepEqual(w.mail.bodies, [example('a letter to three masters begins').body], 'the body of the contract, word for word'); assert.deepEqual(await w.lines(), [], 'the mail sends still: nobody is said to be written to')
  w.mail.says(ACT, of(PART)); await w.work(60)
  assert.deepEqual(await w.lines(), [`Отправлено: Узнать цену и день → ${PEDRO}`]); assert.equal((await w.plain('SELECT COUNT(*) AS n FROM tg_addresses WHERE wrote_at IS NOT NULL', []))[0].n, 0, 'the addresses of this story are not in the book')
  const [a, part] = await w.acts(), [q] = await w.open()
  assert.deepEqual([a.state, names(a.result.sent), names(a.result.maybe), names(a.result.failed), part.state, names(part.input.to), part.input.text === a.input.text], ['running', [PEDRO], [LUCIA], [MARCOS], 'failed', [MARCOS], true])
  assert.deepEqual([q.kind, q.text, q.buttons.map(([v]) => v), q.about.action], ['failed', `Не вышло: Узнать цену и день → ${MARCOS}. Почта не приняла этот адрес. Что делаем?`, ['again', 'drop'], part.id])
  assert.deepEqual([q.buttons.map(([, l]) => l), q.about.card], [[`Ещё раз, только ${MARCOS}`, 'Не отправлять'], { from: 'anna.example@gmail.com', title: 'Ушло одному из двух', sub: `${MARCOS}: письмо не дошло, почта не приняла этот адрес.`, rows: [{ name: 'Pedro Santana', state: 'sent', at: 1798448520 }, { name: MARCOS, state: 'failed', at: null }] }], 'the one it may have reached is no row and is not counted')
  await w.work(700); assert.equal((await w.open()).length, 1, 'asked once'); await w.press('again'); await w.work(720)
  assert.deepEqual([w.mail.bodies.length, names(w.mail.bodies[1].input.to), w.mail.wrote()], [2, [MARCOS], { [PEDRO]: 1, [LUCIA]: 1, [MARCOS]: 2 }]); assert.notEqual(w.mail.bodies[1].key, ACT)
  w.mail.says(w.mail.bodies[1].key, lists([MARCOS])); await w.work(800); assert.equal((await w.lines()).at(-1), `Отправлено: Узнать цену и день → ${MARCOS}`)
  const mine = await world(); await mine.work(); mine.mail.says(ACT, of(PART)); await mine.work(60); await mine.press('drop'); await mine.work(700); assert.deepEqual([(await mine.acts()).map((x) => [x.tool, x.state, names(x.input.to).length]), mine.mail.bodies.length, await mine.event()], [[['mail', 'running', 3], ['mail', 'cancelled', 1]], 1, 'open'], '«Не отправлять» is about the one alone, the others are waited for'); assert.equal((await mine.lines('decided')).at(-1), `Не отправлять: Узнать цену и день → ${MARCOS}`)
})

test('🔒 a refused start is not a start: no box — no «отправлено», no hour of the wait; the box comes — the whole letter goes under the next key', async () => {
  for (const late of [false, true]) {
    const w = await world(), no = of('no box, or a box on hold'); if (!late) w.mail.first = no
    await w.work(); if (late) { w.mail.says(ACT, no); await w.work(60) }
    const [a] = await w.acts(), [q] = await w.open(); assert.deepEqual([await w.lines(), a.state, a.until, q.buttons[0][0]], [[], 'failed', null, 'box'])
    w.mail.first = null; assert.equal(await boxCame(w.sql, w.dir, { now: w.now }), 1); await w.work(120); assert.deepEqual([w.mail.bodies.at(-1).key, w.mail.bodies.at(-1).input.to.length], [`${ACT}-1`, 3])
  }
  const x = await world({ to: [{ address: MARCOS }] }); await x.work(); x.mail.says(ACT, of('not one of them took it')); await x.work(60)
  assert.deepEqual([(await x.acts()).map((a) => [a.state, a.until]), await x.lines(), (await x.open())[0].text], [[['failed', null]], [], 'Не вышло: Узнать цену и день. Ни один адрес не принял письмо. Что делаем?'])
  await x.press('again'); await x.work(90); assert.deepEqual(x.mail.bodies.map((b) => b.key), [ACT, `${ACT}-1`])
})

test('🔒 «может, ушло»: never sent again by itself; by the person\'s press the box is asked first, and only who is still unknown is written to', async () => {
  const w = await world(); await w.work(); w.mail.says(ACT, lists([PEDRO, MARCOS], [LUCIA])); for (const s of [60, 5 * H, 30 * H]) await w.work(s)
  assert.deepEqual([w.mail.wrote()[LUCIA], (await w.open()).length], [1, 0], 'the box was not read again: nobody is asked')
  await w.maybe(); await w.press('resend'); assert.equal(w.mail.bodies.length, 1, 'the press itself sends nothing'); w.mail.calls.length = 0; await w.on(5)
  assert.equal(w.mail.calls[0], `GET ${ACT}`); assert.deepEqual([names(w.mail.bodies[1].input.to), w.mail.wrote()], [[LUCIA], { [PEDRO]: 1, [LUCIA]: 2, [MARCOS]: 1 }])
  for (const s of [31 * H, 40 * H]) await w.work(s); assert.equal(w.mail.bodies.length, 2, 'one press is one letter, though the first job says «maybe» still'); assert.deepEqual([(await w.acts())[0].result.maybe, (await w.acts())[0].result.moved], [[], [LUCIA]], 'she has an action of her own now, the first one asks about her no more')
  // two of them, each with an action of their own now: whatever the first job says of one later, nobody comes back into its «maybe»
  const m = await world(); await m.work(); m.mail.says(ACT, lists([PEDRO], [LUCIA, MARCOS])); await m.work(60); await m.maybe(); await m.press('resend'); await m.press('resend'); await m.on(10); assert.equal(m.mail.bodies.length, 2, 'two presses before one look are one letter to both'); m.mail.says(ACT, lists([PEDRO, MARCOS], [LUCIA])); await m.on(H)
  assert.deepEqual([(await m.acts())[0].result.maybe, m.mail.wrote(), (await m.lines()).length], [[], { [PEDRO]: 1, [LUCIA]: 2, [MARCOS]: 2 }, 1])
  // the box shows it after all
  const x = await world(); await x.work(); x.mail.says(ACT, lists([PEDRO, MARCOS], [LUCIA])); await x.work(60); await x.maybe(); await x.press('resend'); x.mail.says(ACT, lists([PEDRO, MARCOS, LUCIA])); await x.on(10)
  assert.deepEqual([x.mail.bodies.length, (await x.lines()).at(-1), (await x.acts()).length], [1, `Отправлено: Узнать цену и день → ${LUCIA}`, 1])
  // it ended by itself: the question goes with it; the mail silent: the press waits for its word
  const y = await world(); await y.work(); y.mail.says(ACT, lists([PEDRO, MARCOS], [LUCIA])); await y.work(60); await y.maybe(); assert.equal((await y.open()).length, 1); y.mail.says(ACT, lists([PEDRO, MARCOS, LUCIA])); await y.on(H); assert.equal((await y.open()).length, 0)
  const z = await world(); await z.work(); z.mail.says(ACT, lists([PEDRO, MARCOS], [LUCIA])); await z.work(60); await z.maybe(); await z.press('resend'); z.mail.dead = true; await z.on(10); assert.equal(z.mail.bodies.length, 1); z.mail.dead = false; await z.on(H); assert.equal(z.mail.bodies.length, 2)
  z.mail.jobs.delete(ACT); await z.on(H); assert.deepEqual([(await z.acts())[0].state, z.mail.bodies.length], ['running', 2], 'a job the mail forgot: its letters went, nothing is sent anew')
})

test('a letter that waits for no answer: «may have gone» holds it open till the box shows it or «подождать»; one it did not reach keeps the event for the person\'s word', async () => {
  const two = [{ address: PEDRO }, { address: MARCOS }], w = await world({ gives: 'none', to: two }); await w.work(); w.mail.says(ACT, lists([PEDRO], [MARCOS], [], { state: 'done' })); await w.work(60); assert.equal(await w.event(), 'open')
  w.mail.says(ACT, lists([PEDRO, MARCOS], [], [], { state: 'done' })); await w.work(H); assert.deepEqual([await w.event(), w.mail.stopped], ['done', []], 'nobody is waited for: there is nothing to stop')
  const x = await world({ gives: 'none', to: two }); await x.work(); x.mail.says(ACT, lists([PEDRO], [MARCOS], [], { state: 'done' })); await x.work(60); await x.maybe(); assert.equal(await x.event(), 'open'); await x.press('wait'); await x.on(10); assert.deepEqual([await x.event(), x.mail.bodies.length], ['done', 1])
  const y = await world({ gives: 'none', to: two }); await y.work(); y.mail.says(ACT, lists([PEDRO], [], [MARCOS], { state: 'done' })); await y.work(60); assert.deepEqual([await y.event(), (await y.open()).map((q) => q.kind), (await y.acts()).map((a) => a.state)], ['open', ['failed'], ['done', 'failed']])
  await y.press('again'); await y.work(90); assert.deepEqual([names(y.mail.bodies[1].input.to), y.mail.stopped], [[MARCOS], []]); y.mail.says(y.mail.bodies[1].key, lists([MARCOS], [], [], { state: 'done' })); await y.work(200); assert.equal(await y.event(), 'done')
  const z = await world({ gives: 'none', to: two }); await z.work(); z.mail.says(ACT, lists([PEDRO], [MARCOS], [], { state: 'done' })); await z.work(73 * H); assert.deepEqual([await z.event(), z.shown.filter((s) => /Ответа нет/.test(s))], ['done', []], 'the days are over: no answer was asked for, none is missed')
})

test('🔒 «никто не ответил» only of a box that was read to the end: an untold answer, a look too old, none at all, a mail that is silent — it is not said', async () => {
  const none = (w) => w.shown.filter((s) => /Ответа нет/.test(s)).length, end = 72 * H + 10
  const go = async (view) => { const w = await world(); await w.work(); w.mail.says(ACT, lists([PEDRO, LUCIA, MARCOS])); await w.work(60); w.mail.says(ACT, view); await w.work(end); return w }, all = (more) => lists([PEDRO, LUCIA, MARCOS], [], [], more)
  for (const [why, more] of [['untold', { looked: T + end, untold: 1 }], ['old look', { looked: T + 70 * H, untold: 0 }], ['no look', { looked: null, untold: 0 }]]) {
    const w = await go(all(more)); assert.deepEqual([none(w), (await w.acts())[0].state], [0, 'running'], why); w.mail.says(ACT, all({ looked: T + end + 700, untold: 0 })); await w.work(end + 700); assert.deepEqual([none(w), (await w.acts())[0].state], [1, 'done'], `${why}: read — said`)
  }
  const w = await go(all({ looked: T + end, untold: 0 })); assert.equal(none(w), 1); await w.work(end + 60); assert.deepEqual(w.mail.stopped, [ACT], 'the wait is over: the job is stopped, once'); w.mail.calls.length = 0; for (const d of [4, 6, 12]) await w.work(d * 24 * H); assert.deepEqual(w.mail.calls, [], 'and never asked again')
  const s = await go(all({ looked: T + end, untold: 1 })); for (let h = 1; h <= 30; h += 1) { s.mail.says(ACT, all({ looked: T + end + h * H, untold: 1 })); await s.work(end + h * H) } assert.deepEqual([none(s), s.shown.filter((x) => /Не вижу ответов/.test(x)).length >= 1], [0, true], 'an answer that never comes is not silence for ever: the person hears that it is not seen')
  const d = await world(); await d.work(); d.mail.says(ACT, all({})); await d.work(60); d.mail.dead = true; for (const h of [72, 76, 80]) await d.work(h * H + 60); assert.deepEqual([none(d), (await d.acts())[0].state], [0, 'running'])
  const b = await go(of('the box shut its door while a matter waits')); assert.deepEqual([none(b), b.shown.some((x) => /Google отозвал пароль/.test(x))], [0, true])
})

test('«стоп» while the mail sends: what went before it is said to have gone, nothing is asked', async () => {
  const w = await world(); await w.work(); await stopMatter(w.sql, w.dir, REAL, { id: 'said:s', text: 'Стоп', now: w.now }); await w.work(5)
  assert.deepEqual([w.mail.stopped, await w.lines(), (await w.acts())[0].state, (await w.open()).length], [[ACT], [`Отправлено: Узнать цену и день → ${PEDRO}`], 'cancelled', 0])
})

test('the name beside the address: out of the person\'s own card, up to eighty, never one with an address in it; an address that wrote is dated', async () => {
  const w = await world(), LONG = 'long@a.example'; await w.person('p80', 'Ж'.repeat(120))
  for (const [i, [person, address]] of [['pr19ac', PEDRO], ['pr21', MARCOS], ['p80', LONG]].entries()) await w.put('tg_addresses', { id: (await import('./people.mjs')).addressId({ instrument: 'mail', address }), person, instrument: 'mail', address, source: 'said', created_at: i })
  w.plan = { events: [{ title: 'Письмо', what: 'mail', action: { goal: 'спросить', tool: 'mail', gives: 'answer', letter: { to: [PEDRO, MARCOS, LONG], subject: 's', text: 't', meaning: 'm' } } }], ask: null, finish: false }
  await w.plain("UPDATE tg_actions SET state = 'cancelled' WHERE id = ?", [ACT]); await said(w.sql, w.dir, { id: 'm1', matter: REAL, text: 'Напиши им', now: w.now }); await w.work()
  const { to } = (await w.acts()).at(-1).input; assert.deepEqual([to[0], 'name' in to[1], to[2].name.length], [{ person: 'pr19ac', address: PEDRO, name: 'Pedro Santana' }, false, 80])
  const q = (await w.open()).find((x) => x.kind === 'permit'); await pressed(w.sql, w.dir, { question: q.id, value: 'yes', now: w.now }); await w.work(30); assert.deepEqual(w.mail.bodies[0].input.to[0].name, 'Pedro Santana')
  w.mail.says(w.mail.bodies[0].key, lists([PEDRO], [MARCOS], [LONG])); await w.work(100); assert.deepEqual((await w.plain('SELECT address FROM tg_addresses WHERE wrote_at IS NOT NULL', [])).map((x) => x.address), [PEDRO])
})

test('the day\'s cap counts the letters that are still on their way', async () => {
  const w = await world({ to: [{ address: PEDRO }] }), [a] = await w.plain('SELECT * FROM tg_actions WHERE id = ?', [ACT]); for (let i = 1; i < LETTERS + 5; i += 1) await w.put('tg_actions', { ...a, id: `act${i}` })
  await w.work(); assert.equal(w.mail.bodies.length, LETTERS)
})

test('🔒 the power off at every write of the way — sent, split, «Ещё раз», «Не знаю, ушло ли письмо», «Отправить ещё раз»: the same end, nobody written to twice', async () => {
  const walk = async (off) => {
    const w = await world(); w.writes = 0; w.off = off; let shift = 0
    const quiet = console.error; console.error = () => {}
    const step = async (act) => { for (let i = 0; i < 4; i += 1) { try { await act() } catch (e) { if (!(e instanceof PowerOff)) throw e } if (w.off && w.writes >= w.off) { w.off = 0; shift += 125; w.now = at(shift); await finishOwed(w.sql, w.dir); continue } return } }
    try {
      await step(() => w.work(shift += 1)); w.mail.says(ACT, of(PART)); await step(() => w.work(shift += 700))
      const q = (await w.open())[0].id; await step(() => pressed(w.sql, w.dir, { question: q, value: 'again', now: w.now })); await step(() => w.work(shift += 700))
      w.mail.says(w.mail.bodies[1].key, lists([MARCOS])); await step(() => w.work(shift += 700))
      w.read(); await step(() => w.work(shift += 700)); const m = (await w.open()).find((x) => x.kind === 'maybe').id; await step(() => pressed(w.sql, w.dir, { question: m, value: 'resend', now: w.now })); await step(() => w.work(shift += 700)); w.off = 0; await w.work(shift += 700)
    } finally { console.error = quiet }
    return { writes: w.writes, end: JSON.stringify([w.mail.wrote(), await w.lines(), (await w.acts()).map((x) => [x.state, names(x.input.to), x.round, x.result && [names(x.result.sent), names(x.result.maybe), names(x.result.failed), x.result.moved ?? null]]), (await w.lines('found')).length, (await w.plain('SELECT kind, state, answer FROM tg_questions ORDER BY kind, rowid', [])), (await w.plain("SELECT COUNT(*) AS n FROM tg_facts WHERE state != 'done'", []))[0].n], null, 1) }
  }
  const whole = await walk(0); assert.deepEqual(JSON.parse(whole.end)[0], { [PEDRO]: 1, [LUCIA]: 2, [MARCOS]: 2 }); assert.ok(whole.writes > 40, `${whole.writes} writes`)
  for (let k = 1; k <= whole.writes; k += 1) assert.equal((await walk(k)).end, whole.end, `the power off at write ${k} of ${whole.writes}`)
})

// ── the drawing 3a ──
test('🔒 «Ушло двоим из трёх», word for word: whom it reached and when, whom it did not and why, a key for that one alone; answered, a thin line; a second failure counts the whole letter again; nobody got it — no card', async () => {
  const to = [{ address: PEDRO, name: 'Педро' }, { address: LUCIA, name: 'Басилио' }, { address: MARCOS, name: '«Мебель Юг»' }], lost = { address: MARCOS, why: 'Пропала связь с Gmail' }, zone = 'Atlantic/Canary', hour = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit', timeZone: zone }).format(new Date(T * 1000))
  const w = await world({ to }), card = async () => (await drawLetters(w.plain, { messages: [], before: false }, { chat: REAL, lang: 'ru', href: 'ru', zone, now: w.now })).map((m) => m.metadata); await w.work()
  const two = lists([PEDRO, LUCIA]); two.result.failed = [lost]; w.mail.says(ACT, two); await w.work(60); const [q] = await w.open(), [m, ...more] = await card()
  assert.deepEqual([more.length, m.question, m.form], [0, q.id, { strip: 'fail', from: 'anna.example@gmail.com', title: 'Ушло двоим из трёх', sub: '«Мебель Юг» письмо не получила: пропала связь с Gmail.', keys: [{ label: 'Ещё раз, только «Мебель Юг»', press: `act:${q.id}:0`, main: true }, { label: 'Не отправлять', press: `act:${q.id}:1` }],
    rows: [{ label: 'Ушло', value: 'Педро', done: true, aside: hour }, { label: 'Ушло', value: 'Басилио', done: true, aside: hour }, { label: 'Не дошло', value: '«Мебель Юг»', aside: 'не ушло', failed: true }] }])
  await w.press('again'); await w.work(120); w.mail.says(w.mail.bodies[1].key, { ok: true, state: 'failed', why: lost.why, result: { sent: [], maybe: [], failed: [lost] } }); await w.work(200); const [thin, anew] = await card()
  assert.deepEqual([thin.small.title, thin.small.sign, thin.small.line === 'Вы ответили: ещё раз, только «Мебель Юг»', { ...anew.form, keys: 0 }], ['Ушло двоим из трёх', '✉️', true, { ...m.form, keys: 0 }]); assert.deepEqual(w.mail.wrote(), { [PEDRO]: 1, [LUCIA]: 1, [MARCOS]: 2 })
  await w.press('again'); await w.work(260); w.mail.says(w.mail.bodies[2].key, lists([MARCOS])); await w.work(320); assert.deepEqual([(await w.open()).filter((x) => x.kind === 'failed').length, (await card()).every((x) => x.small)], [0, true])
  // a letter that waits for no answer: with «Не отправлять» its event is over, and not before the others are known
  const z = await world({ to, gives: 'none' }); await z.work(); z.mail.says(ACT, { ...two, state: 'done' }); await z.work(60); await z.work(700); assert.equal(await z.event(), 'open'); await z.press('drop'); assert.equal(await z.event(), 'done')
  // the same letter written in a visit: it is the letter that is taken back, the visit stands
  const v = await world({ to, gives: 'none' }); await v.plain("UPDATE tg_events SET what = 'visit' WHERE id = ?", [`ev-${ACT}`]); await v.work(); v.mail.says(ACT, { ...two, state: 'waiting' }); await v.work(60); await v.press('drop'); assert.deepEqual([await v.event(), (await v.acts()).map((a) => a.state)], ['open', ['done', 'cancelled']])
  const none = await world({ to }); await none.work(); none.mail.says(ACT, of('not one of them took it')); await none.work(60); const [all] = await none.open(); assert.deepEqual([all.buttons.map(([v]) => v), all.about.card, await drawLetters(none.plain, { messages: [], before: false }, { chat: REAL, lang: 'ru', href: 'ru', zone })], [['again', 'mine', 'words'], undefined, []])
})

// ── the drawing 56 ──
const THREE = [{ address: PEDRO, name: 'Педро' }, { address: LUCIA, name: 'Басилио' }, { address: MARCOS, name: '«Мебель Юг»' }], ALL = lists([PEDRO, LUCIA, MARCOS])
const ASKS = 'Связь оборвалась в последний миг, в «Отправленных» его нет. Второй раз сам не отправлю, чтобы не пришло два одинаковых.', WENT = { title: 'Письмо ушло', line: 'Басилио: нашлось в «Отправленных», второй раз не отправлял', sign: '✉️' }
/** A letter to three; `unknown` — those it may have reached, as the mail has said once. */
const unsure = async (unknown = [LUCIA], failed = []) => { const w = await world({ to: THREE }); await w.work(); w.mail.says(ACT, lists(THREE.map((t) => t.address).filter((x) => ![...unknown, ...failed].includes(x)), unknown, failed)); await w.work(60); return w }
const asked = async (w) => (await w.plain("SELECT id FROM tg_questions WHERE kind = 'maybe'", [])).length, kinds = async (w) => (await w.open()).map((q) => q.kind)

test('🔒 «Не знаю, ушло ли письмо», word for word: asked and told once, when the box was read again and the letter is not there; found on the second look — nobody is asked', async () => {
  const w = await unsure(); await w.on(660); assert.deepEqual([await w.open(), await w.cards()], [[], []], 'looked at twice, and the box was not read in between'); assert.equal(await lettersAt(w.plain, REAL), null)
  await w.maybe(); const [q, ...others] = await w.open(), [m, ...more] = await w.cards()
  assert.deepEqual([others.length, more.length, m.question, m.at, q.entry, q.about.address], [0, 0, q.id, w.now.getTime(), null, LUCIA]); assert.ok(await lettersAt(w.plain, REAL), 'an open talk hears of it')
  assert.deepEqual(m.form, { from: LUCIA, title: 'Не знаю, ушло ли письмо', sub: ASKS, keys: [{ label: 'Подождать ответа', press: `act:${q.id}:0`, main: true }, { label: 'Отправить ещё раз', press: `act:${q.id}:1` }] })
  assert.deepEqual(w.shown, [`Басилио: не знаю, ушло ли письмо. ${ASKS}`]); for (let i = 0; i < 3; i += 1) await w.maybe(); assert.deepEqual([await asked(w), w.shown.length, w.mail.bodies.length], [1, 1, 1])
  const firm = await unsure([MARCOS]); await firm.maybe(); assert.match((await firm.cards())[0].form.sub, / чтобы «Мебель Юг» не получила два\.$/)
  const found = await unsure(); found.mail.says(ACT, ALL); await found.maybe(); assert.deepEqual([await asked(found), await found.cards(), found.shown], [0, [], []])
  const lost = await world({ to: [THREE[1]] }); await lost.work(); lost.mail.says(ACT, lists([], [LUCIA])); await lost.work(60); lost.mail.says(ACT, { ...of('not one of them took it'), result: { sent: [], maybe: [], failed: [{ address: LUCIA, why: 'x' }] } }); await lost.maybe(); assert.deepEqual([await asked(lost), await kinds(lost)], [0, ['failed']], 'known by then not to have gone: only that is said')
})

test('🔒 both keys to their end, and a letter that is found after all: the card is the line of what was done, whatever was pressed, and nobody gets two', async () => {
  const thin = async (w) => (await w.cards())[0].small, go = async (key = null) => { const w = await unsure(); await w.maybe(); if (key) await w.press(key); return w }
  const a = await go('wait'); for (let i = 0; i < 3; i += 1) await a.maybe(); assert.deepEqual([a.mail.bodies.length, await asked(a), (await a.open()).length], [1, 1, 0]); assert.equal((await thin(a)).title, 'Не знаю, ушло ли письмо'); assert.equal((await thin(a)).line, 'Вы ответили: подождать ответа')
  a.mail.says(ACT, ALL); await a.on(660); assert.deepEqual(await thin(a), WENT, 'found later')
  const b = await go('resend'); await b.on(5); const two = b.mail.bodies[1]; assert.deepEqual([names(two.input.to), b.mail.wrote()], [[LUCIA], { [PEDRO]: 1, [LUCIA]: 2, [MARCOS]: 1 }]); assert.equal((await thin(b)).line, 'Вы ответили: отправить ещё раз')
  b.mail.says(two.key, lists([], [LUCIA])); await b.on(700); b.read(two.key); await b.on(660); assert.deepEqual((await b.cards()).map((c) => Boolean(c.form)), [false, true], 'the second letter broke off too: it is asked about anew'); b.mail.says(two.key, lists([LUCIA])); await b.on(660); assert.deepEqual([(await b.cards()).at(-1).small, (await b.lines()).at(-1)], [WENT, `Отправлено: Узнать цену и день → ${LUCIA}`])
  const c = await go('resend'); c.mail.says(ACT, ALL); await c.on(5); assert.deepEqual([await thin(c), c.mail.bodies.length], [WENT, 1], 'the box was asked before a second letter was written')
  const d = await go(), was = await lettersAt(d.plain, REAL); d.mail.says(ACT, ALL); await d.on(660); assert.deepEqual([await thin(d), (await d.open()).length, d.shown.length], [WENT, 0, 1], 'nobody answered yet: nothing is asked any more'); assert.notEqual(await lettersAt(d.plain, REAL), was)
  const e = await go(); await stopMatter(e.sql, e.dir, REAL, { id: 'said:s', text: 'Стоп', now: e.now }); assert.deepEqual(await thin(e), { title: 'Не знаю, ушло ли письмо', line: 'Осталось без ответа', sign: '✉️' })
})

test('🔒 whoever answered has got it: the card is over by itself, and the mail\'s «maybe» brings nothing back', async () => {
  const answers = (w) => { w.plan = { verdict: 'offer', words: 'Берусь за 60 €', name: 'Басилио', price: '60 €', day: null, at: null, needs: null, suspicious: false }; const job = w.mail.jobs.get(ACT); job.view = { ...job.view, items: [{ id: 'l1', from: LUCIA, to: LUCIA, name: 'Басилио', text: 'Берусь за 60 €', at: T + 900 }] } }
  const w = await unsure(); await w.maybe(); answers(w); await w.on(660); assert.deepEqual((await w.cards())[0].small, { title: 'Письмо ушло', line: 'Басилио: пришёл ответ', sign: '✉️' })
  for (let i = 0; i < 3; i += 1) await w.maybe(); const [{ result }] = await w.acts(); assert.deepEqual([await asked(w), names(result.maybe), names(result.sent).includes(LUCIA), w.mail.bodies.length], [1, [], true, 1])
  const x = await unsure(); answers(x); await x.on(660); for (let i = 0; i < 3; i += 1) await x.maybe(); assert.equal(await asked(x), 0, 'the answer came before anybody was asked')
})

test('🔒 it stands beside whatever else its matter asks: one ends no other, holds nothing, and words in the talk answer the matter\'s own question alone', async () => {
  const w = await unsure([LUCIA], [MARCOS]); await w.maybe(); assert.deepEqual(await kinds(w), ['failed', 'maybe'])
  await w.put('tg_questions', { id: 'qletters', matter: REAL, kind: 'letters', text: 'Добавить 3 письма?', buttons: '[["yes","Да, добавить"],["no","Нет"]]', state: 'open', show_at: 1, shown: T + 9999, created_at: T })
  await said(w.sql, w.dir, { id: 'm1', matter: REAL, text: 'А что со вторым?', now: w.now }); await w.on(5); assert.match(w.inputs.at(-1), /Не вышло: Узнать цену и день/); assert.doesNotMatch(w.inputs.at(-1), /ушло ли письмо|Добавить 3/); assert.ok((await kinds(w)).includes('maybe'))
  const x = await unsure([LUCIA], [MARCOS]); await x.maybe(); await x.press('again'); assert.deepEqual([await kinds(x), await asksNow(x.plain, REAL)], [['maybe'], false]); await x.press('resend'); await x.on(5); assert.deepEqual(x.mail.wrote(), { [PEDRO]: 1, [LUCIA]: 2, [MARCOS]: 2 })
  const y = await unsure([LUCIA], [MARCOS]); await y.maybe(); await y.press('wait'); assert.deepEqual([await kinds(y), await asksNow(y.plain, REAL)], [['failed'], true])
  const z = await unsure([LUCIA, MARCOS]); await z.maybe(); assert.deepEqual((await z.cards()).map((c) => c.form.from), [LUCIA, MARCOS]); await z.press('wait'); await z.press('resend'); await z.on(5); assert.deepEqual([z.mail.bodies.length, z.mail.wrote()], [2, { [PEDRO]: 1, [LUCIA]: 1, [MARCOS]: 2 }], 'each card is about its own address')
  const f = await unsure([LUCIA, MARCOS]); await f.maybe(); f.mail.says(ACT, lists([PEDRO, LUCIA], [MARCOS])); for (let i = 0; i < 3; i += 1) await f.maybe(); assert.deepEqual([await asked(f), await kinds(f), f.shown.length], [2, ['maybe'], 1], 'one was found: the other is not asked about anew')
  const g = await unsure([LUCIA, MARCOS]); await g.maybe(); g.mail.says(ACT, lists([PEDRO], [MARCOS], [LUCIA])); await g.maybe(); assert.deepEqual((await g.open()).map((q) => [q.kind, q.about.address ?? null]), [['maybe', MARCOS], ['failed', null]], 'one did not go: the card about them is over, the other one stands')
  const u = await unsure([LUCIA, MARCOS]); await u.maybe(); for (let i = 0; i < 2; i += 1) { await u.press('resend'); await u.on(0) } assert.deepEqual([u.mail.bodies.length, u.mail.wrote()], [3, { [PEDRO]: 1, [LUCIA]: 2, [MARCOS]: 2 }], 'two presses and two looks of one second: neither is lost')
  const quiet = await unsure(); await quiet.plain("UPDATE tg_nodes SET state = 'waiting', next_entry = NULL WHERE id = ?", [REAL]); await quiet.maybe(); assert.equal(await asked(quiet), 0, 'a matter they asked not to be reminded of asks nothing')
})

test('at night the card stands in the talk and rings in the morning; found by then, it does not ring', async () => {
  const night = new Date(NOW); night.setHours(23, 30, 0, 0); const s = (night - NOW) / 1000, rang = (w) => w.shown.filter((x) => /ушло ли письмо/.test(x)).length
  for (const found of [false, true]) { const w = await unsure(); await w.work(s); await w.maybe(); assert.deepEqual([(await w.cards()).length, (await w.open()).length, rang(w)], [1, 1, 0]); if (found) w.mail.says(ACT, ALL); await w.on(H); assert.equal(rang(w), 0); await w.work(s + 12 * H); assert.equal(rang(w), found ? 0 : 1) }
})

test('🔒 the whole translation stays here: a letter whose translation is over four hundred characters goes out, the door gets the text and the goal; a row written before keeps its short sense; the address the letters go from is asked before the question and stands with the letter', async () => {
  const w = await world(); await w.plain("UPDATE tg_actions SET state = 'done' WHERE id = ?", [ACT]); await w.plain("UPDATE tg_events SET state = 'done'", []); const text = `Buenos días:\n${'El cajón no cierra. '.repeat(40)}\n¿Puede el jueves?`, meaning = `Добрый день!\n${'Ящик не закрывается. '.repeat(40).trim()}\nМожете в четверг?`
  w.plan = { events: [{ title: 'Письмо Педро', what: 'mail', action: { goal: 'спросить про четверг', tool: 'mail', gives: 'answer', letter: { to: [PEDRO], subject: 'Jueves', text, meaning } } }], ask: null, finish: false }; await said(w.sql, w.dir, { id: 'm9', matter: REAL, text: `Спроси у ${PEDRO} про четверг`, now: w.now, lang: 'ru', live: true }); await w.work(30)
  const q = (await w.open()).find((x) => x.kind === 'permit'), a = (await w.acts()).at(-1); assert.deepEqual([q.about.card.from, a.result, a.input.whole, a.input.meaning], ['anna.example@gmail.com', { from: 'anna.example@gmail.com' }, true, meaning])
  await pressed(w.sql, w.dir, { question: q.id, value: 'yes', now: w.now }); await w.work(60); const { input } = w.mail.bodies.at(-1), mine = (await w.acts()).at(-1); assert.deepEqual([input.text, input.meaning, 'whole' in input, mine.state, mine.input.meaning], [a.input.text, 'спросить про четверг', false, 'running', meaning]); assert.ok(!JSON.stringify(w.mail.bodies).includes('Ящик не закрывается'), 'not a line of it goes out')
  const old = await world(); await old.work(); assert.equal(old.mail.bodies[0].input.meaning, 'Спрашиваем цену и день ремонта комода')
})

test('🔒 a trouble of the base inside that very question is no quiet matter: it is said, nobody is asked by halves, and the next look asks', async () => {
  const w = await unsure(), sound = w.sql; let fell = 0
  w.sql = async (text, params = []) => { if (/^\s*insert/i.test(text) && params.some((p) => String(p).startsWith(`act:${ACT}:unsure:`))) { fell += 1; throw new PowerOff('the power is off') } return sound(text, params) }
  await assert.rejects(w.maybe(), PowerOff); assert.ok(fell > 0); assert.equal(await asked(w), 0); w.sql = sound; await w.maybe(); assert.deepEqual([await asked(w), w.shown.filter((x) => /ушло ли письмо/.test(x)).length], [1, 1])
})

test('🔒 a quiet matter is asked nothing and its one time to be asked is not spent: quiet, a look, brought back, a look, one question', async () => {
  const w = await unsure(); await quietFile(w.sql, w.dir, REAL, null, w.now, 'ru'); for (let i = 0; i < 2; i += 1) await w.maybe(); assert.deepEqual([await asked(w), w.shown.filter((x) => /ушло ли письмо/.test(x))], [0, []])
  await setState(w.sql, REAL, 'open', 'вернули'); await w.maybe(); assert.equal(await asked(w), 1); for (let i = 0; i < 2; i += 1) await w.maybe(); assert.deepEqual([await asked(w), w.shown.filter((x) => /ушло ли письмо/.test(x)).length, w.mail.bodies.length], [1, 1, 1])
})
