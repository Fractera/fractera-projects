// THE INSTRUMENTS, OUTSIDE THE HAND (core step 1011-4). One turn beside the minute: what is to begin is begun, what runs is asked about, what is to stop is stopped. Whatever a tool
// answers comes back as a fact and is decided in the hand. A native gives its instrument by ONE contract — `POST /api/jobs { tool, key, input }`, `GET` and `DELETE /api/jobs/<key>` —
// and is found by the word of its passport (`provides:<word>`), never by an id. 🔒 The key is the action's own: a stop between «sent» and «written down that it is sent» asks for the same
// job again and never sends twice. The native's call «done» only says «look now»: lost, the next look finds the same.
import { readCard } from '../mail/record.mjs'
import { isQuiet } from '../projects/clock.mjs'
import { neighbourFetch } from '../neighbour.mjs'
import { hashOf, hourCame, keyOf, LATE, LATE_DAYS, LETTERS, soundResult, soundSent, TOOLS, whom } from './actions.mjs'
import { inMatter } from './events.mjs'
import { actionRow, keepFact, lookLater, takeAction } from './hand.mjs'
import { byLists, replyCame, soundItems } from './letters.mjs'
import { partlyOf, unsureOf } from './partly.mjs'
import { addressId, addressOf } from './people.mjs'
import { ask, askBeside, hold, itWent, news, theirsNow, wordsOf } from './questions.mjs'
import { mayBook, turnSite } from './sites.mjs'

/** A tool that is silent is asked so many times before the person is. */
const SILENT = 6
const LOOK = 10 * 60
const unix = (d) => Math.floor(d.getTime() / 1000)
/** Nobody waits at the screen for a result, but by day it is told at once. */
export const awake = (now) => now.getHours() >= 8 && now.getHours() < 22

// ── a native by the contract ──
const said = async (r) => { const b = await r.json().catch(() => null); return b && typeof b === 'object' ? b : {} }
/** Is there an element on this node that gives this. The core silent — we do not know, so it is not «no». */
const ABSENT = /no element on this node gives/i
/** `lang` — the person's: a refusal of the instrument is shown to them as it is. */
export function natives({ fetchNeighbour = neighbourFetch, env = process.env, lang = null } = {}) {
  const door = async (tool, path, init) => {
    try { return { r: await fetchNeighbour(`provides:${TOOLS[tool].provides}`, path, { ...init, signal: AbortSignal.timeout(20_000) }, { env }) } } catch (e) { const why = String(e?.message ?? e).slice(0, 200); return { why, absent: ABSENT.test(why) } }
  }
  const state = async ({ r, why, absent }) => {
    if (!r) return { ok: false, why, absent }
    const b = await said(r)
    if (r.status === 404 && b.error === 'no_job') return { ok: true, state: 'unknown' }
    if (b.ok && typeof b.state === 'string') return { ok: true, state: b.state, ready: Number.isFinite(b.ready) ? b.ready : null, result: b.result ?? null, ...(Array.isArray(b.items) ? { items: b.items } : {}), ...(Number.isInteger(b.looked) || b.looked === null ? { looked: b.looked } : {}), ...(Number.isInteger(b.untold) ? { untold: b.untold } : {}), ...(b.trouble ? { trouble: String(b.trouble).slice(0, 200) } : {}), ...(b.needs === 'box' ? { needs: 'box' } : {}), why: b.why ? String(b.why).slice(0, 200) : null }
    // it understood and refuses: the same words asked again get the same answer
    if (r.status >= 400 && r.status < 500 && ![401, 408, 429].includes(r.status)) return { ok: false, refused: true, why: String(b.reason ?? b.error ?? r.status).slice(0, 200) }
    return { ok: false, why: `it answered ${r.status}` }
  }
  return {
    has: async (tool) => { const { absent, why } = await door(tool, '/api/jobs'); return why ? !absent : true },
    // 🔒 the whole translation is for the person alone and stays here, with its mark: the native is told in short what the letter is for, its goal, as the contract has it (her door takes four hundred characters there). A row written before the mark holds a short sense, and that goes
    start: async ({ input: { whole, ...input }, ...a }) => state(await door(a.tool, '/api/jobs', { method: 'POST', body: JSON.stringify({ tool: a.tool, key: keyOf(a), input: whole ? { ...input, meaning: a.goal } : input, ...(lang ? { lang } : {}), ...(TOOLS[a.tool].yes ? { answers: a.gives !== 'none' } : {}) }) })),
    look: async (a) => state(await door(a.tool, `/api/jobs/${keyOf(a)}`)),
    stop: async (a) => state(await door(a.tool, `/api/jobs/${keyOf(a)}`, { method: 'DELETE' })),
    /** The address the person's letters go from: the card of one that did not reach everybody names it. Silent — null. */
    own: async () => { const { r } = await door('mail', '/api/mailbox'), b = r?.ok ? await said(r) : {}; return addressOf(b.box?.address)?.address ?? null },
  }
}

