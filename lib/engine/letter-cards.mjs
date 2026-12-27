// THE LETTERS OF A MATTER AS ITS TALK READS THEM (core step 1015, the drawings 1a and 1c Roma agreed to on 27 December 2026). A letter that came and stands in a matter is a card of its talk, at the letter's own hour: who and what in one
// line, the way to the letter, why it stands here and «Не из этого дела». Taken out, the same card asks where it goes; answered, it is a thin line that says where it went and how to bring it back: a press leaves its trace where it was made.
// Three questions of a matter are cards of its talk too (the drawings 2a, 3a and 56), at the hour they were asked: «Добавить 3 письма?» with the letters to read, «Ушло двоим из трёх» with whom it did not reach, «Не знаю, ушло ли письмо» about one it may have reached. Answered, each is a thin line.
// A text the matter wrote waits for the person's yes as a card too (the drawings lang-1…3), with the very look the mail's own replies have (`draft-face.mjs`): what goes, in the language of the other side, and under it the same in their own words.
// Nothing here is kept: the row of the letter and its line in the history say everything, at every reading. 🔒 A letter with a key or a code in it has no page and no words here, only its thin line. A letter nobody was told of (`quiet`: the
// look back found it) stands in the history alone, and our own letters do: a talk holds one message for one letter that came.
// The history of the matter holds every letter it has (the drawing 1b), ours and the quiet ones too: who in bold, the rest, why it stands here, and under it the same keys at the same door. What this matter wrote is one step there, «Письмо троим: …», and
// not a line more for each of the three.
// 🔒 The words of a line are a stranger's: they are drawn, never read as an order.
import { planTo } from '../mail/beside.mjs'
import { drawDraft, partsOf, wordsAs } from '../mail/draft-face.mjs'
import { answeredAs, low, pressOf as askPress } from './acts-face.mjs'
import { questionRow } from './hand.mjs'
import { LIVE_STATES } from './live-list.mjs'
import { freeOf, offered } from './look-back.mjs'
import { placesFor } from './mail-move.mjs'
import { letterTo } from './partly.mjs'
import { wordsOf as asking } from './questions.mjs'

