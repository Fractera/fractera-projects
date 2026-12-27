// WHAT THE PERSON'S WORDS ORDER ABOUT THE MATTERS THAT ARE THERE — ITS READING SIDE (core step 1024; Roma, 2026-12-27, Telegram 5164: «управление делами это не должно превращаться в рутину»). The head
// hears an act («закрой барбекю», «всё на завтра») only beside the numbered list of their matters: this file makes that list, line by line in the very form the head was tried with, and reads the
// words so plain that they are a press of the open question's key. What the head answers is cleaned by `soundActs` (`think.mjs`), what follows is done by the hand (`acts-hand.mjs`).
// 🔒 A line of another shape was tried by nobody: `acts-read.test.mjs` holds the shape against the 96 answers of the bench.
import { entryOf, passed } from '../cron/pen.mjs'
import { ymd } from '../cron/occurs.mjs'
import { sansTongue, tongueIn } from '../mail/draft-face.mjs'
import { isCheck } from '../projects/clock.mjs'
import { nodeOf } from '../projects/threads.mjs'
import { cardsOn, dayOfEvent } from './day-of.mjs'
import { LIVE, MIND } from './events.mjs'
import { sameName, wordsIn } from './guests.mjs'
import { eventRow } from './hand.mjs'
import { endOf } from './questions.mjs'

/** So many matters the head is given at most. */
export const LISTED = 14
/** A closed matter is still found by its name for so long; so long an act is taken back by words. */
export const REMEMBERED = 30 * 86_400
const CLOSED = new Set(['done', 'cancelled'])
const same = (a, b) => wordsIn(a).join(' ') === wordsIn(b).join(' ')
const two = (n) => String(n).padStart(2, '0')
/** The hour an event has on the calendar, or null: a check is nobody's hour, one that is switched off rings no more. */
export const hourOf = (plan, e) => { const s = entryOf(plan, e.entry); return s && s.enabled !== false && !isCheck(s) ? s : null }
/** The event that is the matter itself: it wears its name. */
export const ownOf = (file, events) => events.find((e) => LIVE.has(e.state) && same(e.title, file.title)) ?? null

/** When an event is, in the words of the list. */
function whenOf(plan, e, today, now) {
  const s = hourOf(plan, e)
  if (s && !s.timeless) return `${dayOfEvent(plan, e, today)} ${s.time}${(s.repeat ?? 'once') === 'once' && passed(s, now) && endOf(s, e.minutes) <= now ? ', its hour is over' : ''}`
  if (MIND.has(e.what)) return ''
  const day = s ? dayOfEvent(plan, e, today) : e.day
  return `${day ?? 'waits for a day'}${e.not_before ? `, not before ${e.not_before}` : ''}${e.not_after ? `, not after ${e.not_after}` : ''}${day ? ', waits for an hour' : ''}`
}

/**
 * The matters by number, as the head reads them. Pure. @param {{ file: any, events: any[], closed?: number | null }[]} rows in their order; `closed` — when it was closed, unix seconds
 * @param {{ plan: any, now: Date, looks?: string | null, about?: string | null }} q `looks` — the day whose chat they write in, null — a matter's own chat; `about` — the matter this talk is about
 * @returns {{ looks: string | null, lines: string[], refs: Record<string, { matter: string, event?: string }>, day: string[] }} `refs` — what a number means, `day` — the numbers of the open matters that have an event of the day they look at
 */
export function actsList(rows, { plan, now, looks = null, about = null }) {
  const today = ymd(now), refs = {}, lines = [], day = []
  for (const [i, { file, events, closed }] of rows.slice(0, LISTED).entries()) {
    const n = String(i + 1), shut = CLOSED.has(file.state), here = file.id === about ? ', this talk is about it' : '', at = closed ? new Date(closed * 1000) : null
    refs[n] = { matter: file.id }
    if (shut) { lines.push(`${n}. «${file.title}», closed${at ? ` ${ymd(at)} ${two(at.getHours())}:${two(at.getMinutes())}` : ''}${here}`); continue }
    const live = events.filter((e) => LIVE.has(e.state)), own = ownOf(file, live), parts = own ? [whenOf(plan, own, today, now)].filter(Boolean) : []
    for (const [k, e] of live.filter((x) => x !== own).slice(0, 26).entries()) {
      const key = `${n}${String.fromCharCode(97 + k)}`
      refs[key] = { matter: file.id, event: e.id }
      parts.push([`${key} «${e.title}»`, whenOf(plan, e, today, now)].filter(Boolean).join(' '))
    }
    if (looks && live.some((e) => !MIND.has(e.what) && dayOfEvent(plan, e, looks) === looks)) day.push(n)
    lines.push([`${n}. «${file.title}», open${here}`, ...parts].join('; '))
  }
  return { looks, lines, refs, day }
}
/** The line above the numbers. */
export const listHead = (list) => `Their matters by number${list.looks ? `, they look at the plan of ${list.looks}` : ''}:`

