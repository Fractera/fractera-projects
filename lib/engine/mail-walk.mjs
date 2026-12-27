// THE WHOLE PATH WITH THE REAL «Почта» (core step 1015, commits 9 and 13): her bench on one side, the real door and the real loop of this element on the other, over HTTP. Nobody's base, mailbox or model is touched.
//   node lib/engine/mail-walk.mjs <the file of the bench: { port, header, key }>     — the core gives the file; its key is read here alone and never printed.
// The heads are stand-ins, the hour is the bench's own. No test runs this file by itself: it needs the bench of another element.
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { handle as jobDone } from '../../app/api/job-done/job-done.mjs'
import { handle } from '../../app/api/mail-letters/mail-letters.mjs'
import { onTrial, trialDoor } from '../mail/trial.mjs'
import { hashOf } from './actions.mjs'
import { eraseMatter, sweep } from './erase.mjs'
import { lookNow } from './hand.mjs'
import { bearCandidate, lookBack, mailFind, refuseCandidate, restOf } from './look-back.mjs'
import { boxCame, work } from './loop.mjs'
import { mailWorld } from './mail-bench.mjs'
import { here, whose } from './mail-in.mjs'
import { moveLetter } from './mail-move.mjs'
import { mailText, natives } from './tools.mjs'

const bench = JSON.parse(readFileSync(process.argv[2], 'utf8')), HERS = `http://127.0.0.1:${bench.port}`, RUN = randomBytes(3).toString('hex'), MINE = randomBytes(12).toString('hex'), H = 3600
const hide = (s) => String(s).split(bench.key).join('<key>').split(MINE).join('<key>')
// ── what is written aloud ──
const print = console.log.bind(console), log = []
for (const k of ['log', 'warn', 'error']) console[k] = (...x) => log.push(x.map(String).join(' '))
let red = 0, hers = 0
/** `her` — known, and expected to be red until part 2 of the mail (the core, 26 December): in part 1 she thinks once for a talk, about its last letter. It is said and counted apart, and nothing on this side hides it. */
async function check(name, act, { her = false } = {}) { try { await act(); print(`✅ ${name}`) } catch (e) { if (her) hers += 1; else red += 1; print(`❌ ${her ? 'KNOWN, expected red until her part 2: ' : ''}${name}\n   ${hide(e?.message ?? e).split('\n').slice(0, 24).join('\n   ')}`) } }

// ── her side ──
const call = async (path, init = {}) => fetch(`${HERS}${path}`, { ...init, headers: { 'content-type': 'application/json', [bench.header]: bench.key } })
const control = async (path, body) => { const r = await call(path, body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }), b = await r.json(); if (!r.ok || b.ok === false) throw new Error(`${path}: ${r.status} ${JSON.stringify(b).slice(0, 300)}`); return b }
const page = () => control('/bench'), wires = [], w = await mailWorld()
let off = false // her side does not answer
const fetchNeighbour = async (_who, path, init = {}) => {
  const line = { call: `${init.method ?? 'GET'} ${path}`, body: init.body ?? null, answer: null }; wires.push(line)
  if (off) { line.answer = 'off'; throw new Error('fetch failed') }
  const r = await call(path, init); line.status = r.status; line.answer = await r.clone().text(); return r
}

// ── my side: the story of the examples is taken out, the tables stay ──
for (const t of ['tg_nodes', 'tg_actions', 'tg_events', 'tg_people']) await w.plain(`DELETE FROM ${t}`, [])
let shift = 0
const now = () => new Date(Date.now() + shift * 1000), unix = () => Math.floor(now() / 1000), heads = [], shown = [], rest = restOf(), heard = []
const verdict = { verdict: 'offer', name: null, price: null, day: null, at: null, needs: null, suspicious: false, words: 'Берётся' }
const io = { lang: 'ru', clock: now, run: async () => ({ ok: true }), tools: natives({ fetchNeighbour, lang: 'ru' }), letter: mailText({ fetchNeighbour, lang: 'ru' }),
  think: async (pack, input) => { heads.push({ pack, input }); return { ok: true, decision: pack === 'reader' ? { ...verdict } : { events: [], ask: null, finish: false } } }, say: async (l) => { shown.push(...l.map((x) => x.q.text)); return { ok: true } } }