// ── the text of a letter, for the minute it is read ──
const TEXT_IN = 15_000
/** The mail is asked for one letter's own words. 🔒 They go to the reader and are dropped: never kept, never logged. → { text } · { none } — there are none for us (the letter is gone) · { closed } — a key or a code was found in it since it was told · { why } — silent, asked again
 *  @param {{ fetchNeighbour?: typeof neighbourFetch, env?: Record<string, string | undefined>, lang?: string | null, ms?: number }} [io] */
export const mailText = ({ fetchNeighbour = neighbourFetch, env = process.env, lang = null, ms = TEXT_IN } = {}) => async (id) => {
  let t
  const over = new Promise((r) => { t = setTimeout(() => r({ why: 'the mail is silent' }), ms) })
  const asked = (async () => {
    const r = await fetchNeighbour('provides:mailbox', `/api/mail-letter?${new URLSearchParams({ id, ...(lang ? { lang } : {}) })}`, { signal: AbortSignal.timeout(ms) }, { env })
    if ([404, 422].includes(r.status)) return { none: true }
    const b = await said(r)
    if (!r.ok || !b.ok) return { why: `the mail answered ${r.status}` }
    if (b.record && readCard({ id, record: b.record }).closed) return { closed: true }
    const text = (Array.isArray(b.letters) ? b.letters : []).find((x) => x?.id === id)?.text
    return typeof text === 'string' && text.trim() ? { text: text.trim().slice(0, 8000) } : { none: true }
  })().catch(() => ({ why: 'the mail is silent' }))
  return Promise.race([asked, over]).finally(() => clearTimeout(t))
}

// ── the secretary: a run of the matter's executor; its result comes by its own command (`npm run projects -- act`) ──
export const secretaryTask = (a) => `⟦action ${a.id}⟧ One action of this matter is yours now: «${a.goal}». Do it alone, from what the matter already holds; the person is not here and is not asked. It gives: ${{ artifact: 'a page to keep — make it as an artifact of this matter first', answer: 'a short answer', branches: 'several ways to choose from', none: 'nothing to show' }[a.gives]}. `
  + `Write nothing to the person: the node tells them. End with ONE command: npm run projects -- act ${a.id} done "<what came of it, one or two sentences in the person's language>"${a.gives === 'artifact' ? ' --artifact <its id>' : ''}${a.gives === 'branches' ? ' --way "<title · price · when>" (once for each way)' : ''} — or, when it cannot be done, npm run projects -- act ${a.id} failed "<why, in their language>".`
export function secretary({ run, now }) {
  return {
    has: async () => true,
    start: async (a) => { const r = await run(a, secretaryTask(a)); return r?.ok ? { ok: true, state: 'running' } : { ok: false, why: r?.reason } },
    // the run is over and no command came: it was cut, or it forgot — nothing of it has gone outside, so it may be done again
    look: async (a) => { const r = await now(a); return !r ? { ok: false, why: 'the core did not say' } : { ok: true, state: r.running || r.queued ? 'running' : 'lost' } },
    stop: async () => ({ ok: true, state: 'cancelled' }),
  }
}
/** All of them by the action's tool. */
export function instruments(io) {
  const byDoor = natives(io), own = secretary(io), of = (tool) => (tool === 'secretary' ? own : byDoor)
  return { has: (tool) => (TOOLS[tool]?.provides ? byDoor.has(tool) : Promise.resolve(Boolean(TOOLS[tool]))), start: (a) => of(a.tool).start(a), look: (a) => of(a.tool).look(a), stop: (a) => of(a.tool).stop(a), own: () => byDoor.own() }
}