const long = (s) => wordsIn(s).filter((w) => w.length >= 4)
/** Does a name share a word of four letters or more with what they said. Pure. */
export const wordShared = (said, title) => { const mine = long(said), its = long(title); return mine.some((a) => its.some((b) => sameName(a, b))) }

/** When a closed matter was closed, unix seconds: the line of its history that says so, never a planned row that went with it. */
export const closedAt = async (sql, id) => Number((await sql("SELECT MAX(at) AS at FROM tg_thread_events WHERE thread = ? AND kind IN ('done', 'cancelled') AND status = 'done' AND id NOT IN (SELECT id FROM tg_events WHERE matter = ?)", [id, id]))[0]?.at ?? 0) || null

/**
 * Which matters the head is given with these words: the one the talk is about · those of the day they look at · any that shares a word with theirs, closed ones of thirty days too · those closed today. The open
 * ones stand first, those of the day by their hour. → actsList @param {import('./hand.mjs').Sql} sql @param {any} plan the calendar
 * @param {{ text: string, now: Date, looks?: string | null, about?: string | null }} q
 */
export async function listFor(sql, plan, { text, now, looks = null, about = null }) {
  const today = ymd(now), since = Math.floor(now.getTime() / 1000) - REMEMBERED, took = []
  const files = (await sql("SELECT * FROM tg_nodes WHERE kind = 'file' ORDER BY last_event DESC, rowid DESC", [])).map(nodeOf), byId = new Map(files.map((f) => [f.id, f])), of = new Map()
  for (const e of (await sql("SELECT * FROM tg_events WHERE state IN ('open', 'now') ORDER BY created_at, rowid", [])).map(eventRow)) of.set(e.matter, [...(of.get(e.matter) ?? []), e])
  const ended = new Map((await sql("SELECT thread, MAX(at) AS at FROM tg_thread_events WHERE at > ? AND kind IN ('done', 'cancelled') AND status = 'done' AND id NOT IN (SELECT id FROM tg_events) GROUP BY thread", [since])).map((r) => [r.thread, r.at]))
  const events = (id) => of.get(id) ?? [], shut = (f) => CLOSED.has(f.state), take = (f) => { if (f && !took.includes(f) && !(shut(f) && !ended.has(f.id) && f.id !== about)) took.push(f) }
  const hour = (f) => events(f.id).filter((e) => dayOfEvent(plan, e, looks ?? today) === (looks ?? today)).map((e) => hourOf(plan, e)?.time).filter(Boolean).sort()[0] ?? '99'
  take(byId.get(about))
  if (looks) for (const f of (await cardsOn(sql, plan, { day: looks, today })).map((c) => byId.get(c.id)).filter((f) => f && !shut(f)).sort((a, b) => (hour(a) < hour(b) ? -1 : hour(a) > hour(b) ? 1 : 0))) take(f)
  for (const f of files) if (wordShared(text, f.title) || events(f.id).some((e) => wordShared(text, e.title))) take(f)
  for (const f of files) if (shut(f) && ended.has(f.id) && ymd(new Date(ended.get(f.id) * 1000)) === today) take(f)
  // nothing of this day at all: «завтра всё отменяется» is heard beside whatever is ahead, or it is not heard as an act
  if (!took.length && looks) for (const f of files.filter((x) => !shut(x) && events(x.id).some((e) => dayOfEvent(plan, e, today) > today))) take(f)
  const kept = took.slice(0, LISTED), rank = (f) => (f.id === about ? 0 : shut(f) ? 2 : 1)
  const rows = kept.sort((a, b) => rank(a) - rank(b)).map((file) => ({ file, events: shut(file) ? [] : events(file.id), closed: shut(file) ? ended.get(file.id) ?? null : null }))
  for (const r of rows) if (shut(r.file)) r.closed ??= await closedAt(sql, r.file.id)
  return actsList(rows, { plan, now, looks, about })
}