const turn = async () => { await work(w.sql, w.dir, io); const r = await lookBack(w.sql, w.dir, { find: mailFind({ fetchNeighbour }), clock: now, rest }); await work(w.sql, w.dir, io); return r }
/** Part 2 will let a letter say «this takes several steps»: her judge of part 1 does not, so the walk says it for the subjects named here. */
const several = new Map()
const server = () => createServer(async (req, res) => {
  let raw = ''; for await (const c of req) raw += c
  const say = (status, body) => { heard.push({ url: req.url, raw, status, answer: JSON.stringify(body) }); res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)) }
  if (req.headers['x-node-key'] !== MINE) return say(401, { error: 'node_key' })
  if (req.url === '/api/mail-word') return say(200, { ok: true, said: false, why: 'nobody' })
  if (req.url === '/api/job-done') { const { status, body } = await jobDone(JSON.parse(raw), { kind: 'element', id: 'mail' }, { look: (key) => lookNow(w.sql, w.dir, key, now()) }); return say(status, body) }
  if (req.url !== '/api/mail-letters' || req.method !== 'POST') return say(404, { error: 'not_found' })
  const input = JSON.parse(raw); for (const l of input.do === 'here' ? input.letters : []) if (several.has(l.from.address)) Object.assign(l, { case: true, about: several.get(l.from.address) })
  const { status, body } = await handle(input, { kind: 'element', id: 'mail' }, { mail: async () => 'mail', whose: (l) => whose(w.sql, l), here: (l, { lang }) => here(w.sql, w.dir, l, { lang, now: now(), wait: 5000 }), came: (lang) => boxCame(w.sql, w.dir, { lang, now: now() }) })
  return say(status, body)
})
let door = server(), port = 0
const up = () => new Promise((r, no) => { door = server(); door.once('error', no); door.listen(port, '127.0.0.1', () => { port = door.address().port; r() }) }), down = () => new Promise((r) => { door.close(r); door.closeAllConnections() })
/** So many seconds later: her clock and mine go together, she looks. */
const look = async (s = 60) => { shift += s; return control('/bench/look', { at: now().toISOString() }) }
/** `id` — the letter's true name, `alias` — how the bench alone calls it, for `talk` and `refs`. */
const lay = async (...letters) => { const r = await control('/bench/letters', { letters: letters.map((l) => ({ proven: true, at: unix(), ...l, from: typeof l.from === 'string' ? { address: l.from, name: l.from.split('@')[0] } : l.from })) }); return r.letters.map((x) => ({ ...x, id: x.letter, alias: x.id })) }
const at = (name) => `${name}.${RUN}@walk.example`, id = (n) => `mt${RUN}${String(n).padStart(4, '0')}`
const rows = (q, p = []) => w.plain(q, p), one = async (q, p) => (await rows(q, p))[0], lines = async (m, kind = 'letter') => (await rows('SELECT text FROM tg_thread_events WHERE thread = ? AND kind = ? ORDER BY at, rowid', [m, kind])).map((r) => r.text)
const names = (list) => (list ?? []).map((x) => x.address), act = async (i) => { const a = await one('SELECT * FROM tg_actions WHERE id = ?', [i]); return a && { ...a, input: JSON.parse(a.input), result: JSON.parse(a.result ?? 'null') } }
const letters = (m) => rows('SELECT letter, thread, proof, state, address, event FROM tg_letters WHERE matter = ? ORDER BY at, rowid', [m])
const matter = async (i, title) => { await w.matter(i, title, unix(), { created_at: unix(), updated_at: unix() }); return i }
/** A letter the person has said yes to. */
// a whole letter and its whole translation, as the planner writes them: fifteen hundred characters each, line by line; neither the translation nor the mark this side keeps beside it (`whole`) reaches her: she is told the goal
const long = (first, line) => [first, ...Array.from({ length: 24 }, (_, i) => `${i + 1}. ${line}`)].join('\n'), TEXT = long('Buenos días: ¿cuánto costaría?', 'El cajón de abajo no cierra y la guía derecha está suelta.'), MEANING = long('Добрый день! Сколько это будет стоить?', 'Нижний ящик не закрывается, а правая направляющая болтается.')
assert.ok(TEXT.length >= 1500 && MEANING.length >= 1500)
const write = async (i, m, to) => { const input = { to: to.map((address) => ({ address })), subject: `Reparación ${RUN}`, text: TEXT, meaning: MEANING, whole: true }; await w.put('tg_events', { id: `ev-${i}`, matter: m, title: 'Написать', state: 'open', created_at: unix(), updated_at: unix() }); await w.action(i, m, input.to, { event: `ev-${i}`, input: JSON.stringify(input), allowed: hashOf(input), state: 'ready', until: null, look_at: null, created_at: unix(), updated_at: unix() }) }


