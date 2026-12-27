// npm run test:mail-job — our letter as a job of the mail (core step 1015): whom it reached, whom it did not, whom it may have reached; nobody is written to twice, a refused start is no start, and «nobody answered» is said only of a box
// that was read. The mail here is a stand-in that speaks by the examples of the contract, behind the real door (`natives`).
import assert from 'node:assert/strict'
import { rmSync } from 'node:fs'
import { after, test } from 'node:test'
import { hashOf, LETTERS } from './actions.mjs'
import { finishOwed } from './hand.mjs'
import { drawLetters } from './letter-cards.mjs'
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
  w.press = async (value) => pressed(w.sql, w.dir, { question: (await w.open())[0].id, value, now: w.now })
  w.event = async () => (await w.plain('SELECT state FROM tg_events WHERE id = ?', [`ev-${ACT}`]))[0].state
  /** The question of commit 8: its keys are not drawn yet, what they do is here. */
  w.maybe = async () => { await w.plain("UPDATE tg_questions SET state = 'gone' WHERE matter = ? AND state = 'open'", [REAL]); await w.put('tg_questions', { id: `qm${w.now.getTime()}`, matter: REAL, kind: 'maybe', about: JSON.stringify({ event: `ev-${ACT}`, action: ACT }), text: 'x', buttons: '[]', state: 'open', show_at: 1, shown: 1, created_at: 1 }) }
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
  assert.deepEqual([w.mail.wrote()[LUCIA], (await w.open()).length], [1, 0])
  await w.maybe(); await w.press('resend'); assert.equal(w.mail.bodies.length, 1, 'the press itself sends nothing'); w.mail.calls.length = 0; await w.work(30 * H + 5)
  assert.equal(w.mail.calls[0], `GET ${ACT}`); assert.deepEqual([names(w.mail.bodies[1].input.to), w.mail.wrote()], [[LUCIA], { [PEDRO]: 1, [LUCIA]: 2, [MARCOS]: 1 }])
  for (const s of [31 * H, 40 * H]) await w.work(s); assert.equal(w.mail.bodies.length, 2, 'one press is one letter, though the first job says «maybe» still'); assert.deepEqual([(await w.acts())[0].result.maybe, (await w.acts())[0].result.moved], [[], [LUCIA]], 'she has an action of her own now, the first one asks about her no more')
  // two of them, each with an action of their own now: whatever the first job says of one later, nobody comes back into its «maybe»
  const m = await world(); await m.work(); m.mail.says(ACT, lists([PEDRO], [LUCIA, MARCOS])); await m.work(60); await m.maybe(); await m.press('resend'); await m.work(70); m.mail.says(ACT, lists([PEDRO, MARCOS], [LUCIA])); await m.work(H)
  assert.deepEqual([(await m.acts())[0].result.maybe, m.mail.wrote(), (await m.lines()).length], [[], { [PEDRO]: 1, [LUCIA]: 2, [MARCOS]: 2 }, 1])
  // the box shows it after all
  const x = await world(); await x.work(); x.mail.says(ACT, lists([PEDRO, MARCOS], [LUCIA])); await x.work(60); await x.maybe(); await x.press('resend'); x.mail.says(ACT, lists([PEDRO, MARCOS, LUCIA])); await x.work(70)
  assert.deepEqual([x.mail.bodies.length, (await x.lines()).at(-1), (await x.acts()).length], [1, `Отправлено: Узнать цену и день → ${LUCIA}`, 1])
  // it ended by itself: the question goes with it; the mail silent: the press waits for its word
  const y = await world(); await y.work(); y.mail.says(ACT, lists([PEDRO, MARCOS], [LUCIA])); await y.work(60); await y.maybe(); y.mail.says(ACT, lists([PEDRO, MARCOS, LUCIA])); await y.work(H); assert.equal((await y.open()).length, 0)
  const z = await world(); await z.work(); z.mail.says(ACT, lists([PEDRO, MARCOS], [LUCIA])); await z.work(60); await z.maybe(); await z.press('resend'); z.mail.dead = true; await z.work(70); assert.equal(z.mail.bodies.length, 1); z.mail.dead = false; await z.work(H); assert.equal(z.mail.bodies.length, 2)
  z.mail.jobs.delete(ACT); await z.work(2 * H); assert.deepEqual([(await z.acts())[0].state, z.mail.bodies.length], ['running', 2], 'a job the mail forgot: its letters went, nothing is sent anew')
})

