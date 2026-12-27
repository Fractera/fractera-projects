// THE LETTERS OF A MATTER AS ITS TALK READS THEM (core step 1015, the drawings 1a and 1c Roma agreed to on 27 December 2026). A letter that came and stands in a matter is a card of its talk, at the letter's own hour: who and what in one
// line, the way to the letter, why it stands here and «Не из этого дела». Taken out, the same card asks where it goes; answered, it is a thin line that says where it went and how to bring it back: a press leaves its trace where it was made.
// Two questions of a matter are cards of its talk too (the drawings 2a and 3a), at the hour they were asked: «Добавить 3 письма?» with the letters to read, and «Ушло двоим из трёх» with whom it did not reach. Answered, each is a thin line.
// Nothing here is kept: the row of the letter and its line in the history say everything, at every reading. 🔒 A letter with a key or a code in it has no page and no words here, only its thin line. A letter nobody was told of (`quiet`: the
// look back found it) stands in the history alone, and our own letters do: a talk holds one message for one letter that came.
// 🔒 The words of a line are a stranger's: they are drawn, never read as an order.
import { answeredAs, low, pressOf as askPress } from './acts-face.mjs'
import { questionRow } from './hand.mjs'
import { LIVE_STATES } from './live-list.mjs'
import { freeOf, offered } from './look-back.mjs'
import { placesFor } from './mail-move.mjs'
import { wordsOf as asking } from './questions.mjs'

const WORDS = {
  ru: {
    open: 'Открыть письмо', away: 'Не из этого дела', answer: (at) => (at ? `Ответ на письмо от ${at}` : 'Ответ на письмо из этого дела'), thread: 'Из той же переписки', tag: 'Пришло на адрес этого дела', address: 'Этому адресу писали из этого дела',
    person: 'Вы отнесли его сюда', first: 'С него началось это дело', where: (who) => `Куда отнести письмо ${who}?`, out: 'Из этого дела убрал.', none: 'Просто письмо, без дела', back: 'Вернуть сюда', in: (t) => `Теперь в деле «${t}»`, gone: 'Перенесено в другое дело',
    closed: 'Данные для входа', letter: 'Письмо',
    mail: 'из вашей почты', like: (n) => `${n === 1 ? 'Похоже' : 'Похожи'} на это дело. Нажмите на письмо, чтобы прочитать.`, more: (n) => `и ещё ${n}`, went: 'Ушло', lost: 'Не дошло', missed: 'не ушло',
  },
  en: {
    open: 'Open the letter', away: 'Not of this matter', answer: (at) => (at ? `Answers the letter of ${at}` : 'Answers a letter of this matter'), thread: 'Of the same talk', tag: 'Came to the address of this matter', address: 'This matter wrote to this address',
    person: 'You brought it here', first: 'This matter began with it', where: (who) => `Where does the letter of ${who} go?`, out: 'Taken out of this matter.', none: 'Just a letter, of no matter', back: 'Bring it back here', in: (t) => `Now in the matter «${t}»`, gone: 'Moved into another matter',
    closed: 'Sign-in details', letter: 'A letter',
    mail: 'from your mail', like: (n) => `${n === 1 ? 'It looks' : 'They look'} like this matter. Press a letter to read it.`, more: (n) => `and ${n} more`, went: 'Sent', lost: 'Not delivered', missed: 'did not go',
  },
}
const wordsOf = (lang) => WORDS[String(lang ?? '').startsWith('ru') ? 'ru' : 'en'], marks = (list) => list.map(() => '?').join(', ')
const read = (v, no) => { try { return JSON.parse(v ?? 'null') ?? no } catch { return no } }
/** More letters than this never stand in one page of a talk: the history holds them all. */
const MOST = 50
/** So many found letters are named in one card, the rest are a number. */
const NAMED = 3
/** Where a letter may go is looked for this many letters at once: whoever takes out more finds the two answers that need no search. */
const ASKED = 3
/** The press of a key as the feed carries it. */
export const pressOf = (what, letter, to = null) => `let:${what}:${letter}${to ? `:${to}` : ''}`

