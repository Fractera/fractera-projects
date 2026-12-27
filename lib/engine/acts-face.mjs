// THE CARDS OF THE ACTS AS A CHAT READS THEM (core step 1024, the drawings Roma agreed to on 27 December 2026). One maker for both chats of the Mini App, the day's and a matter's own: a kept line of the engine
// becomes its cards at every reading — a question about acts with its keys while it waits, thin once it is answered (1016: «big waits, small is done»); what was done with «Вернуть» while that key lives.
// 🔒 A key names its question and its number (`act:<question>:<n>`), both chats press it at one door, `tg/api/ask`. Nothing here is kept: the row says what waits, the covers are read at this very minute.
import { hourOf as stamp, smallCard } from '../chat/small-card.mjs'
import { fileHref } from '../projects/clock.mjs'
import { facesOf } from '../projects/matter-card.mjs'
import { mayUndo } from './acts-hand.mjs'
import { ASIDE, ASIDES, questionRow } from './hand.mjs'

const WORDS = {
  ru: { answered: (at, what) => `Вы ответили ${at}${what ? `: ${what}` : ''}`, gone: 'Осталось без ответа', stop: 'ничего не менять', tomorrow: (label) => label.replace(/^Перенести /, '') },
  en: { answered: (at, what) => `You answered ${at}${what ? `: ${what}` : ''}`, gone: 'Left without an answer', stop: 'change nothing', tomorrow: (label) => label.replace(/^Move /, '') },
}
const wordsOf = (lang) => WORDS[String(lang ?? '').startsWith('ru') ? 'ru' : 'en']
const one = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()
/** The press of a key as the feed carries it. */
export const pressOf = (id, v) => `act:${id}:${v}`

/** What became of a question, in one line: «Вы ответили 10:15: ещё раз», or nobody did. `what` — the answer in words. Pure. */
export const answeredAs = (q, what, { lang, zone, now }) => (q.state === 'answered' ? wordsOf(lang).answered(stamp((q.done_at ?? q.created_at) * 1000, { lang, zone, now: now.getTime() }), what) : wordsOf(lang).gone)
/** A label inside a sentence. */
export const low = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s)
/** A question about acts → its pieces: the big card while it waits, a thin one after. A step of the walk that is behind leaves nothing: what came of it stands under it. Pure. */
export function askPieces(q, { lang, zone, now, plan }) {
  const a = q.about ?? {}, w = wordsOf(lang)
  if (q.state === 'open') {
    const rows = (a.rows ?? []).map((r) => ({ label: r.time ?? '', value: r.title }))
    return [{ form: { strip: 'ask', from: one(a.strip), title: one(a.title ?? q.text), ...(a.sub ? { sub: a.sub } : {}), ...(rows.length ? { rows: [...rows, ...(a.more ? [{ label: '', value: a.more }] : [])] } : {}),
      keys: q.buttons.map(([, label], v) => ({ label, press: pressOf(q.id, v) })), ...(['each', 'shift'].includes(q.kind) ? { pair: true } : {}), ...(a.foot ? { foot: { text: a.foot } } : {}) } }]
  }
  if (q.state === 'answered' && q.kind === 'each') return []
  const label = q.buttons.find(([v]) => v === q.answer)?.[1], what = q.answer === 'stop' ? w.stop : !label ? null : q.answer === 'tomorrow' ? w.tomorrow(label) : /^one:/.test(q.answer) ? label : low(label)
  const title = q.kind === 'day' ? String(a.title ?? q.text).split('\n')[0].replace(/\.$/, '') : ['shift', 'alike'].includes(q.kind) ? a.strip : a.title ?? q.text
  return [{ small: { ...(q.kind === 'shift' && a.whom?.length === 1 ? { matter: a.whom[0].id } : {}), title: one(title), sign: '🗓', line: answeredAs(q, what, { lang, zone, now }), ...(q.kind === 'day' ? { href: plan(a.day) } : {}) } }]
}

/** The pieces of an answer as the chat tool takes them. `key` — the press of «Вернуть», null once it is over. Pure. */
export function drawn(pieces, { faces, to, plan, press = null }) {
  return pieces.flatMap((x) => {
    if (x.line) return [{ text: x.line }]
    if (x.small) {
      const s = x.small, face = faces[s.matter] ?? {}, act = s.key && press ? { label: s.key, press } : null
      return s.matters && !s.matters.length ? [] : [{ small: { ...smallCard({ title: s.title, line: s.line, picture: s.sign && !face.title ? null : face.picture ?? null, sign: face.sign ?? s.sign ?? null, href: s.href ?? (s.matter ? to(s.matter) : null) }), ...(act ? { act } : {}) } }]
    }
    if (!x.form) return []
    const { do: _, day, key, plan: label, rows = [], foot, ...f } = x.form, act = key && press ? { label: key, press } : label ? { label, href: plan(day) } : null
    // whatever it was about is erased: an empty card says nothing
    if (typeof foot !== 'string') return [{ form: x.form }]
    return !rows.length && !f.title ? [] : [{ form: { ...f, ...(rows.length ? { rows: rows.map((r) => ({ label: r.time ?? '', value: r.title, ...(r.aside ? { aside: r.aside } : {}), ...(r.done ? { done: true } : {}) })) } : {}), ...(foot || act ? { foot: { text: foot, ...(act ? { act } : {}) } } : {}) } }]
  })
}
const idsIn = (pieces) => pieces.flatMap((x) => [x.small?.matter, ...(x.small?.matters ?? []), ...(x.form?.rows ?? []).map((r) => r.matter)]).filter(Boolean)

