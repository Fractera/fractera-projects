// WHAT THIS ELEMENT KEEPS ABOUT THE PERSON'S CHROMES (core step 1042, part 2, plan 11, part A): whose Chrome is which, the one-time codes of the page that asks it, and the last answers.
//   tg_chromes       — the Google mail of a Chrome by the number its extension has now. The person types it; the element that opens pages never learns it.
//                      One mail is one line: a new sign-in of the extension gives a new number, so a mail said under it takes the old number away — no grey twin.
//   tg_chrome_codes  — the lock of the page `/<lang>/chrome-name`: a code is bound to one Chrome, lives ten minutes, saves once, and dies after ten tries. Only its hash is kept.
//   tg_chrome_last   — `list`: which Chromes the last check saw and when; `open`: in which one a page was opened last and when.
// 🔒 Not a word of a page is kept here: neither its address nor its title, sentence or picture.
// The tables are made by the first question of a process, not in `lib/db/index.ts`: that file is the template's. `sql(text, params) → rows` is the executor of `lib/chat/server.ts`.
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { isChrome } from './neighbour.mjs'

const TABLES = [
  'CREATE TABLE IF NOT EXISTS tg_chromes (chrome TEXT PRIMARY KEY NOT NULL, mail TEXT NOT NULL UNIQUE, at INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS tg_chrome_codes (id TEXT PRIMARY KEY NOT NULL, hash TEXT NOT NULL, chrome TEXT NOT NULL, exp INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, used TEXT)',
  'CREATE TABLE IF NOT EXISTS tg_chrome_last (what TEXT PRIMARY KEY NOT NULL, number TEXT NOT NULL, at INTEGER NOT NULL, data TEXT NOT NULL)',
]
export const CODE_MS = 10 * 60_000, CODE_TRIES = 10

/** @typedef {(text: string, params?: any[]) => Promise<any[]>} Sql */
const made = new WeakMap()
/** The tables stand. A failure is not remembered: the next question makes them again. @param {Sql} sql */
function ready(sql) {
  let p = made.get(sql)
  if (!p) {
    p = (async () => { for (const t of TABLES) await sql(t, []) })()
    made.set(sql, p)
    p.catch(() => made.delete(sql))
  }
  return p
}