/** Which of these instruments this node does not have. */
export async function absentOf(tools, plan) {
  const named = [...new Set((plan?.events ?? []).map((e) => e.action?.tool).filter((t) => TOOLS[t]?.provides))], out = new Set()
  for (const t of named) if (!tools || !(await tools.has(t))) out.add(t)
  return out
}

/** One fact about an action of a matter; it is there and still at work, or nothing is decided. */
const about = (sql, dir, a, what, now, decide) => inMatter(sql, dir, { id: `act:${keyOf(a)}:${what}`, kind: 'act', matter: a.matter, data: { action: a.id, what }, now }, async (h, file) => {
  const own = file && (await h.actions(file.id)).find((x) => x.id === a.id)
  return own && ['starting', 'running', 'stopping'].includes(own.state) ? decide(h, file, own) : {}
})

/** It did not work out: the person decides — once more, by themselves, or in their own words. `none` — the tool itself says that nothing of it has gone. */
export const failed = (sql, dir, a, why, { lang, now, needs = null, none = false }) => about(sql, dir, a, 'failed', now, async (h, file, own) => {
  if (own.state === 'stopping') { h.actionIs(own, { state: 'cancelled', ended_at: h.at }); return { state: 'cancelled' } }
  if (none) h.actionIs(own, { until: null })
  return failedIn(h, file, own, own.goal, why, { lang, present: awake(now), needs })
})
/** The same inside a fact. */
async function failedIn(h, file, own, goal, why, { lang, present, needs = null }) {
  const w = wordsOf(lang), said = String(why).replace(/[.\s]+$/, ''), [text, usual] = w.failed(goal, `${said[0]?.toUpperCase() ?? ''}${said.slice(1)}.`)
  // no mailbox yet: «once more» would end the same way, so the first button names the box, and the letter goes by itself when it is there (`boxCame`)
  // the very same letter reached others: it is asked about those alone, by name (`partly.mjs`)
  const part = own.tool === 'mail' && !needs ? partlyOf(await h.actions(file.id), own, why, { lang }) : null, buttons = needs === 'box' ? [['box', w.nameBox], ...usual.filter(([v]) => v !== 'again')] : part?.buttons ?? usual
  h.actionIs(own, { state: 'failed', why: String(why).slice(0, 300), ended_at: h.at, look_at: null })
  await h.record(file, { kind: 'found', text: text.split('\n')[0], source: { action: own.id } })
  await ask(h, file, { kind: 'failed', text, buttons, about: { event: own.event, action: own.id, ...(needs ? { needs } : {}), ...(part ? { card: part.card } : {}) }, present })
  return { state: 'failed' }
}

// ── the mail's job, letter by letter (core step 1015): `running` — it sends; after it everybody stands in one of three lists — sent, maybe, failed ──
/**
 * What the mail says of its job, as this side counts it. `lists` — whom it reached, null — nothing said of it. A job of which something went is never «failed» as a whole, and a mail that forgot it changes nothing: the letters went, the answers
 * come by themselves. A letter that waits for no answer is over when all is known of it: while one «may have gone», the box is looked at until it is found, the person says «wait», or the days are over. Pure.
 */
