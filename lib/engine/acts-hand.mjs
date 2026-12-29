// THE ACTS OF THE PERSON'S WORDS — THE DOING SIDE (core step 1024; Roma, 2026-12-27, Telegram 5164: «сегодня все дела отменяются … или все вместе просто перенести на завтра»): matters are closed, moved, shown and
// taken back inside the hand, by one fact, whichever matter they were said in. What was heard is `soundActs` (`think.mjs`), the list it was heard with — `acts-read.mjs`.
// 🔒 Every act writes THE IMAGE of what it changed, a matter each (a row `acted` of `tg_questions`, one a matter, bound by `about.act`): what stood before and what the act left behind. «Вернуть» compares the second
// with what stands now and lays the first; whatever was changed since is left alone and said. The key lives a day, by words thirty days, then the image goes and the row stays.
// 🔒 A record of an act never begins with «Выполнено»: that word ends an entry of the calendar for good (`events.mjs` saidDone, `day.mjs` closed), and «Вернуть» would be undone.
// 🔒 Whatever needs a question first throws `Unsaid`: nothing at all is done of these words, not even half of them. `ask` — which question it is (`acts-ask.mjs`): it keeps all of them, and its answer does the whole.
import { catalogOf, entryOf, passed } from '../cron/pen.mjs'
import { isOff, occursOn, ymd } from '../cron/occurs.mjs'
import { dateOf, dayWords } from '../day-words.mjs'
import { usualOf } from '../day/kinds.mjs'
import { defaultAt, isCheck, MODES, planCheck, switchOff } from '../projects/clock.mjs'
import { offPlaces, stateIs } from '../projects/next.mjs'
import { newId, nodeOf } from '../projects/threads.mjs'
import { ASSUMED_MINUTES } from '../projects/where.mjs'
import { AT_WORK, drafts, settleActions } from './actions.mjs'
import { dayIn, dayTo, keptLine, onward, roundIn, walkAt } from './acts-ask.mjs'
import { closedAt, hourOf, ownOf, REMEMBERED } from './acts-read.mjs'
import { dayTitle, listView, ROWS, viewOf, viewWords } from './acts-view.mjs'
import { cardsOn, dayOfEvent } from './day-of.mjs'
import { mattersNamed } from './erase.mjs'
import { eventById, lastLead, lead, leadOf, LIVE, MIND, takeIn } from './events.mjs'
import { settleForks } from './forks.mjs'
import { placeKey, questionRow, tell } from './hand.mjs'
import { over } from './moves.mjs'
import { occasionOf } from './order.mjs'
import { endQuestion, heldBy, hold, settleQuestions, wordsOf } from './questions.mjs'

/** These words need a question first, or mean nothing here: they go their usual way. */
export class Unsaid extends Error { constructor(why, ask = null) { super(why); this.ask = ask } }
/** Hours that are taken on the new day: the node's engine is asked for free ones outside the hand, then the words are decided anew. */
export class Taken extends Error { constructor(needs) { super('an hour is taken'); this.needs = needs } }
/** So long the key «Вернуть» may be pressed, seconds. */
export const KEY_FOR = 86_400
const CLOSED = new Set(['done', 'cancelled'])
const DROPPED = 'its matter was closed by words'
const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t }
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)))
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
const hm = (at) => { const d = new Date(at * 1000); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
const once = (s) => (s?.repeat ?? 'once') === 'once'
/** Their own words inside a sentence of ours: its full stop is ours. */
const bare = (s) => String(s).replace(/[.\s]+$/, '')

const WORDS = {
  ru: {
    back: 'Вернуть', all: 'Вернуть всё', undo: 'Отменить', closedBy: 'Закрыто словами', offBy: 'Отменено словами', movedBy: 'Перенесено словами', backBy: 'Снова открыто словами', undoneBy: 'Возвращено словами', at: (d, t) => (t ? `${d} в ${t}` : d), free: 'время не выбрано',
    closed: (t, h, why) => `«${t}»: закрыто в ${h}${why ? ` · ${why}` : ''}`, only: (t, why) => `«${t}»: закрыто только на сегодня, дело продолжается${why ? ` · ${why}` : ''}`, onlyOn: (t, d, why) => `«${t}»: закрыто только то, что ${d}, дело продолжается${why ? ` · ${why}` : ''}`, many: (l, why) => `Закрыто: ${l}${why ? ` · ${why}` : ''}`,
    already: (t, at, why) => `Дело «${t}» уже закрыто${at ? `, ${at}` : ''}${why ? `: ${bare(why)}` : ''}.`, over: (t) => `Пункта «${t}» уже нет в плане.`, moved: (t, to, was) => `«${t}»: ${to}${was ? `, было ${was}` : ''}`, movedAll: (d) => `Перенесено на ${d}`,
    left: (l, n) => `Не трогал ${l}: ${n === 1 ? 'у него нет дня' : 'у них нет дня'}.`, late: (l) => `Не трогал ${l}: в этот день там ничего нет.`, stays: (t, when) => `Дело «${t}» и так стоит ${when ?? 'без времени'}.`, skipped: (t, d) => `Дело «${t}» уже закрыто на ${d}, дальше оно продолжается.`,
    taken: (at, d, by, t, to) => `В ${at} ${d} уже стоит «${by}», поэтому «${t}» в ${to}`, full: (at, d, by, t) => `В ${at} ${d} уже стоит «${by}», свободного часа дальше нет: «${t}» оставил в ${at}`, nothing: (d) => `${d}: дел нет`,
    again: (t, when) => `«${t}»: снова открыто${when ? `, ${when}` : ''}`, laid: (t, when) => `«${t}»: вернул как было${when ? `, ${when}` : ''}`, open: (t) => `Дело «${t}» и так открыто.`, returned: (at) => `Это я уже вернул, ${at}.`, behind: (t) => `«${t}»: прежний час уже прошёл`, changed: (t) => `«${t}» с тех пор изменилось, не трогал`, halted: (t) => `Остановленное заново не начинаю: ${t}`, whole: (a, b) => `Вернул ${a} из ${b}`,
    takenShort: (at, d, by) => `В ${at} ${d} уже стоит ${by}`, since: { shut: (t) => `«${t}» вы уже закрыли`, moved: (t, d) => `«${t}» вы уже перенесли на ${d}`, other: (t) => `«${t}» вы уже изменили` },
    none: (t) => `Не нашёл дела «${t}».`, tail: (a, b) => `Закрыто ${a}, осталось ${b}`, more: (n) => `и ещё ${n}`,
  },
  en: {
    back: 'Take back', all: 'Take all back', undo: 'Undo', closedBy: 'Closed by words', offBy: 'Called off by words', movedBy: 'Moved by words', backBy: 'Open again by words', undoneBy: 'Taken back by words', at: (d, t) => (t ? `${d} at ${t}` : d), free: 'no hour yet',
    closed: (t, h, why) => `«${t}»: closed at ${h}${why ? ` · ${why}` : ''}`, only: (t, why) => `«${t}»: closed for today only, the matter goes on${why ? ` · ${why}` : ''}`, onlyOn: (t, d, why) => `«${t}»: closed only what is ${d}, the matter goes on${why ? ` · ${why}` : ''}`, many: (l, why) => `Closed: ${l}${why ? ` · ${why}` : ''}`,
    already: (t, at, why) => `The matter «${t}» is closed already${at ? `, ${at}` : ''}${why ? `: ${bare(why)}` : ''}.`, over: (t) => `«${t}» is no more in the plan.`, moved: (t, to, was) => `«${t}»: ${to}${was ? `, was ${was}` : ''}`, movedAll: (d) => `Moved to ${d}`,
    left: (l, n) => `Left alone ${l}: ${n === 1 ? 'it has no day' : 'they have no day'}.`, late: (l) => `Left alone ${l}: nothing there is of that day.`, stays: (t, when) => `The matter «${t}» stands ${when ?? 'with no hour'} already.`, skipped: (t, d) => `The matter «${t}» is closed for ${d} already and goes on after it.`,
    taken: (at, d, by, t, to) => `«${by}» stands at ${at} ${d}, so «${t}» is at ${to}`, full: (at, d, by, t) => `«${by}» stands at ${at} ${d} and no hour after it is free: «${t}» stays at ${at}`, nothing: (d) => `${d}: no matters`,
    again: (t, when) => `«${t}»: open again${when ? `, ${when}` : ''}`, laid: (t, when) => `«${t}»: as it was${when ? `, ${when}` : ''}`, open: (t) => `The matter «${t}» is open as it is.`, returned: (at) => `I took that back already, ${at}.`, behind: (t) => `«${t}»: its hour is over by now`, changed: (t) => `«${t}» was changed since, I left it alone`, halted: (t) => `What was stopped does not begin again: ${t}`, whole: (a, b) => `Took back ${a} of ${b}`,
    takenShort: (at, d, by) => `${by} stands at ${at} ${d}`, since: { shut: (t) => `You closed «${t}» already`, moved: (t, d) => `You moved «${t}» to ${d} already`, other: (t) => `You changed «${t}» already` },
    none: (t) => `I found no matter «${t}».`, tail: (a, b) => `Closed ${a}, left ${b}`, more: (n) => `and ${n} more`,
  },
}
/** How the record of an act names it, in every language: such lines hold the person's own words, and with them names of other matters. */
export const RECORDS = [...new Set(Object.values(WORDS).flatMap((w) => [w.closedBy, w.offBy, w.movedBy, w.backBy, w.undoneBy]).map((t) => `${t}: `))]
export const actWords = (lang) => WORDS[String(lang ?? '').split('-')[0]] ?? WORDS.en
const up = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)
const quoted = (list) => list.map((t) => `«${t}»`).join(', ')

