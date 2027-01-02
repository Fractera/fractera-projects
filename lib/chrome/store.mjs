// WHAT THIS ELEMENT KEEPS OF THE ROAD TO THE PERSON'S CHROMES (core step 1042, plan 12), one table, `tg_chrome_last`, one line a thing:
//   list — the last answer of `chrome/list`: when, the masked mail, the print of the account, the connected ones (the newest first) with their system and hour, the limit · open — where a page was opened last
//   out — nobody is signed in to Claude on the node, by the last refusal; an answer newer than it takes it back
//   mine — the chosen Chrome: «Управлять этим компьютером» was pressed on its computer (part V, `computers.mjs`) · switch — «Мой браузер», ours since 1043 · self — the switch «Действовать самому» · stop — where a spent limit stopped the road, till when and the per cent at its start;
//   `free` — there is room again and the person has not gone on yet: the step alone is left of it (`liftStop`)
//   check — the one check that runs or ended last, opening — the one page being opened (1043, order T, `check.mjs`): their numbers and moments; of a check its refusal too
//   wish — the one wish said beforehand that waits for its show (part W2, `wish.mjs`), its addresses masked
//   show — the one show that goes on or has just ended (1043, `show.mjs`): its numbers, how it stands and what its screen says: the question and the answers given before, the typed words among them, until it ends; never a whole mail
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
/** The one connected last goes first. `about` — the system and the hour of each, `print` — of the account they are seen under (`computers.mjs`). @param {Sql} sql @param {Record<string, any>} answer of `chrome/list` */
export const keepList = (sql, number, answer, now = Date.now()) => {
  const all = answer.chromes.filter((c) => isChrome(c?.id)).sort((a, b) => since(b) - since(a))
  return keep(sql, 'list', number, {
    account: typeof answer.account === 'string' && answer.account.trim() ? answer.account.trim() : null, print: typeof answer.print === 'string' && answer.print ? answer.print.slice(0, 100) : null, limit: limitOf(answer, now), chromes: all.map((c) => c.id),
    about: Object.fromEntries(all.map((c) => [c.id, { system: typeof c.system === 'string' && c.system.trim() ? c.system.trim().slice(0, 60) : null, since: since(c) || null }])),
  }, now)
}
/** That Chrome did not answer an opening or a show: it is out of the last list, and this is the moment it was known (1043, T3). @param {Sql} sql @param {string} chrome */
export async function keepGone(sql, chrome, now = Date.now()) {
  const list = await rowOf(sql, 'list')
  if (!list?.chromes?.includes(chrome)) return
  const { raw, ...rest } = list
  await sql("UPDATE tg_chrome_last SET at = ?, data = ? WHERE what = 'list' AND data = ?", [now, JSON.stringify({ ...rest, chromes: rest.chromes.filter((c) => c !== chrome) }), raw])
}
/** @param {Sql} sql */
export const keepOpen = (sql, number, chrome, now = Date.now()) => keep(sql, 'open', number, { chrome }, now)
/** The chosen Chrome. `by` — the button pressed on that computer, or the same signs under a new account; `after` — when this choice began: a button pressed since then stands, whoever presses a second one. One statement, so of two presses at once one alone is taken.
 *  @param {Sql} sql @param {string} chrome @param {{ by?: 'press' | 'signs', after?: number | null }} [how] @returns {Promise<string>} the Chrome that is chosen now */
