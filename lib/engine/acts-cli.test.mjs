// THE COMMAND THE BOT'S ROUTER CALLS (core step 1024), run for real on a database and a calendar of its own: `npm run projects -- acts "<words>" --chat --msg [--into]` and `hand` of one matter. The core's head and Telegram are
// played by a file loaded before it: not one call leaves this computer.   npm run test:acts-cli
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { ymd } from '../cron/occurs.mjs'
import { confirmClock } from '../cron/test-person.mjs'
import { sqlOnFile } from '../projects/store.mjs'

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url))), box = mkdtempSync(join(tmpdir(), 'acts-cli-')), put = (name, v) => writeFileSync(join(box, name), typeof v === 'string' ? v : JSON.stringify(v))
after(() => rmSync(box, { recursive: true, force: true }))
for (const d of ['OWN-SERVICE-PROPS', 'data', 'channel/telegram']) mkdirSync(join(box, d), { recursive: true })
put('OWN-SERVICE-PROPS/CRON.json', { events: ['node-notice', 'agent-task'].map((id) => ({ id })) }); put('domain.json', { url: 'https://hq.example.com' }); put('channel/telegram/.env', 'TELEGRAM_BOT_TOKEN=test\n'); put('channel/telegram/access.json', { allowFrom: ['77'] }); put('channel/telegram/person.json', { lang: 'ru' })
confirmClock(box)
put('play.mjs', `import { appendFileSync, readFileSync } from 'node:fs'
globalThis.fetch = async (url, init) => {
  const play = JSON.parse(readFileSync(${JSON.stringify(join(box, 'play.json'))}, 'utf8')), at = String(url), say = (v) => new Response(JSON.stringify(v), { headers: { 'content-type': 'application/json' } })
  if (at.startsWith('https://api.telegram.org/')) { appendFileSync(${JSON.stringify(join(box, 'sent'))}, JSON.stringify([at.split('/').pop(), JSON.parse(init.body)]) + '\\n'); return say(play.refuse ? { ok: false, description: 'Bad Request' } : { ok: true, result: { message_id: 500 } }) }
  if (at.endsWith('/api/agents/decide')) { const { pack, input } = JSON.parse(init.body), said = /the person said: «([^]*)»$/.exec(input)?.[1]; appendFileSync(${JSON.stringify(join(box, 'asked'))}, JSON.stringify([pack, input]) + '\\n'); const f = play.forms[said] && JSON.parse(JSON.stringify(play.forms[said]).replace(/@([^"]+)/g, (_, t) => new RegExp('(\\\\d+)\\\\. «' + t + '»').exec(input)?.[1] ?? 'nothing')); return say(f === 'limit' ? { ok: false, reason: 'limit', until: Date.now() + 600000 } : f ? { ok: true, decision: f } : { ok: false, reason: 'silent' }) }
  throw new Error('nobody is there')
}`)
const env = { ...process.env, REMOTE_DATA_URL: '', GRAPH_URL: '', ELEMENT_KEY: '', OPENAI_API_KEY: '', ARCHITECT_URL: 'http://127.0.0.1:9', SETTINGS_SECRET: 'test', NODE_DOMAIN_FILE: '', SERVICE_DATA_DIR: box, APP_DB_PATH: join(box, 'app.db'), ELEMENT_DIR: box, PORT: '1', NEXT_PUBLIC_SUPPORTED_LANGUAGES: 'ru,en', NODE_OPTIONS: `--import ${pathToFileURL(join(box, 'play.mjs'))}` }
const cli = (...args) => new Promise((done) => execFile(process.execPath, [join(ROOT, 'scripts', 'projects.mjs'), ...args], { cwd: ROOT, encoding: 'utf8', env }, (e, out, err) => done({ code: e?.code ?? 0, out, err, line: JSON.parse(/===PROJECTS_PLANNED=== (.*)/.exec(out)?.[1] ?? 'null') })))
const lines = (name) => (existsSync(join(box, name)) ? readFileSync(join(box, name), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []), NONE = { events: [], finish: false }, forms = {}
const play = (more = {}) => put('play.json', { forms, ...more })
const acts = (text, msg, form, ...more) => { if (form) forms[text] = { ...NONE, ...form }; play(more[0]?.refuse ? { refuse: true } : {}); return cli('acts', text, '--chat', '77', '--msg', String(msg), ...more.filter((x) => typeof x === 'string')) }
const tomorrow = ymd(new Date(Date.now() + 86_400_000)), db = () => new (createRequire(import.meta.url)('better-sqlite3'))(join(box, 'app.db'))

test('the line of the command: done, asked, nothing of it, twice, refused, kept for later; `hand` closes a matter and hears a closed one', { timeout: 180_000 }, async () => {
  play(); const ids = []
  for (const t of ['Барбекю', 'Стрижка']) { const r = await cli('add', 'home/upkeep', t, '--text', t, '--at', `${tomorrow} 18:00`); ids.push(/PROJECTS_ADDED=== ([a-z0-9]{12,40})/.exec(r.out)?.[1]); assert.ok(ids.at(-1), r.out + r.err) }
  const sql = sqlOnFile(db()), stateOf = async (i) => (await sql('SELECT state FROM tg_nodes WHERE id = ?', [ids[i]]))[0].state, from = lines('sent').length
  const none = await acts('Перенести шкаф в субботу', 1, { events: [{ title: 'Перенести шкаф', what: 'desk', day: tomorrow }] })
  assert.deepEqual([none.code, none.line, lines('sent').length, (await sql("SELECT id FROM tg_nodes WHERE kind = 'file'", [])).length], [0, { road: 'none', said: [] }, from, 2])
  const forTwo = { acts: [{ do: 'close', which: ['@Барбекю'], came: false, why: 'дождь' }] }, done = await acts('Закрой барбекю, дождь', 2, forTwo, '--into', '41'), [[how, body] = []] = lines('sent').slice(from)
  assert.ok(how, `${done.out}${done.err}\n${lines('asked').at(-1)}`)
  assert.deepEqual([done.code, { ...done.line, said: null }, how, body.message_id], [0, { road: 'acts', did: [{ do: 'close', matters: 1 }], ask: null, sent: true, said: null, plans: [] }, 'editMessageText', 41])
  assert.match(done.line.said[0], /^✅? ?«Барбекю»: закрыто в \d\d:\d\d · дождь$/); assert.equal(await stateOf(0), 'cancelled')
  const asked = lines('asked').length, again = await acts('Закрой барбекю, дождь', 2, forTwo); assert.deepEqual([again.line.road, again.line.sent, again.line.did, lines('asked').length, lines('sent').length], ['acts', true, done.line.did, asked, from + 1], 'one message is one act')
  const which = await acts('Отложи стрижку', 3, { acts: [{ do: 'move', which: ['@Стрижка'] }] }); assert.deepEqual([which.line.did, which.line.ask, which.line.sent], [[], 'when', true]); assert.equal(lines('sent').at(-1)[1].reply_markup.inline_keyboard.length, 4)
  const refused = await acts('Верни барбекю', 4, { acts: [{ do: 'back', which: ['@Барбекю'] }] }, { refuse: true }); assert.deepEqual([refused.line.road, refused.line.sent, refused.line.said.length], ['acts', false, 1]); assert.match(refused.line.said[0], /«Барбекю»: снова открыто/); assert.equal(await stateOf(0), 'open')
  // the program that stands ready beside the router takes the same words by a line of JSON; under the open «На когда?» a day is an answer
  const ready = await new Promise((done) => { play(); const c = execFile(process.execPath, [join(ROOT, 'scripts', 'projects.mjs'), 'plan-ready', '--chat', '77', '--msg', '10'], { cwd: ROOT, encoding: 'utf8', env }, (e, out, err) => done(JSON.parse(/===PROJECTS_PLANNED=== (.*)/.exec(out)?.[1] ?? JSON.stringify({ out, err })))); c.stdin.write(`${JSON.stringify({ acts: true, text: 'На послезавтра' })}\n`) })
  assert.deepEqual([ready.road, ready.did, ready.sent], ['acts', [{ do: 'move', matters: 1 }], true], JSON.stringify(ready))
  forms['Закрой всё'] = 'limit'; play(); const waits = await cli('acts', 'Закрой всё', '--chat', '77', '--msg', '5'); assert.deepEqual([waits.code, waits.line.road, typeof waits.line.reply], [0, 'waits', 'string'])
  // the words of one matter by the router: an act is done here, a closed one is heard as well; no act — the way of today
  const hand = (i, text, form, msg) => { forms[text] = { ...NONE, ...form }; play(); return cli('hand', ids[i], text, '--kind', 'talk', '--unit', 'matter', '--chat', '77', '--msg', String(msg)) }
  const shut = await hand(1, 'Закрой', { acts: [{ do: 'close', which: ['@Стрижка'], came: true }] }, 6); assert.deepEqual([shut.line?.road, shut.line?.sent, await stateOf(1)], ['acts', true, 'done'], shut.out + shut.err)
  const back = await hand(1, 'Верни', { acts: [{ do: 'back', which: ['@Стрижка'] }] }, 7); assert.deepEqual([back.line?.road, await stateOf(1)], ['acts', 'open'])
  await hand(1, 'Закрывай', { acts: [{ do: 'close', which: ['@Стрижка'], came: true }] }, 8); const no = await hand(1, 'Закрыть кран?', {}, 9); assert.match(no.out + no.err, /is done — open it again first/); assert.equal(no.code, 2)
  assert.equal((await cli('acts', 'Закрой', '--chat', '78', '--msg', '1')).code, 2, 'a chat the bot never admitted')
})