// ── the image ──
const KEPT = ['state', 'ended_at', 'next', 'entry', 'day', 'mode', 'words', 'minutes', 'wait', 'what', 'title', 'lead']
/** Everything of a matter an act may touch, as it stands at this point of the fact. */
async function shotOf(h, file) {
  const over_ = (table, r) => ({ ...r, ...h.saidOf(table, r.id) }), rows = {}, near = {}, facts = {}
  for (const r of (await h.sql("SELECT id, status, kind, entry FROM tg_thread_events WHERE thread = ? AND id IN (SELECT id FROM tg_events WHERE matter = ?)", [file.id, file.id])).map((r) => over_('records', r))) rows[r.id] = { status: r.status, kind: r.kind, entry: r.entry ?? null }
  for (const r of (await h.sql("SELECT id, state FROM tg_place_reminders WHERE thread = ?", [file.id])).map((r) => over_('near', r))) near[r.id] = r.state
  for (const r of (await h.sql("SELECT id, state FROM tg_facts WHERE matter = ? AND state = 'new' AND deeds IS NULL", [file.id])).map((r) => over_('facts', r))) facts[r.id] = r.state
  return clone({
    node: { state: file.state, next_step: file.next_step ?? null, next_entry: file.next_entry ?? null }, rows, near, facts,
    events: Object.fromEntries((await h.events(file.id)).map((e) => [e.id, Object.fromEntries(KEPT.map((k) => [k, e[k] ?? null]))])),
    entries: Object.fromEntries(h.plan.schedules.filter((s) => s.thread === file.id).map((s) => [s.id, s])),
    actions: Object.fromEntries((await h.actions(file.id)).map((a) => [a.id, a.state])), forks: Object.fromEntries((await h.forks(file.id)).map((f) => [f.id, { state: f.state, chosen: f.chosen ?? null, why: f.why ?? null }])),
  })
}
const NOW = (e) => ({ state: e.state, entry: e.entry, day: e.day })
/** What changed between two shots, or null: `was` — what stood before, `now` — what the act left behind. */
function imageOf(h, was, is) {
  const moved = (k) => Object.keys({ ...was[k], ...is[k] }).filter((id) => !same(was[k][id], is[k][id]))
  // an event whose hour alone moved stands here too: whether it is still theirs to take back is read from it
  const hours = new Set(moved('entries')), touched = [...new Set([...moved('events'), ...Object.keys(is.events).filter((id) => hours.has(is.events[id].entry))])]
  const im = {
    v: 1, at: h.now.getTime(), node: same(was.node, is.node) ? null : { was: was.node, now: is.node },
    events: touched.map((id) => ({ id, was: was.events[id] ?? null, now: NOW(is.events[id]) })), rows: moved('rows').filter((id) => was.rows[id]).map((id) => ({ id, was: was.rows[id] })),
    entries: moved('entries').filter((id) => was.entries[id]).map((id) => ({ id, was: was.entries[id], now: is.entries[id] ?? null })), made: moved('entries').filter((id) => !was.entries[id]).map((id) => ({ id, start: is.entries[id].start, time: is.entries[id].time })),
    near: moved('near').filter((id) => was.near[id] === 'armed'), facts: Object.keys(was.facts).filter((id) => is.facts[id] !== 'new'), actions: moved('actions').filter((id) => was.actions[id]).map((id) => ({ id, was: was.actions[id], now: is.actions[id] })),
    forks: moved('forks').filter((id) => was.forks[id]).map((id) => ({ id, was: was.forks[id], now: is.forks[id] })),
  }
  return im.node || ['events', 'rows', 'entries', 'made', 'near', 'actions', 'forks'].some((k) => im[k].length) ? im : null
}