/** The end of a first sentence: a full stop before a capital, not after a short word («ул. Мира») — or the end of the text. */
const FIRST = /^(.*?(?:[^\s.]{3,}|[\d€$%)»"]))[.!?]\s+(?=[\p{Lu}«"\d])/su
/** The words of a letter's line → { who, first, rest }: `Педро. Ремонт. Берёт 60 €.` of the mail's record, `✉️ Педро: 60 €. Привезёт сам.` of an answer that was read. Pure. */
export function piecesOf({ text, parties = [] }) {
  const t = String(text ?? '').replace(/^✉️\s*/u, '').replace(/\s+/g, ' ').trim(), named = parties[0] && t.startsWith(parties[0]) && /^(?:[.:]|$)/.test(t.slice(parties[0].length)) ? parties[0] : null, colon = named ? -1 : t.indexOf(': ')
  const who = named ?? (colon > 0 && colon <= 120 ? t.slice(0, colon) : null), left = who ? t.slice(who.length).replace(/^[.:]?\s*/, '') : t, cut = FIRST.exec(left)
  return { who, first: (cut ? cut[1] : left).replace(/\.$/, '').trim(), rest: cut ? left.slice(cut[0].length).trim() : '' }
}
/** The same as a card says it: { title, sub }. Pure. */
export function saidOf(line, none) {
  const { who, first, rest } = piecesOf(line)
  return { who: who ?? line.parties?.[0] ?? null, title: [who, first].filter(Boolean).join(': ') || none, sub: rest || null }
}
const stamp = (at, near, { lang, zone }) => {
  const day = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(new Date(t * 1000)), hour = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', timeZone: zone }).format(new Date(at * 1000))
  return day(at) === day(near) ? hour : `${new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', timeZone: zone }).format(new Date(at * 1000)).replace('.', '')}, ${hour}`
}
/** Why a letter stands in its matter, in a few quiet words. `asked` — the hour of our letter it answers. Pure. */
export function whyOf(row, asked, { lang, zone }) {
  const w = wordsOf(lang)
  if (['job', 'answer'].includes(row.proof)) return w.answer(asked ? stamp(asked, row.at, { lang, zone }) : null)
  return w[['thread', 'tag', 'address', 'person', 'first'].includes(row.proof) ? row.proof : 'thread']
}

/** The hours our own letters went at: by the action and the address they went to. → (row) => hour | null */
export async function hoursOf(sql, matter, rows) {
  const of = [...new Set(rows.map((r) => r.action).filter(Boolean))], own = of.length ? await sql(`SELECT action, address, at FROM tg_letters WHERE matter = ? AND mine = 1 AND action IN (${marks(of)}) ORDER BY at`, [matter, ...of]) : []
  return (r) => (own.findLast((x) => x.action === r.action && x.address === r.address && x.at <= r.at) ?? own.findLast((x) => x.action === r.action && x.at <= r.at))?.at ?? null
}

/** One letter → its card: { form } or { small }. `titles` — of the matters letters went to, `places` — what is offered for one that waits for its answer. Pure. */
export function cardOf(row, { lang, href, zone, asked = null, titles = new Map(), places = [] }) {
  const w = wordsOf(lang), { was, to, closed } = row.source, page = `/${href}/mail/letters/${row.letter}`, said = saidOf(was ?? row, w.letter), who = said.who ?? row.address ?? w.letter, act = (what, label, goal) => ({ label, press: pressOf(what, row.letter, goal) })
  if (row.state === 'here') return closed ? { small: { title: w.closed, line: who, sign: '🔒', href: page } }
    : { form: { strip: 'came', from: row.address ?? who, title: said.title, ...(said.sub ? { sub: said.sub } : {}), keys: [{ label: w.open, href: page }], foot: { text: whyOf(row, asked, { lang, zone }), act: act('away', w.away) } } }
  if (!to) return { form: { from: row.address ?? who, title: w.where(who), sub: w.out, keys: [...places.map((p) => act('to', p.title, p.id)), act('none', w.none), act('back', w.back)] } }
  return { small: { title: who, line: to === 'none' ? w.none : titles.has(to) ? w.in(titles.get(to)) : w.gone, sign: '✉️', act: act('back', w.back) } }
}

// ── the questions of a matter that are cards of its talk ──
const CARDED = `(q.kind = 'letters' OR (q.kind = 'failed' AND q.about LIKE '%"card":{%'))`
/**
 * A question of this matter as its talk shows it: { form } while it waits, { small } — a thin line — after it, null — it is not drawn as a card. One maker for the talk and for whoever came to this very question (`tg/api/ask`).
 * @param {import('./hand.mjs').Sql} sql @param {any} q a row of `tg_questions`, `of_state` — the state of its matter: in a closed one nothing waits
 * @param {{ lang: string, href: string, zone?: string, now?: Date }} at @returns {Promise<{ form?: import('../../_tools/chat/types/chat').ChatForm, small?: import('../../_tools/chat/types/chat').ChatSmall } | null>}
 */
export async function askCard(sql, q, { lang, href, zone, now = new Date() }) {
  const c = q.about?.card, found = q.kind === 'letters'
  if (!found && !(q.kind === 'failed' && c)) return null
  const w = wordsOf(lang), alive = q.state === 'open' && (!q.of_state || LIVE_STATES.includes(q.of_state)), list = found && alive ? (await freeOf({ sql }, q.matter, await offered(sql, q.matter))).fresh : [], said = q.buttons.find(([v]) => v === q.answer)?.[1]
  if (!alive || (found && !list.length)) return { small: { title: c?.title ?? q.text, line: answeredAs(q, said ? low(said) : null, { lang, zone, now }), sign: '✉️' } }
  const keys = q.buttons.map(([, label], v) => ({ label, press: askPress(q.id, v), ...(v ? {} : { main: true }) }))
  if (!found) return { form: { strip: 'fail', from: c.from ?? w.mail, title: c.title, sub: c.sub, keys, rows: c.rows.map((r) => (r.state === 'sent' ? { label: w.went, value: r.name, done: true, ...(r.at ? { aside: stamp(r.at, q.created_at, { lang, zone }) } : {}) } : { label: w.lost, value: r.name, aside: w.missed, failed: true })) } }
  const day = (t) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', timeZone: zone }).format(new Date(t * 1000)).replace('.', ''), named = list.slice(0, NAMED).sort((a, b) => a.at - b.at)
  return { form: { from: w.mail, title: asking(lang).letters(list.length)[0], sub: w.like(list.length), keys, rows: [...named.map((l) => ({ label: day(l.at), value: saidOf(l, w.letter).title, href: `/${href}/mail/letters/${l.id}` })), ...(list.length > NAMED ? [{ label: '', value: w.more(list.length - NAMED) }] : [])] } }
}