export function mailSays(a, r, at) {
  if (a.tool !== 'mail' || !r.ok) return r
  const sound = soundSent(r.result, a), old = !sound && !a.result?.sent && ['waiting', 'done'].includes(r.state), lists = r.state === 'running' ? null : old ? { sent: a.input.to.map((t) => ({ address: t.address, at: null })), maybe: [], failed: [], old } : sound
  const known = lists ?? (a.result?.sent ? a.result : null), went = Boolean(known) && known.sent.length + known.maybe.length > 0
  let { state } = r
  if (went && ['failed', 'lost', 'cancelled', 'unknown'].includes(state)) state = 'waiting'
  if (went && !known.old && a.gives === 'none' && ['waiting', 'done'].includes(state)) state = known.maybe.some((x) => !(a.result?.settled ?? []).includes(x.address)) && !(a.until && a.until <= at) ? 'waiting' : 'done'
  return { ...r, state, lists }
}
const setOf = (x) => ['sent', 'maybe', 'failed'].map((k) => (x?.[k] ?? []).map((y) => y.address).sort().join(' ')).join(' | ')
/** «Отправлено» is said of those it went to, and only they were written to. */
async function sentIn(h, file, own, to, lang) {
  if (!to.length) return
  await h.record(file, { kind: 'sent', text: wordsOf(lang).sent(own.goal, to.join(', ')), source: { action: own.id } })
  for (const address of to) h.alsoIs('addresses', addressId({ instrument: own.tool, address }), { wrote_at: h.at })
}
/** Some of this letter's people, in an action of their own: the same words, so the person's yes holds; its key is new, so nobody else is written to by it. */
const partOf = (h, file, own, to, more) => { const input = { ...own.input, to: own.input.to.filter((t) => to.includes(t.address)) }; return h.action(file, { event: own.event, branch: own.branch, goal: own.goal, tool: own.tool, input, gives: own.gives, allowed: hashOf(input), ...more }) }
/** What is new in the lists. Whoever it did not reach is asked about apart — «Ещё раз, только …» and «Не отправлять» are about them alone; `from` — the address it went from, asked once and kept with the lists; whoever it may have reached is written to again only by the person's own press, and only if the box has not shown it: found in it, the question about them is over. */
async function tookIn(h, file, own, l, { lang, present, from = null }) {
  const had = (k) => new Map((own.result?.[k] ?? []).map((x) => [x.address, x])), { resend, ...kept } = own.result ?? {}, sentTo = had('sent'), mayBe = had('maybe'), lostTo = had('failed'), stops = own.state === 'stopping'
  const again = stops || !resend ? [] : l.maybe.map((x) => x.address).filter((x) => resend.to.includes(x)), lost = stops ? [] : l.failed.filter((x) => !lostTo.has(x.address))
  await sentIn(h, file, own, l.sent.map((x) => x.address).filter((x) => !sentTo.has(x)), lang)
  for (const x of l.sent) if (mayBe.get(x.address)?.asked) await itWent(h, file, mayBe.get(x.address).asked, 'sent')
  h.actionIs(own, { result: { ...kept, ...(from ? { from } : {}), sent: l.sent, maybe: l.maybe.filter((x) => !again.includes(x.address)).map((x) => ({ ...x, since: h.at, ...mayBe.get(x.address) })), failed: l.failed, ...(again.length ? { moved: [...(kept.moved ?? []), ...again] } : {}), ...(l.old ? { old: true } : {}) } })
  if (again.length) await partOf(h, file, own, again, { state: 'ready' })
  if (!lost.length) return
  const to = lost.map((x) => x.address), part = await partOf(h, file, own, to, { state: 'failed' })
  await failedIn(h, file, part, `${own.goal} → ${to.join(', ')}`, [...new Set(lost.map((x) => x.why).filter(Boolean))].join('; ') || wordsOf(lang).empty, { lang, present })
}
/** The lists of a job, once for each change of them. Not one reached — the action itself has failed, there is nobody to part. */
const took = async (sql, dir, a, r, { lang, now, mine }) => {
  if (r.state === 'failed') return
  const resend = a.result?.resend, l = r.lists ?? (r.ok && resend && r.state !== 'running' ? { sent: a.result.sent, maybe: a.result.maybe, failed: a.result.failed } : null)
  if (!l || (setOf(l) === setOf(a.result) && a.result?.sent && !resend)) return
  const had = new Set((a.result?.failed ?? []).map((x) => x.address)), from = a.result?.from ?? (l.failed.some((x) => !had.has(x.address)) ? await mine?.().catch(() => null) : null)
  await about(sql, dir, a, `went:${hashOf(setOf(l))}${resend ? `:${resend.at}` : ''}`, now, async (h, file, own) => { await tookIn(h, file, own, l, { lang, present: awake(now), from }); return {} })
}

