// THE PERSON'S COMPUTERS, KNOWN BY THEIR SIGNS, AND THE PRESS THAT CHOOSES ONE (core step 1043, part V). Our page with the house is opened in a Chrome with a secret of that very opening after `#k=`; the page reads the signs of its computer and sends them here with the secret,
// and the button on it, «Управлять этим компьютером», chooses this Chrome. Two tables of this element's own database, never in git:
//   tg_chrome_signs — the number of a Chrome, the print of the Claude account it was seen under, its signs, its last opening: forgotten after ninety days without one
//   tg_chrome_keys — of an opening: the HASH of its secret, the Chrome, its round, whether the button was pressed. The secret itself is nowhere but in the address of that tab; what stands after `#` is sent to no server by a browser
// 🔒 The page is open to everybody, the secret is the whole right: it lives ten minutes and gives one press. Without a live one nothing is kept and nobody is told anything.
// 🔒 A round is one press of the phone, «Открыть на всех» or «Открыть на выбранном»: the first button pressed in it is the choice, a second one on another computer changes nothing.
// 🔒 A new Claude account gives every Chrome a new number. The old choice goes on with the computer of the same signs, only when every connected one is known and exactly one matches.
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { EventEmitter } from 'node:events'
import { keepMine, rowOf } from './store.mjs'
import { sameSigns, signsOf } from './signs.mjs'

/** @typedef {import('./store.mjs').Sql} Sql */
/** @typedef {import('./signs.mjs').Computer} Computer */

/** So long a secret lives · so long a computer nobody opens anything on is remembered. */
export const KEY_LIVES = 10 * 60_000, SIGNS_LIVE = 90 * 86_400_000
const TABLES = [
  'CREATE TABLE IF NOT EXISTS tg_chrome_signs (chrome TEXT PRIMARY KEY NOT NULL, print TEXT, signs TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS tg_chrome_keys (hash TEXT PRIMARY KEY NOT NULL, number TEXT NOT NULL, chrome TEXT NOT NULL, round TEXT NOT NULL, at INTEGER NOT NULL, pressed INTEGER, mark TEXT)',
]
const made = new WeakMap()
/** @param {Sql} sql */
function ready(sql) {
  let p = made.get(sql)
  if (!p) { p = (async () => { for (const t of TABLES) await sql(t, []) })(); made.set(sql, p); p.catch(() => made.delete(sql)) }
  return p
}
const hashOf = (/** @type {string} */ secret) => createHash('sha256').update(secret).digest('hex')
/** The press comes by the page's door and is waited for at the phone's: two routes of one server may hold two copies of this file, so the bell hangs on the process. */
const KEY = Symbol.for('hq.chrome.pressed'), bell = /** @type {EventEmitter} */ (globalThis[KEY] ??= new EventEmitter().setMaxListeners(0))

/** The secret of one opening; kept as its hash before the page is asked for. @param {Sql} sql @param {{ number: string, chrome: string, round: string }} what @returns {Promise<string>} */
export async function newKey(sql, { number, chrome, round }, now = Date.now()) {
  await ready(sql)
  // a pressed one is needed a little longer than it lives: by it an older secret learns that the choice was made
  await sql('DELETE FROM tg_chrome_keys WHERE at < ?', [now - 2 * KEY_LIVES])
  const secret = randomBytes(24).toString('base64url')
  await sql('INSERT INTO tg_chrome_keys (hash, number, chrome, round, at) VALUES (?, ?, ?, ?, ?)', [hashOf(secret), number, chrome, round, now])
  return secret
}
/** When the round of an opening began. @param {Sql} sql @param {string} round */
const began = async (sql, round) => (await sql('SELECT MIN(at) AS at FROM tg_chrome_keys WHERE round = ?', [round]))[0]?.at ?? 0

/** What the page with the house says of its computer, and the press of its button.
 *  @param {Sql} sql @param {{ k: unknown, signs: unknown, press?: boolean }} said @returns {Promise<'none' | 'live' | 'used' | 'done' | 'other'>} none — no such secret, or its ten minutes are over · live — the button may be pressed · used — it was · done — this computer is chosen · other — another one was chosen in this round already */