export async function keepMine(sql, chrome, { by = 'press', after = null } = {}, now = Date.now()) {
  await ready(sql)
  await sql(`INSERT INTO tg_chrome_last (what, number, at, data) VALUES ('mine', ?, ?, ?)
    ON CONFLICT(what) DO UPDATE SET number = excluded.number, at = excluded.at, data = excluded.data WHERE ? IS NULL OR tg_chrome_last.at < ? OR tg_chrome_last.data LIKE '%"by":"signs"%'`, [randomUUID(), now, JSON.stringify({ chrome, by, chosenAt: now }), after, after])
  return (await rowOf(sql, 'mine')).chrome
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
/** 🔒 A refusal holds only until something newer is known (1043, 17; ✗ 2 January 2027: three good answers under a new account, and the card stood by the old hour). `what` — the answer that has come, compared with the stop by the two moments of this server; none — the core said that the account is another one.
 *  A road stopped at its very beginning leaves nothing; a later one leaves its step with no hour, for the card has promised «Продолжим с этого же шага». @param {Sql} sql @param {'list' | 'open' | null} [what] */
export async function liftStop(sql, what = null) {
  await ready(sql)
  const rows = new Map((await sql("SELECT what, at, data FROM tg_chrome_last WHERE what IN ('stop', 'list', 'open')", [])).map((r) => [r.what, r])), stop = rows.get('stop')
  if (!stop || (what && !(rows.get(what)?.at > stop.at))) return
  const { at, began } = JSON.parse(stop.data)
  if (at === 'welcome') await sql("DELETE FROM tg_chrome_last WHERE what = 'stop' AND data = ?", [stop.data])
  else await sql("UPDATE tg_chrome_last SET data = ? WHERE what = 'stop' AND data = ?", [JSON.stringify({ at, until: null, began, free: true }), stop.data])
}

/** `number` — of the request that goes on or was the last, `from` — of the one that brought the question; `pressed` — a button of the page was pressed in this show, so nobody says any more that nothing was sent; `given` — what the person gave and the engine does not repeat, `giving` — the same of the move that goes on, both gone with the end; `outcome` `held` — the person did not want it sent;
 *  part W2: `wish` — by its number, `told` — what was said beforehand, an address masked, gone with the end; `auto` — this move goes by itself; `stop` — «Не отправлять» pressed while the engine worked; `chat` — of the bot it began in;  `did` — what was done without the person, told at the end;
 *  the bridge (core step 1043): `action` — the planner's action this show does, told of its end (`lib/engine/sites.mjs`); `booked` — the day and the hour that were chosen on the page, by the clock of the site, kept with its end;
 *  `stood` — the day and the hour its visit stood at when the site was told, `told` of it — was the hour told too; `seen` — where the visit stands since, when what the site holds did not mind; `why` — it was held not by the person: `hour`, the visit stands elsewhere.
 *  @typedef {{ day: string | null, time: string | null }} Spot @typedef {Spot & { told: boolean }} Stood
 *  @typedef {{ v: 2, id: string, page: import('./site.mjs').Page, tongue: string, phase: 'opening' | 'asks' | 'moving' | 'done' | 'refused', number: string, sends: string[], from?: string, since: number, show?: string, until?: number, ask?: import('./question.mjs').Ask,
 *    broke?: import('./question.mjs').Broke | null, act?: import('./question.mjs').Act['do'], given?: import('./question.mjs').Given[], giving?: import('./question.mjs').Given, pressed?: boolean, outcome?: 'told' | 'unknown' | 'held', said?: import('./question.mjs').Words | null, wish?: string, told?: import('./question.mjs').Pair[], auto?: boolean, stop?: boolean, chat?: string, did?: import('./question.mjs').Chosen[], word?: string | null, after?: number | null, ended?: number, action?: string, booked?: Spot, stood?: Stood, seen?: Spot, why?: 'hour' }} Show */
/** A show that goes on at this instant. @param {Show | null | undefined} s @param {number} now */
export const isLive = (s, now) => Boolean(s && (s.phase === 'opening' || s.phase === 'moving' || (s.phase === 'asks' && now < (s.until ?? 0))))
/** …and one the Chrome is still taken for: «Не отправлять» ends it for the person; the engine is told and answers when the page is left alone (`until` comes to that moment), and nobody answered — until its time is over. @param {Show | null | undefined} s @param {number} now */
export const holdsChrome = (s, now) => isLive(s, now) || Boolean(s?.outcome === 'held' && now < (s.until ?? 0))
/** One line as it is kept, with its very text (`raw`); null — there is none. @param {Sql} sql @param {string} what @returns {Promise<any>} */
export async function rowOf(sql, what) {
  await ready(sql)
  const [r] = await sql('SELECT data FROM tg_chrome_last WHERE what = ?', [what])
  return r ? { ...JSON.parse(r.data), raw: r.data } : null
}
/** 🔒 One step of a line, made only if it stands as it was read: of two windows, two taps or two requests one alone is told `true`. The executor tells no count of changed lines, so each line carries a mark of its own and is read back.
 *  @param {Sql} sql @param {string} what @param {string} number @param {string | null} was `raw` of what was read, null — there was none @param {Record<string, any>} next @returns {Promise<boolean>} */
export async function swapRow(sql, what, number, was, next, now = Date.now()) {
  const { raw: _, ...rest } = next, data = JSON.stringify({ ...rest, mark: randomUUID() })
  await ready(sql)
  if (was === null) await sql('INSERT OR IGNORE INTO tg_chrome_last (what, number, at, data) VALUES (?, ?, ?, ?)', [what, number, now, data])
  else await sql('UPDATE tg_chrome_last SET number = ?, at = ?, data = ? WHERE what = ? AND data = ?', [number, now, data, what, was])
  return (await sql('SELECT data FROM tg_chrome_last WHERE what = ?', [what]))[0]?.data === data
}
/** @param {Sql} sql @returns {Promise<(Show & { raw: string }) | null>} */
export const showOf = (sql) => rowOf(sql, 'show')
/** @param {Sql} sql @param {string | null} was @param {Show} next */
export const swapShow = (sql, was, next, now = Date.now()) => swapRow(sql, 'show', next.id, was, next, now)
/** An ended show is forgotten. @param {Sql} sql @param {string} raw */
export const dropShow = (sql, raw) => sql("DELETE FROM tg_chrome_last WHERE what = 'show' AND data = ?", [raw])

/** So long a check is waited for, and a page being opened holds the Chrome, by our own record: a process that died in the middle holds nobody for longer. */
export const CHECK_LONGEST = 120_000, OPEN_LONGEST = 150_000
/** @typedef {{ number: string, since: number, ended?: number, word?: string | null, after?: number | null }} Check */
export const checkRuns = (/** @type {Check | null | undefined} */ c, /** @type {number} */ now) => Boolean(c && !c.ended && now - c.since < CHECK_LONGEST)
export const openRuns = (/** @type {{ since: number, ended?: number } | null | undefined} */ o, /** @type {number} */ now) => Boolean(o && !o.ended && now - o.since < OPEN_LONGEST)
/** The check as a screen needs it: it runs, for so long already; it ended with no answer, by which word; null — nothing newer than the last answer. @param {Check | null | undefined} c @param {number} answered when the last answer came @param {number} now
 *  @returns {{ runs: true, ran: number } | { runs: false, word: string, after: number | null, at: number } | null} */
function checkOf(c, answered, now) {
  if (!c) return null
  if (checkRuns(c, now)) return { runs: true, ran: Math.max(0, now - c.since) }
  // nobody wrote its end: the server went away in the middle of it
  const at = c.ended ?? c.since + CHECK_LONGEST, word = c.ended ? c.word : 'claude_silent'
  return word && at >= answered ? { runs: false, word, after: c.after ? Math.max(0, Math.ceil(c.after - (now - at) / 1000)) : null, at } : null
}

/** What is known without asking anybody. `now` — this server's moment, so that no phone measures an answer by a clock of its own. `mine.on` — the chosen Chrome was among the connected ones at the last check; `allowed` — «Мой браузер», null — never moved here;
 *  `outAt` — when nobody was found signed in; `check` — the check that runs or ended with no answer; `show` — a show goes on at this instant, `busy` — it or an opening holds the Chrome. A row of the older road has no limit in it.
 *  @param {Sql} sql @returns {Promise<{ now: number, list: { at: number, account: string | null, chromes: string[], limit: import('./road.mjs').Limit | null } | null, mine: { chrome: string, on: boolean } | null, allowed: boolean | null, self: boolean, out: boolean, outAt: number | null, check: ReturnType<typeof checkOf>, show: boolean, busy: boolean, stop: { at: string, until: number | null, began: number | null, free?: true } | null }>} */
export async function lastOf(sql, now = Date.now()) {
  await ready(sql)
  const rows = new Map((await sql('SELECT what, at, data FROM tg_chrome_last', [])).map((r) => [r.what, { when: r.at, ...JSON.parse(r.data) }])), list = rows.get('list'), mine = rows.get('mine'), stop = rows.get('stop')
  const out = Boolean(rows.get('out') && rows.get('out').when >= (list?.when ?? 0)), show = isLive(/** @type {any} */ (rows.get('show')), now), check = checkOf(/** @type {any} */ (rows.get('check')), Math.max(list?.when ?? 0, out ? rows.get('out').when : 0), now)
  return {
    now, list: list ? { at: list.when, account: list.account ?? null, chromes: list.chromes ?? [], limit: list.limit ?? null } : null,
    mine: mine ? { chrome: mine.chrome, on: Boolean(list?.chromes?.includes(mine.chrome)) } : null,
    allowed: rows.has('switch') ? rows.get('switch').on === true : null, self: rows.get('self')?.on === true, out, outAt: out ? rows.get('out').when : null, check, show, busy: holdsChrome(/** @type {any} */ (rows.get('show')), now) || openRuns(/** @type {any} */ (rows.get('opening')), now), stop: stop ? { at: stop.at, until: stop.until ?? null, began: stop.began ?? null, ...(stop.free ? { free: true } : {}) } : null,
  }
}