const WORDS = {
  ru: {
    open: 'Открыть письмо', away: 'Не из этого дела', answer: (at) => (at ? `Ответ на письмо от ${at}` : 'Ответ на письмо из этого дела'), thread: 'Из той же переписки', tag: 'Пришло на адрес этого дела', address: 'Этому адресу писали из этого дела',
    person: 'Вы отнесли его сюда', first: 'С него началось это дело', where: (who) => `Куда отнести письмо ${who}?`, out: 'Из этого дела убрал.', none: 'Просто письмо, без дела', back: 'Вернуть сюда', in: (t) => `Теперь в деле «${t}»`, gone: 'Перенесено в другое дело',
    closed: 'Данные для входа', letter: 'Письмо',
    mail: 'из вашей почты', like: (n) => `${n === 1 ? 'Похоже' : 'Похожи'} на это дело. Нажмите на письмо, чтобы прочитать.`, more: (n) => `и ещё ${n}`, went: 'Ушло', lost: 'Не дошло', missed: 'не ушло',
    answered: (what) => `Вы ответили: ${what}`, itWent: 'Письмо ушло', how: { sent: (who) => `${who}: нашлось в «Отправленных», второй раз не отправлял`, heard: (who) => `${who}: пришёл ответ` },
  },
  en: {
    open: 'Open the letter', away: 'Not of this matter', answer: (at) => (at ? `Answers the letter of ${at}` : 'Answers a letter of this matter'), thread: 'Of the same talk', tag: 'Came to the address of this matter', address: 'This matter wrote to this address',
    person: 'You brought it here', first: 'This matter began with it', where: (who) => `Where does the letter of ${who} go?`, out: 'Taken out of this matter.', none: 'Just a letter, of no matter', back: 'Bring it back here', in: (t) => `Now in the matter «${t}»`, gone: 'Moved into another matter',
    closed: 'Sign-in details', letter: 'A letter',
    mail: 'from your mail', like: (n) => `${n === 1 ? 'It looks' : 'They look'} like this matter. Press a letter to read it.`, more: (n) => `and ${n} more`, went: 'Sent', lost: 'Not delivered', missed: 'did not go',
    answered: (what) => `You answered: ${what}`, itWent: 'The letter went', how: { sent: (who) => `${who}: found in «Sent», not sent again`, heard: (who) => `${who}: an answer came` },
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
/** So many letters may stand before the name: ours begin «Вы для Педро.» */
const LEAD = 12
/** The words of a letter's line → { who, left }: `Педро. Ремонт. Берёт 60 €.` of the mail's record, `Вы для Педро. Согласны.` of our own, `✉️ Педро: 60 €. Привезёт сам.` of an answer that was read; nobody is named — all of it is left. Pure. */
function splitOf({ text, parties = [] }) {
  const t = String(text ?? '').replace(/^✉️\s*/u, '').replace(/\s+/g, ' ').trim(), name = parties[0] ?? '', at = name ? t.indexOf(name) : -1, end = at + name.length
  const named = at >= 0 && at <= LEAD && /^(?:[.:]|$)/.test(t.slice(end)), colon = named ? end : t.indexOf(': '), cut = colon > 0 && (named || colon <= 120) ? colon : 0
  return { who: cut ? t.slice(0, cut) : null, left: t.slice(cut).replace(cut ? /^[.:]?\s*/ : /^/, '') }
}
/** The same with the first thought apart: { who, first, rest }. Pure. */
export function piecesOf(line) {
  const { who, left } = splitOf(line), cut = FIRST.exec(left)
  return { who, first: (cut ? cut[1] : left).replace(/\.$/, '').trim(), rest: cut ? left.slice(cut[0].length).trim() : '' }
}
/** The same as a card says it: { title, sub }. Pure. */
export function saidOf(line, none) {
  const { who, first, rest } = piecesOf(line)
  return { who: line.parties?.[0] ?? who, title: [who, first].filter(Boolean).join(': ') || none, sub: rest || null }
}
const sameDay = (a, b, zone) => { const day = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(new Date(t * 1000)); return day(a) === day(b) }
const hourAt = (at, { lang, zone }) => new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', timeZone: zone }).format(new Date(at * 1000)), dayAt = (at, { lang, zone }) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', timeZone: zone }).format(new Date(at * 1000)).replace('.', '')
const stamp = (at, near, how) => (sameDay(at, near, how.zone) ? hourAt(at, how) : `${dayAt(at, how)}, ${hourAt(at, how)}`)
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

/**
 * One letter → its step of the history: what the tool of the timeline draws, and `letter` — the question and the keys under the opened step. One that is out keeps there who wrote and where it went, none of its words;
 * what this very matter wrote cannot be of another one. Pure.
 * @returns {{ kind: string, sign: 'letter', text: string, got: string | null, why: string | null, letter: { ask: string | null, keys: import('../../_tools/chat/types/chat').ChatButton[] } }}
 */
export function stepOf(row, at) {
  const w = wordsOf(at.lang), here = row.state === 'here', { who, left } = splitOf(row.source.was ?? row), { form, small } = cardOf(row, at), step = { kind: w.letter, sign: /** @type {const} */ ('letter') }
  if (!here) return { ...step, text: who ?? row.address ?? w.letter, got: null, why: form ? form.sub : small.line, letter: { ask: form?.title ?? null, keys: form?.keys ?? [small.act] } }
  return { ...step, text: who ?? (left || w.letter), got: (who && left) || null, why: row.mine ? null : whyOf(row, at.asked, at), letter: { ask: null, keys: [...(form?.keys ?? []), ...(row.mine && row.action ? [] : [{ label: w.away, press: pressOf('away', row.letter) }])] } }
}

