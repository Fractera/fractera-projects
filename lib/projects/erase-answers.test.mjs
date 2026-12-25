// A MATTER ERASED WHOLE TAKES THE ANSWERS OF ITS LIVING ARTIFACT ALONG (step 8 beside the template's 1011-12): their words go, their photos are
// owed to the storage, another matter's stay, and a photo whose deletion is still owed is open to nobody.
//   node lib/projects/erase-answers.test.mjs
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import sharp from 'sharp'
import { tasksOf } from '../artifacts/tasks.mjs'
import { ensureChatTables } from '../chat/store.mjs'
import { eraseHeard, sweep } from '../engine/erase.mjs'
import { answersOf, keepAnswers, keepPhoto } from './answers.mjs'
import { mediaAccess, setPublic, writeArtifact } from './artifacts.mjs'
import { sqlOnFile } from './store.mjs'
import { addThread, ensureTables } from './threads.mjs'

const Database = createRequire(import.meta.url)('better-sqlite3'), dirs = [], author = 'person:telegram-42'
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
const BODY = '- [ ] Труба\n- [ ] Старый кран {photo}\n'
let seq = 0

test('the answers go with their matter, the photos are owed until the storage says so, the other matter keeps its own', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'erase-answers-')); dirs.push(dir)
  const db = new Database(':memory:'), sql = sqlOnFile(db), png = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#888' } }).png().toBuffer()
  await ensureTables(sql); await ensureChatTables(sql)
  const put = async (title, words) => {
    const file = await addThread(sql, { project: 'home/dom', title, text: title }), tasks = tasksOf(BODY)
    const { id } = await writeArtifact(sql, { thread: file.id, tool: 'artifact-markdown', version: '1.2.1', title, body: BODY, description: 'd', lang: 'ru' })
    await setPublic(sql, id, true)
    await keepAnswers(sql, { artifact: id, answers: [{ id: `answer-${String(++seq).padStart(6, '0')}`, part: tasks[0].key, field: 'words', value: words, line: tasks[0].words, base: 0 }], device: 'phone-0001', author })
    const media = `photo-of-${file.id}`
    await keepPhoto(sql, { artifact: id, id: `answer-${String(++seq).padStart(6, '0')}`, part: tasks[1].key, line: tasks[1].words, bytes: png, type: 'image/png', device: 'phone-0001', author }, { put: async () => media, drop: async () => true })
    return { file: file.id, id, media }
  }
  const mine = await put('Кран', 'труба полдюйма'), other = await put('Гараж', 'ворота белые'), before = JSON.stringify(await answersOf(sql, other.id)), gone = []
  const said = (id, text) => eraseHeard(sql, dir, { id, matter: mine.file, text })
  assert.match((await said('a1', 'сотри это дело')).text, /1 файл\./, 'the photo is named among what goes')
  assert.equal((await said('a2', 'да')).erase, 'done')
  // every table that names an artifact is empty of it; the closed register alone keeps the photo's id
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => r.name).filter((t) => db.prepare(`PRAGMA table_info(${t})`).all().some((c) => c.name === 'artifact'))
  assert.ok(tables.length >= 5)
  assert.deepEqual(tables.filter((t) => db.prepare(`SELECT 1 FROM ${t} WHERE artifact = ?`).get(mine.id)), ['tg_answer_photos'])
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all()) assert.ok(!JSON.stringify(db.prepare(`SELECT * FROM ${t.name}`).all()).includes('труба полдюйма'), `their words are still in ${t.name}`)
  assert.equal(JSON.stringify(await answersOf(sql, other.id)), before)
  const io = { media: async () => { throw new Error('the storage is away') }, vectors: async () => true, graph: async () => true, card: async () => true, busy: async () => false }
  assert.equal(await sweep(sql, dir, io), 1)
  assert.equal(await mediaAccess(sql, mine.media), 'private', 'a file that still lies in the storage is closed')
  assert.equal(await sweep(sql, dir, { ...io, media: async (id) => gone.push(id) }, new Date(Date.now() + 3_600_000)), 0)
  assert.deepEqual(gone, [mine.media], 'its photo, and never the other matter\'s')
})
