// THE PLANNER BOOKS ON A SITE (core step 1043, the bridge, part 1; the plan — `development-docs/steps-new/18-the-planner-gets-the-browser.md`; the architect, 6964: «планировщик должен получить доступ к инструменту управления
// браузером тогда когда он нужен»). One wish said in the planner's chat is two events: the visit with its hour and the booking, which has none; the booking's action, the tool `site`, leads the show of `lib/chrome/show.mjs` in the
// person's own Chrome and is told of its end. What stands on the screen is `site-cards.mjs`.
//   siteLine, soundSite — what the head is given, and what of its answer is believed · visitFor, siteIn — the two events and the action between them · mayBook — when it may begin · siteTool — begin, look, stop
//   siteStands — does the visit still stand where the site was told it does: asked before every move of a show and at every turn of the loop
//   endOfShow — what came of a show, pure · siteOver — the end goes into the matter · askSite, pressSite — what only the person decides after it · settleSites — a visit that is over takes its booking with it
// 🔒 A tool named `site` is believed only when the line of the sites stood in that very input: this HQ has a Chrome of its person, switched on. Every pair whose words were not said is dropped (`soundWish`).
// 🔒 The day is asked first, and an hour that does not fit it, or that nobody could check, never goes into `said`: with the second switch on it would be sent. The site then asks for the hour, and the person answers.
// 🔒 «Предварительно» is counted from the action and the show at every reading and is kept nowhere: a break leaves none of it. Nothing of the person's is moved here but the visit itself, to the hour they chose on the site, and only while it stands where it stood when the site was told.
// 🔒 A visit the person has moved meanwhile stops its booking: nothing is sent for the hour of before. A button that is pressed already is not called back, and then the visit stays where the person put it.
// 🔒 A button that was pressed and whose end nobody saw is `unknown`, never «not booked», and nothing is pressed after it by itself. One show at a time for the whole HQ: a second booking waits.
import { createHash } from 'node:crypto'
import { beginShow, holdShow, holdsOf, standOf } from '../chrome/show.mjs'
import { mailsIn } from '../chrome/question.mjs'
import { isPage, SITE_NAMES } from '../chrome/site.mjs'
import { seeSites } from '../chrome/sites.mjs'
import { isLive, showOf } from '../chrome/store.mjs'
import { keepWish, soundWish } from '../chrome/wish.mjs'
import { clockSure } from '../clock-asked.mjs'
import { wallZone } from '../clock.mjs'
import { momentAt } from '../cron/moment.cjs'
import { atMoment, entryOf, moveEntry, onToday, passed, readSchedule } from '../cron/pen.mjs'
import { lastsOf } from '../day/day.mjs'
import { fitFor } from '../day/fit.mjs'
import { isCheck } from '../projects/clock.mjs'
import { stateIs } from '../projects/next.mjs'
import { eventById, inMatter, LIVE, ofEntry } from './events.mjs'
import { actionRow, ASIDES, eventRow, lookLater } from './hand.mjs'
import { over } from './moves.mjs'
import { ask, hold } from './questions.mjs'

/** @typedef {import('../chrome/store.mjs').Show} Show */
/** What a wish on a site is for, in the words of the line, by the key of the site. */
const FOR = { restaurant: 'a table', barbershop: 'a haircut or styling' }
/** What kind of event the visit to it is. */
const KIND = { restaurant: 'meal', barbershop: 'visit' }
/** Another show holds the Chrome, or a move is being made: looked at again so soon; an ordinary look — once a minute, for every end is told by the show itself. */
const SOON = 5, BUSY = 20, LOOK = 60
const AT_WORK = new Set(['starting', 'running', 'stopping'])
const unix = (d) => Math.floor(d.getTime() / 1000)
const two = (lang) => (String(lang ?? '').startsWith('ru') ? 'ru' : 'en')