// ── the net ──
const STEMS = /(?:^|[^\p{L}])(?:закр[оыь]\p{L}*|закан[чц]\p{L}*|заверш\p{L}*|отмен\p{L}*|готов[оа]?|сделано|не (?:приш\p{L}*|прид\p{L}*|буду|нужн\p{L}*|успева\p{L}*)|перенес\p{L}*|перенёс\p{L}*|перенос\p{L}*|отлож\p{L}*|отклад\p{L}*|сдвин\p{L}*|сдвиг\p{L}*|передвин\p{L}*|верн(?:и|ите|ём|ем|уть)|возврат\p{L}*|обратно|покаж\p{L}*|список дел|кажд\p{L}* дел\p{L}*|купил\p{L}*|(?:какие|мои|все|всё) дела|что (?:у меня|осталось|там) (?:сегодня|завтра|на)|во сколько|забол\p{L}*|приболе\p{L}*|болею|болен|больна|температур\p{L}*|слома\p{L}*|не заводится|накрыл\p{L}*|close|cancel\p{L}*|call(?:ed)? off|move|postpone|reschedule|take (?:it )?back|reopen|show me|sick|ill|broke\p{L}*|cierra|cancela|pasa(?:lo)?|enfermo|enferma)(?=$|[^\p{L}])/iu
/** May an act be in these words: what somebody else would answer is shown to the head first only then. A miss loses nothing, they are answered as ever; a false hit costs one call. Pure. */
export const mayAct = (text) => STEMS.test(String(text ?? ''))

// ── a word is a press ──
const SOFT = 'пожалуйста|ну|уже|всё|все|его|её|ее|это|дело|please|it|this|the|matter', words = (s) => new Set(s.split('|'))
const YES = words(`да|ага|угу|конечно|давай|yes|yep|yeah|sure`), NO = words('нет|неа|не|no|nope|not|don|dont|t'), QUIET = words(SOFT), FINE = words('ок|окей|хорошо|ok|okay')
/** Beside «да» and «нет» — the words that press this very key, and those that say no in its own way. */
const KEYS = {
  close: { yes: words('закрой|закрывай|закрыть|закрываем|закрыто|close'), no: words('ещё|еще|рано|надо|нужно|закрывай|закрывать|yet|close'), fine: true },
  done: { yes: words('готово|сделано|сделал|сделала|получилось|вышло|done|did'), no: words('получилось|вышло|сделал|сделала|сделано|готово|done|yet|ещё|еще'), fine: true },
  cap: { yes: words('продолжай|продолжать|дальше|go|on'), no: words('надо|нужно|завтра|tomorrow'), fine: true },
  // a letter goes out in their name: «ок» is not enough for it
  permit: { yes: words('отправь|отправляй|отправить|отправляем|шли|send'), no: words('надо|нужно|отправляй|отправлять|send'), fine: false },
}
/** So long the words may be. */
const PLAIN = 40
/** Words that are nothing but a yes or a no to the open question → the value of its key, or null: a head reads them. Pure. @param {{ kind: string, buttons: [string, string][] }} q */
export function plainWord(q, text) {
  // «отправь на испанском» is the word of the key itself (`partsOf`): the tongue of this very text is no new wish; another one is, and a head reads it
  const k = KEYS[q?.kind], t = ['ru', 'en'].reduce((s, l) => sansTongue(s, tongueIn(q?.about?.card?.language, l)), String(text ?? '')).trim(), all = wordsIn(t)
  if (!k || !all.length || t.length > PLAIN || t.includes('?')) return null
  const has = (v) => (q.buttons.some(([x]) => x === v) ? v : null), said = all.filter((w) => !QUIET.has(w))
  if (!said.length) return null
  const yes = (w) => YES.has(w) || k.yes.has(w) || (k.fine && FINE.has(w)), no = said.some((w) => NO.has(w)) || (q.kind === 'cap' && said.every((w) => k.no.has(w))) || (q.kind === 'close' && said.every((w) => ['рано', 'ещё', 'еще'].includes(w)))
  if (no) return said.every((w) => NO.has(w) || k.no.has(w)) ? has('no') : null
  return said.every(yes) ? has('yes') : null
}