/** The hour of an entry as a person sees it; a change of anything else (the road counted by the minute) is no change of theirs. */
const seen = (s) => s && [s.start, s.time, s.enabled !== false, s.repeat ?? 'once', s.skip ?? null]
/** Its minute went by since the act of that hour: laid back, it rings no more. */
const wentBy = (s, at, now) => once(s) && s.enabled !== false && passed(s, now) && !passed(s, new Date(at))
const live = (a, b) => a === b || (LIVE.has(a) && LIVE.has(b))
/** The images of one matter, act after act, as one: what stood before the first of them, what the last one left behind. Pure. */
export function oneImage(list) {
  const both = (k) => { const m = new Map(); for (const im of list) for (const x of im[k]) m.set(x.id, m.has(x.id) ? { ...m.get(x.id), now: x.now } : x); return [...m.values()] }, all = (k) => [...new Set(list.flatMap((im) => im[k]))]
  const entries = new Map(), made = new Map(), nodes = list.map((im) => im.node).filter(Boolean)
  for (const im of list) {
    // an hour that one of them made is the next one's to move or to take away; one that stood before them all is laid as it was
    for (const x of im.entries) if (!made.has(x.id)) entries.set(x.id, entries.has(x.id) ? { ...entries.get(x.id), now: x.now } : { at: im.at, ...x }); else if (x.now) made.set(x.id, { id: x.id, start: x.now.start, time: x.now.time }); else made.delete(x.id)
    for (const x of im.made) if (entries.has(x.id)) entries.set(x.id, { ...entries.get(x.id), now: x }); else made.set(x.id, x)
  }
  return { v: 1, at: list[0].at, node: nodes.length ? { was: nodes[0].was, now: nodes.at(-1).now } : null, events: both('events'), rows: both('rows'), entries: [...entries.values()], made: [...made.values()], near: all('near'), facts: all('facts'), actions: both('actions'), forks: both('forks') }
}
/** Does the matter stand as before them all the same: it was taken back step by step. An hour that is behind by now is no difference. Pure. */
export function asWas(im, now) {
  const behind = (id) => { const x = im.entries.find((y) => y.id === id); return Boolean(x) && wentBy(x.was, x.at ?? im.at, now) }
  return (!im.node || CLOSED.has(im.node.was.state) === CLOSED.has(im.node.now.state)) && im.entries.every((x) => x.was.ask || behind(x.id) || same(seen(x.was), seen(x.now)))
    && im.events.every((x) => (!x.was ? !LIVE.has(x.now.state) : live(x.was.state, x.now.state) && (behind(x.was.entry) ? !x.now.entry : same(x.was.entry, x.now.entry) && same(x.was.day, x.now.day))))
}
/** The image is laid again. → what stands of it: { back, behind, changed, halted } — titles, `late` — the first hour that is behind */
async function layBack(h, file, im) {
  const out = { back: false, behind: [], changed: [], halted: [], late: null }, events = await h.events(file.id), today = ymd(h.now), was = (id) => im.entries.find((x) => x.id === id)
  const made = new Set(im.made.map((m) => m.id)), touched = (s, x) => (x.now ? !same(seen(s), seen(x.now)) : Boolean(s))
  // what they did since then is theirs: an event with another hour, day or end, and its entry with it
  const mine = (x, e) => {
    const s = entryOf(h.plan, e.entry), m = im.made.find((y) => y.id === e.entry), w = was(e.entry)
    return live(e.state, x.now.state) && same(e.entry, x.now.entry) && same(e.day, x.now.day) && !(m && (!s || s.start !== m.start || s.time !== m.time || s.enabled === false)) && !(w && touched(s, w))
  }
  const theirs = im.events.filter((x) => { const e = eventById(events, x.id); return e && !mine(x, e) }), kept = new Set(theirs.flatMap((x) => [x.was?.entry, eventById(events, x.id).entry, x.now.entry]).filter(Boolean))
  out.changed = theirs.map((x) => eventById(events, x.id).title)
  // a question that grew out of the act goes with it; `hold` asks anew what is still to be asked
  for (const q of await h.questions(file.id)) if (q.kind !== 'erase' && (made.has(q.entry) || im.events.some((x) => x.id === q.about?.event && !theirs.includes(x)))) endQuestion(h, file, q, 'gone')
  h.plan.schedules = h.plan.schedules.filter((s) => !(made.has(s.id) && !kept.has(s.id)))
  const late = new Set()
  for (const x of im.entries) {
    if (kept.has(x.id) || touched(entryOf(h.plan, x.id), x)) continue
    const { ask, message, ...bare } = x.was, back = ask ? bare : clone(x.was), at = h.plan.schedules.findIndex((s) => s.id === x.id)
    if (ask && im.node?.was.next_entry !== x.id) continue // the hour of a question that is over
    if (wentBy(back, x.at ?? im.at, h.now)) { back.enabled = false; late.add(x.id) } // its minute went by meanwhile
    if (at >= 0) h.plan.schedules[at] = back; else h.plan.schedules.push(back)
  }
  for (const x of im.events) {
    const e = eventById(events, x.id)
    if (!e || theirs.includes(x)) continue
    if (!x.was) { if (LIVE.has(e.state)) await over(h, file, e, 'cancelled'); continue }
    const lost = late.has(x.was.entry)
    if (lost) { out.behind.push(x.was.title); out.late ??= was(x.was.entry)?.was.time ?? null }
    h.eventIs(e, { ...x.was, ...(lost ? { entry: null, state: 'open', day: x.was.day >= today ? x.was.day : null } : {}) })
    const row = im.rows.find((r) => r.id === x.id)
    const line = { ...(row?.was ?? {}), ...(lost && !x.was.lead ? { entry: null } : {}) }
    if (Object.keys(line).length) await h.mark(file, x.id, line)
    out.back = true
  }
  if (im.node && file.state === im.node.now.state) {
    const n = im.node.was, opened = CLOSED.has(file.state) && !CLOSED.has(n.state)
    const next = same(file.next_entry, im.node.now.next_entry) || !entryOf(h.plan, file.next_entry) ? { next_entry: late.has(n.next_entry) || !entryOf(h.plan, n.next_entry) ? null : n.next_entry } : {}
    // the leading event stays theirs when they gave it another hour
    if (opened || !theirs.some((x) => eventById(events, x.id).lead)) h.matterIs(file, { state: n.state === 'waiting' && n.next_entry && next.next_entry === null ? 'open' : n.state, next_step: n.next_step, ...next })
    out.back = true
  }
  const day = h.now.getTime() - im.at < KEY_FOR * 1000
  for (const r of im.near.length ? await h.sql(`SELECT id FROM tg_place_reminders WHERE state = 'off' AND id IN (${im.near.map(() => '?').join(', ')})`, im.near) : []) { h.alsoIs('near', r.id, { state: 'armed', off_why: null, updated_at: h.at }); out.back = true }
  // words that were on their way are thought over after all, while they are fresh
  if (day && im.facts.length) for (const f of await h.sql(`SELECT id FROM tg_facts WHERE state = 'done' AND why = ? AND id IN (${im.facts.map(() => '?').join(', ')})`, [DROPPED, ...im.facts])) h.alsoIs('facts', f.id, { state: 'new', why: null, lease: null })
  for (const f of await h.forks(file.id)) { const x = im.forks.find((y) => y.id === f.id); if (x && same({ state: f.state, chosen: f.chosen, why: f.why }, x.now)) h.forkIs(f, x.was) }
  for (const a of await h.actions(file.id)) {
    const x = im.actions.find((y) => y.id === a.id), e = eventById(events, a.event)
    if (!x) continue
    if (AT_WORK.has(x.was)) out.halted.push(a.goal) // what went out or ran outside is not begun again
    else if (a.state === x.now && (!e || LIVE.has(e.state))) h.actionIs(a, { state: x.was, ended_at: null })
  }
  if (!CLOSED.has(file.state)) h.unsettle(file.id, im.at) // its cards are whole again and are not made thin anew
  return out
}

// ── the acts ──
/** What «верни всё» takes back together: a walk with everything that was done while it stood, or one act; whatever was taken back of it stays its part. Null — a return of several of them at once. Pure. */
const roundOf = (q) => q.about.round ?? (q.about.again ? null : q.about.act)
/** The matter closes, as by its own key; what was on its way in it ends. */
async function closeIn(h, file, { came, text, except }) {
  for (const f of await h.sql("SELECT id FROM tg_facts WHERE matter = ? AND state = 'new' AND deeds IS NULL AND id != ?", [file.id, except])) h.alsoIs('facts', f.id, { state: 'done', why: DROPPED })
  switchOff(h.plan, { thread: file.id, now: h.now })
  const state = came === false ? 'cancelled' : 'done'
  await stateIs(h, file, state, text)
  await offPlaces(h, file, { why: state })
}
/** Open again when no image is left: what led it goes on without its old hour, and the matter holds its check, as `state <id> open` does. */
async function openIn(h, file, text) {
  await stateIs(h, file, 'open', text)
  const events = await h.events(file.id), last = leadOf(events) ? null : lastLead(events, file.next_step), own = entryOf(h.plan, file.next_entry)
  if (last) h.eventIs(last, { state: 'open', ended_at: null, entry: null })
  if (!own || own.enabled === false || passed(own, h.now)) await lead(h, file, { step: file.next_step, entry: planCheck(h.plan, file, { at: defaultAt(h.now) }, { events: catalogOf(h.dir), now: h.now }).entry })
}
/** Its entry on the calendar, passed or not: what an hour is moved from. */
export const hourWas = (h, e) => { const s = entryOf(h.plan, e.entry); return s && !isCheck(s) && !s.timeless ? s : null }
/** When an event is, in words: «завтра в 14:00». */
export const whenIs = (h, e, lang, w = actWords(lang)) => { const today = ymd(h.now), s = hourOf(h.plan, e), day = dayOfEvent(h.plan, e, today); return s && !s.timeless ? w.at(dayWords(day, today, lang), s.time) : day ? `${dayWords(day, today, lang)}, ${w.free}` : null }
/** The day of a repeating event is not kept that once: its other days go on. */
function skipDay(s, day, today) { s.skip = [...new Set([...(s.skip ?? []).filter((d) => d >= today), day])].sort() }
const minOf = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)), clockAt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
/** What stands on the calendar over these minutes of that day, the earliest: { from, to, name } or null. */
function standsAt(plan, day, from, minutes, except) {
  const at = dateOf(day), list = plan.schedules.filter((s) => s.thread && s.id !== except && !s.ask && !s.timeless && !isCheck(s) && !isOff(plan, { enabled: true, ...s }) && occursOn(s, at)).map((s) => ({ from: minOf(s.time), to: minOf(s.time) + (s.minutes ?? usualOf(s.what) ?? ASSUMED_MINUTES), name: s.name }))
  return list.filter((x) => x.from < from + minutes && x.to > from).sort((a, b) => a.from - b.from)[0] ?? null
}
/** The event that leads a matter now, or null. */
const nextOf = async (h, file) => { const now = `${ymd(h.now)}`, list = (await h.events(file.id)).filter((e) => LIVE.has(e.state) && !MIND.has(e.what)).map((e) => ({ e, s: hourOf(h.plan, e) })); return ownOf(file, list.map((x) => x.e)) ?? list.filter((x) => x.s && dayOfEvent(h.plan, x.e, now) >= now).sort((a, b) => (`${a.s.start} ${a.s.time}` < `${b.s.start} ${b.s.time}` ? -1 : 1))[0]?.e ?? null }
const nextWhen = async (h, file, lang, w) => { const top = await nextOf(h, file); return top ? whenIs(h, top, lang, w) : null }