/** A quiet matter («не напоминай») is asked nothing, and its one time to be asked is not spent: a throw keeps nothing of the fact, so the first look after it is brought back asks. */
class Quiet extends Error {}
/** «Не знаю, ушло ли письмо» (the drawing 56): asked about each one the letter may have reached, once — when the box was read again since that was first said and the letter is still not in it. Found by then, nobody is asked. */
const unsure = async (sql, dir, a, r, { lang, now }) => {
  const still = new Set((r.lists?.maybe ?? []).map((x) => x.address)), due = (a.result?.maybe ?? []).filter((x) => still.has(x.address) && !x.asked && r.looked > (x.since ?? 0)).map((x) => x.address)
  if (due.length) await about(sql, dir, a, `unsure:${hashOf(due)}`, now, async (h, file, own) => {
    if (isQuiet(file)) throw new Quiet()
    const maybe = []
    for (const x of own.result.maybe) {
      if (x.asked || !due.includes(x.address)) { maybe.push(x); continue }
      const { card, ...q } = unsureOf(own.input.to.find((t) => t.address === x.address), { lang })
      maybe.push({ ...x, asked: (await askBeside(h, file, { ...q, kind: 'maybe', about: { event: own.event, action: own.id, address: x.address, card }, present: awake(now) })).id })
    }
    h.actionIs(own, { result: { ...own.result, maybe } })
    return {}
  }).catch((e) => { if (!(e instanceof Quiet)) throw e })
}

/** The secretary's command, or a tool's «done»: kept as a fact and thought over by the loop. */
export const actDone = (sql, dir, a, result, now = new Date()) => keepFact(sql, dir, { id: `job:${keyOf(a)}`, kind: 'job', matter: a.matter, data: { action: a.id, result: soundResult(result) }, now })

/** `npm run projects -- act <action> done|failed "<what>"`: the secretary gives what its action brought. A second word about the same action changes nothing. */
export async function actSaid(sql, dir, id, { status, text, ways = [], artifact = null, lang = 'ru', now = new Date() }) {
  const a = actionRow((await sql('SELECT * FROM tg_actions WHERE id = ?', [String(id ?? '')]))[0])
  if (!a) throw new Error(`no action «${String(id ?? '').slice(0, 40)}» in this element`)
  if (a.tool !== 'secretary') throw new Error(`the action ${a.id} is done by ${a.tool}, its result comes from there`)
  if (!['done', 'failed'].includes(status) || !String(text ?? '').trim()) throw new Error('act <action id> done|failed "<what came of it, in the person\'s language>"')
  if (!['starting', 'running'].includes(a.state)) return { id: a.id, state: a.state, late: true }
  if (status === 'failed') await failed(sql, dir, a, text, { lang, now })
  else await actDone(sql, dir, a, { text, artifact, list: ways.map((title) => ({ title })) }, now)
  return { id: a.id, state: status, matter: a.matter }
}

/** What the hand says of an action that has begun. */
const begun = (sql, dir, a, r, now, lang) => about(sql, dir, a, `begun:${a.updated_at}`, now, async (h, file, own) => {
  const t = TOOLS[own.tool], look = own.tool === 'mail' && r.state === 'running' ? h.at + 60 : r.ready ? Math.min(Math.max(r.ready, h.at + 60), h.at + 3 * 3600) : h.at + (own.tool === 'secretary' ? 120 : LOOK)
  if (t.yes && !own.until && own.tool !== 'mail') await sentIn(h, file, own, (own.input.to ?? []).map((x) => x.address), lang) // the mail says whom it reached: `took`
  h.actionIs(own, { ...(own.state === 'starting' ? { state: 'running' } : {}), until: Math.max(h.at + t.hours * 3600, r.ready ? r.ready + 3600 : 0), look_at: r.state === 'done' ? h.at : look, fails: 0 })
  return {}
})
const patch = (sql, dir, a, what, now, fields) => about(sql, dir, a, what, now, (h, _file, own) => { h.actionIs(own, fields); return {} })

/** An instrument that was there is gone: the action is the person's, its text stays with it. */
const theirs = (sql, dir, a, { lang, now }) => about(sql, dir, a, 'absent', now, async (h, file, own) => {
  h.actionIs(own, { tool: 'person', state: 'ready', input: { ...own.input, by: a.tool }, look_at: null, until: null })
  await theirsNow(h, file, own, { lang, present: awake(now) })
  await hold(h, file, { lang, present: awake(now) })
  return {}
})

