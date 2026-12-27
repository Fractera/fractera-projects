// THE LETTERS OF A MATTER AS ITS TALK READS THEM (core step 1015, the drawings 1a and 1c Roma agreed to on 27 December 2026). A letter that came and stands in a matter is a card of its talk, at the letter's own hour: who and what in one
// line, the way to the letter, why it stands here and «Не из этого дела». Taken out, the same card asks where it goes; answered, it is a thin line that says where it went and how to bring it back: a press leaves its trace where it was made.
// Nothing here is kept: the row of the letter and its line in the history say everything, at every reading. 🔒 A letter with a key or a code in it has no page and no words here, only its thin line. A letter nobody was told of (`quiet`: the
// look back found it) stands in the history alone, and our own letters do: a talk holds one message for one letter that came.
// 🔒 The words of a line are a stranger's: they are drawn, never read as an order.
import { placesFor } from './mail-move.mjs'

const WORDS = {
  ru: {
    open: 'Открыть письмо', away: 'Не из этого дела', answer: (at) => (at ? `Ответ на письмо от ${at}` : 'Ответ на письмо из этого дела'), thread: 'Из той же переписки', tag: 'Пришло на адрес этого дела', address: 'Этому адресу писали из этого дела',
    person: 'Вы отнесли его сюда', first: 'С него началось это дело', where: (who) => `Куда отнести письмо ${who}?`, out: 'Из этого дела убрал.', none: 'Просто письмо, без дела', back: 'Вернуть сюда', in: (t) => `Теперь в деле «${t}»`, gone: 'Перенесено в другое дело',
    closed: 'Данные для входа', letter: 'Письмо',
  },
  en: {
    open: 'Open the letter', away: 'Not of this matter', answer: (at) => (at ? `Answers the letter of ${at}` : 'Answers a letter of this matter'), thread: 'Of the same talk', tag: 'Came to the address of this matter', address: 'This matter wrote to this address',
    person: 'You brought it here', first: 'This matter began with it', where: (who) => `Where does the letter of ${who} go?`, out: 'Taken out of this matter.', none: 'Just a letter, of no matter', back: 'Bring it back here', in: (t) => `Now in the matter «${t}»`, gone: 'Moved into another matter',
    closed: 'Sign-in details', letter: 'A letter',
  },
}
const wordsOf = (lang) => WORDS[String(lang ?? '').startsWith('ru') ? 'ru' : 'en'], marks = (list) => list.map(() => '?').join(', ')
const read = (v, no) => { try { return JSON.parse(v ?? 'null') ?? no } catch { return no } }
/** More letters than this never stand in one page of a talk: the history holds them all. */
const MOST = 50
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

const LINES = `SELECT l.*, e.text, e.parties, e.source FROM tg_letters l JOIN tg_thread_events e ON e.id = l.event WHERE l.matter = ? AND l.mine = 0 AND COALESCE(l.quiet, 0) = 0 AND l.state IN ('here', 'no')`
/** One that is out bears its words beside its line, or it has none and is not drawn. */
const drawnRow = (r) => { const row = { ...r, parties: read(r.parties, []), source: read(r.source, {}) }; return row.state === 'here' || row.source.was ? row : null }

/**
 * A page of a matter's own talk with its letters at their hours. A letter stands on one page only: between the page's first message — the oldest page holds whatever came before it — and the first message of the page after.
 * @param {import('./hand.mjs').Sql} sql @param {{ messages: any[], before?: boolean }} page @param {{ chat: string, before?: string | null, lang: string, href: string, zone?: string }} at `before` — the message this page ends at; none — the newest page
 */
export async function drawLetters(sql, page, { chat, before = null, lang, href, zone }) {
  const since = page.before && page.messages.length ? page.messages[0].metadata?.at ?? 0 : 0, end = before ? (await sql('SELECT at FROM chat_messages WHERE id = ?', [before]))[0]?.at ?? 0 : null
  const rows = (await sql(`${LINES} AND l.at * 1000 >= ?${end === null ? '' : ' AND l.at * 1000 < ?'} ORDER BY l.at DESC, l.rowid DESC LIMIT ${MOST}`, [chat, since, ...(end === null ? [] : [end])])).map(drawnRow).filter(Boolean).reverse()
  if (!rows.length) return page.messages
  const went = [...new Set(rows.map((r) => (r.state === 'no' ? r.source.to : null)).filter((t) => t && t !== 'none'))], asks = rows.filter((r) => r.state === 'no' && !r.source.to).slice(-ASKED)
  const [hour, named, places] = await Promise.all([hoursOf(sql, chat, rows), went.length ? sql(`SELECT id, title FROM tg_nodes WHERE id IN (${marks(went)})`, went) : [], Promise.all(asks.map((r) => placesFor(sql, r.letter, chat)))])
  const titles = new Map(named.map((n) => [n.id, n.title])), offered = new Map(asks.map((r, i) => [r.letter, places[i]]))
  const cards = rows.map((r) => { const card = cardOf(r, { lang, href, zone, asked: hour(r), titles, places: offered.get(r.letter) ?? [] }); return { id: `letter-${r.letter}`, role: 'assistant', parts: [{ type: 'text', text: (card.form ?? card.small).title }], metadata: { at: r.at * 1000, author: 'node', letter: r.letter, ...card } } })
  return [...page.messages, ...cards].sort((a, b) => (a.metadata?.at ?? 0) - (b.metadata?.at ?? 0))
}

/** What an open talk watches: another word means that a letter came, was read, went out or came back. */
export async function lettersAt(sql, chat) {
  const [r] = await sql('SELECT COUNT(event) AS n, MAX(updated_at) AS at FROM tg_letters WHERE matter = ?', [chat])
  return r?.at ? `${r.n}.${r.at}` : null
}