test('a letter that waits for no answer: «may have gone» holds it open till the box shows it or «подождать»; one it did not reach keeps the event for the person\'s word', async () => {
  const two = [{ address: PEDRO }, { address: MARCOS }], w = await world({ gives: 'none', to: two }); await w.work(); w.mail.says(ACT, lists([PEDRO], [MARCOS], [], { state: 'done' })); await w.work(60); assert.equal(await w.event(), 'open')
  w.mail.says(ACT, lists([PEDRO, MARCOS], [], [], { state: 'done' })); await w.work(H); assert.deepEqual([await w.event(), w.mail.stopped], ['done', []], 'nobody is waited for: there is nothing to stop')
  const x = await world({ gives: 'none', to: two }); await x.work(); x.mail.says(ACT, lists([PEDRO], [MARCOS], [], { state: 'done' })); await x.work(60); await x.maybe(); await x.press('wait'); await x.work(70); assert.deepEqual([await x.event(), x.mail.bodies.length], ['done', 1])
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

test('🔒 the power off at every write of the way — sent, split, «Ещё раз», «Отправить ещё раз»: the same end, nobody written to twice', async () => {
  const walk = async (off) => {
    const w = await world(); w.writes = 0; w.off = off; let shift = 0
    const quiet = console.error; console.error = () => {}
    const step = async (act) => { for (let i = 0; i < 4; i += 1) { try { await act() } catch (e) { if (!(e instanceof PowerOff)) throw e } if (w.off && w.writes >= w.off) { w.off = 0; shift += 125; w.now = at(shift); await finishOwed(w.sql, w.dir); continue } return } }
    try {
      await step(() => w.work(shift += 1)); w.mail.says(ACT, of(PART)); await step(() => w.work(shift += 700))
      const q = (await w.open())[0].id; await step(() => pressed(w.sql, w.dir, { question: q, value: 'again', now: w.now })); await step(() => w.work(shift += 700))
      w.mail.says(w.mail.bodies[1].key, lists([MARCOS])); await step(() => w.work(shift += 700))
      const had = w.off; w.off = 0; await w.maybe(); w.off = had; const m = (await w.open())[0].id; await step(() => pressed(w.sql, w.dir, { question: m, value: 'resend', now: w.now })); await step(() => w.work(shift += 700)); w.off = 0; await w.work(shift += 700)
    } finally { console.error = quiet }
    return { writes: w.writes, end: JSON.stringify([w.mail.wrote(), await w.lines(), (await w.acts()).map((x) => [x.state, names(x.input.to), x.round, x.result && [names(x.result.sent), names(x.result.maybe), names(x.result.failed), x.result.moved ?? null]]), (await w.lines('found')).length, (await w.plain("SELECT COUNT(*) AS n FROM tg_facts WHERE state != 'done'", []))[0].n], null, 1) }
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
  assert.deepEqual([thin.small.title, thin.small.sign, /^Вы ответили .*: ещё раз, только «Мебель Юг»$/.test(thin.small.line), { ...anew.form, keys: 0 }], ['Ушло двоим из трёх', '✉️', true, { ...m.form, keys: 0 }]); assert.deepEqual(w.mail.wrote(), { [PEDRO]: 1, [LUCIA]: 1, [MARCOS]: 2 })
  await w.press('again'); await w.work(260); w.mail.says(w.mail.bodies[2].key, lists([MARCOS])); await w.work(320); assert.deepEqual([(await w.open()).filter((x) => x.kind === 'failed').length, (await card()).every((x) => x.small)], [0, true])
  // a letter that waits for no answer: with «Не отправлять» its event is over, and not before the others are known
  const z = await world({ to, gives: 'none' }); await z.work(); z.mail.says(ACT, { ...two, state: 'done' }); await z.work(60); await z.work(700); assert.equal(await z.event(), 'open'); await z.press('drop'); assert.equal(await z.event(), 'done')
  const none = await world({ to }); await none.work(); none.mail.says(ACT, of('not one of them took it')); await none.work(60); const [all] = await none.open(); assert.deepEqual([all.buttons.map(([v]) => v), all.about.card, await drawLetters(none.plain, { messages: [], before: false }, { chat: REAL, lang: 'ru', href: 'ru', zone })], [['again', 'mine', 'words'], undefined, []])
})