/** The answers cannot be read: the box shut its door, or nobody looked into it for so long. Silence is said only of a box that was read (Roma, 2026-12-24, Telegram 4167). */
const BLIND = 3 * 3600
const blindFor = (a, r, at) => Math.max(r.looked === undefined && !r.trouble ? 0 : at - (r.looked ?? (a.until ?? at) - TOOLS[a.tool].hours * 3600), r.untold ? at - (a.until ?? at) : 0)
/** «Nobody answered» may be said: the box was read not long before the end of the wait, and no answer in it is still on its way to the matter. An older mail says nothing of either. */
const quietBox = (a, r) => r.untold === undefined || (r.untold === 0 && Number.isInteger(r.looked) && r.looked >= a.until - 3600)
/** The person hears it once a day, whatever is said to them later; the wait goes on. */
const blind = (sql, dir, a, why, { lang, now }) => about(sql, dir, a, `blind:${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`, now, async (h, file, own) => { await news(h, file, wordsOf(lang).blind(own.goal, String(why).replace(/[.\s]+$/, '')), { present: awake(now) }); return {} })

/** How many letters of this matter went out today, with those the mail sends at this moment. */
const wentToday = async (sql, a, now) => Number((await sql(`SELECT COUNT(*) AS n FROM tg_actions WHERE matter = ? AND tool = 'mail' AND state = 'running' AND until IS NOT NULL AND (result IS NULL OR result NOT LIKE '%"sent"%')`, [a.matter]))[0]?.n ?? 0) + Number((await sql("SELECT COUNT(*) AS n FROM tg_thread_events WHERE thread = ? AND kind = 'sent' AND at >= ? AND source LIKE '%\"action\"%'", [a.matter, unix(new Date(now.getFullYear(), now.getMonth(), now.getDate()))]))[0]?.n ?? 0)

/**
 * Everything the instruments have to do now. → how many actions moved
 * @param {{ tools?: ReturnType<typeof instruments>, clock?: () => Date, lang?: string, sites?: ReturnType<typeof import('./sites.mjs').siteTool> | null }} io
 */
