// THE ANSWERS INSIDE AN ARTIFACT (step 8, parts 1 and 2) over a real SQLite: they survive, two devices never erase each other, a tick or a word
// wakes nobody, «Готово» wakes once, and what a stranger reads holds none of it — a photo least of all. The checklist is the shape of Roma's
// tap, not his row.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { blocksOf, tasksOf } from '../artifacts/tasks.mjs'
import { ensureChatTables, loadChat } from '../chat/store.mjs'
import sharp from 'sharp'
import { answeredOf, answersOf, keepAnswers, keepPhoto, letGo, PHOTOS_MAX, pressDone, readText } from './answers.mjs'
import { artifactForPage, artifactOfMedia, dropArtifact, getArtifact, listPublic, mediaAccess, setPublic, writeArtifact } from './artifacts.mjs'
import { sqlOnFile } from './store.mjs'
import { addThread, ensureTables, getNode } from './threads.mjs'

const Database = createRequire(import.meta.url)('better-sqlite3')
const BODY = `Чек-лист замены крана.

## До магазина

- [ ] Сфотографировать старый кран
- [ ] Замерить резьбу. Обычно это 1/2", 3/4" или 1".

### Вариант 1

- [ ] Фото крана
- [x] Латунный

### Вариант 2

- [ ] Фото крана

\`\`\`
- [ ] не строка, а код
\`\`\`
`
const PHONE = 'phone-0001'
const DESK = 'desktop-0001'
const words = { sum: '✅ «{title}»: {ticked} из {all}, {answers}', more: '… {n}', answers: (n) => `ответов ${n}`, photos: (n) => `фото ${n}` }
const author = 'person:telegram-42'
let seq = 0
const say = (task, field, value, base = 0) => ({ id: `answer-${String(++seq).padStart(6, '0')}`, part: task.key, field, value, line: task.words, base })
async function fresh() {
  const sql = sqlOnFile(new Database(':memory:'))
  await ensureTables(sql)
  await ensureChatTables(sql)
  const file = await addThread(sql, { project: 'home/dom', title: 'Кран', text: 'Заменить кран' })
  const { id } = await writeArtifact(sql, { thread: file.id, tool: 'artifact-markdown', version: '1.2.1', title: 'Чек-лист крана', body: BODY, description: 'd', lang: 'ru' })
  return { sql, file: file.id, id, tasks: tasksOf(BODY) }
}
const talk = async (sql, file) => (await loadChat(sql, file, { limit: 50 })).messages.map((m) => m.parts.map((p) => p.text).join(''))

test('the lines: five living ones, code is no line, the same words in two sections are two lines, the text is whole', () => {
  const t = tasksOf(BODY)
  assert.deepEqual(t.map((x) => x.on), [false, false, false, true, false])
  assert.equal(new Set(t.map((x) => x.key)).size, 5)
  assert.deepEqual(tasksOf(BODY).map((x) => x.key), t.map((x) => x.key), 'the same key at every reading')
  const twice = tasksOf('- [ ] a\n- [ ] a')
  assert.notEqual(twice[0].key, twice[1].key)
  assert.equal(tasksOf(`Ещё абзац.\n\n${BODY}`)[1].key, t[1].key, 'a paragraph written above moves no line')
  assert.match(blocksOf(BODY).filter((b) => b.kind === 'text').map((b) => b.text).join('\n'), /не строка, а код/)
  assert.deepEqual(tasksOf('- [ ] длинная\n  строка\n- [ ] другая').map((x) => x.words), ['длинная строка', 'другая'])
})

test('a tick and words survive every opening and wake nobody; sent twice they are kept once', async () => {
  const { sql, file, id, tasks } = await fresh()
  const batch = [say(tasks[1], 'tick', '1'), say(tasks[1], 'words', 'труба полдюйма, пластик')]
  await keepAnswers(sql, { artifact: id, answers: batch, device: PHONE, author })
  await keepAnswers(sql, { artifact: id, answers: batch, device: PHONE, author })
  const s = await answersOf(sql, id)
  assert.equal(s.parts[tasks[1].key].tick.on, true)
  assert.equal(s.parts[tasks[1].key].words.text, 'труба полдюйма, пластик')
  assert.deepEqual([s.ticked, s.all, s.fresh, s.last], [2, 5, true, 2])
  assert.deepEqual(await talk(sql, file), [], 'not a word in the talk before «Готово»')
  assert.equal((await getArtifact(sql, id)).body, BODY, 'the text itself is untouched')
})