// ── the questions of a matter that are cards of its talk ──
const CARDED = `(q.kind IN ('letters', 'maybe') OR (q.kind IN ('failed', 'permit') AND q.about LIKE '%"card":{%'))`
/** A row of a card is one line of a phone: a longer one is cut there. */
const ROW = 21
/** The keys of the mail's own card by the values of this question's. */
const KEYS = { send: 'yes', change: 'words', no: 'no' }
/**
 * What a question that waits no more leaves in its thin card: the answer whole, its hour beside the title, of another day that day. A thin line is one line of a phone: with the hour in it the answer itself was cut there («подождать …»).
 * `key` — what they pressed; none — they answered in words of their own, or nobody did. Pure.
 */
function answeredOf(q, key, { lang, zone, now }) {
  const at = q.done_at ?? q.created_at
  return q.state === 'answered' && key ? { aside: (sameDay(at, now.getTime() / 1000, zone) ? hourAt : dayAt)(at, { lang, zone }), line: wordsOf(lang).answered(low(key)) } : { line: answeredAs(q, null, { lang, zone, now }) }
}
/** To whom a text goes: `who` — by name, in one line; `rest` — 🔒 every address that line does not show whole: the yes is given to each of them. Pure. @param {{ address: string, name?: string }[]} to @param {string} lang */
export function toWhom(to, lang) {
  const names = to.map((t) => t.name ?? t.address), who = names.length > NAMED ? `${names.slice(0, 2).join(', ')} ${wordsOf(lang).more(names.length - 2)}` : names.join(', '), cut = names.length > NAMED || who.length > ROW
  return { names, who, rest: to.filter((t) => t.name || cut).map((t) => t.address).join(', ') || null }
}
/**
 * «Отправить этот ответ?» about one text of this matter, as it was when it was asked. The questions about the same text before and after this one are read with it: the one before with other words is what the new words are made bold against, the one
 * after says that these words were changed. `alive` — it waits still.
 */
async function permitOf(sql, q, alive, { lang, href, zone, now }) {
  const { card: c, actions: [{ id, hash }], change } = q.about, w = wordsAs(c, lang), { names, who, rest } = toWhom(c.to, lang)
  const all = (await sql("SELECT id, about FROM tg_questions WHERE matter = ? AND kind = 'permit' AND about LIKE ? ORDER BY created_at, rowid", [q.matter, `%"id":"${id}"%`])).map((r) => ({ id: r.id, ...read(r.about, {}) })), i = all.findIndex((x) => x.id === q.id), other = (x) => Boolean(x?.card) && x.actions[0].hash !== hash
  if (!alive) {
    const key = q.answer === 'yes' ? partsOf(c, lang).send : q.answer === 'no' ? w.no : null, became = !key && other(all[i + 1]) ? { line: q.state === 'answered' ? w.changedAt : w.replaced } : answeredOf(q, key, { lang, zone, now })
    return { small: { title: c.what === 'letter' ? letterTo(names, lang) : w.changed(names.join(', ')), ...became, sign: '✉️' } }
  }
  const then = (await sql("SELECT input FROM tg_actions WHERE matter = ? AND state = 'draft' AND id != ? ORDER BY created_at, rowid", [q.matter, id])).map((r) => ({ names: toWhom(read(r.input, {}).to ?? [], lang).names })), was = all.slice(0, i).findLast(other)?.card
  const { form } = drawDraft({ state: change ? 'change' : 'waits', what: c.what, who, to: rest, box: c.from ?? wordsOf(lang).mail, thread: c.letter, text: c.text, meaning: c.meaning, language: c.language, before: was ? { text: was.text, meaning: was.meaning } : null, then,
    rows: c.plan ? [planTo(c.plan.title, c.plan.at, { lang: String(lang).startsWith('ru') ? 'ru' : 'en', zone, now: now.getTime(), href })] : [] }, { lang, zone, base: `/${href}/mail` })
  return { form: { ...form, keys: form.keys.map((k) => ({ ...k, press: askPress(q.id, q.buttons.findIndex(([v]) => v === KEYS[k.press])) })) } }
}
/**
 * A question of this matter as its talk shows it: { form } while it waits, { small } — a thin line — after it, null — it is not drawn as a card. One maker for the talk and for whoever came to this very question (`tg/api/ask`).
 * @param {import('./hand.mjs').Sql} sql @param {any} q a row of `tg_questions`, `of_state` — the state of its matter: in a closed one nothing waits
 * @param {{ lang: string, href: string, zone?: string, now?: Date }} at @returns {Promise<{ form?: import('../../_tools/chat/types/chat').ChatForm, small?: import('../../_tools/chat/types/chat').ChatSmall } | null>}
 */
