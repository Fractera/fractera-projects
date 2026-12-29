// THE WALL AGAINST A BUILD (step 8, part 1): under the role `matter` every command that could change the code or rebuild the element refuses and
// names the way inside; nothing is asked of the core, no file is born, no word is kept. The same commands under another role go past the
// wall — that is the negative control: without it a command broken for everybody would look like a wall.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { ensureChatTables } from '../chat/tables.mjs'
import { sqlOnFile } from '../projects/store.mjs'
import { addThread, ensureTables } from '../projects/threads.mjs'
import { limit } from '../../scripts/proof-limit.mjs'
import { startBuild, wallOf } from './builder.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const Database = createRequire(import.meta.url)('better-sqlite3')
const dir = mkdtempSync(join(tmpdir(), 'wall-'))
after(() => rmSync(dir, { recursive: true, force: true }))
const net = join(dir, 'net.txt')
writeFileSync(net, '')
// no network in this test: every request is written down and refused
const stub = join(dir, 'stub.mjs')
writeFileSync(stub, `import { appendFileSync } from 'node:fs'\nglobalThis.fetch = async (url) => { appendFileSync(${JSON.stringify(net)}, String(url) + '\\n'); throw new Error('no network in the test') }\n`)
mkdirSync(join(dir, 'logs'), { recursive: true })
mkdirSync(join(dir, 'config'), { recursive: true })
writeFileSync(join(dir, 'logs', 'runtime.json'), JSON.stringify({ port: 1, hostname: '127.0.0.1' }))
writeFileSync(join(dir, 'config', 'domain.json'), '{}')
const db = join(dir, 'app.db')
const sql = sqlOnFile(new Database(db))
await ensureTables(sql)
await ensureChatTables(sql)
const { id } = await addThread(sql, { project: 'home/dom', title: 'Кран', text: 'Заменить кран' })
const base = { ...process.env, SERVICE_DATA_DIR: dir, APP_DB_PATH: db, REMOTE_DATA_URL: '', ELEMENT_KEY: '', SETTINGS_SECRET: 'x'.repeat(32), NODE_DOMAIN_FILE: join(dir, 'config', 'domain.json'), ARCHITECT_URL: '' }
const run = (role, script, ...args) => new Promise((done) => execFile(process.execPath, ['--import', pathToFileURL(stub).href, join(ROOT, 'scripts', script), ...args],
  { env: { ...base, FRACTERA_RUN_ROLE: role }, cwd: ROOT, encoding: 'utf8', timeout: limit(60_000) }, (e, stdout, stderr) => done({ code: e ? e.code ?? 1 : 0, out: stdout + stderr })))
const count = async (table) => Number((await sql(`SELECT COUNT(*) AS n FROM ${table}`))[0].n)

const WALL = /closed to a matter's run/
const COMMANDS = [
  ['projects.mjs', 'build', 'product/roadmap', 'Кнопка', 'сделай кнопку', '--chat', '42'],
  ['projects.mjs', 'hand', id, 'сделай кнопку', '--kind', 'build', '--chat', '42'],
  ['tool-new.mjs', 'wall-probe', 'a probe nobody should ever see', '--new-anyway'],
  ['tool-own.mjs', 'wall-probe-missing'],
  ['deploy-self.mjs', '--word', 'разверни'],
  ['builder.mjs', 'go', id],
]

test('under the role matter each of them refuses, names the way inside, asks nobody and leaves nothing', async () => {
  const before = [await count('tg_nodes'), await count('chat_messages')]
  const all = await Promise.all(COMMANDS.map(([s, ...a]) => run('matter', s, ...a)))
  for (const [i, r] of all.entries()) {
    assert.notEqual(r.code, 0, COMMANDS[i].join(' '))
    assert.match(r.out, WALL, COMMANDS[i].join(' '))
    assert.match(r.out, /npm run need/, 'the way inside is named')
  }
  assert.equal(readFileSync(net, 'utf8'), '', 'nobody was asked for anything')
  assert.deepEqual([await count('tg_nodes'), await count('chat_messages')], before, 'no file born, no word kept')
  assert.equal(existsSync(join(ROOT, '_tools', 'tool-wall-probe')), false)
})

test('negative control: another role goes past the wall — to the core\'s door or to the command\'s own check', async () => {
  // never `deploy:self` nor `tool:new` here: past the wall they act
  const [hand, own] = await Promise.all([run('chat', ...COMMANDS[1]), run('chat', ...COMMANDS[3])])
  assert.doesNotMatch(hand.out, WALL)
  assert.match(readFileSync(net, 'utf8'), /\/api\/agents\/build/, 'the agent of the talk hands the person\'s order to the builder')
  assert.doesNotMatch(own.out, WALL)
  assert.equal(wallOf({ FRACTERA_RUN_ROLE: 'build' }), null)
  assert.equal(wallOf({}), null)
})

test('the one funnel of every build refuses too, whoever calls it', async () => {
  let asked = 0
  const r = await startBuild(sql, { chat: id, text: 'x' }, { env: { ...base, FRACTERA_RUN_ROLE: 'matter' }, fetchImpl: async () => { asked++; throw new Error() } })
  assert.deepEqual([r.ok, r.wall, asked], [false, true, 0])
})