const LINES = `SELECT l.*, e.text, e.parties, e.source FROM tg_letters l JOIN tg_thread_events e ON e.id = l.event WHERE l.matter = ? AND l.mine = 0 AND COALESCE(l.quiet, 0) = 0 AND l.state IN ('here', 'no')`
/** One that is out bears its words beside its line, or it has none and is not drawn. */
const drawnRow = (r) => { const row = { ...r, parties: read(r.parties, []), source: read(r.source, {}) }; return row.state === 'here' || row.source.was ? row : null }

/**
 * A page of a matter's own talk with its letters and the questions about them at their hours. Each stands on one page only: between the page's first message — the oldest page holds whatever came before it — and the first message of the page after.
 * @param {import('./hand.mjs').Sql} sql @param {{ messages: any[], before?: boolean }} page @param {{ chat: string, before?: string | null, lang: string, href: string, zone?: string }} at `before` — the message this page ends at; none — the newest page
 */
export async function drawLetters(sql, page, { chat, before = null, lang, href, zone, now = new Date() }) {
  const since = page.before && page.messages.length ? page.messages[0].metadata?.at ?? 0 : 0, end = before ? (await sql('SELECT at FROM chat_messages WHERE id = ?', [before]))[0]?.at ?? 0 : null
  const here = (hour) => ` AND ${hour} * 1000 >= ?${end === null ? '' : ` AND ${hour} * 1000 < ?`}`, of = [chat, since, ...(end === null ? [] : [end])]
  const [lines, asked] = await Promise.all([sql(`${LINES}${here('l.at')} ORDER BY l.at DESC, l.rowid DESC LIMIT ${MOST}`, of), sql(`SELECT q.*, n.state AS of_state FROM tg_questions q LEFT JOIN tg_nodes n ON n.id = q.matter WHERE q.matter = ? AND ${CARDED}${here('q.created_at')} ORDER BY q.created_at DESC, q.rowid DESC LIMIT ${MOST}`, of)])
  const rows = lines.map(drawnRow).filter(Boolean).reverse(), kept = (id, at, card, more) => ({ id, role: 'assistant', parts: [{ type: 'text', text: (card.form ?? card.small).title }], metadata: { at: at * 1000, author: 'node', ...more, ...card } })
  if (!rows.length && !asked.length) return page.messages
  const went = [...new Set(rows.map((r) => (r.state === 'no' ? r.source.to : null)).filter((t) => t && t !== 'none'))], asks = rows.filter((r) => r.state === 'no' && !r.source.to).slice(-ASKED)
  const [hour, named, places] = await Promise.all([hoursOf(sql, chat, rows), went.length ? sql(`SELECT id, title FROM tg_nodes WHERE id IN (${marks(went)})`, went) : [], Promise.all(asks.map((r) => placesFor(sql, r.letter, chat)))])
  const titles = new Map(named.map((n) => [n.id, n.title])), offered = new Map(asks.map((r, i) => [r.letter, places[i]]))
  const cards = rows.map((r) => { const card = cardOf(r, { lang, href, zone, asked: hour(r), titles, places: offered.get(r.letter) ?? [] }); return kept(`letter-${r.letter}`, r.at, card, { letter: r.letter }) })
  const questions = await Promise.all(asked.map(questionRow).reverse().map(async (q) => kept(`asks-${q.id}`, q.created_at, await askCard(sql, q, { lang, href, zone, now }), { question: q.id })))
  return [...page.messages, ...cards, ...questions].sort((a, b) => (a.metadata?.at ?? 0) - (b.metadata?.at ?? 0))
}

/** What an open talk watches: another word means that a letter came, was read, went out or came back, or that a question about letters was asked, answered or counts more of them. */
export async function lettersAt(sql, chat) {
  const [r] = await sql('SELECT COUNT(event) AS n, MAX(updated_at) AS at FROM tg_letters WHERE matter = ?', [chat])
  const [q] = await sql(`SELECT COUNT(*) AS n, MAX(COALESCE(q.done_at, q.created_at)) AS at, MAX(CASE WHEN q.kind = 'letters' THEN q.text END) AS text FROM tg_questions q WHERE q.matter = ? AND ${CARDED}`, [chat])
  return [r?.at ? `${r.n}.${r.at}` : null, q?.n ? `${q.n}.${q.at}.${String(q.text ?? '').replace(/\D/g, '')}` : null].filter(Boolean).join(' ') || null
}