export async function askCard(sql, q, { lang, href, zone, now = new Date() }) {
  const c = q.about?.card, found = q.kind === 'letters'
  if (!found && !(['failed', 'maybe', 'permit'].includes(q.kind) && c)) return null
  const w = wordsOf(lang), alive = q.state === 'open' && (!q.of_state || LIVE_STATES.includes(q.of_state)), list = found && alive ? (await freeOf({ sql }, q.matter, await offered(sql, q.matter))).fresh : [], said = q.buttons.find(([v]) => v === q.answer)?.[1]
  if (q.kind === 'permit') return permitOf(sql, q, alive, { lang, href, zone, now })
  // it did go: the line says so, whatever was pressed under the question
  if (q.kind === 'maybe' && q.state === 'gone' && w.how[q.answer]) return { small: { title: w.itWent, line: w.how[q.answer](c.who), sign: '✉️' } }
  if (!alive || (found && !list.length)) return { small: { title: c?.title ?? q.text, ...answeredOf(q, said, { lang, zone, now }), sign: '✉️' } }
  const keys = q.buttons.map(([, label], v) => ({ label, press: askPress(q.id, v), ...(v ? {} : { main: true }) }))
  if (q.kind === 'maybe') return { form: { from: c.from, title: c.title, sub: c.sub, keys } }
  if (!found) return { form: { strip: 'fail', from: c.from ?? w.mail, title: c.title, sub: c.sub, keys, rows: c.rows.map((r) => (r.state === 'sent' ? { label: w.went, value: r.name, done: true, ...(r.at ? { aside: stamp(r.at, q.created_at, { lang, zone }) } : {}) } : { label: w.lost, value: r.name, aside: w.missed, failed: true })) } }
  const named = list.slice(0, NAMED).sort((a, b) => a.at - b.at)
  return { form: { from: w.mail, title: asking(lang).letters(list.length)[0], sub: w.like(list.length), keys, rows: [...named.map((l) => ({ label: dayAt(l.at, { lang, zone }), value: saidOf(l, w.letter).title, href: `/${href}/mail/letters/${l.id}` })), ...(list.length > NAMED ? [{ label: '', value: w.more(list.length - NAMED) }] : [])] } }
}

const STEPS = `SELECT l.*, e.text, e.parties, e.source FROM tg_letters l JOIN tg_thread_events e ON e.id = l.event WHERE l.matter = ? AND l.state IN ('here', 'no')`, LINES = `${STEPS} AND l.mine = 0 AND COALESCE(l.quiet, 0) = 0`
/** One that is out bears its words beside its line, or it has none and is not drawn. */
const drawnRow = (r) => { const row = { ...r, parties: read(r.parties, []), source: read(r.source, {}) }; return row.state === 'here' || row.source.was ? row : null }
/** What the letters of one matter need beside their own rows, read once for them all: the hours of ours they answer, the titles of the matters they went to, and where the latest of those that wait for the person may go. `rows` — the oldest first. → (row) => { asked, titles, places } */
async function besideOf(sql, matter, rows) {
  const went = [...new Set(rows.map((r) => (r.state === 'no' ? r.source.to : null)).filter((t) => t && t !== 'none'))], asks = rows.filter((r) => r.state === 'no' && !r.source.to).slice(-ASKED)
  const [hour, named, places] = await Promise.all([hoursOf(sql, matter, rows), went.length ? sql(`SELECT id, title FROM tg_nodes WHERE id IN (${marks(went)})`, went) : [], Promise.all(asks.map((r) => placesFor(sql, r.letter, matter)))])
  const titles = new Map(named.map((n) => [n.id, n.title])), offered = new Map(asks.map((r, i) => [r.letter, places[i]]))
  return (r) => ({ asked: hour(r), titles, places: offered.get(r.letter) ?? [] })
}

