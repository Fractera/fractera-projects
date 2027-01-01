// WHAT THIS ELEMENT KEEPS OF THE ROAD TO THE PERSON'S CHROMES (core step 1042, plan 12), one table, `tg_chrome_last`, one line a thing:
//   list — the last answer of `chrome/list`: when, the masked mail, the connected ones (the newest first), the limit · open — where a page was opened last
//   out — nobody is signed in to Claude on the node, by the last refusal; an answer newer than it takes it back
//   mine — the Chrome they said «Да, вижу её» about · switch — «Мой браузер», ours since 1043 · self — the switch «Действовать самому» · stop — where a spent limit stopped the road, till when and the per cent at its start
//   show — the one show that goes on or has just ended (1043, `show.mjs`): what was chosen, its numbers, how it stands and what its screen says (the chosen words, the masked mail); never the picture
// 🔒 Of an opened page not a word is kept here: neither its address nor its title, sentence or picture. The tables of the older road (`tg_chromes`, `tg_chrome_codes`) are left as they stand, unread.
// The table is made by the first question of a process, not in `lib/db/index.ts`: that file is the template's. `sql(text, params) → rows` is the executor of `lib/chat/server.ts`.
import { randomUUID } from 'node:crypto'
import { isChrome } from './neighbour.mjs'

const TABLE = 'CREATE TABLE IF NOT EXISTS tg_chrome_last (what TEXT PRIMARY KEY NOT NULL, number TEXT NOT NULL, at INTEGER NOT NULL, data TEXT NOT NULL)'

/** @typedef {(text: string, params?: any[]) => Promise<any[]>} Sql */
const made = new WeakMap()
/** The table stands. A failure is not remembered: the next question makes it again. @param {Sql} sql */
function ready(sql) {
  let p = made.get(sql)
  if (!p) {
    p = sql(TABLE, [])
    made.set(sql, p)
    p.catch(() => made.delete(sql))
  }
  return p
}

const WINDOWS = ['five_hour', 'seven_day']
/** 🔒 The one reader of the limit in an answer of `chrome/list` (`1042/road/limit.md`): whole per cent of the fuller window and when it begins anew, ahead of now; anything else, an older service without the field too — null, and nothing is claimed.
 *  @param {any} answer @param {number} [now] @returns {import('./road.mjs').Limit | null} */
export function limitOf(answer, now = Date.now()) {
  const l = answer?.limit, at = typeof l?.resetsAt === 'string' ? Date.parse(l.resetsAt) : NaN
  return Number.isInteger(l?.used) && l.used >= 0 && l.used <= 100 && WINDOWS.includes(l.window) && at > now ? { used: l.used, resetsAt: new Date(at).toISOString(), window: l.window } : null
}

/** The last answer of a kind is kept once: looked at again by its number, it keeps the minute it first came. @param {Sql} sql @param {string} what */
async function keep(sql, what, number, data, now) {
  await ready(sql)
  await sql(`INSERT INTO tg_chrome_last (what, number, at, data) VALUES (?, ?, ?, ?)
    ON CONFLICT(what) DO UPDATE SET number = excluded.number, at = excluded.at, data = excluded.data WHERE tg_chrome_last.number <> excluded.number`, [what, number, now, JSON.stringify(data)])
}
const since = (c) => { const at = Date.parse(c?.since ?? ''); return Number.isFinite(at) ? at : 0 }
/** The one connected last goes first: it is most likely the one before their eyes. @param {Sql} sql @param {Record<string, any>} answer of `chrome/list` */
export const keepList = (sql, number, answer, now = Date.now()) => keep(sql, 'list', number, {
  account: typeof answer.account === 'string' && answer.account.trim() ? answer.account.trim() : null, limit: limitOf(answer, now), chromes: [...answer.chromes].sort((a, b) => since(b) - since(a)).map((c) => c?.id).filter(isChrome),
}, now)
/** @param {Sql} sql */
export const keepOpen = (sql, number, chrome, now = Date.now()) => keep(sql, 'open', number, { chrome }, now)
/** «Да, вижу её» about a Chrome of the last list; another number is nobody's. @param {Sql} sql @returns {Promise<boolean>} */
export async function keepMine(sql, chrome, now = Date.now()) {
  if (!isChrome(chrome) || !(await lastOf(sql)).list?.chromes.includes(chrome)) return false
  await keep(sql, 'mine', randomUUID(), { chrome }, now)
  return true
}
/** @param {Sql} sql @param {boolean} on */
export const keepSelf = (sql, on, now = Date.now()) => keep(sql, 'self', randomUUID(), { on }, now)
/** «Мой браузер», turned by the person here. @param {Sql} sql @param {boolean} on */
export const keepSwitch = (sql, on, now = Date.now()) => keep(sql, 'switch', randomUUID(), { on }, now)
/** The list was refused because nobody is signed in to Claude. @param {Sql} sql */
export const keepOut = (sql, number, now = Date.now()) => keep(sql, 'out', number, {}, now)
/** Where a spent limit stopped the road; null — it goes on. @param {Sql} sql @param {{ at: string, until: number | null, began: number | null } | null} stop */
export async function keepStop(sql, stop, now = Date.now()) {
  if (stop) return keep(sql, 'stop', randomUUID(), stop, now)
  await ready(sql)
  await sql("DELETE FROM tg_chrome_last WHERE what = 'stop'", [])
}