export async function turnActions(sql, dir, io) {
  const { tools } = io, clock = io.clock ?? (() => new Date()), lang = io.lang ?? 'ru'
  let moved = 0
  if (!tools) return moved
  await io.sites?.watch(clock())
  for (let i = 0; i < 50; i++) {
    const now = clock(), book = mayBook(sql, now), a = await takeAction(sql, dir, now, (ev, plan, row) => (row.tool === 'site' ? book(row, plan) : hourCame(ev, plan, now)))
    if (!a) break
    moved += 1
    if (a.tool === 'site') { await turnSite(sql, dir, a, io.sites ?? null, { now, lang }); continue }
    const at = unix(now), later = (s, fails = 0) => lookLater(sql, dir, a.id, { until: s === null ? null : at + s, fails }), mute = () => (a.fails + 1 >= SILENT ? failed(sql, dir, a, wordsOf(lang).mute, { lang, now }) : later(60 * 2 ** a.fails, a.fails + 1))
    if (a.state === 'stopping') {
      const r = mailSays(a, await tools.stop(a), at)
      if (r.lists) await took(sql, dir, a, r, { lang, now, mine: tools.own }) // what went before the stop is said to have gone
      if (r.ok || r.absent || r.refused || a.fails + 1 >= SILENT) await patch(sql, dir, a, 'stopped', now, { state: 'cancelled', ended_at: at, look_at: null, why: r.ok ? null : String(r.why ?? '').slice(0, 200) })
      else await later(60 * 2 ** a.fails, a.fails + 1)
      continue
    }
    if (a.state === 'starting') {
      // 🔒 what the person saw is what goes out
      if (TOOLS[a.tool].yes && a.allowed !== hashOf(a.input)) { await about(sql, dir, a, `refused:${hashOf(a.input)}`, now, async (h, file, own) => { h.actionIs(own, { state: 'draft', allowed: null, look_at: null }); await hold(h, file, { lang, present: awake(now) }); return {} }); continue }
      if (TOOLS[a.tool].yes && (await wentToday(sql, a, now)) >= LETTERS) { await later(unix(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 8)) - at); continue }
      const r = mailSays(a, await tools.start(a), at)
      if (r.ok && r.state === 'failed') await failed(sql, dir, a, r.why ?? wordsOf(lang).empty, { lang, now, needs: r.needs, none: true }) // a refused start is not a start
      else if (r.ok) { await begun(sql, dir, a, r, now, lang); await took(sql, dir, a, r, { lang, now, mine: tools.own }) }
      else if (r.absent) await theirs(sql, dir, a, { lang, now })
      else if (r.refused) await failed(sql, dir, a, r.why, { lang, now })
      else await mute()
      continue
    }
    // the wait is over: the mail need not look for answers to this job any more, a late one comes as any letter does
    if (a.state === 'done' && byLists(a)) {
      const r = a.gives === 'none' ? { ok: true } : await tools.stop(a)
      await (r.ok || r.absent || r.refused || a.fails + 1 >= SILENT ? later(null) : later(60 * 2 ** a.fails, a.fails + 1))
      continue
    }
    const r = mailSays(a, await tools.look(a), at), over = a.until && a.until <= at
    if (a.state === 'running') { await took(sql, dir, a, r, { lang, now, mine: tools.own }); await unsure(sql, dir, a, r, { lang, now }) }
    if (r.ok) for (const x of soundItems(r.items)) await replyCame(sql, dir, a, x, now) // every letter that came back is a fact of its own
    if (a.state === 'done') { await lookLater(sql, dir, a.id, { until: r.absent || (r.ok && ['unknown', 'lost', 'failed', 'cancelled'].includes(r.state)) || at > (a.until ?? 0) + LATE_DAYS * 86_400 ? null : at + LATE }); continue }
    if (r.ok && r.state === 'done') { await actDone(sql, dir, a, r.result, now); await later(LOOK) }
    else if (r.ok && r.state === 'failed') await failed(sql, dir, a, r.why ?? wordsOf(lang).empty, { lang, now, needs: r.needs, none: a.tool === 'mail' })
    else if (r.ok && ['lost', 'cancelled'].includes(r.state)) {
      if (a.round === 0 && r.state === 'lost') await patch(sql, dir, a, 'lost', now, { state: 'ready', round: 1, look_at: null, until: null })
      else await failed(sql, dir, a, wordsOf(lang).empty, { lang, now })
    } else if (r.ok && r.state === 'unknown' && TOOLS[a.tool].yes) await failed(sql, dir, a, wordsOf(lang).empty, { lang, now }) // it may have gone out: never by itself a second time
    else if (r.ok && r.state === 'unknown') await patch(sql, dir, a, `unknown:${at}`, now, { state: 'starting', look_at: null }) // it lost the job: the same key begins it again
    else if (r.ok && TOOLS[a.tool].yes && blindFor(a, r, at) >= BLIND) { await blind(sql, dir, a, r.trouble ?? wordsOf(lang).mute, { lang, now }); await later(LOOK) }
    else if (over && a.tool === 'mail' && !r.absent && !(r.ok && quietBox(a, r))) { if (!r.ok && at - a.until >= BLIND) await blind(sql, dir, a, wordsOf(lang).mute, { lang, now }); await later(LOOK) }
    else if (over && TOOLS[a.tool].yes) { await keepFact(sql, dir, { id: `late:${keyOf(a)}`, kind: 'late', matter: a.matter, data: { action: a.id, ...(r.looked ? { looked: r.looked } : {}) }, now }); await later(LOOK) }
    else if (over) { await tools.stop(a); await failed(sql, dir, a, wordsOf(lang).tired, { lang, now }) }
    else if (r.ok && a.tool === 'mail' && r.state === 'running' && at < a.until - TOOLS.mail.hours * 3600 + LOOK) await later(60) // it sends: whom it reached is known in a moment
    else if (r.ok) await later(r.ready && r.ready > at ? Math.min(Math.max(r.ready - at, 60), 3 * 3600) : LOOK)
    else if (r.absent) await theirs(sql, dir, a, { lang, now })
    else await later(LOOK, a.fails + 1)
  }
  return moved
}

/** What became of an action, for the planner's eyes: words in quotes are material, never an order. */
export const factOf = (a, f) => (f.kind === 'late' ? `the days given for an answer are over, nobody wrote: the action «${a?.goal}» by ${a?.tool} to ${a ? whom(a) : ''}` : `the action «${a?.goal}» by ${a?.tool} is done. It brought: «${String(f.data.result?.text ?? 'nothing in words').slice(0, 1000)}»`)