// ── what the head is given and what of its answer is believed ──
/** The one line of the input, right before «The new fact:». @param {string} lang */
export const siteLine = (lang) => `The sites that book for them: ${Object.entries(FOR).map(([page, what]) => `${page} — «${SITE_NAMES[two(lang)][page]}», ${what}`).join('; ')}`
/**
 * The head's `site` → { page, pairs, when }, or null: no site of ours. `pairs` — what was said for the questions of the site, an address masked, its `mail` — the place among the addresses of these very words; `when` — the day and the hour
 * said for it, kept apart: what is told to the site is the hour the visit stands at. Pure. @param {any} raw { name, said } @param {string} phrase @param {string | null} today
 */
export function soundSite(raw, phrase, today) {
  if (!raw || typeof raw !== 'object' || !isPage(raw.name)) return null
  const said = Array.isArray(raw.said) ? raw.said : [], timed = (x) => Boolean(x?.day || x?.time), of = (list) => soundWish({ site: raw.name, said: list }, phrase, today), all = mailsIn(phrase)
  const { pairs, mails } = of(said.filter((x) => !timed(x))), when = of(said.filter(timed))?.pairs ?? []
  return { page: raw.name, pairs: pairs.map((p) => (p.mail ? { ...p, mail: all.indexOf(mails[p.mail - 1]) + 1 } : p)), when }
}

// ── the two events and the action between them ──
/** Is this action a booking on a site, or was it one before the person took it over. */
export const isSite = (a) => a.tool === 'site' || a.input?.by === 'site'
/** The booking of this event, or null. */
export const siteAct = (actions, ev) => actions.findLast((a) => a.event === ev?.id && isSite(a)) ?? null
/** The visit a booking is for, among the events of one plan: the one of its kind, else one with a day, never another booking. 🔒 Neither of the two is found by its place in the list. Pure. @param {any[]} events @param {string} page */
export const visitFor = (events, page) => { const list = events.filter((e) => e && e.action?.tool !== 'site'); return list.find((e) => e.what === KIND[page]) ?? list.find((e) => e.day || e.entry) ?? list[0] ?? null }

/**
 * The action of a booking: one that has not begun takes the new words, one that did not work out begins anew by them, one on its way is left alone — the site asks for itself — and what is booked is never booked a second time. Inside the hand.
 * @param {any} h @param {any} file @param {any} ev the booking @param {any} visit @param {any} a the sound action @param {{ fact: string, on: string | null }} from `fact` — whose words: an address is read there when the show begins; `on` — the day in whose chat they were said
 */
export async function siteIn(h, file, ev, visit, a, { fact, on }) {
  const own = siteAct(await h.actions(file.id), ev), pairs = a.site.pairs.map((p) => ({ ...p, fact }))
  if (!own) return h.action(file, { event: ev.id, branch: ev.branch ?? null, goal: a.goal, tool: 'site', gives: 'none', input: { page: a.site.page, pairs, when: a.site.when, visit: visit.id, on } })
  if (!['ready', 'failed'].includes(own.state)) return own
  const same = (x, y) => x.about.toLowerCase() === y.about.toLowerCase(), input = { ...own.input, page: a.site.page, pairs: [...own.input.pairs.filter((p) => !pairs.some((n) => same(n, p))), ...pairs].slice(0, 18), when: a.site.when.length ? a.site.when : own.input.when, visit: visit.id }
  h.actionIs(own, { tool: 'site', input, ...(own.state === 'failed' ? again(own) : {}) })
  return own
}
/** Once more, as a show of its own number. */
const again = (a) => ({ state: 'ready', round: a.round + 1, fails: 0, look_at: null, until: null, ended_at: null, result: null, why: null })

/** An entry as it stands on THEIR wall, whatever wall this process reads the calendar on. */
export const onTheirs = (s) => (s ? onToday(s, wallZone()) : null)
/** The visit stands at an hour that is ahead. */
const standsAt = (visit, plan, now) => { const s = visit && LIVE.has(visit.state) ? entryOf(plan, visit.entry) : null; return s && !isCheck(s) && s.enabled !== false && !s.timeless && !passed(s, now) ? onTheirs(s) : null }
/** May it begin: the visit has its hour, and nothing about this matter waits for the person — «Сколько это продлится?» is asked first, for the day is counted by it. @param {import('./hand.mjs').Sql} sql */
export const mayBook = (sql, now) => async (row, plan) => {
  let input = {}
  try { input = JSON.parse(row.input) } catch { return false }
  const visit = eventRow((await sql('SELECT * FROM tg_events WHERE id = ?', [String(input.visit ?? '')]))[0])
  return Boolean(standsAt(visit, plan, now)) && !(await sql(`SELECT id FROM tg_questions WHERE matter = ? AND state = 'open' AND kind NOT IN ('site', 'maybe', 'letters', ${ASIDES}) LIMIT 1`, [row.matter]))[0]
}