/** A mail as it is kept: no spaces around, small letters; null — it is not a mail. Pure. */
export function mailOf(text) {
  const t = String(text ?? '').trim().toLowerCase()
  return t.length <= 254 && /^[^\s@<>"'`&]+@[^\s@<>"'`&.]+(\.[^\s@<>"'`&.]+)+$/.test(t) ? t : null
}

/** chrome → mail. @param {Sql} sql @returns {Promise<Map<string, string>>} */
export async function namesOf(sql) {
  await ready(sql)
  return new Map((await sql('SELECT chrome, mail FROM tg_chromes ORDER BY at', [])).map((r) => [r.chrome, r.mail]))
}

/** This Chrome is of this mail. The old number of the same mail goes in the same write. @param {Sql} sql @returns {Promise<string | null>} the mail as it is kept */
export async function nameChrome(sql, chrome, text, now = Date.now()) {
  const mail = mailOf(text)
  if (!mail || !isChrome(chrome)) return null
  await ready(sql)
  await sql('INSERT OR REPLACE INTO tg_chromes (chrome, mail, at) VALUES (?, ?, ?)', [chrome, mail, now])
  return mail
}

const hashOf = (secret) => createHash('sha256').update(String(secret)).digest('hex')
const alike = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y) }

/** A new code for this Chrome: its former ones and all that are over go. @param {Sql} sql @returns {Promise<string>} `<id>.<secret>`, told once */
export async function newCode(sql, chrome, now = Date.now()) {
  if (!isChrome(chrome)) throw new Error('a code is made for a Chrome')
  await ready(sql)
  const id = randomBytes(8).toString('hex'), secret = randomBytes(24).toString('base64url')
  await sql('DELETE FROM tg_chrome_codes WHERE chrome = ? OR exp <= ?', [chrome, now])
  await sql('INSERT INTO tg_chrome_codes (id, hash, chrome, exp) VALUES (?, ?, ?, ?)', [id, hashOf(secret), chrome, now + CODE_MS])
  return `${id}.${secret}`
}

/** The page of a code says a mail. `no` — there is no such code, it is late, used, or tried too often: one word for all, a stranger learns nothing; `mail` — the code is good, the
 *  words are not a mail and it stays good. Two saves at once: one of them alone gets it. @param {Sql} sql @returns {Promise<{ ok: true, mail: string } | { ok: false, why: 'no' | 'mail' }>} */
export async function saveByCode(sql, code, text, now = Date.now()) {
  const no = /** @type {const} */ ({ ok: false, why: 'no' }), m = /^([0-9a-f]{16})\.([\w-]{32})$/.exec(String(code ?? ''))
  if (!m) return no
  await ready(sql)
  // a try is counted before it is looked at: tries sent together are counted all the same
  await sql('UPDATE tg_chrome_codes SET tries = tries + 1 WHERE id = ? AND used IS NULL', [m[1]])
  const row = (await sql('SELECT hash, chrome, exp, tries, used FROM tg_chrome_codes WHERE id = ?', [m[1]]))[0]
  if (!row || row.used || row.exp <= now || row.tries > CODE_TRIES || !alike(row.hash, hashOf(m[2]))) return no
  const mail = mailOf(text)
  if (!mail) return { ok: false, why: 'mail' }
  const mine = randomUUID()
  await sql('UPDATE tg_chrome_codes SET used = ? WHERE id = ? AND used IS NULL', [mine, m[1]])
  if ((await sql('SELECT used FROM tg_chrome_codes WHERE id = ?', [m[1]]))[0]?.used !== mine) return no
  await nameChrome(sql, row.chrome, mail, now)
  return { ok: true, mail }
}

/** The last answer of a kind is kept once: looked at again by its number, it keeps the minute it first came. @param {Sql} sql @param {'list' | 'open'} what */
async function keep(sql, what, number, data, now) {
  await ready(sql)
  await sql(`INSERT INTO tg_chrome_last (what, number, at, data) VALUES (?, ?, ?, ?)
    ON CONFLICT(what) DO UPDATE SET number = excluded.number, at = excluded.at, data = excluded.data WHERE tg_chrome_last.number <> excluded.number`, [what, number, now, JSON.stringify(data)])
}
/** @param {Sql} sql @param {Record<string, any>} answer of `chrome/list` */
export const keepList = (sql, number, answer, now = Date.now()) => keep(sql, 'list', number, {
  account: typeof answer.account === 'string' ? answer.account : null, print: typeof answer.print === 'string' ? answer.print : null, chromes: answer.chromes.map((c) => c?.id).filter(isChrome),
}, now)
/** @param {Sql} sql */
export const keepOpen = (sql, number, chrome, now = Date.now()) => keep(sql, 'open', number, { chrome }, now)

/** One row of the list of drawing 1: `on` — it was connected at that check, `mail` — whose it is, null — nobody has said yet.
 *  @typedef {{ id: string, mail: string | null, on: boolean }} Row */
/** @typedef {{ at: number, account: string | null, chromes: Row[] }} Seen */

/** The connected ones first, as they came; then those we know by name and do not see. Pure. @param {string[]} ids @param {Map<string, string>} names @returns {Row[]} */
export const rowsOf = (ids, names) => [...ids.map((id) => ({ id, mail: names.get(id) ?? null, on: true })), ...[...names].filter(([id]) => !ids.includes(id)).map(([id, mail]) => ({ id, mail, on: false }))]

/** What the last check saw and where a page was opened last, with the names of this minute. Nobody is asked. @param {Sql} sql @returns {Promise<{ list: Seen | null, opened: { at: number, mail: string | null } | null }>} */
export async function lastOf(sql) {
  const names = await namesOf(sql), rows = new Map((await sql('SELECT what, at, data FROM tg_chrome_last', [])).map((r) => [r.what, { at: r.at, ...JSON.parse(r.data) }]))
  const list = rows.get('list'), open = rows.get('open')
  return { list: list ? { at: list.at, account: list.account, chromes: rowsOf(list.chromes, names) } : null, opened: open ? { at: open.at, mail: names.get(open.chrome) ?? null } : null }
}