/**
 * The questions about acts and the answers among these messages. @param {import('./hand.mjs').Sql} sql @param {any[]} messages
 * @returns {Promise<{ rows: Map<string, any>, says: (matter: string) => { do: string, on?: string | null } | null }>} `says` — what a card in this talk that still holds says of a matter: a second card of it is not needed
 */
export async function actsAmong(sql, messages) {
  const ids = [...new Set(messages.map((m) => m.metadata?.ask).filter(Boolean))], rows = new Map()
  for (let i = 0; i < ids.length; i += 300) { const part = ids.slice(i, i + 300); for (const q of await sql(`SELECT * FROM tg_questions WHERE kind IN ('acted', ${ASIDES}) AND id IN (${part.map(() => '?').join(', ')})`, part)) rows.set(q.id, questionRow(q)) }
  const said = new Map()
  for (const m of messages) {
    const q = rows.get(m.metadata?.ask)
    if (q?.kind === 'acted' && q.state !== 'answered') for (const x of q.about?.view ?? []) { const c = x.small ?? x.form; if (['close', 'move'].includes(c?.do)) for (const r of x.form ? x.form.rows : [c.matter, ...(c.matters ?? [])].filter(Boolean).map((matter) => ({ matter, on: c.on }))) if (r.matter) said.set(r.matter, { do: c.do, on: r.on ?? null }) }
  }
  return { rows, says: (matter) => said.get(matter) ?? null }
}

/**
 * A talk with its acts as cards: one kept line may be several messages, the first keeps its id. The rest of the talk is given back as it is.
 * @param {import('./hand.mjs').Sql} sql @param {any[]} messages @param {{ dir: string, lang: string, href: string, zone?: string, now?: Date, chat?: string | null, among?: any }} at `href` — the language of the links, `chat` — the matter whose own talk it is: its cards lead nowhere else
 */
export async function drawActs(sql, messages, { dir, lang, href, zone, now = new Date(), chat = null, among = null }) {
  const { rows } = among ?? await actsAmong(sql, messages), plan = (day) => `/${href}/tg/plan${day ? `?day=${day}` : ''}`, cards = new Map()
  for (const m of messages) {
    const q = rows.get(m.metadata?.ask), kept = m.parts?.find((p) => p.type === 'data-acts-view')?.data?.view
    if (q && ASIDE.has(q.kind)) cards.set(m.id, { pieces: askPieces(q, { lang, zone, now, plan }) }); else if (q?.about?.view) cards.set(m.id, { pieces: q.about.view, press: mayUndo(q, now) ? pressOf(q.id, 0) : null }); else if (kept) cards.set(m.id, { pieces: kept })
  }
  if (!cards.size) return messages
  const ids = [...new Set([...cards.values()].flatMap((c) => idsIn(c.pieces)))], files = ids.length ? await sql(`SELECT * FROM tg_nodes WHERE kind = 'file' AND id IN (${ids.map(() => '?').join(', ')})`, ids) : []
  const faces = await facesOf(sql, files, { root: dir, href }), way = new Map(files.map((f) => [f.id, fileHref(f, href)])), to = (id) => (id === chat ? null : way.get(id) ?? null)
  return messages.flatMap((m) => {
    const c = cards.get(m.id)
    if (!c) return [m]
    return drawn(c.pieces, { faces, to, plan, press: c.press ?? null }).map(({ text, ...card }, i) => ({ ...m, id: i ? `${m.id}~${i}` : m.id, parts: [{ type: 'text', text: text ?? card.small?.title ?? card.form?.title ?? card.form?.from ?? '' }], metadata: { ...m.metadata, ...card } }))
  })
}

/** Is something about acts on its way into this matter's own chat, and which line of theirs is its last: the open screen looks for both, for no run of the secretary tells of them. → { busy, since, last } */
export async function actsAt(sql, chat) {
  const here = `%"where":{"matter":${JSON.stringify(chat)}%`
  const [f] = await sql("SELECT at FROM tg_facts WHERE state = 'new' AND deeds IS NULL AND data LIKE ? ORDER BY at LIMIT 1", [here]), [q] = f ? [] : await sql(`SELECT created_at AS at FROM tg_questions WHERE live = 1 AND shown = 0 AND state IN ('open', 'news') AND kind IN ('acted', ${ASIDES}) AND about LIKE ? LIMIT 1`, [here])
  const [last] = await sql("SELECT id FROM chat_messages WHERE chat_id = ? AND (id LIKE 'ask-%' OR id LIKE 'plain-%' OR id LIKE 'took-%') ORDER BY at DESC, rowid DESC LIMIT 1", [chat]), on = f ?? q
  return { busy: Boolean(on), since: on ? Number(on.at) * 1000 : null, last: last?.id ?? null }
}