/** Every table, every file of the folder, everything said aloud, thought over or sent. */
const tablesOf = (x) => x.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(({ name }) => [`table ${name}`, JSON.stringify(x.db.prepare(`SELECT * FROM "${name}"`).all())])
const filesOf = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? filesOf(p) : [[`file ${f}`, readFileSync(p, 'utf8')]] })
const places = () => [...tablesOf(w), ...filesOf(w.dir), ['the log', log.join('\n')], ['what the person was shown', shown.join('\n')], ...heads.map((x) => [`the head ${x.pack}`, x.input]), ...wires.flatMap((x) => [[`my call ${x.call.split('?')[0]}`, `${x.call} ${x.body ?? ''}`], [`her answer to ${x.call.split('?')[0]}`, x.answer ?? '']]), ...heard.flatMap((x) => [[`her call ${x.url}`, x.raw], [`my answer to ${x.url}`, x.answer]])]
const holds = (word, all) => [...new Set(all.filter(([, t]) => t.includes(word)).map(([n]) => n))].sort()

try {
  await up(); await control('/bench/hand', { url: `http://127.0.0.1:${port}`, key: MINE })
  // ten in the morning of the next day: the person is awake, her clock never goes back
  const start = (await page()).now, ten = Math.floor(start / 86_400) * 86_400 + 86_400 + 10 * H; shift = ten - Math.floor(Date.now() / 1000); await look(0)

  print('\n1. A matter writes to three')
  const [ANA, BEA, CARL] = ['ana', 'bea', 'carl'].map(at), REPAIR = await matter(id(1), `Ремонт комода ${RUN}`), ACT = `act${RUN}repair`, MARK = `zorro${RUN}x`
  await control('/bench/smtp', { address: BEA, do: 'break', seen: false }); await control('/bench/smtp', { address: CARL, do: 'refuse' })
  await write(ACT, REPAIR, [ANA, BEA, CARL]); await turn(); await look(120); await turn()
  await check('one took it, one may have it, one refused it: each is said for what it is', async () => {
    const a = await act(ACT); assert.deepEqual([a.state, names(a.result.sent), names(a.result.maybe), names(a.result.failed)], ['running', [ANA], [BEA], [CARL]])
    assert.deepEqual(await lines(REPAIR, 'sent'), [`Отправлено: Узнать цену и день → ${ANA}`]); assert.equal(shown.filter((x) => x.includes(CARL)).length, 1)
    const jobs = wires.filter((x) => x.call === 'POST /api/jobs').map((x) => JSON.parse(x.body).input); assert.deepEqual([jobs.length > 0, jobs.every((x) => x.text === TEXT && x.meaning === 'Узнать цену и день' && !('whole' in x))], [true, true], 'the text and the goal, never the translation')
    const sent = (await page()).sent; assert.deepEqual([ANA, BEA, CARL].map((x) => sent.filter((l) => JSON.stringify(l).includes(x)).length), [1, 1, 0], 'what reached her mail server')
  })
  let [l] = await lay({ from: ANA, answers: { to: ANA }, subject: 'Re: Reparación', text: `Son 180 € por todo, el jueves. ${MARK}`, want: { topic: 'home', state: 'wait_me', request: true, line: 'Берётся за ремонт' } }); const first = l.id
  await look(600); await turn()
  await check('the answer of the first: read once by its own text, one row, one way', async () => {
    assert.deepEqual((await letters(REPAIR)).filter((x) => x.letter === first).map((x) => [x.proof, x.state, Boolean(x.event)]), [['answer', 'here', true]])
    const read = heads.filter((x) => x.pack === 'reader'); assert.deepEqual([read.length, read[0].input.includes(MARK)], [1, true]); assert.equal(wires.filter((x) => x.call.startsWith('GET /api/mail-letter?')).length, 1)
    assert.equal((await rows('SELECT id FROM tg_sides WHERE matter = ?', [REPAIR])).length, 1)
  })
  await control('/bench/smtp', { appear: true }); await look(600); await turn()
  await check('the letter that «may have gone» is seen in the box: it is sent, and nobody is written to twice', async () => {
    const a = await act(ACT); assert.deepEqual([names(a.result.sent).sort(), names(a.result.maybe)], [[ANA, BEA], []])
    assert.equal((await page()).sent.filter((x) => JSON.stringify(x).includes(BEA)).length, 1); assert.equal((await lines(REPAIR, 'sent')).filter((x) => x.includes(BEA)).length, 1)
  })
  ;[l] = await lay({ from: BEA, answers: { to: BEA }, subject: 'Re: Reparación', text: 'Yo puedo el viernes, 150 €.', want: { state: 'wait_me', request: true, line: 'Может в пятницу' } }); const second = l.id
  await look(600); await turn()
  await check('the answer of the second is a second way', async () => { assert.deepEqual((await letters(REPAIR)).filter((x) => x.letter === second).map((x) => [x.proof, x.state]), [['answer', 'here']]); assert.equal((await rows('SELECT id FROM tg_sides WHERE matter = ?', [REPAIR])).length, 2) })
  await look(80 * H); await turn(); await look(60); await turn(); const over = await act(ACT), before = shown.length
  ;[l] = await lay({ from: ANA, answers: { to: ANA }, subject: 'Re: Reparación', text: 'Perdón, mejor el lunes.', want: { state: 'wait_me', request: true, line: 'Лучше в понедельник' } }); const late = l.id
  await look(600); await turn()
  await check('the wait is over, and a late answer still finds its matter, once', async () => {
    assert.equal(over.state, 'done'); assert.deepEqual((await letters(REPAIR)).filter((x) => x.letter === late).map((x) => [x.proof, x.state, Boolean(x.event)]), [['answer', 'here', true]])
    assert.ok(shown.length > before, 'it was said'); assert.equal((await page()).owed.length, 0)
  })

  print('\n2. A talk that asks for a matter')
  const NAT = at('natalia'), SPAM = at('refused'); several.set(NAT, 'Течёт кран на кухне'); several.set(SPAM, 'Продать гараж')
  const [n1] = await lay({ from: NAT, subject: 'Grifo', text: 'Gotea el grifo.', want: { state: 'wait_me', request: true, line: 'Течёт кран' } }); await look(60)
  const [n2] = await lay({ from: NAT, talk: n1.alias, refs: [n1.alias], subject: 'Re: Grifo', text: 'Mando una foto.', want: { state: 'wait_me', line: 'Прислала фото' } }); await look(60)
  const cand = await one("SELECT * FROM tg_candidates WHERE address = ? AND state = 'open'", [NAT])
  await check('one candidate for two letters of one talk, no matter yet', async () => { assert.deepEqual([cand?.title, (await letters(cand.id)).map((x) => x.letter), await one('SELECT id FROM tg_nodes WHERE id = ?', [cand.id])], ['Течёт кран на кухне', [n1.id, n2.id], undefined]) })
  const said = shown.length, born = cand && await bearCandidate(w.sql, w.dir, { candidate: cand.id, now: now() }), asked = wires.length; await turn()
  await check('born under the same id; its lines come from her mail-find, each once, with no message', async () => {
    assert.deepEqual(born, { ok: true, matter: cand.id }); const find = wires.slice(asked).filter((x) => x.call === 'POST /api/mail-find' && x.body.includes(cand.thread)); assert.deepEqual(find.map((x) => x.status), [200])
    assert.deepEqual([(await lines(cand.id)).length, (await letters(cand.id)).every((x) => x.event), shown.length], [2, true, said]); await turn(); assert.equal((await lines(cand.id)).length, 2)
  })
  const [n3] = await lay({ from: NAT, talk: n1.alias, refs: [n2.alias], subject: 'Re: Grifo', text: '¿Viene mañana?', want: { state: 'wait_me', request: true, line: 'Спрашивает про завтра' } }); await look(60); await turn()
  await check('the next letter of the talk is a letter of the matter, and it is said once', async () => { assert.deepEqual([(await letters(cand.id)).at(-1).letter, (await lines(cand.id)).length, shown.length], [n3.id, 3, said + 1]) })
  const [s1] = await lay({ from: SPAM, subject: 'Garaje', text: 'Vendo garaje.', want: { state: 'wait_me', request: true, line: 'Продаёт гараж' } }); await look(60)
  const no = await one("SELECT * FROM tg_candidates WHERE address = ? AND state = 'open'", [SPAM]), refused = no && await refuseCandidate(w.sql, w.dir, { candidate: no.id, now: now() })
  const [s2] = await lay({ from: SPAM, talk: s1.alias, refs: [s1.alias], subject: 'Re: Garaje', text: '¿Sigue?', want: { state: 'wait_me', request: true, line: 'Спрашивает снова' } }); await look(60); await turn()
  await check('a refused talk: its next letter is taken and asks for nothing', async () => { assert.deepEqual([refused, (await rows('SELECT state FROM tg_candidates WHERE thread = ?', [no.thread])).map((x) => x.state), heard.some((x) => x.raw.includes('"here"') && x.answer.includes(s2.id)), (await rows("SELECT id FROM tg_letters WHERE thread = ? AND state = 'here'", [no.thread])).length, (await page()).owed.length], [{ ok: true }, ['no'], true, 0, 0]) })

  print('\n3. One side is off')
  await down(); const saidBefore = shown.length, had = (await lines(cand.id)).length, days = []
  for (const c of 'абвг') { const [x] = await lay({ from: NAT, talk: n1.alias, refs: [n3.alias], subject: 'Re: Grifo', text: `Carta ${c}`, want: { state: 'wait_me', line: `Строка ${c}` } }); days.push(x.id); await look(6 * H) }
  const owed = (await page()).owed.length; await up(); await look(60); await turn(); await look(H); await turn()
  await check('a day with my server off: four letters owed, then each once, in order, one message each', async () => {
    assert.ok(owed >= 4, `owed ${owed}`); assert.deepEqual((await letters(cand.id)).slice(-4).map((x) => x.letter), days); assert.equal((await lines(cand.id)).length, had + 4)
    const news = await rows("SELECT about FROM tg_questions WHERE matter = ? AND kind = 'news' ORDER BY rowid DESC LIMIT 4", [cand.id]); assert.deepEqual(news.map((x) => JSON.parse(x.about).letter).reverse(), days, 'a message of its own for each')
    assert.equal(shown.slice(saidBefore).join('\n').split('\n').filter((x) => x.includes('natalia')).length, 4); assert.equal((await page()).owed.length, 0)
  })
  await check('each of the four has words of its own, or none', async () => { const told = (await page()).told.filter((x) => x.body?.do === 'here').flatMap((x) => x.body.letters).filter((x) => days.includes(x.id)); assert.deepEqual(told.map((x) => x.gist), told.map((x, i) => (x.gist === null ? null : `Строка ${'абвг'[i]}`))) }, { her: true })
  const LOOK = await matter(id(2), `Перетянуть кресло ${RUN}`), OLIVE = at('olive'); await write(`act${RUN}olive`, LOOK, [OLIVE]); off = true
  const quiet = await turn(); shift += 700; const again = await turn(); off = false; const mid = await act(`act${RUN}olive`); await look(700); await turn(); await look(700); await turn()
  await check('her side off: nothing of mine stops, and what is owed is asked again', async () => {
    assert.ok(quiet.owed > 0 && again.owed > 0, JSON.stringify([quiet, again])); assert.notEqual(mid.state, 'done')
    const a = await act(`act${RUN}olive`); assert.deepEqual([a.state, names(a.result?.sent)], ['running', [OLIVE]]); assert.equal((await page()).sent.filter((x) => JSON.stringify(x).includes(OLIVE)).length, 1); assert.ok(await one('SELECT id FROM tg_facts WHERE id = ?', [`look:${LOOK}`]))
  })
  await control('/bench/hold', { hold: true }); const HELD = await matter(id(3), `Покрасить дверь ${RUN}`); await turn(); await control('/bench/hold', { hold: false })
  await check('her box on hold: the look back is answered as usual', async () => { assert.ok(await one('SELECT id FROM tg_facts WHERE id = ?', [`look:${HELD}`])) })

  print('\n4. «Not of this matter», and a matter erased')
  const go = (what, more = {}) => moveLetter(w.sql, w.dir, { do: what, letter: n3.id, matter: cand.id, now: now(), ...more }), standsIn = async () => (await rows("SELECT matter FROM tg_letters WHERE letter = ? AND state = 'here'", [n3.id])).map((x) => x.matter)
  await check('away, into another matter, back: one place each time', async () => {
    assert.equal((await go('away')).ok, true); assert.deepEqual(await standsIn(), []); assert.equal((await go('to', { to: LOOK })).ok, true); assert.deepEqual(await standsIn(), [LOOK]); assert.equal((await go('back')).ok, true); assert.deepEqual(await standsIn(), [cand.id])
  })
  const wiped = await eraseMatter(w.sql, w.dir, LOOK, { id: `e${RUN}`, now: now() }), debts = () => sweep(w.sql, w.dir, { media: async () => true, vectors: async () => true, graph: async () => true, card: async () => true, busy: async () => false, job: async (tool, key) => { const r = await fetchNeighbour('mail', `/api/jobs/${key}`, { method: 'DELETE' }); return r.ok || r.status === 404 } }, now())
  await debts(); await look(300); await debts()
  await lay({ from: OLIVE, answers: { to: OLIVE }, subject: 'Re: Reparación', text: 'Sí, puedo.', want: { state: 'wait_me', request: true, line: 'Согласна' } }); several.set(OLIVE, 'Кресло'); await look(60); await turn()
  await check('«сотри дело»: its job is stopped at hers, and a late letter of its talk brings nothing back', async () => {
    assert.equal(wiped.erased, true); assert.deepEqual(tablesOf(w).filter(([, t]) => t.includes(LOOK) || t.includes(OLIVE)).map(([n]) => n), []); assert.equal((await page()).owed.length, 0)
    assert.ok(wires.some((x) => x.call === `DELETE /api/jobs/act${RUN}olive` && x.status === 200)); assert.notEqual((await (await call(`/api/jobs/act${RUN}olive`)).json()).state, 'waiting')
  })

  print('\n5. The words of a letter')
  await check('the word that stood in the text alone: in her one answer and in the one call of the reader, nowhere else', () => assert.deepEqual(holds(MARK, places()), ['her answer to GET /api/mail-letter', 'the head reader']))
  await check('the control: the same search finds the words of a record in a table', () => assert.ok(holds('Берётся за ремонт', places()).some((x) => x.startsWith('table ')), holds('Берётся за ремонт', places()).join(' · ')))
  if (process.argv[3]) await check('the negative: the letters.mjs of before keeps the same letter in tg_facts', async () => {
    const was = await import(join(process.argv[3], 'lib/engine/letters.mjs')), x = await mailWorld(), text = (await (await call(`/api/mail-letter?id=${first}`)).json()).letters.find((y) => y.id === first).text
    try { const [item] = was.soundItems([{ id: first, from: ANA, to: ANA, text, at: unix() }]); await was.replyCame(x.sql, x.dir, { id: 'act7f3a0c1b2d', matter: 'mt4f9c2a' }, item, now()); assert.deepEqual(holds(MARK, tablesOf(x)), ['table tg_facts']) } finally { rmSync(x.dir, { recursive: true, force: true }) }
  })
  print('\n6. The trial of a box on hold')
  // the branch's door as the screens ask it: her answers go through `trialDoor` and nowhere else
  const group = async (method, body, query = {}) => { const q = new URLSearchParams({ lang: 'ru', ...Object.fromEntries(Object.entries(query).filter(([, v]) => v)) }), r = await fetchNeighbour('mail', method === 'GET' ? `/api/mail-group?${q}` : '/api/mail-group', { method, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, body: await r.json() } }
  const trial = (what) => trialDoor({ ask: group, lang: 'ru' }, what), press = (more) => trial({ press: more }), box = async () => (await call('/api/mailbox?lang=ru')).json(), WORD = `tajo${RUN}`
  await control('/bench/hold', { hold: true }); const told = heard.length
  await lay({ from: at('tienda'), subject: `Rebajas ${WORD}`, text: `Todo al 30 %. ${WORD}`, want: { state: 'noise', junk: true, line: `Скидки ${WORD}` } }, { from: at('ivan'), subject: `Grifo ${WORD}`, text: `Puedo el viernes. ${WORD}`, want: { state: 'wait_me', request: true, line: `Может в пятницу ${WORD}` } }, { from: at('hosting'), subject: `Acceso ${WORD}`, text: `Su contraseña: Tr0ub4dor&3 ${WORD}`, want: { state: 'know', line: `Пароль ${WORD}` } })
  await check('on hold the mail of the day is the trial: offered, begun by the press, and it cannot be ended before it is ready', async () => {
    // a bench whose trial was walked before says «ended»: the press begins a new one all the same
    const was = (await trial({ cursor: null })).body.state; assert.ok(['waiting', 'ended'].includes(was), was)
    const b = await press({ do: 'trial-begin' }); assert.deepEqual([b.status, b.body.state], [200, 'running']); assert.equal(onTrial(await box()), true); const early = await press({ do: 'trial-end' }); assert.deepEqual([early.status, early.body.error], [409, 'not_ready'])
  })
  let seen = null; for (let k = 0; k < 40 && seen?.state !== 'ready'; k += 1) { await look(60); seen = (await trial({ cursor: null })).body }
  await check('ready: every letter is counted once, the list has all but the living, a closed one shows no subject', async () => {
    const all = [...seen.list]; for (let next = seen.next, k = 0; next && k < 20; k += 1) { const p = (await trial({ cursor: next })).body; all.push(...p.list); next = p.next }
    const { letters, alive, junk, access, doubtful } = seen.counts, many = (part) => all.filter((r) => r.part === part).length; assert.equal(letters, alive + junk + access + doubtful); assert.deepEqual([many('junk'), many('access'), many('doubtful'), many('lost')], [junk, access, doubtful, seen.answered?.lost ?? 0]); assert.equal(new Set(all.map((r) => r.id)).size, all.length)
    for (const r of all) if (r.kind === 'access') assert.equal(r.subject, null)
  })
  await check('a press and the press taken back', async () => { const one = seen.list.find((r) => r.part !== 'lost'), was = seen.counts.wrong, a = await press({ do: 'trial-wrong', letter: one.id, wrong: true }), b = await press({ do: 'trial-wrong', letter: one.id, wrong: null }); assert.deepEqual([a.body.wrong, a.body.counts.wrong, b.body.wrong, b.body.counts.wrong], [true, was + 1, false, was]) })
  await check('🔒 nobody was told of any of it, and a word that stands in its rows alone is in no table, no file, no log and no head of mine', () => { assert.deepEqual(heard.slice(told).map((x) => x.url), []); assert.ok(JSON.stringify(seen).includes(WORD), 'the person sees it'); assert.deepEqual(holds(WORD, places()), ['her answer to GET /api/mail-group']) })
  await check('the end: the hold is off, the mail begins to read; a box that reads has no trial to begin', async () => { const e = await press({ do: 'trial-end' }); assert.deepEqual([e.status, e.body.state, onTrial(await box())], [200, 'ended', false]); const again = await press({ do: 'trial-begin' }); assert.deepEqual([again.status, again.body.error], [409, 'no_hold']); await look(60); assert.ok(heard.length > told, 'she asks whose they are now') })
  print(`\n${red ? `${red} red` : 'all of mine green'}${hers ? `, ${hers} known red of her part 1` : ''} · ${wires.length} calls to her, ${heard.length} from her${log.length ? `\nsaid aloud:\n${[...new Set(log)].map(hide).join('\n').slice(0, 1500)}` : ''}`)
} catch (e) { red += 1; print(`❌ the walk stopped: ${hide(e?.stack ?? e).slice(0, 1200)}`) } finally { await down().catch(() => null); await control('/bench/hand', { url: null }).catch(() => null); rmSync(w.dir, { recursive: true, force: true }) }
process.exit(red ? 1 : 0)
