// THE WORD OF THE MAIL, HEARD ONCE (core step 1015, part 2; the agreed screens 20, 21). «Почта» knows WHEN there is something to say and calls `POST /api/mail-word` with the facts; here they become a message of this
// element's own bot and stand in the chat of the mail's day. 🔒 The memory of «said already» is that chat itself: every message has an id made of the day or of the letter, so a call that comes twice — an answer was lost
// on the way — is one message. Kept after it was sent: what Telegram did not take is not said, and the mail calls again at its next look.
// Whoever connected the box hears of it, nobody else the bot admitted: a letter is its owner's business.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ensureChatTables, getMessage, messagesById, replaceParts, saveMessage, settleMessages } from '../chat/store.mjs'
import { giveRing, takeRing } from '../engine/hand.mjs'
import { toldOf } from '../engine/mail-in.mjs'
import { botOf, linkLang, personZone, sendWithButtons } from '../projects/telegram.mjs'
import { ensureTables } from '../projects/threads.mjs'
import { group } from './groups.mjs'
import { NAME, readCard } from './record.mjs'
import { chatOfMail } from './talk.mjs'
import { digestLines, eveningOf, isoIn, sayCard, toHtml, toText, urgentLines, wordOf } from './word.mjs'

const fileOf = (env) => (env.SERVICE_DATA_DIR ? join(env.SERVICE_DATA_DIR, 'mail.json') : null)
/** Who connected the box: kept at that press (`mail/api/mail`), one line of their Telegram id and nothing of the mail. */
export function keepWhom(env, who) {
  const f = fileOf(env)
  if (!f || !/^\d{1,20}$/.test(String(who ?? ''))) return false
  mkdirSync(env.SERVICE_DATA_DIR, { recursive: true })
  const tmp = `${f}.${process.pid}`
  writeFileSync(tmp, JSON.stringify({ who: String(who) }))
  renameSync(tmp, f)
  return true
}
/** Whom the mail is told to: whoever connected it; a box connected before this was kept — the first person of the bot. null — nobody can hear. */
export function whomOf(env) {
  const people = botOf(env)?.allowed ?? []
  let kept = null
  try { kept = JSON.parse(readFileSync(fileOf(env) ?? '', 'utf8')).who } catch { /* connected before it was kept */ }
  return people.includes(String(kept)) ? String(kept) : people[0] ?? null
}

export const digestId = (day) => `mail-digest-${day}`
/** A letter's own second in the id: a NEW urgent letter of the same correspondence is told, the same one never twice. */
export const urgentId = (card) => `mail-urgent-${card.id}-${Number(card.at).toString(36)}`
const MOST = 3
const WEEK = 7
/** What stays of a letter beside its message: enough to say it again and to name its thin line, never its text. */
const factsOf = (c) => ({ id: c.id, letter: c.letter ?? c.id, ...(c.closed ? { closed: true } : {}), who: c.who ?? null, address: c.address ?? null, line: c.line ?? null, term: c.term ?? null, at: c.at, ...(typeof c.proven === 'boolean' ? { proven: c.proven } : {}), ...(c.links ? { links: true } : {}) })
/** Telegram did not take it this time, or nobody can hear at all: only the first is worth another try. */
const again = (detail) => /^telegram:/.test(String(detail))

/** @typedef {{ sql: (text: string, params?: unknown[]) => Promise<any[]>, env: Record<string, string | undefined>, now?: number, fetchImpl?: typeof fetch, root?: string }} Io */
/** One message: sent, then kept with its keys and its place in the bot. @param {Io & { to: string, now: number }} io @param {{ id: string, day: string, lines: object[], keys: { label: string, href: string }[], shown?: { label: string, href: string }[], mail: object }} m */
async function put({ sql, env, to, now, fetchImpl }, { id, day, lines, keys, shown = keys, mail }) {
  const r = await sendWithButtons(env, { chat: to, text: toText(lines), html: toHtml(lines), buttons: keys }, fetchImpl)
  if (!r.ok) return again(r.detail) ? { silent: r.detail } : { said: false, why: 'nobody' }
  await saveMessage(sql, chatOfMail(day), { id, role: 'assistant', parts: [{ type: 'text', text: toText(lines) }, ...(shown.length ? [{ type: 'data-buttons', data: { rows: shown.map((k) => [k]) } }] : [])],
    metadata: { via: 'telegram', author: 'agent', sender: 'hq', at: now, tg: { chat: Number(to), msg: r.messageId }, mail } })
  return { said: true }
}