test('two devices, one line, at once: the later shows, the earlier is readable; another line is never touched; seen words are no conflict', async () => {
  const { sql, id, tasks } = await fresh()
  const keep = (device, ...answers) => keepAnswers(sql, { artifact: id, answers, device, author })
  await keep(PHONE, say(tasks[0], 'tick', '1'), say(tasks[1], 'words', 'полдюйма'))
  let s = await keep(DESK, say(tasks[1], 'words', 'три четверти'))
  assert.equal(s.parts[tasks[1].key].words.text, 'три четверти')
  assert.deepEqual(s.parts[tasks[1].key].words.earlier.map((e) => e.text), ['полдюйма'])
  assert.equal(s.parts[tasks[0].key].tick.on, true)
  s = await keep(PHONE, say(tasks[1], 'words', 'три четверти, пластик', s.parts[tasks[1].key].words.n))
  assert.deepEqual(s.parts[tasks[1].key].words.earlier, [], 'negative: he saw the other words and wrote on')
  assert.equal(Number((await sql('SELECT COUNT(*) AS n FROM tg_artifact_answers WHERE part = ?', [tasks[1].key]))[0].n), 3, 'every word stays in the table')
})

test('«Готово»: one message and one run for a double tap; nothing new — nothing; the matter stays open', async () => {
  const { sql, file, id, tasks } = await fresh()
  await keepAnswers(sql, { artifact: id, answers: [say(tasks[1], 'tick', '1'), say(tasks[1], 'words', 'полдюйма, пластик')], device: PHONE, author })
  const jobs = []
  const run = async (j) => { jobs.push(j); await new Promise((r) => setTimeout(r, 20)); return { ok: true, started: true } }
  await Promise.all([pressDone(sql, { artifact: id, author, words }, run), pressDone(sql, { artifact: id, author, words }, run)])
  assert.equal(jobs.length, 1)
  assert.match(jobs[0].told, /\[x\] Замерить резьбу.*— \(new\) «полдюйма, пластик»/)
  let said = await talk(sql, file)
  assert.equal(said.length, 1)
  assert.equal(said[0].split('\n')[0], '✅ «Чек-лист крана»: 2 из 5, ответов 1')
  const again = await pressDone(sql, { artifact: id, author, words }, run)
  assert.deepEqual([again.run, again.state.fresh, jobs.length, (await talk(sql, file)).length], [null, false, 1, 1], 'negative: nothing new — no message, no run')
  assert.equal((await getNode(sql, file)).state, 'open')
  await keepAnswers(sql, { artifact: id, answers: [say(tasks[0], 'tick', '1')], device: DESK, author })
  await pressDone(sql, { artifact: id, author, words }, run)
  said = await talk(sql, file)
  assert.deepEqual([jobs.length, said.length, /полдюйма/.test(said[1])], [2, 2, false], 'the second message holds only what is new')
})

test('the secretary did not start: the words stand in the talk once, the next press runs it with no second message', async () => {
  const { sql, file, id, tasks } = await fresh()
  await keepAnswers(sql, { artifact: id, answers: [say(tasks[0], 'words', 'есть')], device: PHONE, author })
  const r = await pressDone(sql, { artifact: id, author, words }, async () => ({ ok: false, reason: 'the core did not answer' }))
  assert.deepEqual([r.run.ok, r.state.unheard], [false, true])
  let ran = 0
  const next = await pressDone(sql, { artifact: id, author, words }, async () => { ran++; return { ok: true, started: true } })
  assert.deepEqual([ran, next.state.unheard, (await talk(sql, file)).length], [1, false, 1])
})

test('a rewritten line: its words are not lost — on the screen under their old line, and in what the secretary is told', async () => {
  const { sql, file, id, tasks } = await fresh()
  await keepAnswers(sql, { artifact: id, answers: [say(tasks[1], 'words', 'полдюйма')], device: PHONE, author })
  await writeArtifact(sql, { id, thread: file, tool: 'artifact-markdown', version: '1.2.1', title: 'Чек-лист крана', body: BODY.replace('Замерить резьбу.', 'Измерить резьбу.') })
  const s = await answersOf(sql, id)
  assert.deepEqual([Object.keys(s.parts).length, s.old.map((o) => o.text)], [0, ['полдюйма']])
  let told = ''
  await pressDone(sql, { artifact: id, author, words }, async (j) => { told = j.told; return { ok: true, started: true } })
  assert.match(told, /полдюйма/)
})