/**
 * What the words order is done. Inside the hand; throws `Unsaid` or `Taken` — nothing is done and nothing kept. → { road: 'acts', did: [{ do, matters }], text, view, say? } `say` — nothing changed: the words are only said.
 * @param {any} h @param {{ id: string, data: any, matter: string }} f @param {{ acts: any[], refs: Record<string, { matter: string, event?: string }>, rest?: string, unsure?: true }} plan
 * @param {{ lang: string, write: Function, on?: string | null, person?: string | null, rows?: Map<string, any> | null }} q `write` — how an event gets its hour (`loop.mjs` writeEvent), `on` — a day ahead whose chat they write in, `person` — whose words, `rows` — the images a key lays back, by their matters,
 *   `hours` — the free hours that were found already (`acts-ask.mjs` actOrAsk), null — not asked for yet; `byKey` — a key under a question: whatever came of it is said by a row of its own; `walk` — the walk through the day this act is a step of
 */
export async function actsIn(h, f, plan, { lang, write, on = null, person = null, rows: keyed = null, hours = null, byKey = false, walk = null }) {
  const w = actWords(lang), today = ymd(h.now), touched = new Map(), lines = [], notes = [], did = [], names = { closed: [], moved: [] }, needs = [], gone = [], shut_ = [], cards = [], leftOver = [], rounds = new Set(), ask = (a, q) => new Unsaid(`a question first: ${q.kind}`, { act: plan.acts.indexOf(a), ...q })
  // the text of the answer and its cards grow side by side: `acts-view.mjs` lays the cards out
  const put = (text, card = { line: text }) => { lines.push(text); if (card) cards.push(card) }, note = (text, more = {}) => notes.push({ text, ...more }), closedAs = (x) => { shut_.push(x); return null }
  const several = plan.unsure ? plan.acts.find((a) => a.do !== 'show' && a.which.length > 1 && !a.whom) : null
  if (several) throw ask(several, { kind: 'alike', whom: several.which.map((n) => plan.refs[n]).filter(Boolean).map((r) => ({ id: r.matter, ...(r.event ? { event: r.event } : {}) })) })
  const touch = async (id) => {
    if (!touched.has(id)) {
      const file = await h.file(id)
      if (!file) return null
      await takeIn(h, [file])
      touched.set(id, { file, was: await shotOf(h, file) })
    }
    return touched.get(id).file
  }
  const textOf = (head, a) => `${head}: ${a.why ?? `«${clip(f.data.text, 200)}»`}`
  /** The page of a day as it stands: whose cards are on it, and which of its matters have an event of that very day. */
  const pageOf = async (day) => {
    const page = await cardsOn(h.sql, h.plan, { day, today }), files = (await h.sql("SELECT * FROM tg_nodes WHERE kind = 'file' AND state NOT IN ('done', 'cancelled') AND id IN (SELECT matter FROM tg_events WHERE state IN ('open', 'now'))", [])).map(nodeOf)
    await h.load(files)
    const of = []
    for (const { id } of files) { const file = await h.file(id); if (!CLOSED.has(file.state) && (await dayEvents(file, day)).length) of.push(id) }
    return { page, of }
  }
  const dayEvents = async (file, day) => (await h.events(file.id)).filter((e) => LIVE.has(e.state) && !MIND.has(e.what) && dayOfEvent(h.plan, e, day) === day)
  /** Whom an act is about → [{ id, event }]; `every` — the matters with an event OF that day, the rest of its page is named and left. */
  const whomOf = async (a) => {
    if (a.whom && !a.every) return clone(a.whom) // a question was answered: these very ones
    if (a.every) {
      const day = a.of_day ?? on ?? today, { page, of } = await pageOf(day), but = a.but.map((n) => plan.refs[n]).filter(Boolean), out = new Set(but.filter((r) => !r.event).map((r) => r.matter)), left = []
      for (const c of page) if (!of.includes(c.id) && !out.has(c.id)) { const file = await h.file(c.id); if (file && !CLOSED.has(file.state)) left.push({ title: file.title, dayless: !(await h.events(c.id)).some((e) => LIVE.has(e.state) && !MIND.has(e.what) && dayOfEvent(h.plan, e, today)) }) }
      for (const [k, list] of [['left', left.filter((x) => x.dayless)], ['late', left.filter((x) => !x.dayless)]]) if (list.length) note(w[k](quoted(list.map((x) => x.title)), list.length))
      if (!of.length) put(w.nothing(up(dayWords(day, today, lang))))
      return of.filter((id) => !out.has(id) && (!a.whom || a.whom.some((x) => x.id === id))).map((id) => ({ id, day, but: but.filter((r) => r.event && r.matter === id).map((r) => r.event) }))
    }
    if (a.which.length) return a.which.map((n) => plan.refs[n]).filter(Boolean).map((r) => ({ id: r.matter, event: r.event ?? null }))
    if (!a.name) return []
    // of one name: what is open is closed and moved, what is closed is brought back
    const found = await mattersNamed(h.sql, a.name), fit = found.filter((n) => CLOSED.has(n.state) === (a.do === 'back')), one = fit.length ? fit : found
    if (fit.length > 1 && a.do !== 'show') throw ask(a, { kind: 'alike', whom: fit.map((n) => ({ id: n.id })) })
    if (!one.length) { lines.push(w.none(clip(a.name, 60))); await show(on ?? today, { name: clip(a.name, 60), do: a.do }) }
    return one.map((n) => ({ id: n.id, event: null }))
  }

  /** Is the hour of these events still ahead: of the one the matter is about, else of any of them. No hour — a day after this one. `on_` — the day that is closed: what repeats has an hour on each. */
  const isAhead = (file, list, on_) => {
    const live = list.filter((e) => LIVE.has(e.state) && !MIND.has(e.what)), main = ownOf(file, live) ?? occasionOf(live), of = (e) => { const s = hourOf(h.plan, e), day = dayOfEvent(h.plan, e, on_ ?? today); return Boolean(day) && (s && !s.timeless ? !passed({ repeat: 'once', start: day, time: s.time }, h.now) : day > today) }
    return main ? of(main) : live.some(of)
  }
  /** 🔒 Whoever was called waits when it did not take place, and when not a word was said of that while its hour is still ahead. */
  const awaited = (a, file, list, on_ = null) => a.came === false || (a.came !== true && isAhead(file, list, on_))

  async function close(a) {
    let n = 0
    for (const x of await whomOf(a)) {
      const file = await touch(x.id)
      if (!file) continue
      if (CLOSED.has(file.state)) { put(await alreadyLine(file)); continue }
      const events = await h.events(file.id), state = a.came === false ? 'cancelled' : 'done'
      if (x.event) {
        const e = eventById(events, x.event)
        if (!e || !LIVE.has(e.state)) { put(w.over(e?.title ?? file.title)); continue }
        if (!once(entryOf(h.plan, e.entry))) { if (await skipIn(file, [e], x.day ?? null, a)) n += 1; continue }
        gone.push({ id: file.id, event: e.id, title: e.title, do: 'close', waits: awaited(a, file, [e]), why: a.why })
        await over(h, file, e, state)
        await h.record(file, { kind: 'decided', text: `${e.title}. ${textOf(a.came === false ? w.offBy : w.closedBy, a)}` })
        put(w.closed(e.title, hm(h.at), a.why), closedAs({ matter: file.id, title: e.title, why: a.why })); n += 1
        continue
      }
      // what repeats is closed for its day alone, this one or its next; the matter goes on
      const looks = a.of_day ?? on ?? today, repeats = x.day ? [] : events.filter((e) => LIVE.has(e.state) && !once(entryOf(h.plan, e.entry)))
      if (repeats.length && entryOf(h.plan, repeats[0].entry).skip?.includes(looks)) { put(w.skipped(file.title, dayWords(looks, today, lang))); continue }
      if (repeats.length) Object.assign(x, { but: [], day: (await dayEvents(file, looks)).length ? looks : dayOfEvent(h.plan, repeats[0], today) })
      const mine = x.day ? await dayEvents(file, x.day) : [], again = mine.filter((e) => !once(entryOf(h.plan, e.entry))), others = x.day ? events.filter((e) => LIVE.has(e.state) && !MIND.has(e.what) && !mine.includes(e) && dayOfEvent(h.plan, e, today)) : []
      if (x.day && (others.length || again.length || x.but?.length)) { // the matter goes on: only what is of that day ends
        const ends = mine.filter((e) => !x.but?.includes(e.id))
        if (!ends.length) continue
        gone.push({ id: file.id, title: file.title, do: 'close', waits: awaited(a, file, ends, x.day), why: a.why })
        for (const e of ends) if (again.includes(e)) skipDay(entryOf(h.plan, e.entry), x.day, today); else await over(h, file, e, state)
        await h.record(file, { kind: 'decided', text: `${ends.map((e) => e.title).join(', ')}. ${textOf(a.came === false ? w.offBy : w.closedBy, a)}` })
        put(x.day === today ? w.only(file.title, a.why) : w.onlyOn(file.title, dayWords(x.day, today, lang), a.why), closedAs({ matter: file.id, title: file.title, why: a.why, only: x.day })); n += 1
        continue
      }
      gone.push({ id: file.id, title: file.title, do: 'close', waits: awaited(a, file, events), why: a.why })
      await closeIn(h, file, { came: a.came, text: textOf(a.came === false ? w.offBy : w.closedBy, a), except: f.id })
      names.closed.push({ title: file.title, why: a.why }); closedAs({ matter: file.id, title: file.title, why: a.why }); n += 1
    }
    return n
  }
  /** One repeating event is closed for one day. → was it */
  async function skipIn(file, list, day, a) {
    const [e] = list, s = entryOf(h.plan, e.entry), looks = day ?? a.of_day ?? on ?? today
    if (s.skip?.includes(looks)) { put(w.skipped(e.title, dayWords(looks, today, lang))); return false }
    const of = dayOfEvent(h.plan, e, looks)
    gone.push({ id: file.id, event: e.id, title: e.title, do: 'close', waits: awaited(a, file, [e], of), why: a.why })
    skipDay(s, of, today)
    await h.record(file, { kind: 'decided', text: `${e.title}, ${of}. ${textOf(a.came === false ? w.offBy : w.closedBy, a)}` })
    put(of === today ? w.only(e.title, a.why) : w.onlyOn(e.title, dayWords(of, today, lang), a.why), closedAs({ matter: file.id, title: e.title, why: a.why, only: of }))
    return true
  }
  /** The matters of one act in the order of their hours: the earlier one takes its place first. */
  async function byHour(whom) {
    const out = []
    for (const x of whom) out.push({ x, at: ((await h.file(x.id)) ? await h.events(x.id) : []).filter((e) => LIVE.has(e.state) && !MIND.has(e.what) && (!x.event || e.id === x.event) && (!x.day || dayOfEvent(h.plan, e, x.day) === x.day)).map((e) => hourWas(h, e)?.time).filter(Boolean).sort()[0] ?? '99' })
    return out.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)).map(({ x }) => x)
  }
  /** An hour that is only kept gives way to what stands on the new day already: the first free one after it. One they named stands as they said. */
  function roomFor(e, day, time) {
    const minutes = e.minutes ?? usualOf(e.what) ?? ASSUMED_MINUTES, start = minOf(time), by = standsAt(h.plan, day, start, minutes, e.entry), key = `${e.id} ${day} ${time}`
    if (!by) return time
    const at = dateOf(day)
    at.setHours(0, start)
    if (!hours) { needs.push({ key, matter: e.matter, day, at: Math.floor(at / 1000), minutes, place: e.place ?? null, what: e.what ?? null, wait: e.wait ?? null, entry: e.entry }); return time }
    const good = (m) => m >= start && m + minutes <= 1440 && !standsAt(h.plan, day, m, minutes, e.entry)
    let to = (hours.get(key) ?? []).map((u) => new Date(u * 1000)).filter((d) => ymd(d) === day).map((d) => d.getHours() * 60 + d.getMinutes()).sort((a, b) => a - b).find(good) ?? null
    for (let m = by.to; to === null && m + minutes <= 1440;) { const next = standsAt(h.plan, day, m, minutes, e.entry); if (next) m = next.to; else to = m }
    if (to === null) note(w.full(time, dayIn(day, today, lang), by.name, e.title)); else note(w.taken(time, dayIn(day, today, lang), by.name, e.title, clockAt(to)), { of: 'taken', short: w.takenShort(time, dayIn(day, today, lang), by.name) })
    return to === null ? time : clockAt(to)
  }

  async function move(a) {
    const whom = await whomOf(a), flock = a.every || whom.some((x) => x.day), when = () => ask(a, { kind: 'shift', whom, ...(a.every ? { day: a.of_day ?? on ?? today } : {}) })
    if (whom.length && !a.to_day && !a.to_hour) throw when()
    let n = 0
    for (const x of await byHour(whom)) {
      const file = await touch(x.id)
      if (!file) continue
      const text = textOf(w.movedBy, a)
      const shut = CLOSED.has(file.state)
      let list = await h.events(file.id)
      if (shut) { // «перенеси» about a closed one opens it and moves it
        const row = await lastAct(file.id)
        if (row) await undo(file, row.about.image, [row]); else await openIn(h, file, text)
      }
      list = list.filter((e) => LIVE.has(e.state) && !MIND.has(e.what))
      const days = [...new Set(list.map((e) => dayOfEvent(h.plan, e, today)).filter(Boolean))].sort(), looks = a.of_day ?? on ?? today
      const day = x.day ?? (days.includes(looks) ? looks : days.find((d) => d >= today) ?? days.at(-1) ?? null), chosen = x.event ? list.filter((e) => e.id === x.event) : (day ? list.filter((e) => dayOfEvent(h.plan, e, x.day ?? today) === day) : list).filter((e) => !x.but?.includes(e.id))
      const mine = chosen, repeats = (e) => { const s = entryOf(h.plan, e.entry); return Boolean(s) && !once(s) }, dayWas = (e) => (repeats(e) ? x.day ?? dayOfEvent(h.plan, e, looks) : null)
      if (!mine.length) { if (flock) continue; if (x.event) { put(w.over(eventById(await h.events(file.id), x.event)?.title ?? file.title)); continue } throw new Unsaid('nothing to move') }
      const main = (x.event ? mine[0] : null) ?? ownOf(file, mine) ?? mine.find((e) => e.lead) ?? mine[0], was = whenWas(main), from = hourWas(h, main), stoodAt = from?.time ?? null
      const shift = a.to_hour && from ? minOf(a.to_hour) - minOf(from.time) : 0
      // an hour that was named is the main event's; the shops of one errand keep their gaps, anything else its own hour
      const pair = (e) => e === main || e.title.startsWith(`${main.title}: `), moves = mine.filter((e) => a.to_day || pair(e)), plans = []
      for (const e of moves) {
        const s = hourWas(h, e), stood = dayWas(e) ?? s?.start ?? e.day, to = a.to_day ?? stood ?? today
        const t = e === main && a.to_hour ? minOf(a.to_hour) : s ? minOf(s.time) + (pair(e) ? shift : 0) : null
        if (t !== null && (t < 0 || t >= 1440)) throw new Unsaid('out of the day')
        const time = t === null ? null : clockAt(t)
        if (s ? stood === to && s.time === time && (repeats(e) || !passed(s, h.now)) : !time && e.day === to) continue
        if (to < today || (time && passed({ repeat: 'once', start: to, time }, h.now))) throw when()
        plans.push({ e, to, time, was: stood, kept: Boolean(time) && !(a.to_hour && pair(e)), wall: !(a.to_hour && e === main) })
      }
      if (!plans.length) { if (shut) { names.back.push({ file, shut }); n += 1 } else put(w.stays(x.event ? main.title : file.title, whenIs(h, main, lang, w))); continue }
      plans.sort((p, q) => ((p.time ?? '99') < (q.time ?? '99') ? -1 : 1))
      let stands = main
      for (const p of plans) {
        const { e, to } = p, time = p.time = p.kept ? roomFor(e, to, p.time) : p.time
        if (repeats(e)) { // that day alone: the others stay, a single one is born for the new hour
          skipDay(entryOf(h.plan, e.entry), p.was, today)
          const born = await write(h, file, { title: e.title, what: e.what, day: to, at: time, not_before: null, not_after: null, minutes: e.minutes, place: e.place?.name ?? null, spot: e.place ?? undefined, wall: p.wall }, null, { lang })
          if (e === main) stands = born
          continue
        }
        const s = entryOf(h.plan, e.entry), timeless = Boolean(s?.timeless) && !time, own = { mode: e.mode, words: e.words }
        if (!time && !timeless) { h.eventIs(e, { day: to, state: 'open' }); continue }
        await write(h, file, { title: e.title, what: e.what, day: to, at: time ?? s.time, not_before: null, not_after: null, minutes: e.minutes, place: null, wall: p.wall }, e, { lang })
        const now = entryOf(h.plan, e.entry)
        delete now.leave // the road was counted for the old day: the minute counts it anew
        if (timeless) { now.timeless = true; for (const k of ['at', 'tz', 'said']) delete now[k] } // a day with no minute: the code's own hour, on whatever wall
        if (own.mode === 'work') { now.event = MODES.work; now.message = own.words ?? now.message; h.eventIs(e, { mode: 'work', words: own.words }) }
      }
      await offPlaces(h, file, { kinds: ['plan'], why: 'time' })
      await h.record(file, { kind: 'decided', text: `${plans.map(({ e, to, time }) => `${e.title} → ${to}${time ? ` ${time}` : ''}`).join(', ')}. ${text}` })
      names.moved.push({ title: x.event ? main.title : file.title, to: whenIs(h, stands, lang, w), was, day: a.to_day, time: hourOf(h.plan, stands)?.time ?? null, matter: file.id, on: dayOfEvent(h.plan, stands, today), from: stoodAt }); n += 1
      gone.push({ id: file.id, waits: plans.some((p) => p.to !== p.was), ...(x.event && main !== ownOf(file, [main]) ? { event: main.id } : {}), title: file.title, do: 'move', why: a.why, to: whenIs(h, stands, lang, w) })
    }
    return n
  }
  const whenWas = (e) => { const s = hourWas(h, e); return s ? w.at(dayWords(once(s) ? s.start : dayOfEvent(h.plan, e, today), today, lang), s.time) : e.day ? dayWords(e.day, today, lang) : null }

  /** What acts changed in thirty days, the newest first. */
  const changes = async (more = '', params = []) => (await h.sql(`SELECT * FROM tg_questions WHERE kind = 'acted' AND created_at > ? AND about LIKE '%"image":{%' ${more} ORDER BY created_at DESC, rowid DESC LIMIT 40`, [h.at - REMEMBERED, ...params])).map(questionRow)
  const isHere = (q) => placeKey(q.about) === placeKey({ on, where: f.data.where })
  /** The last act of a matter that may still be taken back by words, or of this chat when none is named. */
  async function lastAct(matter = null) {
    const rows = await changes(`AND state IN ('news', 'said')${matter ? ' AND matter = ?' : ''}`, matter ? [matter] : [])
    // 🔒 «верни» said twice never undoes the first one: what an act only brought back is no act to be taken back by words, its key does it
    return rows.find((q) => !(q.about.again && !CLOSED.has(q.about.image.node?.now.state)) && (matter || isHere(q)) && h.saidOf('questions', q.id)?.state !== 'answered') ?? null
  }
  async function undo(file, im, rows) { for (const q of rows) if (q.state !== 'answered') h.alsoIs('questions', q.id, { state: 'answered', answer: 'back', done_at: h.at, ...(q.about.msg ? { tidy: 0 } : {}) }) // its key leaves the bot's message
    return layBack(h, file, im) }
  const laid = { back: [], none: [] }
  /** What they did with it since then, in words: closed, moved to another day, or changed in another way. */
  async function since(file, im, title) {
    if (CLOSED.has(file.state) && !CLOSED.has(im.node?.now.state)) return w.since.shut(file.title)
    const x = im.events.find((y) => y.was?.title === title || y.id === title), e = x && eventById(await h.events(file.id), x.id), day = e && LIVE.has(e.state) ? dayOfEvent(h.plan, e, today) : null, left = x?.now.day ?? im.made.find((m) => m.id === x?.now.entry)?.start ?? null
    return day && day !== left ? w.since.moved(title, dayTo(day, today, lang)) : w.since.other(title)
  }
  /** One matter as it was before these rows. → was anything laid */
  async function takeBack(file, im, rows, text) {
    const shut = CLOSED.has(file.state), r = await undo(file, im, rows)
    rounds.add(roundOf(rows.at(-1)))
    if (r.back) await h.record(file, { kind: 'decided', text })
    laid[r.back && !r.changed.length ? 'back' : 'none'].push(file.title)
    if (r.back) names.back.push({ file, shut })
    for (const t of r.behind) note(w.behind(t), { of: 'late' })
    for (const t of r.changed) note(w.changed(t), { of: 'changed' })
    if (r.halted.length) note(w.halted(r.halted.join(', ')))
    const why = r.changed.length ? await since(file, im, r.changed[0]) : null
    if (!r.back) leftOver.push({ matter: file.id, title: file.title, why: why ?? w.since.other(file.title) }); else Object.assign(names.back.at(-1), { late: r.late, ...(why ? { partly: true, why } : {}) })
    return r.back
  }
  names.back = []
  const backText = (file, a) => textOf(CLOSED.has(file.state) ? w.backBy : w.undoneBy, a)
  /**
   * «Верни всё»: what was done last in this chat, whole — a walk through a day with all its steps, or one act: each matter as it stood before the first of them. 🔒 Said twice it takes back nothing more, and says so; in the
   * middle of a walk the walk is over (`onward`). → how many came back
   */
  async function backAll(a) {
    const walk = await walkAt(h, on, f), top = (await changes()).find(isHere), out = new Set(a.but.map((n) => plan.refs[n]?.matter))
    if (!walk && top?.about.all) { put(w.returned(whenAt(top.created_at))); return 0 }
    const whole = async (round, act = null) => {
      const by = new Map()
      for (const q of round ? await ofRound(h.sql, round) : act ? (await ofAct(h.sql, act)).values() : []) if (!out.has(q.matter)) by.set(q.matter, [...(by.get(q.matter) ?? []), q])
      return [...by].map(([id, rows]) => ({ id, rows, im: oneImage(rows.map((q) => q.about.image)) })).filter((x) => !asWas(x.im, h.now))
    }
    let of = walk ? await whole(walk.about.walk.id) : top ? await whole(roundOf(top)) : [], n = 0
    if (walk && !of.length) { put(keptLine(lang)); return 0 }
    if (!of.length) { const last = await lastAct(); if (last) of = await whole(roundOf(last), last.about.act) }
    if (!of.length) throw new Unsaid('nothing to take back')
    for (const { id, rows, im } of of) { const file = await touch(id); if (file && (await takeBack(file, im, rows, backText(file, a)))) n += 1 }
    return n
  }
  async function back(a) {
    if (a.every && !keyed) return backAll(a)
    let list = await whomOf(a), n = 0, mine = keyed
    if (!list.length) {
      if (a.name) return 0
      const top = await lastAct()
      if (!top) throw new Unsaid('nothing to take back')
      mine = await ofAct(h.sql, top.about.act)
      list = [...mine.keys()].map((id) => ({ id }))
    }
    for (const id of new Set(list.map((x) => x.id))) {
      const file = await touch(id), row = file && (mine?.get(id) ?? await lastAct(id))
      if (!file) continue
      if (row) { if (await takeBack(file, row.about.image, [row], backText(file, a))) n += 1; continue }
      if (!CLOSED.has(file.state)) { put(w.open(file.title)); continue }
      await openIn(h, file, textOf(w.backBy, a))
      names.back.push({ file, shut: true }); rounds.add(null); n += 1
    }
    return n
  }

  const whenAt = (at) => { const day = ymd(new Date(at * 1000)); return day === today ? w.at('', hm(at)).trim() : w.at(dayWords(day, today, lang), hm(at)) }
  async function alreadyLine(file) {
    const at = await closedAt(h.sql, file.id), [r] = await h.sql("SELECT text FROM tg_thread_events WHERE thread = ? AND kind IN ('done', 'cancelled') AND status = 'done' AND id NOT IN (SELECT id FROM tg_events WHERE matter = ?) ORDER BY at DESC, rowid DESC LIMIT 1", [file.id, file.id])
    const why = [w.closedBy, w.offBy].map((x) => `${x}: `).find((x) => r?.text.startsWith(x)), said = why ? r.text.slice(why.length) : ''
    return w.already(file.title, at ? whenAt(at) : null, /^«.*»$/.test(said) ? '' : clip(said, 120))
  }
  const DAY_ROWS = ROWS
  /** The matters of a day as they stand after these very words. */
  async function show(day, none = null) {
    const rows = [], page = new Set((await cardsOn(h.sql, h.plan, { day, today })).map((c) => c.id)), ids = new Set(page), from = Math.floor(new Date(...day.split('-').map((v, i) => Number(v) - (i === 1 ? 1 : 0))) / 1000)
    for (const r of await h.sql("SELECT DISTINCT thread FROM tg_thread_events WHERE kind IN ('done', 'cancelled') AND status = 'done' AND at >= ? AND at < ? AND id NOT IN (SELECT id FROM tg_events)", [from, from + 86_400])) ids.add(r.thread)
    for (const id of [...touched.keys()]) ids.add(id)
    for (const id of ids) {
      const file = await h.file(id)
      if (!file) continue
      const shut = CLOSED.has(file.state), mine = shut ? [] : await dayEvents(file, day), time = mine.map((e) => hourOf(h.plan, e)).filter((s) => s && !s.timeless).map((s) => s.time).sort()[0] ?? null
      if (shut) { const at = touched.has(id) && !CLOSED.has(touched.get(id).was.node.state) ? h.at : await closedAt(h.sql, id); if (at && ymd(new Date(at * 1000)) === day) rows.push({ shut, time: hm(at), title: file.title, matter: id }) } else if (mine.length || (page.has(id) && !(await h.events(id)).some((e) => LIVE.has(e.state) && !MIND.has(e.what) && dayOfEvent(h.plan, e, today) >= today))) rows.push({ shut, time, title: file.title, matter: id, dated: mine.length > 0 })
    }
    // in the place of what nobody found stands what does stand on that day: nothing closed, nothing with no day
    if (none) rows.splice(0, rows.length, ...rows.filter((x) => x.dated))
    const unfound = none && none.do !== 'show' ? [viewWords(lang).did[none.do]] : []
    if (!rows.length) { put([w.nothing(up(dayWords(day, today, lang))), ...unfound].join('\n'), none ? listView({ day, today, rows, none }, lang) : undefined); return }
    rows.sort((a, b) => Number(b.shut) - Number(a.shut) || ((a.time ?? '99') < (b.time ?? '99') ? -1 : 1))
    const closed = rows.filter((r) => r.shut).length
    put([dayTitle(day, today, lang), ...rows.slice(0, DAY_ROWS).map((r) => (r.shut ? `✓ ${r.title}, ${r.time}` : `${r.time ?? '·'} ${r.title}`)), ...(rows.length > DAY_ROWS ? [w.more(rows.length - DAY_ROWS)] : []), ...(none ? unfound : closed ? [w.tail(closed, rows.length - closed)] : [])].join('\n'), listView({ day, today, rows, none }, lang))
  }
  async function shown(a) {
    if (!a.which.length && !a.name) { await show(a.of_day ?? on ?? today); return 0 }
    for (const x of await whomOf(a)) {
      const file = await h.file(x.id)
      if (!file) continue
      if (CLOSED.has(file.state)) { put(await alreadyLine(file)); continue }
      const live = (await h.events(file.id)).filter((e) => LIVE.has(e.state) && !MIND.has(e.what) && (!x.event || e.id === x.event))
      if (live.length < 2) put(`«${live[0] && x.event ? live[0].title : file.title}»: ${(live[0] && whenIs(h, live[0], lang, w)) ?? w.free}`)
      else put([`«${file.title}»`, ...live.map((e) => `${e.title}: ${whenIs(h, e, lang, w) ?? w.free}`)].join('\n'))
    }
    return 0
  }

  /** A day is called off: what becomes of its matters is theirs to say. */
  async function dayOff(a) {
    const day = a.of_day ?? on ?? today, { of } = await pageOf(day)
    if (of.length) throw ask(a, { kind: a.each ? 'each' : 'day', day, ids: (await byHour(of.map((id) => ({ id, day })))).map((x) => x.id) })
    put(w.nothing(up(dayWords(day, today, lang))))
    return 0
  }

  const DO = { close, move, back, show: shown, day_off: dayOff }
  // the list is shown as it stands after everything else of these words
  for (const a of [...plan.acts].sort((x, y) => Number(x.do === 'show') - Number(y.do === 'show'))) { const n = await DO[a.do](a); if (n || a.do === 'show') did.push({ do: a.do, matters: n }) }
  if (needs.length) throw new Taken(needs)

  // what holds each of them now; the others' questions wait for their own hour, nobody is asked ten things at once
  for (const { file } of touched.values()) {
    await settleForks(h, file, wordsOf(lang)); await settleActions(h, file); await settleQuestions(h, file)
    if (!(await heldBy(h, file, { except: f.id })) || drafts(await h.actions(file.id)).length) await hold(h, file, { lang, present: touched.size === 1 ? 'live' : false, except: f.id })
  }
  const images = []
  for (const [id, x] of touched) { const im = imageOf(h, x.was, await shotOf(h, x.file)); if (im) images.push({ id, file: x.file, im }) }

  // the words of the answer
  const head = []
  if (names.closed.length === 1) head.push(w.closed(names.closed[0].title, hm(h.at), names.closed[0].why))
  else if (names.closed.length) head.push(w.many(quoted(names.closed.map((x) => x.title)), names.closed[0].why))
  const moved = names.moved, returned = new Map(names.back.map((x) => [x.file.title, x]))
  if (moved.length > 1 && moved.every((m) => m.day && m.day === moved[0].day)) head.push([w.movedAll(dayWords(moved[0].day, today, lang)), ...moved.sort((a, b) => ((a.time ?? '99') < (b.time ?? '99') ? -1 : 1)).map((m) => `${m.time ?? '·'} ${m.title}`)].join('\n'))
  else for (const m of moved) { if (returned.has(m.title)) { head.push(w.again(m.title, m.to)); returned.delete(m.title) } else head.push(w.moved(m.title, m.to, m.was)) }
  if (laid.none.length && laid.back.length + laid.none.length > 1) head.push(w.whole(laid.back.length, laid.back.length + laid.none.length))
  for (const x of returned.values()) head.push(w[x.shut ? 'again' : 'laid'](x.file.title, await nextWhen(h, x.file, lang, w)))
  const text = [...head, ...lines, ...notes.map((n) => n.text)].join('\n')
  if (!text && !byKey) throw new Unsaid('nothing came of it')
  // the same as cards, for the chats of the Mini App
  const backs = [], every = plan.acts.filter((a) => a.do === 'close').length === 1 ? plan.acts.find((a) => a.do === 'close' && a.every) : null
  for (const x of names.back) { const e = await nextOf(h, x.file), s = e && hourOf(h.plan, e); backs.push({ matter: x.file.id, title: x.file.title, on: e ? dayOfEvent(h.plan, e, today) : null, time: s && !s.timeless ? s.time : null, shut: x.shut, late: x.late ?? null, ...(x.partly ? { partly: true, why: x.why } : {}) }) }
  const view = viewOf({ closed: shut_, day: every ? every.of_day ?? on ?? today : null, moved, back: backs, left: leftOver, cards, notes, hour: hm(h.at), today, keys: images.length ? { back: w.back, all: w.all, undo: w.undo } : null, only: onlyBack(did) }, lang)

  // the bot's message is laid out by its parts (`acts-bot.mjs`): the hour that gave way stands in a quote, the reason has a line of its own
  const why = plan.acts.find((a) => a.do === 'move' && a.why)?.why ?? null, told = { head: [...head, ...lines], notes: notes.map((n) => n.text), ...(why && moved.length ? { why } : {}) }
  restOut(h, f, plan, person)
  // a key has no words of its own to answer: what it could not lay back is said by a row with no key
  const said = [...touched.values()][0]?.file ?? await h.file(f.matter)
  if (!images.length && (keyed || byKey) && text && said) await lineIn(h, said, text, { act: f.id, on, where: f.data.where, view })
  const every_ = plan.acts.some((a) => a.do === 'back' && a.every)
  if (images.length) await actedIn(h, f.id, images, { text, did, on, lang, first: f.matter, where: f.data.where, told, view, all: every_, round: isAgain(did) ? (rounds.size === 1 ? [...rounds][0] : null) : await roundIn(h, { walk, gone, on, f }) })
  // whatever was asked about these matters is answered by it, or goes on with the others
  const next = await onward(h, { gone, back: names.back.map((x) => x.file.id), walk, lang, on, person, f, stop: every_ })
  return { road: 'acts', did, text, ...(next ? { ask: next } : {}), ...(images.length ? {} : { say: text, view }) }
}
/** What else they said beside an act: a thing of its own, planned as something new. */
export function restOut(h, f, plan, person) {
  if (plan.rest) h.also('facts', { id: `rest:${f.id}`, matter: newId(), kind: 'new', data: { text: plan.rest, title: clip(plan.rest, 200), tg: person, msg: f.data.msg ?? null, live: true, ...(f.data.desk ? { desk: f.data.desk } : {}), rest: true }, at: h.at })
}
/** A line of the talk with no key. */
export const lineIn = (h, file, text, { act, on = null, where = null, view = null }) => h.question(file, { kind: 'acted', state: 'news', text, live: 1, shown: 0, tidy: 1, buttons: [], about: { act, ...(on ? { on } : {}), ...(where ? { where } : {}), ...(view ? { view } : {}) } })

