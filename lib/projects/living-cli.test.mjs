// THE COMMAND THAT WRITES A LIVING CHECKLIST (step 8, part 2), run for real on a database of its own: the sample it prints is a right body, a wrong
// mark is named with its line, every line gets its name, the person's «полдюйма» cannot be lost or printed for a stranger. Each beside its negative.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { liveBody } from '../artifacts/text.mjs'
import { tasksOf } from '../artifacts/tasks.mjs'
import { answersOf, keepAnswers } from './answers.mjs'
import { getArtifact, setPublic } from './artifacts.mjs'
import { sqlOnFile } from './store.mjs'
import { ensureTables } from './threads.mjs'

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)))
const box = mkdtempSync(join(tmpdir(), 'living-cli-'))
after(() => rmSync(box, { recursive: true, force: true }))
mkdirSync(join(box, 'data'), { recursive: true })
mkdirSync(join(box, 'channel', 'telegram'), { recursive: true })
writeFileSync(join(box, 'channel', 'telegram', 'person.json'), JSON.stringify({ lang: 'ru' }))
const env = { ...process.env, REMOTE_DATA_URL: '', GRAPH_URL: '', SERVICE_DATA_DIR: box, APP_DB_PATH: join(box, 'app.db'), ELEMENT_DIR: box, PORT: '1', NEXT_PUBLIC_SUPPORTED_LANGUAGES: 'en,ru' }
const cli = (...args) => { try { return execFileSync(process.execPath, [join(ROOT, 'scripts', 'projects.mjs'), ...args], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env }) } catch (e) { return String(e.stdout ?? '') } }
const file = /PROJECTS_ADDED=== ([a-z0-9]{12,40})/.exec(cli('add', 'home/dom', 'Кран', '--text', 'Заменить кран'))?.[1]
const db = new (createRequire(import.meta.url)('better-sqlite3'))(join(box, 'app.db'))
const sql = sqlOnFile(db)
await ensureTables(sql)
const write = (body, ...more) => cli('artifact', file, 'Чек-лист крана', '--description', 'Что взять в магазин', '--body', body, '--faq', 'none', ...more)
const idOf = (out) => /PROJECTS_ARTIFACT=== ([a-z0-9]+)/.exec(out)?.[1]

test('called alone it prints a checklist of eight lines, and that very checklist is a right body', async () => {
  const out = cli('artifact')
  assert.equal(cli('artifact', '--help'), out, 'an agent asks for help before it writes')
  const sample = out.split('\n\n')[1]
  assert.equal(sample.split('\n').length, 8)
  const made = write(sample)
  assert.match(made, / · 5 living line\(s\) · /)
  const kinds = tasksOf(liveBody(await getArtifact(sql, idOf(made)))).map((t) => t.field?.kind ?? 'words')
  assert.deepEqual(kinds, ['photo', 'text', 'number', 'choice', 'words'])
})

test('a mark written wrong is refused with its line and the right one; nothing is written', () => {
  const before = cli('artifacts', file)
  const out = write('Текст\n\n- [ ] Резьба {select: 1/2, 3/4}\n- Цена {number: €}')
  assert.match(out, /PROJECTS_FAIL=== 2 line\(s\) are written wrong/)
  assert.match(out, /line 3: .*\n\s+- \[ \] Резьба \{choice: 1\/2 \| 3\/4\}/)
  assert.match(out, /line 4: .*\n\s+- \[ \] Цена \{number: €\}/)
  assert.equal(cli('artifacts', file), before)
})

test('the person\'s «полдюйма»: shown under its line, never lost, never printed for a stranger, gone only by their word', async () => {
  const first = write('## До магазина\n\n- [ ] Замерить резьбу\n- [ ] Сфотографировать старый кран\n')
  const id = idOf(first)
  const [thread, photo] = tasksOf(liveBody(await getArtifact(sql, id)))
  await keepAnswers(sql, { artifact: id, device: 'phone-0001', author: 'person:telegram-42', answers: [{ id: 'answer-000001', part: thread.key, field: 'words', value: 'Труба полдюйма, пластик', line: thread.words, base: 0 }] })
  const shown = cli('artifact-show', id)
  assert.match(shown, new RegExp(`- \\[ \\] Замерить резьбу \\{#${thread.key}\\}\\n  ⟦«Труба полдюйма, пластик» · .*⟧`))
  // the whole text handed back as it was shown: the ⟦…⟧ stays out of it
  const back = write(shown.slice(shown.indexOf('## До магазина')), '--id', id)
  assert.match(back, /rewritten.* · 2 living line\(s\), the person's answers at 1 of them kept/)
  assert.doesNotMatch((await getArtifact(sql, id)).body, /⟦|полдюйма/)

  const lost = write('- [ ] Сфотографировать старый кран\n', '--id', id)
  assert.match(lost, /PROJECTS_FAIL=== nothing was written/)
  assert.match(lost, new RegExp(`«Труба полдюйма, пластик»[\\s\\S]*- \\[ \\] Замерить резьбу \\{#${thread.key}\\}`))
  const right = write(`- [ ] Сфотографировать старый кран\n- [ ] Какая резьба {choice: 1/2 | 3/4 | 1} {#${thread.key}}\n`, '--id', id)
  assert.match(right, /the person's answers at 1 of them kept/, 'negative control: the same text with the line goes in')
  assert.equal((await answersOf(sql, id)).parts[thread.key].words.text, 'Труба полдюйма, пластик')
  assert.equal(tasksOf(liveBody(await getArtifact(sql, id))).find((t) => t.words === photo.words).key, photo.key, 'a line nobody renamed keeps its name')

  const says = `- [ ] Какая резьба {#${thread.key}}\n\nТруба полдюйма, пластик.\n`
  assert.match(write(says, '--id', id), /rewritten/, 'negative control: a private text may say it')
  write(`- [ ] Какая резьба {#${thread.key}}\n`, '--id', id)
  await setPublic(sql, id, { on: true, lang: 'ru' })
  assert.match(write(says, '--id', id), /PUBLIC and your text prints the person's own answer «Труба полдюйма, пластик»/)
  assert.match(write(says, '--id', id, '--their-word'), /rewritten/)

  assert.match(write('- [ ] Новая строка\n', '--id', id, '--drop', thread.key), /rewritten/)
  assert.match(cli('artifact-show', id), /answers whose line left the text[\s\S]*removed on the person's word/)
})
