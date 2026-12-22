// THE ANSWERS INSIDE AN ARTIFACT (step 8, part 1) over a real SQLite: they survive, two devices never erase each other, a tick or a word wakes
// nobody, «Готово» wakes once, and what a stranger reads holds none of it. The checklist is the shape of Roma's tap, not his row.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { blocksOf, tasksOf } from '../artifacts/tasks.mjs'
import { ensureChatTables, loadChat } from '../chat/store.mjs'
import { answersOf, keepAnswers, pressDone } from './answers.mjs'
import { artifactForPage, dropArtifact, getArtifact, listPublic, setPublic, writeArtifact } from './artifacts.mjs'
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
const words = { sum: '✅ «{title}»: {ticked} из {all}, {answers}', more: '… {n}', answers: (n) => `ответов ${n}` }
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
  assert.match(jobs[0].told, /\[x\] Замерить резьбу.*their words \(new\): «полдюйма, пластик»/)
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