/** The line «Отправлено: Узнать цену → pedro@…, basilio@…» of an action → its step: to whom by name, what for under the opened step; null — it names nobody of the action, the line stands as it is. Pure. */
export function sentOf(line, action, lang) {
  const went = new Set(String(line.text ?? '').split(' → ').at(-1).split(', ')), to = (read(action.input, {}).to ?? []).filter((t) => went.has(t.address))
  return to.length ? { text: letterTo(to.map((t) => t.name ?? t.address), lang), task: action.goal || null } : null
}

/**
 * The letters of a matter's history: by the id of its event, what its step says instead of the bare line; null — it is not drawn: a letter this matter wrote, once «Отправлено» of its action says the same.
 * @param {import('./hand.mjs').Sql} sql @param {string} matter @param {{ lang: string, href: string, zone?: string }} at @returns {Promise<Map<string, ReturnType<typeof stepOf> | { text: string, task: string | null } | null>>}
 */
export async function letterSteps(sql, matter, { lang, href, zone }) {
  const [lines, sent, actions] = await Promise.all([sql(`${STEPS} ORDER BY l.at, l.rowid`, [matter]), sql("SELECT id, text, source FROM tg_thread_events WHERE thread = ? AND kind = 'sent'", [matter]), sql("SELECT id, goal, input FROM tg_actions WHERE matter = ? AND tool = 'mail'", [matter])])
  const steps = new Map(), by = new Map(actions.map((a) => [a.id, a])), told = new Set(), rows = lines.map(drawnRow).filter(Boolean)
  for (const e of sent) { const a = by.get(read(e.source, {}).action), step = a && sentOf(e, a, lang); if (step) { steps.set(e.id, step); told.add(a.id) } }
  const beside = rows.length ? await besideOf(sql, matter, rows) : null
  for (const r of rows) steps.set(r.event, r.mine && r.state === 'here' && told.has(r.action) ? null : stepOf(r, { lang, href, zone, ...beside(r) }))
  return steps
}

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
  const beside = await besideOf(sql, chat, rows), cards = rows.map((r) => kept(`letter-${r.letter}`, r.at, cardOf(r, { lang, href, zone, ...beside(r) }), { letter: r.letter }))
  const questions = await Promise.all(asked.map(questionRow).reverse().map(async (q) => kept(`asks-${q.id}`, q.created_at, await askCard(sql, q, { lang, href, zone, now }), { question: q.id })))
  return [...page.messages, ...cards, ...questions].sort((a, b) => (a.metadata?.at ?? 0) - (b.metadata?.at ?? 0))
}

/** What an open talk watches: another word means that a letter came, was read, went out or came back, or that a question about letters was asked, answered, counts more of them or waits for new words («Изменить»). */
export async function lettersAt(sql, chat) {
  const [r] = await sql('SELECT COUNT(event) AS n, MAX(updated_at) AS at FROM tg_letters WHERE matter = ?', [chat])
  const [q] = await sql(`SELECT COUNT(*) AS n, MAX(COALESCE(q.done_at, q.created_at)) AS at, MAX(CASE WHEN q.kind = 'letters' THEN q.text END) AS text, SUM(q.state = 'open' AND q.about LIKE '%"change":true%') AS words FROM tg_questions q WHERE q.matter = ? AND ${CARDED}`, [chat])
  return [r?.at ? `${r.n}.${r.at}` : null, q?.n ? `${q.n}.${q.at}.${String(q.text ?? '').replace(/\D/g, '')}${q.words ? '.words' : ''}` : null].filter(Boolean).join(' ') || null
}