/** The keys under an urgent letter: to it, and — until a reminder of it stands — «вечером». The link names the letter, the reminder is of its talk; a closed letter has the way to it alone. Pure. */
export function urgentKeys(card, { lang, now, zone, quiet = false }) {
  const w = wordOf(lang), href = `/${lang}/mail/letters/${card.letter ?? card.id}`
  return [{ label: w.letter, href }, ...(quiet || card.closed ? [] : [{ label: w[eveningOf(now, zone).when], href: `${href}?remind=${card.id}` }])]
}

/** 🔒 One letter rings once (core step 1015): of these cards the mail may say aloud those whose matter has not told of them, nor tells this very minute. A card of an older mail names no letter a matter could know. → the cards */
const named = (cards) => cards.map((c) => c.letter).filter((x) => NAME.test(String(x)))
async function aloud(sql, cards, now) { const mine = await takeRing(sql, named(cards), 'mail', new Date(now)); return cards.filter((c) => !NAME.test(String(c.letter)) || mine.has(c.letter)) }
/** Telegram did not take it. */
const unheard = (sql, cards) => giveRing(sql, named(cards), 'mail')

async function digest(io, word) {
  const { sql, now, zone, lang } = io, id = digestId(word.day), w = wordOf(lang)
  if (await getMessage(sql, id)) return { said: false, why: 'already' }
  // whoever of them was told already is not «urgent» once more: by a message of its own, or by the matter it stands in
  const hot = []
  for (const c of [...word.waiting, ...word.due]) if (word.urgent.includes(c.id) && !(await getMessage(sql, urgentId(c)))) hot.push(c)
  const told = await aloud(sql, hot, now)
  const lines = digestLines({ ...word, urgent: told.map((c) => c.id) }, { now, zone, lang })
  // in the app the letters of the day stand on the other side of that very screen: no key to where they are
  const r = await put(io, { id, day: word.day, lines, keys: [{ label: w.day, href: `/${lang}/mail` }], shown: [], mail: { kind: 'digest', day: word.day, waits: word.waitingAll, urgent: told.map(urgentId) } })
  if (!r.said) await unheard(sql, told)
  if (r.said) await settleMessages(sql, Array.from({ length: WEEK }, (_, i) => digestId(isoIn(Date.parse(`${word.day}T12:00:00Z`) - (i + 1) * 86_400_000, 'UTC'))), { at: now, did: 'quiet' }, { only: 'bot' })
  return r
}

async function urgent(io, word) {
  const { sql, now, zone, lang } = io, day = isoIn(now, zone), inDigest = new Set()
  for (const d of [day, isoIn(now - 86_400_000, zone)]) for (const id of (await getMessage(sql, digestId(d)))?.metadata?.mail?.urgent ?? []) inDigest.add(id)
  let said = false
  for (const card of word.letters.slice(0, MOST)) {
    const id = urgentId(card)
    if (inDigest.has(id) || await getMessage(sql, id)) continue
    if (!(await aloud(sql, [card], now)).length) continue
    const r = await put(io, { id, day, lines: urgentLines(card, { now, zone, lang }), keys: urgentKeys(card, { lang, now, zone }), mail: { kind: 'urgent', title: sayCard(card, { now, zone, lang }).slice(0, 200), ...factsOf(card) } })
    if (!r.said) { await unheard(sql, [card]); return r }
    said = true
  }
  return said ? { said } : { said, why: 'already' }
}

/** What was done with it → the deed every feed knows (`small-card.mjs`). */
const DEED = { answered: 'answered', marked: 'closed', over: 'quiet' }
/** The person dealt with a letter that was told: its message loses its keys here, the bot makes it thin at its minute (`small-in-bot.mjs`). */
async function settled({ sql, now }, word) {
  let n = 0
  for (const c of word.letters) n += await settleMessages(sql, [`mail-urgent-${c.id}-*`, `mail-again-${c.id}-*`], { at: Number.isSafeInteger(c.doneAt) ? c.doneAt * 1000 : now, did: DEED[c.did] ?? 'closed' }, { mail: { done: Object.hasOwn(DEED, c.did) ? c.did : 'marked' } })
  return n ? { said: true } : { said: false, why: 'already' }
}

/** «Напомнить вечером» was pressed: the message says when and keeps one key, in the bot and in the app; the letter still waits, so it stays big. `at` null — taken back: the message is as it was. → how many
 *  @param {Io} io @param {string} id @param {number | null} at ms */