export async function seePage(sql, { k, signs, press = false }, now = Date.now()) {
  if (typeof k !== 'string' || !/^[\w-]{32}$/.test(k)) return 'none'
  await ready(sql)
  const hash = hashOf(k), [key] = await sql('SELECT chrome, number, round, at, pressed FROM tg_chrome_keys WHERE hash = ?', [hash])
  if (!key || now - key.at > KEY_LIVES) return 'none'
  if (key.pressed) return 'used'
  const own = signsOf(signs)
  if (own) {
    await sql('INSERT INTO tg_chrome_signs (chrome, print, signs, at) VALUES (?, ?, ?, ?) ON CONFLICT(chrome) DO UPDATE SET print = excluded.print, signs = excluded.signs, at = excluded.at', [key.chrome, (await rowOf(sql, 'list'))?.print ?? null, JSON.stringify(own), now])
    await takeOldChoice(sql, now)
  }
  if (!press) return 'live'
  // the executor tells no count of changed lines, so the press carries a mark of its own and is read back
  const mark = randomUUID()
  await sql('UPDATE tg_chrome_keys SET pressed = ?, mark = ? WHERE hash = ? AND pressed IS NULL', [now, mark, hash])
  if ((await sql('SELECT mark FROM tg_chrome_keys WHERE hash = ?', [hash]))[0]?.mark !== mark) return 'used'
  const mine = await keepMine(sql, key.chrome, { by: 'press', after: await began(sql, key.round) }, now)
  bell.emit('pressed')
  return mine === key.chrome ? 'done' : 'other'
}

/** Under a new account the old choice goes on with the computer of the same signs. Asked after every list and every page. @param {Sql} sql */
export async function takeOldChoice(sql, now = Date.now()) {
  await ready(sql)
  const list = await rowOf(sql, 'list'), mine = await rowOf(sql, 'mine')
  if (!list?.print || !mine || !list.chromes?.length || list.chromes.includes(mine.chrome)) return
  const rows = new Map((await sql('SELECT chrome, print, signs FROM tg_chrome_signs', [])).map((r) => [r.chrome, r])), was = rows.get(mine.chrome)
  if (!was?.print || was.print === list.print) return
  const known = list.chromes.filter((c) => rows.has(c)), same = known.filter((c) => sameSigns(JSON.parse(rows.get(c).signs), JSON.parse(was.signs)))
  if (known.length === list.chromes.length && same.length === 1) await keepMine(sql, same[0], { by: 'signs' }, now)
}

/** A page was opened there: its signs live on. @param {Sql} sql @param {string} chrome */
export async function keepFresh(sql, chrome, now = Date.now()) { await ready(sql); await sql('UPDATE tg_chrome_signs SET at = ? WHERE chrome = ?', [now, chrome]) }

/** The connected ones of the last list as the person chooses among them: the chosen first, then the newest. @param {Sql} sql @returns {Promise<Computer[]>} */
export async function computersOf(sql, now = Date.now()) {
  await ready(sql)
  await sql('DELETE FROM tg_chrome_signs WHERE at < ?', [now - SIGNS_LIVE])
  const list = await rowOf(sql, 'list'), mine = await rowOf(sql, 'mine'), signs = new Map((await sql('SELECT chrome, signs FROM tg_chrome_signs', [])).map((r) => [r.chrome, JSON.parse(r.signs)]))
  const all = (list?.chromes ?? []).map((id) => ({ id, system: list.about?.[id]?.system ?? null, since: list.about?.[id]?.since ?? null, signs: signs.get(id) ?? null, mine: id === mine?.chrome }))
  return [...all.filter((c) => c.mine), ...all.filter((c) => !c.mine)]
}

/** What came of the round an opening belongs to: the chosen Chrome, or null; `live` — somebody may still press. @param {Sql} sql @param {string} number of any opening of it @returns {Promise<{ chosen: string | null, live: boolean }>} */
export async function choiceOf(sql, number, now = Date.now()) {
  await ready(sql)
  const [key] = await sql('SELECT round FROM tg_chrome_keys WHERE number = ?', [number])
  if (!key) return { chosen: null, live: false }
  const mine = await rowOf(sql, 'mine'), [{ n }] = await sql('SELECT COUNT(*) AS n FROM tg_chrome_keys WHERE round = ? AND pressed IS NULL AND at >= ?', [key.round, now - KEY_LIVES])
  return { chosen: mine?.chosenAt >= (await began(sql, key.round)) ? mine.chrome : null, live: n > 0 }
}
/** The same, held until the button is pressed, `hold` ms at most: the phone asks nothing in between. @param {Sql} sql @param {string} number @param {number} hold */
export async function waitChoice(sql, number, hold) {
  let ring = () => {}
  const rung = new Promise((ok) => { ring = () => ok(undefined) }), t = setTimeout(ring, hold)
  // the bell is heard before the first look: a press between the two is not lost
  bell.once('pressed', ring)
  try {
    const first = await choiceOf(sql, number)
    if (first.chosen || !first.live) return first
    await rung
    return await choiceOf(sql, number)
  } finally { clearTimeout(t); bell.off('pressed', ring) }
}