/** @typedef {{ id: string, page: 'barbershop' | 'restaurant', pick: Record<string, string | number>, phase: 'filling' | 'wait' | 'sending' | 'done' | 'refused', fill: string, since: number, sends: string[], show?: string, until?: number,
 *    chosen?: Record<string, string | number>, mail?: string | null, front?: boolean, picture?: boolean, outcome?: 'sent' | 'not_sent' | 'unknown', word?: string | null, after?: number | null, ended?: number }} Show */
/** A show that holds the Chrome at this instant. @param {Show | null | undefined} s @param {number} now */
export const isLive = (s, now) => Boolean(s && (s.phase === 'filling' || s.phase === 'sending' || (s.phase === 'wait' && now < (s.until ?? 0))))
/** The show as it is kept, with the very text of its line (`raw`). @param {Sql} sql @returns {Promise<(Show & { raw: string }) | null>} */
export async function showOf(sql) {
  await ready(sql)
  const [r] = await sql("SELECT data FROM tg_chrome_last WHERE what = 'show'", [])
  return r ? { ...JSON.parse(r.data), raw: r.data } : null
}
/** 🔒 One step of the show, made only if it stands as it was read: of two windows, two taps or two requests one alone is told `true`. The executor tells no count of changed lines, so each line carries a mark of its own and is read back.
 *  @param {Sql} sql @param {string | null} was `raw` of what was read, null — there was none @param {Show} next @returns {Promise<boolean>} */
export async function swapShow(sql, was, next, now = Date.now()) {
  const { raw: _, ...rest } = /** @type {any} */ (next), data = JSON.stringify({ ...rest, mark: randomUUID() })
  await ready(sql)
  if (was === null) await sql("INSERT OR IGNORE INTO tg_chrome_last (what, number, at, data) VALUES ('show', ?, ?, ?)", [next.id, now, data])
  else await sql("UPDATE tg_chrome_last SET number = ?, at = ?, data = ? WHERE what = 'show' AND data = ?", [next.id, now, data, was])
  return (await sql("SELECT data FROM tg_chrome_last WHERE what = 'show'", []))[0]?.data === data
}
/** An ended show is forgotten. @param {Sql} sql @param {string} raw */
export const dropShow = (sql, raw) => sql("DELETE FROM tg_chrome_last WHERE what = 'show' AND data = ?", [raw])

/** What is known without asking anybody. `mine.on` — the chosen Chrome was among the connected ones at the last check; `allowed` — «Мой браузер», null — never moved here; `show` — a show goes on at this instant. A row of the older road has no limit in it.
 *  @param {Sql} sql @returns {Promise<{ list: { at: number, account: string | null, chromes: string[], limit: import('./road.mjs').Limit | null } | null, mine: { chrome: string, on: boolean } | null, allowed: boolean | null, self: boolean, out: boolean, show: boolean, stop: { at: string, until: number | null, began: number | null } | null }>} */
export async function lastOf(sql) {
  await ready(sql)
  const rows = new Map((await sql('SELECT what, at, data FROM tg_chrome_last', [])).map((r) => [r.what, { when: r.at, ...JSON.parse(r.data) }])), list = rows.get('list'), mine = rows.get('mine'), stop = rows.get('stop')
  return {
    list: list ? { at: list.when, account: list.account ?? null, chromes: list.chromes ?? [], limit: list.limit ?? null } : null,
    mine: mine ? { chrome: mine.chrome, on: Boolean(list?.chromes?.includes(mine.chrome)) } : null,
    allowed: rows.has('switch') ? rows.get('switch').on === true : null, self: rows.get('self')?.on === true, out: Boolean(rows.get('out') && rows.get('out').when >= (list?.when ?? 0)), show: isLive(/** @type {any} */ (rows.get('show')), Date.now()), stop: stop ? { at: stop.at, until: stop.until ?? null, began: stop.began ?? null } : null,
  }
}