export async function saidWill({ sql, env, now = Date.now(), fetchImpl = fetch }, id, at) {
  const how = { now, zone: personZone(env), lang: linkLang(env) }
  let n = 0
  for (const m of await messagesById(sql, [`mail-urgent-${id}-*`])) {
    const { mail, tg, settled: over } = m.metadata ?? {}
    if (!mail || !tg || over) continue
    const lines = urgentLines(mail, { ...how, will: at }), keys = urgentKeys(mail, { ...how, quiet: Boolean(at) })
    await sendWithButtons(env, { chat: String(tg.chat), messageId: tg.msg, text: toText(lines), html: toHtml(lines), buttons: keys }, fetchImpl)
    n += await replaceParts(sql, m.id, [{ type: 'text', text: toText(lines) }, { type: 'data-buttons', data: { rows: keys.map((k) => [k]) } }]) ? 1 : 0
  }
  return n
}
/** The evening came and the letter still waits: it is said once more, below; the message of the morning becomes thin in the bot. `card` — as the mail knows it now, else what was kept of it.
 *  @param {Io} io @param {string} id @param {Record<string, any> | null} [card] @returns {Promise<{ said: true } | { said: false, why: string } | { silent: string }>} */
export async function sayAgain({ sql, env, now = Date.now(), fetchImpl = fetch }, id, card = null) {
  const how = { now, zone: personZone(env), lang: linkLang(env) }, to = whomOf(env), [had] = await messagesById(sql, [`mail-urgent-${id}-*`]), facts = card ? { ...had?.metadata?.mail, ...factsOf(readCard(card)) } : had?.metadata?.mail
  if (!to) return { said: false, why: 'nobody' }
  if (!facts?.id) return { said: false, why: 'gone' }
  const r = await put({ sql, env, to, now, fetchImpl }, { id: `mail-again-${id}-${Math.floor(now / 1000).toString(36)}`, day: isoIn(now, how.zone), lines: urgentLines(facts, { ...how, again: true }), keys: urgentKeys(facts, { ...how, quiet: true }), mail: { ...facts, kind: 'urgent', title: sayCard(facts, how).slice(0, 200) } })
  if (r.said) await settleMessages(sql, [`mail-urgent-${id}-*`], { at: now, did: 'quiet' }, { only: 'bot', mail: { below: true } })
  return r
}

/** 🔒 WHO SPEAKS (the core's answers, 7): a letter a matter has TOLD the person of is not told by the mail once more. Its card leaves the word, the counts name what is left of them; whatever only stands in a matter is said as ever, and what is
 *  due keeps its row: a day that comes is no second word about a letter. → the word, or null — nothing is left to say */
async function untold(sql, word) {
  if (word.kind === 'settled') return word
  const { waitingAll = [], rest = [], unread = [] } = word.counted ?? {}, cards = [...(word.waiting ?? []), ...(word.letters ?? []), ...(word.last ? [word.last] : [])], names = [...waitingAll, ...rest, ...unread, ...cards.map((c) => c.letter)].filter((x) => NAME.test(String(x)))
  if (!names.length) return word
  await ensureTables(sql)
  const told = await toldOf(sql, names), left = (l) => l.filter((c) => !told.has(c.letter)), less = (n, l) => Math.max(0, n - l.filter((x) => told.has(x)).length)
  if (!told.size) return word
  if (word.kind === 'urgent') { const letters = left(word.letters); return letters.length ? { ...word, letters } : null }
  if (word.kind === 'digest') { const waiting = left(word.waiting); return { ...word, waiting, waitingAll: Math.max(less(word.waitingAll, waitingAll), waiting.length), rest: less(word.rest, rest) } }
  const n = less(word.unread, unread)
  return word.unread && !n ? null : { ...word, unread: n, last: word.last && told.has(word.last.letter) ? null : word.last }
}

const SAY = { digest, urgent, settled, group }
/** One word at a time: two of them would each find that nothing was said yet. */
let turn = Promise.resolve()
/** @param {Io} io @param {any} word a body `mail-word.mjs` has checked @returns {Promise<{ said: true } | { said: false, why: string } | { silent: string }>} */
export function hearWord({ sql, env, now = Date.now(), fetchImpl = fetch, root = process.cwd() }, word) {
  const work = turn.then(async () => {
    const to = whomOf(env)
    if (!to && word.kind !== 'settled') return { said: false, why: 'nobody' }
    await ensureChatTables(sql)
    const left = await untold(sql, word)
    return left ? SAY[left.kind]({ sql, env, to, now, fetchImpl, root, lang: linkLang(env), zone: personZone(env) }, left) : { said: false, why: 'already' }
  })
  turn = work.catch(() => {})
  return work
}
