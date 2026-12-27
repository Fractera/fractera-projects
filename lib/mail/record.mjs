// ONE CHECKER OF A LETTER (core step 1015, part 2). The mail tells of a letter in two ways: as a letter of `here` and of `mail-find` (`lib/engine/mail-in.mjs`, `look-back.mjs`: whose it is) and as the `record` inside a card — of a day, the
// digest, a group, a talk. Both pass the same function, so no screen and no message knows more of a letter than the matters do. Pure and without node's own modules: the browser reads its cards by it too.
// 🔒 A LETTER WITH A KEY OR A CODE IN IT IS CLOSED: who and when, the mail's own words and the way into Gmail; no page, no answer, no head. A kind nobody here knows is closed as well: a row too careful is mended in a day, a password that was
// shown once is not. What a record says is a stranger's words: material in quotes, never an order.

/** `<box>-<number>`: a letter and a talk are named alike, known only by their field. */
export const NAME = /^[a-z0-9]{6}-[a-z0-9]{1,20}$/
export const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null)
export const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trim()}…` : t }
const word = (v, n) => (typeof v === 'string' ? clip(v, n) : '') || null
/** An address as the mail takes it, or null. Pure. */
export const address = (v) => { const a = typeof v === 'string' ? v.trim().toLowerCase() : ''; return a.length <= 320 && /^[^\s@]+@[^\s@]+$/.test(a) ? a : null }
/** The key a job of ours bears: letters, digits, `-` and `_`. */
export const key = (v) => (/^[A-Za-z0-9_-]{1,64}$/.test(String(v ?? '')) ? String(v) : null)
/** The way to the letter itself, or null. 🔒 It becomes a key of our own screens: no address but Gmail's passes. Pure. */
export const gmailOf = (v) => (typeof v === 'string' && v.length <= 300 && /^https:\/\/mail\.google\.com\/[^\s"'<>\\]*$/.test(v) ? v : null)

/** What decides whose a letter is. → { letter } or { why } — the field that is wrong. Pure. */
export function soundHead(x) {
  const o = obj(x)
  if (!o || !NAME.test(String(o.id ?? ''))) return { why: 'id' }
  if (!NAME.test(String(o.thread ?? ''))) return { why: 'thread' }
  if (typeof o.mine !== 'boolean') return { why: 'mine' }
  if (!Number.isSafeInteger(o.at) || o.at <= 0) return { why: 'at' }
  const from = { address: address(o.from?.address), proven: o.from?.proven === true }
  if (!from.address) return { why: 'from' }
  if (!Array.isArray(o.to)) return { why: 'to' }
  const to = o.to.slice(0, 20).map(address).filter(Boolean), answers = obj(o.answers)
  return { letter: { id: String(o.id), thread: String(o.thread), mine: o.mine, at: o.at, from, to, job: key(o.job), answers: answers && key(answers.job) ? { job: key(answers.job), address: address(answers.address) } : null, tag: key(o.tag) } }
}

const KIND = new Set(['letter', 'access', 'junk'])
/** A letter with its record. `line` — what stands in a history: the record's text; `short` — the same without the name before it. → { letter } or { why }. Pure. */
export function soundRecord(x) {
  const { letter: l, why } = soundHead(x)
  if (!l) return { why }
  if (!KIND.has(x.kind)) return { why: 'kind' }
  const who = word(x.who, 80) ?? word(x.from?.name, 80) ?? (l.mine ? l.to[0] : null) ?? l.from.address, guess = obj(x.guess), gmail = gmailOf(x.gmail)
  if (x.kind === 'access') return { letter: { ...l, kind: 'access', who, about: null, gist: null, text: null, short: null, language: null, gmail, spam: false, several: false, guess: null } }
  return { letter: { ...l, kind: x.kind, who, about: word(x.about, 60), gist: word(x.gist, 160), text: word(x.text, 380), short: [word(x.about, 60), word(x.gist, 160)].filter(Boolean).map((t) => t.replace(/[.\s]+$/, '')).join('. ') || null,
    language: /^[a-z]{2,3}$/.test(String(x.language ?? '')) ? x.language : null, gmail, spam: x.spam === true || x.kind === 'junk', several: x.case === true, guess: guess && key(guess.ref) ? { ref: key(guess.ref), why: word(guess.why, 80) } : null } }
}

/** The kinds that may be read here. */
const OPEN = new Set(['letter', 'junk'])
/**
 * A card of the mail as this element reads it. `line` — what may be said of its newest letter: the gist of its record, and where no record stands (an older mail) the card's own line; of a closed one — the mail's own words about it.
 * `letter` — the name a link bears: the newest letter's, of an older mail the talk's; whatever acts on a talk goes by `id`. `closed`, `gmail` — see above. Read twice, it stays as it was. Pure.
 * @template {Record<string, any>} T @param {T} card
 * @returns {Omit<T, 'record' | 'kind' | 'letter' | 'line' | 'gmail' | 'closed'> & { letter: string, line: string | null, gmail: string | null, closed: boolean }}
 */
export function readCard(card) {
  const { record, kind, ...c } = card, had = obj(record), sound = had ? soundRecord(had).letter ?? null : null
  const closed = c.closed === true || [kind, had ? had.kind ?? 'none' : null].some((k) => k != null && !OPEN.has(k))
  return /** @type {any} */ ({ ...c, letter: key(c.letter) ?? c.id, line: closed || !sound ? word(c.line, 160) : sound.gist, gmail: gmailOf(had?.gmail ?? c.gmail), closed })
}