test('a stranger reads the text alone while the table holds the answers; the artifact dropped takes them with it', async () => {
  const { sql, id, tasks } = await fresh()
  await keepAnswers(sql, { artifact: id, answers: [say(tasks[1], 'tick', '1'), say(tasks[1], 'words', 'СЕКРЕТ-полдюйма')], device: PHONE, author })
  await setPublic(sql, id, { on: true, lang: 'ru' })
  assert.match(JSON.stringify(await answersOf(sql, id)), /СЕКРЕТ/, 'negative control: the owner\'s reader does give them')
  const page = JSON.stringify([await artifactForPage(sql, id), await listPublic(sql, { bodies: true })])
  assert.match(page, /Замерить резьбу/)
  assert.doesNotMatch(page, /СЕКРЕТ/)
  assert.match((await artifactForPage(sql, id)).body, /- \[ \] Замерить/, 'the square stays as it was printed')
  await dropArtifact(sql, id)
  assert.equal(Number((await sql('SELECT COUNT(*) AS n FROM tg_artifact_answers'))[0].n), 0)
})

test('a screen where the lines do not live reads the checklist with the answers in it; another artifact — as everybody reads it', async () => {
  const { sql, file, id, tasks } = await fresh()
  assert.equal(await readText(sql, await getArtifact(sql, id)), BODY, 'nothing given — the text itself')
  await keepAnswers(sql, { artifact: id, answers: [say(tasks[1], 'tick', '1'), say(tasks[1], 'words', 'труба полдюйма, пластик'), say(tasks[3], 'tick', '0')], device: PHONE, author })
  const text = await readText(sql, await getArtifact(sql, id))
  assert.match(text, /^- \[x\] Замерить резьбу\. Обычно это 1\/2", 3\/4" или 1"\. — «труба полдюйма, пластик»$/m)
  assert.match(text, /^- \[ \] Латунный$/m, 'a square the text has ticked and the person did not')
  assert.equal((await getArtifact(sql, id)).body, BODY, 'the kept text is untouched')
  await setPublic(sql, id, { on: true, lang: 'ru' })
  const page = JSON.stringify(await artifactForPage(sql, id))
  assert.ok(/Замерить резьбу/.test(page) && !/полдюйма, пластик/.test(page), 'negative control: opened to everybody, the page of the site reads the text and no answer')
  const other = async (tool, body) => readText(sql, await getArtifact(sql, (await writeArtifact(sql, { thread: file, tool, version: '1.0.0', title: 'Другое', body, description: 'd', lang: 'ru' })).id))
  assert.equal(await other('artifact-markdown', 'Просто текст {number}'), 'Просто текст {number}')
  assert.equal(await other('artifact-code', '- [ ] не строка {photo}'), '- [ ] не строка {photo}')
})

test('refused: a foreign field, words too long, an empty batch, no device', async () => {
  const { sql, id, tasks } = await fresh()
  const bad = (answers, device = PHONE) => keepAnswers(sql, { artifact: id, answers, device, author })
  assert.deepEqual(await bad([{ ...say(tasks[0], 'tick', '1'), field: 'done' }]), { error: 'bad-answers' })
  assert.deepEqual(await bad([say(tasks[0], 'words', 'x'.repeat(2001))]), { error: 'bad-answers' })
  assert.deepEqual(await bad([]), { error: 'bad-answers' })
  assert.deepEqual(await bad([say(tasks[0], 'tick', '1')], null), { error: 'bad-answers' })
  assert.equal(await keepAnswers(sql, { artifact: 'nosuchartifact', answers: [say(tasks[0], 'tick', '1')], device: PHONE, author }), null)
  assert.equal(Number((await sql('SELECT COUNT(*) AS n FROM tg_artifact_answers'))[0].n), 0)
})

// ── part 2: a number, a choice, a photo ──
const FIELDS = `## Вариант 1

- [ ] Фото крана {photo} {#kfoto}
- [ ] Цена {number: €} {#kcena}
- [ ] Резьба {choice: 1/2 | 3/4 | 1} {#kresba}
- [ ] Какой это кран {text: бренд и модель} {#kkran}
`
async function withFields() {
  const f = await fresh()
  await writeArtifact(f.sql, { id: f.id, thread: f.file, tool: 'artifact-markdown', version: '1.2.1', title: 'Чек-лист крана', body: FIELDS })
  const files = new Map()
  let n = 0
  const storage = { put: async (bytes, name) => { const id = `${String(++n).padStart(8, '0')}-photo`; files.set(id, { bytes, name }); return id }, drop: async (id) => files.delete(id) }
  const [photo, price, thread, tap] = tasksOf(FIELDS)
  return { ...f, files, storage, photo, price, thread, tap }
}
// a phone's photo: it says where it was taken and by what
const shot = await sharp({ create: { width: 60, height: 40, channels: 3, background: '#c4925f' } }).withExif({ IFD0: { Model: 'СЕКРЕТ-телефон' }, IFD3: { GPSLatitude: '28/1 5/1 38/1' } }).jpeg().toBuffer()
const give = (f, over = {}) => keepPhoto(f.sql, { artifact: f.id, part: f.photo.key, line: f.photo.words, id: `photo-${String(++seq).padStart(6, '0')}`, device: PHONE, author, bytes: shot, type: 'image/jpeg', ...over }, f.storage)

test('a number and a choice are kept each in its own field; two devices at once — the later shows, the earlier is readable', async () => {
  const f = await withFields()
  const keep = (device, ...answers) => keepAnswers(f.sql, { artifact: f.id, answers, device, author })
  await keep(PHONE, say(f.price, 'number', ' 12,90 '), say(f.thread, 'choice', '1/2'), say(f.tap, 'words', 'шаровой'))
  const s = await keep(DESK, say(f.price, 'number', '14.50'))
  assert.deepEqual([s.parts.kcena.number.text, s.parts.kcena.number.earlier.map((e) => e.text), s.parts.kresba.choice.text, s.parts.kkran.words.text], ['14.50', ['12,90'], '1/2', 'шаровой'])
  assert.deepEqual(await talk(f.sql, f.file), [], 'nobody is woken')
  assert.deepEqual(answeredOf(FIELDS, s).map((a) => a.says.join()), ['14.50 €', '1/2', '«шаровой»'])
  for (const bad of [say(f.price, 'number', 'дорого'), say(f.price, 'number', '1'.repeat(21)), say(f.thread, 'choice', 'x'.repeat(201)), say(f.photo, 'photo', '00000001-photo'), say(f.price, 'gone', '1')]) assert.deepEqual(await keep(PHONE, bad), { error: 'bad-answers' }, JSON.stringify(bad))
})

test('a photo given as an answer is closed before it is one, and stays closed while the page is public', async () => {
  const f = await withFields()
  let seen = null
  const spying = async (text, params) => { if (/INSERT OR IGNORE INTO tg_artifact_answers/.test(text)) seen = await mediaAccess(f.sql, params[4]); return f.sql(text, params) }
  const s = await keepPhoto(spying, { artifact: f.id, part: f.photo.key, line: 'Фото', id: 'photo-spy-0001', device: PHONE, author, bytes: shot, type: 'image/jpeg' }, f.storage)
  const [media] = s.parts.kfoto.photos.ids
  assert.equal(seen, 'private', 'at the moment the answer is written the door is shut already')
  await writeArtifact(f.sql, { id: f.id, thread: f.file, tool: 'artifact-markdown', version: '1.2.1', title: 'Чек-лист крана', body: `![кран](media:text-picture-1)\n\n${FIELDS}`, media: ['text-picture-1'] })
  await setPublic(f.sql, f.id, { on: true, lang: 'ru' })
  assert.equal(await mediaAccess(f.sql, media), 'private')
  assert.equal(await mediaAccess(f.sql, 'text-picture-1'), 'public', 'negative control: the picture of the text itself opens with the page')
  await f.sql('DELETE FROM tg_answer_photos WHERE media = ?', [media])
  assert.equal(await mediaAccess(f.sql, media), null, 'negative control: without the register the open route would serve it')
  assert.doesNotMatch(JSON.stringify([await artifactForPage(f.sql, f.id), await listPublic(f.sql, { bodies: true })]), new RegExp(media))
})

test('a photo is drawn again without its place and its device; sent twice it is one; the register that fails takes the file back', async () => {
  const f = await withFields()
  assert.match(String(shot), /Exif/, 'negative control: the phone did write them')
  await give(f, { id: 'photo-same-0001' })
  const s = await give(f, { id: 'photo-same-0001' })
  assert.deepEqual([s.parts.kfoto.photos.ids.length, f.files.size], [1, 1])
  assert.doesNotMatch(String([...f.files.values()][0].bytes), /Exif|СЕКРЕТ/)
  const [a, b] = await Promise.all([give(f, { id: 'photo-race-0001' }), give(f, { id: 'photo-race-0001' })])
  assert.deepEqual([(await answersOf(f.sql, f.id)).parts.kfoto.photos.ids.length, f.files.size, Boolean(a && b)], [2, 2, true], 'the same one twice at once')
  const broken = async (text, params) => { if (/INSERT INTO tg_answer_photos/.test(text)) throw new Error('data 503'); return f.sql(text, params) }
  await assert.rejects(keepPhoto(broken, { artifact: f.id, part: 'kfoto', line: '', id: 'photo-fail-0001', device: PHONE, author, bytes: shot, type: 'image/jpeg' }, f.storage), /503/)
  assert.deepEqual([(await answersOf(f.sql, f.id)).parts.kfoto.photos.ids.length, f.files.size], [2, 2])
  assert.deepEqual(await give(f, { bytes: Buffer.from('<html>') }), { error: 'bad-photo' })
  assert.deepEqual(await give(f, { type: 'image/svg+xml' }), { error: 'bad-photo' })
  while ((await answersOf(f.sql, f.id)).parts.kfoto.photos.ids.length < PHOTOS_MAX) await give(f)
  assert.deepEqual(await give(f), { error: 'too-many' })
})

test('a photo taken away leaves the line and can come back; an id nobody gave shows nothing', async () => {
  const f = await withFields()
  const [media] = (await give(f)).parts.kfoto.photos.ids
  const turn = (v) => keepAnswers(f.sql, { artifact: f.id, answers: [say(f.photo, 'photo', v)], device: PHONE, author })
  assert.deepEqual((await turn(`-${media}`)).parts.kfoto.photos.ids, [])
  assert.deepEqual((await turn(`+${media}`)).parts.kfoto.photos.ids, [media])
  assert.deepEqual((await turn('+99999999-foreign')).parts.kfoto.photos.ids, [media])
})

test('«Готово» carries the new answers and photos into the talk once; the secretary is told how to look at each', async () => {
  const f = await withFields()
  await give(f)
  await give(f)
  await keepAnswers(f.sql, { artifact: f.id, answers: [say(f.price, 'number', '12,90'), say(f.thread, 'choice', '1/2')], device: PHONE, author })
  let told = ''
  const run = async (j) => { told = j.told; return { ok: true, started: true } }
  const { message } = await pressDone(f.sql, { artifact: f.id, author, words }, run)
  const [m] = (await loadChat(f.sql, f.file, { limit: 5 })).messages
  assert.deepEqual(m.parts.map((p) => p.type), ['text', 'file', 'file'])
  assert.equal(m.parts[0].text, '✅ «Чек-лист крана»: 0 из 4, ответов 3\n• Фото крана — фото 2\n• Цена — 12,90 €\n• Резьба — 1/2')
  assert.match(told, new RegExp(`Фото крана — \\(new\\) 2 photo\\(s\\) · look: npm run chat -- file --message ${message} --idx 1 ; npm run chat -- file --message ${message} --idx 2`))
  await give(f)
  await pressDone(f.sql, { artifact: f.id, author, words }, run)
  const last = (await loadChat(f.sql, f.file, { limit: 5 })).messages.at(-1)
  assert.deepEqual([last.parts.filter((p) => p.type === 'file').length, last.parts[0].text.split('\n').slice(1)], [1, ['• Фото крана — фото 1']], 'only what is new')
})

test('a line removed on the person\'s word: its answers leave the screen, stay in the table and come back with the name', async () => {
  const f = await withFields()
  await keepAnswers(f.sql, { artifact: f.id, answers: [say(f.price, 'number', '12,90')], device: PHONE, author })
  const write = (body) => writeArtifact(f.sql, { id: f.id, thread: f.file, tool: 'artifact-markdown', version: '1.2.1', title: 'Чек-лист крана', body })
  await write(FIELDS.replace(/- \[ \] Цена.*\n/, ''))
  assert.deepEqual((await answersOf(f.sql, f.id)).old.map((o) => o.text), ['12,90'], 'negative control: lost with no word of theirs it stays on the screen')
  await letGo(f.sql, { artifact: f.id, parts: ['kcena'], author: 'agent' })
  const s = await answersOf(f.sql, f.id)
  assert.deepEqual([s.old, s.gone.map((o) => o.text)], [[], ['12,90']])
  await write(FIELDS)
  assert.equal((await answersOf(f.sql, f.id)).parts.kcena.number.text, '12,90')
})

test('an artifact dropped gives back every photo for the storage, and their ids stay closed for good', async () => {
  const f = await withFields()
  const [media] = (await give(f)).parts.kfoto.photos.ids
  assert.equal(await artifactOfMedia(f.sql, media), f.id, 'the owner\'s locked door knows it')
  assert.deepEqual((await dropArtifact(f.sql, f.id)).media, [media])
  assert.equal(await mediaAccess(f.sql, media), 'private', 'a file the storage failed to delete is no stranger\'s')
})