// ── the show ──
/** The number of its wish and of the show that begins by itself: the action's own, one for each round, so a stop in the middle begins nothing twice. */
export const wishId = (a) => { const x = createHash('sha256').update(`site:${a.id}:${a.round}`).digest('hex'); return `${x.slice(0, 8)}-${x.slice(8, 12)}-4${x.slice(13, 16)}-8${x.slice(17, 20)}-${x.slice(20, 32)}` }
/** The show that does this action, whoever began it. @param {Show | null} s */
export const ours = (s, a) => s?.action === a.id
/** The hour the site is told: by the clock of the place, when the visit goes by it. */
export const wallOfSite = (s) => (s.of && s.said ? { day: s.said.start, time: s.said.time } : { day: s.start, time: s.time })

/** Does the number of this hour stand in these words, by either dial. Rather once too often: the site then asks. Pure. */
export const namesHour = (words, time) => { const h = Number(time.slice(0, 2)); return (String(words).match(/\d+/g) ?? []).map(Number).some((n) => n === h || n === (h % 12 || 12)) }

/** Where a visit stands on their wall, its hour null when it has none; of one that is over — nowhere. Pure. @param {any} visit @param {any} s its entry */
export function spotOf(visit, s) {
  if (!visit || !LIVE.has(visit.state)) return { day: null, time: null }
  const own = s && !isCheck(s) && s.enabled !== false ? onTheirs(s) : null
  return own ? (own.timeless ? { day: own.start, time: null } : wallOfSite(own)) : { day: visit.day ?? null, time: null }
}
const sameSpot = (a, b) => a.day === b.day && a.time === b.time
/** What a visit that stands at `at` means for its show: null — it has not moved · `at` — it has, and the site holds nothing else (no hour was told or chosen there, or this very one) · 'hour' — the site holds another day or hour. Pure. @param {Show} show @param {import('../chrome/store.mjs').Spot} at */
export function movedFrom(show, at) {
  const { stood } = show
  if (!stood || sameSpot(at, show.seen ?? stood)) return null
  const held = holdsOf(show), time = held.time ?? (stood.told ? stood.time : null)
  return at.day === (held.day ?? stood.day) && (!time || at.time === time) ? at : 'hour'
}
/** The same of the show that goes on, by the tables and the calendar of this moment. @param {import('./hand.mjs').Sql} sql @param {string} dir @param {Show} show */
export async function siteStands(sql, dir, show) {
  const a = show.stood && await actionOf(sql, show.action, true), visit = a && eventRow((await sql('SELECT * FROM tg_events WHERE id = ?', [a.input.visit]))[0])
  return a ? movedFrom(show, spotOf(visit, entryOf(readSchedule(dir), visit?.entry))) : null
}

/** What came of a show: { end: 'booked' | 'failed' | 'unknown', why, said, at }, or null — it goes on. `why` — one word, its sentence is in `site-cards.mjs`; `said` — the site's own words. Pure. @param {Show} s @param {number} now ms */
export function endOfShow(s, now) {
  if (isLive(s, now)) return null
  const said = s.said?.local ?? s.said?.page ?? null, no = (why) => (s.pressed ? { end: 'unknown', why: null, said: null, at: null } : { end: 'failed', why, said, at: null })
  if (s.phase === 'refused') return no(s.word ?? 'broken')
  if (s.phase === 'asks') return no('late')
  if (s.outcome === 'held') return no(s.why ?? 'held')
  if (s.outcome !== 'told') return { end: 'unknown', why: null, said: null, at: null }
  // the page told its end and no button of it was pressed: nobody booked anything there
  return s.pressed ? { end: 'booked', why: null, said, at: s.booked ?? null } : { end: 'failed', why: 'told', said, at: null }
}