/** Everything of one round that changed a matter, in its order, taken back or not. */
const ofRound = async (sql, round) => (await sql(`SELECT * FROM tg_questions WHERE kind = 'acted' AND about LIKE '%"image":{%' AND (about LIKE ? OR about LIKE ?) ORDER BY created_at, rowid`, [`%"round":${JSON.stringify(round)}%`, `%"act":${JSON.stringify(round)}%`])).map(questionRow).filter((q) => roundOf(q) === round)
/** The images of one act that were not laid back yet, by their matters. */
const ofAct = async (sql, act) => new Map((await sql("SELECT * FROM tg_questions WHERE kind = 'acted' AND state IN ('news', 'said') AND about LIKE ? ORDER BY rowid", [`%"act":${JSON.stringify(act)}%`])).map(questionRow).filter((q) => q.about?.act === act && q.about.image).map((q) => [q.matter, q]))

/** The act only brought back what was closed: its key undoes that. */
const onlyBack = (did) => did.every((d) => ['back', 'show'].includes(d.do) || (d.do === 'move' && did.some((x) => x.do === 'back')))
/** The act was a return and nothing else. */
const isAgain = (did) => did.every((d) => ['back', 'show'].includes(d.do))
/** One row a matter: the first is shown, the others keep their images in silence. `round` — what it goes back together with, `all` — «верни всё» did it. */
async function actedIn(h, act, images, { text, did, on, lang, first, where = null, told = null, view = null, round = null, all = false }) {
  const w = actWords(lang), only = onlyBack(did), again = isAgain(did), key = only ? w.undo : images.length > 1 ? w.all : w.back
  for (const [i, { file, im }] of images.sort((a, b) => Number(b.id === first) - Number(a.id === first)).entries()) {
    await h.question(file, { kind: 'acted', state: i ? 'said' : 'news', text: i ? file.title : text, live: i ? 0 : 1, shown: i ? h.at : 0, tidy: 1, buttons: [['back', key]], about: { act, undo: true, until: h.at + KEY_FOR, ...(on ? { on } : {}), ...(where ? { where } : {}), ...(where?.bot && !i ? { told } : {}), ...(again ? { again, ...(all ? { all } : {}) } : {}), ...(round ? { round } : {}), ...(i ? {} : { did, view }), image: im } })
  }
}

