// npm run test:seek — a task given by one press (core step 1042, plan 12, screen 73): a real SQLite and calendar, the real hand of the engine, a stand-in of the core's door of a matter's run. No model.
import { confirmClock, personDir } from '../cron/test-person.mjs'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { loadChat } from '../chat/store.mjs'
import { sqlOnFile } from '../projects/store.mjs'
import { ensureTables } from '../projects/threads.mjs'
import { chatOfDay, dayAt } from './desk.mjs'
import { seek } from './seek.mjs'

confirmClock(personDir, 'Atlantic/Canary')
const Database = createRequire(import.meta.url)('better-sqlite3'), dirs = [], T = 'Найди столик на двоих на вечер пятницы', P = '0b6f3f0e-1111-4222-8333-444455556666', NOW = new Date('2026-12-31T12:00:00Z'), Z = 'Atlantic/Canary'
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
async function world() {
  const dir = mkdtempSync(join(tmpdir(), 'seek-')); dirs.push(dir); mkdirSync(join(dir, 'data'))
  const sql = sqlOnFile(new Database(':memory:')), w = { sql, runs: [], up: true }; await ensureTables(sql)
  const fetchImpl = async (url, o) => { assert.match(String(url), /\/api\/agents\/matter$/); if (!w.up) throw new Error('the core sleeps'); w.runs.push(JSON.parse(o.body)); return Response.json({ ok: true, started: true }) }
  w.at = { sql, dir, env: { ARCHITECT_URL: 'http://127.0.0.1:1', SETTINGS_SECRET: 'k' }, lang: 'ru', zone: Z, person: { who: '77', alone: true }, now: NOW, fetchImpl }
  w.matters = () => sql("SELECT id, title, state, project FROM tg_nodes WHERE kind = 'file'", []); w.day = async () => (await loadChat(sql, chatOfDay(dayAt(NOW, Z)), { limit: 50 })).messages
  return w
}

test('🔒 one press is one matter and one search: pressed twice at once and once more later — the same', async () => {
  const w = await world(), both = await Promise.all([seek(w.at, { press: P, text: T }), seek(w.at, { press: P, text: T })]); assert.deepEqual(both[0], both[1]); assert.equal(both[0].ok, true); assert.deepEqual(await seek(w.at, { press: P, text: T }), both[0])
  const m = await w.matters(); assert.deepEqual([m.length, m[0].title, m[0].state, m[0].id], [1, T, 'open', both[0].matter]); assert.equal(w.runs.length, 1)
  const [run] = w.runs; assert.deepEqual([run.chat, run.why, run.kind, run.model, run.title], [both[0].matter, 'words', 'research', 'sonnet', T]); assert.ok(run.text.includes(T)); assert.match(run.text, /Search the internet/); assert.match(run.text, /open nothing in their Chrome/); assert.match(run.text, new RegExp(`--open ${both[0].matter}`))
  const day = await w.day(); assert.deepEqual(day.map((x) => [x.role, x.metadata.via]), [['user', 'miniapp'], ['assistant', 'node']], 'their own words, and what was done'); assert.equal(day[0].parts[0].text, T); assert.equal((await loadChat(w.sql, both[0].matter, { limit: 5 })).messages[0].parts[0].text, T)
  assert.notEqual((await seek(w.at, { press: P.replace('0b', '1c'), text: T })).matter, both[0].matter, 'another press is another order'); assert.equal((await w.matters()).length, 2)
})
test('🔒 an open question beside it stands as it stood: a task is never read as its answer', async () => {
  const w = await world(); await seek(w.at, { press: P, text: T }); const m = (await w.matters())[0].id
  await w.sql("INSERT INTO tg_questions (id, matter, kind, text, state, live, shown, show_at, created_at) VALUES ('q1', ?, 'when', 'Когда?', 'open', 1, 1, 1, 1)", [m]); const q = async () => (await w.sql('SELECT state, answer FROM tg_questions WHERE id = ?', ['q1']))[0], was = await q()
  await seek(w.at, { press: P.replace('0b', '2d'), text: 'Найди свободное время на стрижку рядом со мной' }); assert.deepEqual(await q(), was); assert.equal((await w.matters()).length, 2); assert.equal((await w.sql("SELECT COUNT(*) AS n FROM tg_facts WHERE kind IN ('said', 'answer', 'new')", []))[0].n, 0, 'nothing for the head to think over')
})
test('the search did not start: said so, nothing is lost, and the same press starts it', async () => {
  const w = await world(); w.up = false; assert.deepEqual(await seek(w.at, { press: P, text: T }), { ok: false, why: 'no-run' }); assert.equal((await w.matters()).length, 1); w.up = true; assert.equal((await seek(w.at, { press: P, text: T })).ok, true); assert.deepEqual([w.runs.length, (await w.matters()).length, (await w.day()).length], [1, 1, 2])
  for (const bad of [{ press: 'x', text: T }, { press: P, text: ' ' }]) assert.equal((await seek(w.at, bad)).ok, false)
})