/** One fact about a booking, and its action as it stands now. `id` — the same end told twice is heard once. */
const about = (sql, dir, a, { id, now }, decide) => inMatter(sql, dir, { id: `site:${a.id}:${id}`, kind: 'site', matter: a.matter, data: { action: a.id }, now }, async (h, file) => {
  const own = file && (await h.actions(file.id)).find((x) => x.id === a.id)
  return own ? decide(h, file, own) : {}
})
/** A booking by its id; one the person took over is theirs, and is not turned. */
const actionOf = async (sql, id, theirs = false) => { const a = actionRow((await sql('SELECT * FROM tg_actions WHERE id = ?', [String(id ?? '')]))[0]); return a && (a.tool === 'site' || (theirs && isSite(a))) ? a : null }

/** The end stands in the matter: the site's own words as a record, the booking is over, the visit lives on to its hour. `stood` — where it stood when the site was told. Inside the hand. */
async function booked(h, file, own, { said, at, stood = null }, { lang }) {
  const visit = eventById(await h.events(file.id), own.input.visit), s = visit && entryOf(h.plan, visit.entry), now = spotOf(visit, s), from = stood ?? own.result?.stood ?? { ...now, told: own.result?.hour === true }
  const hour = { day: at?.day ?? from.day, time: at?.time ?? (from.told ? from.time : null) }, stays = sameSpot(now, from), apart = !stays && !(now.day === hour.day && (!hour.time || now.time === hour.time))
  // the person has moved it meanwhile: it stays there, so the record says for which day and hour the site holds the place
  const of = apart ? [hour.day && new Intl.DateTimeFormat(two(lang), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${hour.day}T12:00:00Z`)), hour.time].filter(Boolean).join(', ') : ''
  h.actionIs(own, { state: 'done', ended_at: h.at, look_at: null, why: null, result: { ...own.result, end: 'booked', at: hour } })
  await h.record(file, { kind: 'found', text: `${SITE_NAMES[two(lang)][own.input.page]}${of ? ` (${of})` : ''}: ${said || WORDS[two(lang)].came}`.slice(0, 4000), source: { action: own.id } })
  await over(h, file, eventById(await h.events(file.id), own.event), 'done')
  // they chose another hour on the site itself: the visit stands where the table is
  if (visit && s && stays && LIVE.has(visit.state) && hour.day && hour.time && !sameSpot(hour, now)) {
    moveEntry(s, s.of ? { start: hour.day, time: hour.time, of: s.of, tz: s.said?.tz ?? s.tz } : atMoment(momentAt(hour.day, hour.time, wallZone())), h.now)
    h.eventIs(visit, { ...ofEntry(s), day: onTheirs(s).start, state: 'open' })
  }
}
/**
 * A show is over, and its matter hears it. 🔒 What was booked is booked whatever the action came to meanwhile — a stop, another round; what did not work out is heard only of the round that goes on. → { end } or {}
 * @param {import('./hand.mjs').Sql} sql @param {string} dir @param {Show} show @param {{ lang?: string, now?: Date }} [how]
 */
export async function siteOver(sql, dir, show, { lang = 'ru', now = new Date() } = {}) {
  const end = endOfShow(show, now.getTime()), a = end && await actionOf(sql, show.action, true)
  return a ? about(sql, dir, a, { id: `${show.id}:end`, now }, async (h, file, own) => {
    if (own.state === 'done') return {}
    if (end.end === 'booked') { await booked(h, file, own, { ...end, stood: show.stood }, { lang }); await hold(h, file, { lang, present: 'live' }); return { end: 'booked' } }
    // «Показать ещё раз» in the window of the browser begins a show of a round that is over: a button pressed there is no less pressed
    if (own.tool !== 'site' || (end.end === 'failed' ? !AT_WORK.has(own.state) || show.wish !== wishId(own) : own.state === 'cancelled' || own.result?.end === 'unknown')) return {}
    return ends(h, file, own, { ...end, ...(end.end === 'unknown' ? { stood: show.stood, held: holdsOf(show) } : {}) }, { lang })
  }) : {}
}
/** It did not work out, or nobody knows: the person decides what comes next (`askSite`). Their own stop asks nothing. Inside the hand. */
async function ends(h, file, own, { end, why = null, said = null, stood = null, held = null }, { lang }) {
  if (own.state === 'stopping' && end === 'failed') { h.actionIs(own, { state: 'cancelled', ended_at: h.at, look_at: null }); return { end: 'stopped' } }
  h.actionIs(own, { state: 'failed', why, ended_at: h.at, look_at: null, result: { ...own.result, end, ...(said ? { said } : {}), ...(stood ? { stood } : {}), ...(held ? { held } : {}) } })
  await h.record(file, { kind: 'found', text: saidOf({ ...own, why }, lang).join(' '), source: { action: own.id } })
  return { end, held: await hold(h, file, { lang, present: 'live' }) }
}

/**
 * The instrument, for the server that stays: a show lives in the process that began it. @param {{ sql: import('./hand.mjs').Sql, dir: string, io: import('../chrome/show.mjs').Io, given: () => Promise<boolean>, tongue: () => string, lang?: string, person?: (matter: string) => Promise<any>, zone?: string | null, day?: any }} at
 *   `io` — how a show is led, `given` — is a Chrome of this person there and switched on, `tongue` — the language of their profile, `person` — whose matter it is
 */
export function siteTool({ sql, dir, io, given, tongue, lang = 'ru', person, zone = null, day }) {
  /** What the show is told, kept as its wish: the pairs, the day the visit stands at, and its hour while it fits their day. → { wish, hour, unchecked } */
  const wishOfAction = async (a, now) => {
    const visit = eventRow((await sql('SELECT * FROM tg_events WHERE id = ?', [a.input.visit]))[0]), s = standsAt(visit, readSchedule(dir), now)
    if (!s) return null
    const at = Math.floor(momentAt(s.start, s.time, wallZone()) / 1000), fit = await fitFor(sql, dir, { at, minutes: lastsOf(s), place: s.place ?? null, what: s.what ?? visit.what ?? KIND[a.input.page], wait: s.wait ?? null, except: [s.id], ...(person ? { person: await person(a.matter) } : {}), zone, now: unix(now) }, day ? { day } : {}).catch(() => null)
    const wall = wallOfSite(s), hour = Boolean(fit?.ok && fit.fits), mails = [], pairs = []
    for (const { fact, ...p } of a.input.pairs) {
      if (!p.mail) { pairs.push(p); continue }
      let address = null
      try { address = mailsIn(JSON.parse((await sql('SELECT data FROM tg_facts WHERE id = ?', [String(fact)]))[0]?.data ?? '{}').text ?? '')[p.mail - 1] ?? null } catch { /* asked by the site */ }
      if (address) pairs.push({ ...p, mail: mails.push(address) })
    }
    // the hour may stand in the words of another pair too («в воскресенье на 11:00»): while it does not fit, or is an hour the visit has left, those words are not told either
    const said = (iso, name) => (hour ? a.input.when.find((p) => p.iso === iso) : null) ?? { about: name, words: iso, iso }, old = [...(hour ? [] : [wall.time]), ...a.input.when.map((p) => p.iso).filter((iso) => /^\d\d:\d\d$/.test(iso ?? '') && iso !== wall.time)], told = pairs.filter((p) => !old.some((t) => namesHour(p.words, t)))
    told.push(said(wall.day, 'day'), ...(hour ? [said(wall.time, 'time')] : []))
    const stood = { ...wall, told: hour }
    return { wish: await keepWish(sql, { page: a.input.page, pairs: told.slice(-20), mails }, { id: wishId(a), action: a.id, stood }), stood, hour, unchecked: !fit?.ok }
  }
  return {
    /** The line for the head, or nothing: no Chrome here — no site. */
    line: async () => ((await given()) ? siteLine(lang) : ''),
    /** What stands on the way of it at this moment. → the show of any owner */
    stands: () => standOf(io),
    /** The visit of the show that goes on has been moved: it is held now, and its matter hears it in this very turn. */
    async watch(now = new Date()) {
      const s = await showOf(sql)
      if (!s?.action || s.stop || !isLive(s, now.getTime()) || (await siteStands(sql, dir, s)) !== 'hour') return
      await holdShow(io, s.id, 'hour')
      const then = await showOf(sql)
      if (then?.id === s.id && !isLive(then, now.getTime())) await siteOver(sql, dir, then, { lang, now })
    },
    /** → { ok, waits?, hour, unchecked } · { busy } — another show holds the Chrome · { end } — it cannot begin */
    async start(a, now = new Date()) {
      const was = await standOf(io)
      if (was && isLive(was, now.getTime())) return was.wish === wishId(a) ? { ok: true } : { busy: true }
      if (ours(was, a) && was.wish === wishId(a)) return { ok: true } // begun and ended before a stop: its end is looked at, a second show never begins
      if (!(await given())) return { end: 'switched_off' }
      if (!clockSure()) return { busy: true } // they are asked at this moment whose clock it is
      const w = await wishOfAction(a, now)
      if (!w) return { end: 'hour' }
      const { stood, hour, unchecked } = w, steps = (await seeSites(io)).sites?.[a.input.page].steps === true
      if (!steps) return { ok: true, waits: 'open', hour, unchecked }
      if (await beginShow(io, { id: w.wish.id, page: a.input.page, tongue: tongue(), initData: null, wish: w.wish, auto: true }) === 'off') return { end: 'switched_off' }
      return (await showOf(sql))?.id === w.wish.id ? { ok: true, stood, hour, unchecked } : { busy: true }
    },
    /** «Открыть ресторан»: what was said waits for the window of the browser, whose opening is their press. → the address, or null — it is over */
    async open(a, now = new Date()) {
      const was = await standOf(io)
      if (ours(was, a) && isLive(was, now.getTime())) return '/browser/connect'
      if (!['starting', 'running'].includes(a.state)) return null
      const w = await wishOfAction(a, now)
      return w ? `/browser/connect?wish=${w.wish.id}` : null
    },
    /** «Не отправлять». A move on its way is not called back: the show ends when it has, and tells its end itself. → was there a show */
    async stop(a) { const s = await standOf(io); if (!ours(s, a) || !isLive(s, Date.now())) return false; await holdShow(io, s.id); return true },
  }
}

/** One turn of a booking that was taken (`tools.mjs` turnActions). @param {ReturnType<typeof siteTool>} sites */
export async function turnSite(sql, dir, a, sites, { now, lang }) {
  const later = (s) => lookLater(sql, dir, a.id, { until: unix(now) + s }), is = (id, patch) => about(sql, dir, a, { id: `${a.round}:${id}`, now }, (h, file, own) => { if (AT_WORK.has(own.state)) h.actionIs(own, patch(h, own)); return {} })
  const end = (id, why) => about(sql, dir, a, { id: `${a.round}:${id}`, now }, (h, file, own) => (AT_WORK.has(own.state) ? ends(h, file, own, { end: 'failed', why }, { lang }) : {}))
  if (!sites) { await end('none', 'switched_off'); return }
  const show = await sites.stands()
  // what has ended is told, by whichever turn finds it
  if (ours(show, a) && !isLive(show, now.getTime())) {
    const r = await siteOver(sql, dir, show, { lang, now })
    // an end that was heard before is of a round that is over: it holds nothing back (✗ «Ещё раз» stood still by it)
    if ((r.end && !r.again) || (await actionOf(sql, a.id))?.state !== a.state) return
  }
  if (a.state === 'stopping') { if (await sites.stop(a)) await later(SOON); else await is('stopped', (h) => ({ state: 'cancelled', ended_at: h.at, look_at: null })); return }
  const visit = eventRow((await sql('SELECT * FROM tg_events WHERE id = ?', [a.input.visit]))[0])
  if (a.state === 'starting') {
    const r = await sites.start(a, now)
    if (r.busy) { await later(BUSY); return }
    if (r.end) { await end('no', r.end); return }
    await is('begun', (h, own) => ({ state: 'running', look_at: h.at + LOOK, fails: 0, result: { ...own.result, ...(r.waits ? { waits: r.waits } : {}), ...('hour' in r ? { hour: r.hour, unchecked: r.unchecked } : {}), ...(r.stood ? { stood: r.stood } : {}) } }))
    return
  }
  if (ours(show, a) && isLive(show, now.getTime())) { await later(LOOK); return }
  // it waits for their press until the hour of the visit; a show that was there and is gone, nobody knows how, is never begun anew by itself
  if (a.result?.waits !== 'open') { await about(sql, dir, a, { id: `${a.round}:lost`, now }, (h, file, own) => (AT_WORK.has(own.state) ? ends(h, file, own, { end: 'unknown' }, { lang }) : {})); return }
  if (standsAt(visit, readSchedule(dir), now)) await later(LOOK)
  else await is('behind', (h) => ({ state: 'cancelled', ended_at: h.at, look_at: null }))
}

/** «Не отправлять» on the card, whether the show has begun or not. → { ok } @param {ReturnType<typeof siteTool>} sites */
export async function holdSite(sql, dir, id, sites, { lang = 'ru', now = new Date() } = {}) {
  const a = await actionOf(sql, id)
  if (!a || !['ready', 'starting', 'running'].includes(a.state)) return { ok: false, why: 'gone' }
  if (await sites.stop(a)) return { ok: true }
  await about(sql, dir, a, { id: `${a.round}:held`, now }, (h, file, own) => (['ready', 'starting', 'running'].includes(own.state) ? ends(h, file, own, { end: 'failed', why: 'held' }, { lang }) : {}))
  return { ok: true }
}
/** «Открыть ресторан». → { ok, href } */
export async function openSite(sql, id, sites, now = new Date()) { const a = await actionOf(sql, id), href = a && await sites.open(a, now); return href ? { ok: true, href } : { ok: false, why: 'gone' } }

// ── what only the person decides after it ──
const WORDS = {
  ru: {
    not: { restaurant: 'Столик не забронирован', barbershop: 'Запись не сделана' }, failed: 'Не вышло', unknown: 'Кнопку нажал, ответа сайта не увидел. Посмотри вкладку и почту', came: 'подтверждение пришло', keys: { again: 'Ещё раз', mine: 'Сделаю сам', drop: 'Снять из дня', came: 'Пришло', none: 'Не пришло' },
    why: { held: 'Ты нажал «Не отправлять»', late: 'Сайт ждал ответа пять минут, время вышло', none: 'Подтверждение не пришло', hour: 'Час этого дела уже другой', switched_off: 'Браузер выключен', chrome_gone: 'Chrome сейчас не на связи', others: 'Твоего Chrome нет на связи, вижу другие твои компьютеры', chair_taken: 'Chrome занят другой работой', plan_limit: 'Лимит Claude исчерпан',
      claude_silent: 'Claude не успел вовремя', page_failed: 'Сайт не открылся', page_changed: 'Во вкладке уже другая страница', show_gone: 'Связь с сайтом прервалась', cut_short: 'Связь с сайтом прервалась', silent: 'Браузер сейчас не отвечает', not_signed_in: 'На узле никто не вошёл в Claude', told: 'Сайт ответил: {said}', broken: 'Браузер не справился' },
  },
  en: {
    not: { restaurant: 'The table is not booked', barbershop: 'The visit is not booked' }, failed: 'It did not work out', unknown: 'I pressed the button and did not see the site answer. Look at the tab and into your mail', came: 'the confirmation has come', keys: { again: 'Once more', mine: 'I will do it', drop: 'Take it off the day', came: 'It came', none: 'It did not come' },
    why: { held: 'You pressed “Do not send”', late: 'The site waited five minutes for an answer, and the time is over', none: 'The confirmation did not come', hour: 'The hour of this matter is another one already', switched_off: 'The browser is off', chrome_gone: 'Chrome is not connected now', others: 'Your Chrome is not connected, I see other computers of yours', chair_taken: 'Chrome is busy with other work', plan_limit: 'Claude’s limit is used up',
      claude_silent: 'Claude did not finish in time', page_failed: 'The site did not open', page_changed: 'The tab shows another page now', show_gone: 'The connection to the site broke', cut_short: 'The connection to the site broke', silent: 'The browser does not answer now', not_signed_in: 'Nobody is signed in to Claude on the node', told: 'The site answered: {said}', broken: 'The browser could not do it' },
  },
}
/** What is said of an end: «Не вышло. <why>.», «Столик не забронирован.» — or that nobody knows. Pure. @param {{ input: { page: string }, why?: string | null, result?: any }} a → lines */
export function saidOf(a, lang) {
  const w = WORDS[two(lang)], dot = (s) => `${String(s).trim().replace(/[.\s]+$/, '')}.`
  return a.result?.end === 'unknown' ? [dot(w.unknown)] : [`${w.failed}. ${dot((w.why[a.why] ?? w.why.broken).replace('{said}', a.result?.said ?? ''))}`, dot(w.not[a.input.page])]
}
/** «Столик не забронирован», beside an hour in any other list. */
export const notBooked = (a, lang) => WORDS[two(lang)].not[a.input.page]

/** A booking that did not work out, or whose end nobody saw, while its visit lives: its question stands until it is answered. The matter's own, so it comes back as every question does. → was it asked. Inside the hand. */
export async function askSite(h, file, { lang, present = false }) {
  const events = await h.events(file.id), a = (await h.actions(file.id)).find((x) => x.tool === 'site' && x.state === 'failed' && LIVE.has(eventById(events, x.event)?.state) && LIVE.has(eventById(events, x.input.visit)?.state))
  if (!a) return false
  const { keys } = WORDS[two(lang)], unknown = a.result?.end === 'unknown'
  await ask(h, file, { kind: 'site', text: saidOf(a, lang).join(' '), buttons: unknown ? [['came', keys.came], ['none', keys.none]] : [['again', keys.again], ['mine', keys.mine], ['drop', keys.drop]], about: { event: a.event, action: a.id, end: a.result?.end ?? 'failed', round: a.round }, present })
  return true
}
/** Is a question about a booking about nothing any more: it goes again, it is booked, or it is over. */
export const siteGone = (q, actions) => { const a = actions.find((x) => x.id === q.about?.action); return !a || a.tool !== 'site' || a.state !== 'failed' || (a.result?.end ?? 'failed') !== q.about.end || a.round !== q.about.round }

/** Their press under it. 🔒 «Ещё раз» is theirs alone, nothing begins a second time by itself. Inside the hand; the question is ended already. */
export async function pressSite(h, file, q, value, { lang }) {
  const a = (await h.actions(file.id)).find((x) => x.id === q.about?.action), w = WORDS[two(lang)], decided = (text) => h.record(file, { kind: 'decided', text, source: { action: a.id } })
  if (!a || a.state !== 'failed') return
  if (value === 'again') { await decided(`${w.keys.again}: ${a.goal}`); h.actionIs(a, again(a)) }
  if (value === 'mine') { await decided(`${w.keys.mine}: ${a.goal}`); h.actionIs(a, { tool: 'person', input: { ...a.input, by: 'site' }, state: 'ready', fails: 0, look_at: null, until: null, ended_at: null }) }
  if (value === 'came') await booked(h, file, a, { said: w.came, at: a.result?.held ?? null }, { lang })
  if (value === 'none') h.actionIs(a, { why: 'none', result: { ...a.result, end: 'failed' } })
  if (value === 'drop') {
    const events = await h.events(file.id)
    await decided(`${w.keys.drop}: ${eventById(events, a.input.visit)?.title ?? a.goal}`)
    for (const id of [a.event, a.input.visit]) await over(h, file, eventById(events, id), 'cancelled')
    if (!(await h.events(file.id)).some((e) => LIVE.has(e.state))) await stateIs(h, file, 'cancelled', w.keys.drop)
  }
}

/** A visit that is over, or gone, takes its booking with it: what has not begun does not begin, what runs is stopped (`settleActions`). After every fact of a matter. */
export async function settleSites(h, file) {
  const list = (await h.actions(file.id)).filter(isSite)
  for (const a of list) {
    const events = await h.events(file.id), visit = eventById(events, a.input.visit), ev = eventById(events, a.event)
    if (ev && LIVE.has(ev.state) && visit && !LIVE.has(visit.state)) await over(h, file, ev, 'cancelled')
  }
}