/** May its key still be pressed. Pure. */
export const mayUndo = (q, now) => q?.kind === 'acted' && ['news', 'said'].includes(q.state) && Boolean(q.about?.image) && q.about.until > Math.floor(now.getTime() / 1000)
/** «Вернуть» is pressed: every matter of that act as it stood. → { ok } | { ok: false, why } @param {import('./hand.mjs').Sql} sql @param {string} dir */
export async function undoAct(sql, dir, q, { now = new Date(), lang = 'ru' } = {}) {
  if (!mayUndo(q, now)) return { ok: false, why: 'answered' }
  const id = `back:${q.id}`, plan = { acts: [{ do: 'back', which: [], every: false, but: [], why: null, name: null }], refs: {} }
  try {
    const r = await tell(sql, dir, { id, kind: 'back', matter: q.matter, data: { question: q.id, text: actWords(lang).back }, now }, async (h) => {
      const rows = await ofAct(h.sql, q.about.act)
      if (![...rows.values()].some((x) => x.id === q.id)) return { gone: true }
      plan.refs = Object.fromEntries([...rows.keys()].map((matter, i) => [String(i + 1), { matter }])); plan.acts[0].which = Object.keys(plan.refs)
      return actsIn(h, { id, matter: q.matter, data: { text: actWords(lang).back, ...(q.about.where ? { where: q.about.where } : {}) } }, plan, { lang, write: null, on: q.about.on ?? null, rows })
    })
    return r.again || r.gone ? { ok: false, why: 'answered' } : { ok: true, text: r.text }
  } catch (e) { if (e instanceof Unsaid) return { ok: false, why: 'answered' }; throw e }
}

/** Thirty days after an act its image goes, the row stays. → how many */
export async function dropImages(sql, dir, now = new Date()) {
  const old = (await sql("SELECT id, about FROM tg_questions WHERE kind = 'acted' AND created_at < ? AND about LIKE '%\"image\":{%' LIMIT 50", [Math.floor(now.getTime() / 1000) - REMEMBERED])).map((r) => ({ id: r.id, about: JSON.parse(r.about) }))
  if (old.length) await tell(sql, dir, { kind: 'images', now }, (h) => { for (const { id, about: { image, ...about } } of old) h.alsoIs('questions', id, { about }) })
  return old.length
}
