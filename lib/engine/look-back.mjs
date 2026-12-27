// A NEW MATTER LOOKS BACK (core step 1015; Roma, 2026-12-26, Telegram 5016: «идентификатор дела создаем по письму», «чтобы была всегда связь дела со всеми письмами которую его сопровождают»). Born by any road — the planner, the agent's
// `add`, the Mini App, a talk of the mail — it asks the mail once which letters came before it: those of its own talks become lines of its history by code, the rest (its people's other letters) is kept to be offered in one question.
// 🔒 The birth waits for nothing: what is owed is read from the tables, never written beside the birth, so no stop can lose it, and a matter that is erased owes nothing. Two debts: a live matter born after this release with no fact
// `look:<matter>`; a letter that stands in a live matter and has no line there. The mail silent, on hold or with no box — nothing is written and it is asked again. No message for any of these letters: the person has seen them.
// A talk that asks for a matter (`tg_candidates`) becomes one here too, under the id its letters stand on already, or is refused.
import { catalogOf } from '../cron/pen.mjs'
import { neighbourFetch } from '../neighbour.mjs'
import { defaultAt, planCheck } from '../projects/clock.mjs'
import { nodeOf } from '../projects/threads.mjs'
import { inMatter, lead } from './events.mjs'
import { actionRow, tell } from './hand.mjs'
import { replyId } from './letters.mjs'
import { LIVE_STATES } from './live-list.mjs'
import { address, answers, bookOf, otherSide, recordOf, REFUSED_FOR, refuseIn, soundRecord } from './mail-in.mjs'
import { wordsOf } from './questions.mjs'

/** Letters in one answer of the mail; by meaning; answers read for one matter; matters asked about in one turn. */
const LIMIT = 50, BY_MEANING = 20, PAGES = 10, MATTERS = 8
/** The mail leaves out a letter it does not yet know as told: a row younger than this waits for its record, an older one gets a line of who and when. In seconds. */
const FRESH = 15 * 60
/** A silent mail is asked again after a minute, two, four … never later than this; a matter that broke waits as long. In seconds. */
const REST = 600
const unix = (d) => Math.floor(d.getTime() / 1000)
const read = (v, no) => { try { return JSON.parse(v ?? 'null') ?? no } catch { return no } }
const marks = (list) => list.map(() => '?').join(', ')
const factId = (matter) => `look:${matter}`

/** The mail's door. → { letters, more, meaning } · { refused } — it understood and says no · { why } — silent, on hold, no box: asked again. Nothing of a letter goes to a log.
 *  @param {{ fetchNeighbour?: typeof neighbourFetch, env?: Record<string, string | undefined>, ms?: number }} [io] */
export const mailFind = ({ fetchNeighbour = neighbourFetch, env = process.env, ms = 10_000 } = {}) => async (body) => {
  let t
  const over = new Promise((r) => { t = setTimeout(() => r({ why: 'the mail is silent' }), ms) })
  const asked = (async () => {
    const r = await fetchNeighbour('provides:mailbox', '/api/mail-find', { method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(ms) }, { env })
    if (r.status === 422) return { refused: true }
    const b = await r.json().catch(() => null)
    if (!r.ok || b?.ok !== true || !Array.isArray(b.letters) || b.needs) return { why: `the mail answered ${r.status}` }
    return { letters: b.letters, more: b.more === true, meaning: b.meaning === true }
  })().catch(() => ({ why: 'the mail is silent' }))
  return Promise.race([asked, over]).finally(() => clearTimeout(t))
}

/** What each of these matters is known to the mail by: the talks its letters stand in, the people it writes to; `bare` — its letters with no line, unless an answer among them still waits for the reader. Three reads for all of them. */
async function keysFor(sql, ids) {
  const out = new Map(ids.map((id) => [id, { rows: [], reads: new Set(), to: [] }]))
  for (let i = 0; i < ids.length; i += 400) {
    const part = ids.slice(i, i + 400), of = `matter IN (${marks(part)})`
    for (const r of await sql(`SELECT * FROM tg_letters WHERE ${of} AND state != 'maybe' ORDER BY at, rowid`, part)) out.get(r.matter).rows.push(r)
    for (const f of await sql(`SELECT id, matter FROM tg_facts WHERE ${of} AND kind = 'reply' AND state = 'new'`, part)) out.get(f.matter).reads.add(f.id)
    for (const a of await sql(`SELECT * FROM tg_actions WHERE ${of} AND tool = 'mail' AND state != 'cancelled' ORDER BY created_at, rowid`, part)) { const { input } = actionRow(a); out.get(a.matter).to.push(...(Array.isArray(input.to) ? input.to : []).map((x) => x?.address)) }
  }
  return new Map([...out].map(([matter, { rows, reads, to }]) => {
    const last = new Map(rows.map((r) => [r.thread, r])), here = rows.filter((r) => r.state === 'here')
    return [matter, {
      // the person's last word about a talk: its last letter was taken out — the talk is not this matter's any more
      threads: [...last].filter(([, r]) => r.state === 'here').map(([t]) => t), out: new Set([...last].filter(([, r]) => r.state === 'no').map(([t]) => t)),
      // one address that is none, and the mail refuses the whole question
      addresses: [...new Set([...here.map((r) => r.address), ...to].map(address).filter(Boolean))], bare: here.filter((r) => !r.event && !reads.has(replyId(matter, r.letter))),
    }]
  }))
}
const keysOf = async (sql, matter) => (await keysFor(sql, [matter])).get(matter)
/** Does it still have to ask? Once; one that had nothing but its title to ask by, while nobody looks by meaning, asks again when it has a talk or a person. */
const dueNow = (fact, { threads, addresses }) => { if (!fact) return true; const d = read(fact.data, {}); return d.by === 'about' && !d.meaning && threads.length + addresses.length > 0 }

/** Everybody who owes a question to the mail now, the latest born first. */
async function owing(sql) {
  const live = `n.kind = 'file' AND n.state IN (${marks(LIVE_STATES)})`, [since] = await sql("SELECT at FROM tg_mirror WHERE key = 'look:since'", [])
  const born = since ? await sql(`SELECT n.*, f.id AS look, f.data AS look_data FROM tg_nodes n LEFT JOIN tg_facts f ON f.id = 'look:' || n.id WHERE ${live} AND n.created_at >= ? AND (f.id IS NULL OR (f.data LIKE '%"by":"about"%' AND (n.id IN (SELECT matter FROM tg_letters WHERE state = 'here') OR n.id IN (SELECT matter FROM tg_actions WHERE tool = 'mail' AND state != 'cancelled')))) ORDER BY n.created_at DESC, n.rowid DESC`, [...LIVE_STATES, since.at]) : []
  const bare = await sql(`SELECT n.* FROM tg_nodes n WHERE ${live} AND n.id IN (SELECT matter FROM tg_letters WHERE state = 'here' AND event IS NULL) ORDER BY n.created_at DESC, n.rowid DESC`, LIVE_STATES)
  const out = new Map()
  for (const n of [...born, ...bare]) {
    const had = out.get(n.id) ?? { file: nodeOf(n), due: false }
    if ('look' in n) had.fact = n.look ? { data: n.look_data } : null
    out.set(n.id, had)
  }
  const list = [], all = out.size ? await keysFor(sql, [...out.keys()]) : new Map()
  for (const x of out.values()) {
    const keys = all.get(x.file.id), due = x.fact !== undefined && dueNow(x.fact, keys)
    if (due || keys.bare.length) list.push({ ...x, keys, due })
  }
  return list
}

/** The first page of a matter's question: until its birth; asked again by one who had only a title — until now, for its people's letters since then found no matter. Pure. */
export function questionOf({ file, keys, due, fact }, lang, now) {
  const until = Math.max(due ? (fact ? now : file.created_at) : 0, ...keys.bare.map((r) => r.at)), threads = (due ? [...new Set([...keys.threads, ...keys.bare.map((r) => r.thread)])] : [...new Set(keys.bare.map((r) => r.thread))]).slice(0, LIMIT), addresses = due ? keys.addresses.slice(0, LIMIT) : []
  if (!threads.length && !addresses.length) return { about: file.title, limit: BY_MEANING, lang }
  return { ...(threads.length ? { threads } : {}), ...(addresses.length ? { addresses } : {}), until, limit: LIMIT, lang }
}

/** All that is asked for one matter: the mail gives the latest first, so the older letters of its talks are asked for until there are none. The mail silent in the middle — nothing of it counts. */
async function gather(find, x, lang, now) {
  const body = questionOf(x, lang, now), first = await find(body)
  if (first.why || first.refused) return first
  const seen = new Map(first.letters.filter((l) => l?.id).map((l) => [l.id, l]))
  let page = first, more = first.more
  for (let i = 1; more && body.threads && i < PAGES; i += 1) {
    const oldest = Math.min(...page.letters.map((l) => l?.at).filter(Number.isInteger))
    if (!Number.isFinite(oldest)) break
    // the second itself is asked for again: another letter of it may have been left out
    page = await find({ threads: body.threads, until: oldest + 1, limit: LIMIT, lang })
    if (page.why || page.refused) return page.why ? page : { letters: [...seen.values()], more, meaning: first.meaning, by: 'keys' }
    const fresh = page.letters.filter((l) => l?.id && !seen.has(l.id))
    for (const l of fresh) seen.set(l.id, l)
    more = page.more && fresh.length > 0
  }
  return { letters: [...seen.values()], more: first.more, meaning: first.meaning, by: body.about ? 'about' : 'keys' }
}

/** Where these letters stand by now: in this matter, in another live one or on a talk that asks for a matter. */
async function standing(h, id, letters) {
  const mine = new Map(), away = new Set()
  for (let i = 0; i < letters.length; i += 400) {
    const part = letters.slice(i, i + 400).map((l) => l.id)
    for (const r of await h.sql(`SELECT l.*, n.state AS of_state, c.state AS asks FROM tg_letters l LEFT JOIN tg_nodes n ON n.id = l.matter LEFT JOIN tg_candidates c ON c.id = l.matter WHERE l.letter IN (${marks(part)})`, part)) {
      if (r.matter === id) mine.set(r.letter, r)
      else if (r.state === 'here' && (LIVE_STATES.includes(r.of_state) || (!r.of_state && r.asks === 'open'))) away.add(r.letter)
    }
  }
  return { mine, away }
}
/** A line of the history, at the letter's own hour, and its row. */
async function stand(h, file, l, line, { proof, action = null, had = null }) {
  const event = await h.record(file, { kind: 'letter', at: l.at, ...line, source: { letter: l.id, ...(action ? { action } : {}) } })
  if (had) h.alsoIs('letters', had.id, { event, state: 'here', ...(l.language ? { language: l.language } : {}), ...(had.state === 'here' ? {} : { proof, action, updated_at: h.at }) }) // its hour of standing is not touched: `mail-move.mjs` reads the person's order by it
  else h.also('letters', { id: `${file.id}.${l.id}`, matter: file.id, letter: l.id, thread: l.thread, mine: l.mine ? 1 : 0, at: l.at, address: l.address, action, proof, state: 'here', event, language: l.language ?? null, quiet: 1, created_at: h.at, updated_at: h.at })
}

/** What the mail said becomes the matter's, decided on what stands there now. Inside the hand. → { lines, offers } */
async function settleIn(h, file, got, lang) {
  if (!file) return { lines: 0, offers: 0 } // erased meanwhile: it owes nothing, and nothing of it is written
  const w = wordsOf(lang), keys = await keysOf(h.sql, file.id), [fact] = await h.sql('SELECT * FROM tg_facts WHERE id = ?', [factId(file.id)]), due = got.due && dueNow(fact, keys), last = h.at
  const letters = (got.letters ?? []).map((x) => soundRecord(x).letter).filter(Boolean).map((l) => ({ ...l, at: Math.min(l.at, last), address: otherSide(l) })).sort((a, b) => a.at - b.at)
  const { mine, away } = await standing(h, file.id, letters), book = await bookOf(h.sql, letters.slice(-LIMIT * PAGES)), threads = new Set(keys.threads), bare = new Map(keys.bare.map((r) => [r.letter, r])), offers = []
  const quiet = new Set((await h.sql("SELECT thread FROM tg_candidates WHERE state = 'no' AND last_at > ?", [h.at - REFUSED_FOR])).map((c) => c.thread))
  let lines = 0
  const put = async (l, how, line = recordOf(w, l)) => { await stand(h, file, l, line, how); lines += 1 }
  for (const l of letters) {
    const had = mine.get(l.id), lineless = bare.get(l.id)
    if (lineless) { bare.delete(l.id); await put({ ...l, at: lineless.at }, { proof: lineless.proof, action: lineless.action, had: lineless }); continue }
    if (!due || away.has(l.id) || (had && had.state !== 'maybe')) continue
    const { places } = book.place(l), own = places.find((p) => p.matter === file.id), others = places.filter((p) => p.matter !== file.id && p.by !== 'address' && !book.over(p.matter))
    // it answers a letter of ours that is still at work: the mail has not told of it, and when it does the reader reads it and the plan moves
    const a = own?.by === 'answer' ? book.acts.get(own.action) : null
    if (a && !l.mine && (l.answers || l.at >= a.created_at) && answers(a, own, l, h.at)) continue
    if (threads.has(l.thread)) { if (own || !others.some((p) => ['answer', 'tag'].includes(p.by))) await put(l, { proof: own?.by ?? 'thread', action: own?.action ?? null, had }); continue }
    // not of its talks: it is offered, never taken by code. Not what belongs to another matter or came out of one that is gone, not a talk the person refused, not a stranger's server
    if (had || others.length || !book.known(l) || keys.out.has(l.thread) || quiet.has(l.thread) || l.spam || l.kind !== 'letter' || !(l.mine || l.from.proven)) continue
    offers.push({ id: l.id, thread: l.thread, mine: l.mine, at: l.at, address: l.address, language: l.language, ...recordOf(w, l) })
  }
  // the mail does not know them any more: a line of who and when, so that none stands in the matter unseen
  for (const r of bare.values()) if (r.updated_at <= h.at - FRESH) await put({ id: r.letter, at: r.at }, { proof: r.proof, action: r.action, had: r }, { text: r.mine ? w.mineTo(r.address ?? '✉️') : `${r.address ?? '✉️'}.`, parties: [] })
  if (due) {
    const kept = { data: JSON.stringify({ by: got.by, meaning: got.meaning === true, more: got.more === true, ...(got.refused ? { refused: true } : {}) }), answer: JSON.stringify({ offers }) }
    if (fact) h.alsoIs('facts', fact.id, { ...kept, at: h.at })
    else h.also('facts', { id: factId(file.id), matter: file.id, kind: 'looked', at: h.at, state: 'done', deeds: '{}', ...kept })
  }
  return { lines, offers: offers.length }
}

/** What this process remembers between two turns: a turn at work, the silence of the mail, matters that broke. Lost with it — asked a little earlier. */
export const restOf = () => ({ busy: false, until: 0, fails: 0, owed: 0, skip: new Map() })
const REMEMBERED = restOf()

/**
 * One turn: talks nobody answered for thirty days stop asking for a matter; then the mail is asked for every matter that owes it. Beside the minute, never waited for.
 * @param {import('./hand.mjs').Sql} sql @param {string} dir
 * @param {{ find: ReturnType<typeof mailFind>, lang?: string, clock?: () => Date, rest?: ReturnType<typeof restOf> }} io
 * @returns {Promise<{ asked: number, lines: number, offers: number, owed: number }>} `owed` — how many still wait for the mail
 */
export async function lookBack(sql, dir, { find, lang = 'ru', clock = () => new Date(), rest = REMEMBERED }) {
  const out = { asked: 0, lines: 0, offers: 0, owed: 0 }
  if (rest.busy) return out
  rest.busy = true
  try {
    await silentOver(sql, dir, clock())
    const now = unix(clock())
    if (rest.until > now) return { ...out, owed: rest.owed }
    const all = (await owing(sql)).filter((x) => !(rest.skip.get(x.file.id) > now))
    out.owed = all.length
    for (const x of all.slice(0, MATTERS)) {
      try {
        const got = await gather(find, x, lang, now)
        // one mail for all: silent for this matter, it is silent for the others too
        if (got.why) { rest.fails += 1; rest.until = now + Math.min(60 * 2 ** (rest.fails - 1), REST); rest.owed = out.owed; break }
        rest.fails = 0
        const r = await inMatter(sql, dir, { kind: 'look-back', matter: x.file.id, now: clock() }, (h, file) => settleIn(h, file, { by: 'keys', ...got, due: x.due }, lang))
        out.asked += 1; out.lines += r.lines; out.offers += r.offers; out.owed -= 1
      } catch (e) {
        rest.skip.set(x.file.id, now + REST)
        console.error(`[look-back] the matter ${x.file.id} is asked about later: ${String(e?.message ?? e).slice(0, 200)}`)
      }
    }
    return out
  } finally { rest.busy = false }
}

/** What was found beside its talks and waits for the person's word: «Добавить 3 письма?». @returns {Promise<{ id: string, thread: string, mine: boolean, at: number, address: string | null, text: string, parties: string[] }[]>} */
export const offered = async (sql, matter) => read((await sql('SELECT answer FROM tg_facts WHERE id = ?', [factId(matter)]))[0]?.answer, {}).offers ?? []
/** The person's word about them: `yes` — each that stands nowhere else by now gets its line at its own hour; `no` — they are forgotten. Asked once. Inside the hand. → how many came */
export async function takeOffered(h, file, yes) {
  const list = await offered(h.sql, file.id)
  if (!list.length) return 0
  h.alsoIs('facts', factId(file.id), { answer: JSON.stringify({ offers: [] }) })
  if (!yes) return 0
  const { mine, away } = await standing(h, file.id, list), fresh = list.filter((l) => !away.has(l.id) && (!mine.has(l.id) || mine.get(l.id).state === 'maybe'))
  for (const l of fresh) await stand(h, file, l, { text: l.text, parties: l.parties }, { proof: 'person', had: mine.get(l.id) ?? null })
  return fresh.length
}

// ── a talk that asks for a matter ──
const candidate = async (h, id) => (await h.sql('SELECT * FROM tg_candidates WHERE id = ?', [String(id ?? '')]))[0] ?? null
/**
 * «Завести дело»: the matter is born at once under the id its letters stand on already, with its first check on the clock; the mail is not waited for — the lines of its letters come by the look back. Pressed twice, or by two at once, it is one.
 * @param {import('./hand.mjs').Sql} sql @param {string} dir @param {{ candidate: string, project?: string, now?: Date }} press @returns {Promise<{ ok: true, matter: string } | { ok: false, why: 'gone' }>}
 */
export const bearCandidate = (sql, dir, { candidate: id, project = 'focus/current', now = new Date() }) => tell(sql, dir, { kind: 'mail-born', now }, async (h) => {
  const c = await candidate(h, id)
  if (c?.state === 'born' && (await h.file(c.id))) return { ok: true, matter: c.id }
  if (c?.state !== 'open') return { ok: false, why: 'gone' }
  const file = await h.bear({ id: c.id, project, title: c.title }), { entry } = planCheck(h.plan, file, { at: defaultAt(now), check: 0 }, { events: catalogOf(dir), now })
  await lead(h, file, { step: null, entry })
  h.alsoIs('candidates', c.id, { state: 'born' })
  return { ok: true, matter: c.id }
})
/** «Не нужно»: it asks no more, its letters stand nowhere, its talk is quiet for thirty days. Nothing of it was in the graph. */
export const refuseCandidate = (sql, dir, { candidate: id, now = new Date() }) => tell(sql, dir, { kind: 'mail-refused', now }, async (h) => {
  const c = await candidate(h, id)
  if (!c || c.state === 'born') return { ok: false, why: 'gone' }
  if (c.state === 'open') await refuseIn(h, c, { last_at: h.at })
  return { ok: true }
})
/** Thirty days without a letter, or the matter of a guess is over: a talk that asks and a guess end by themselves. No refusal of the person's: the next letter of a talk may ask for a matter again. One read in a minute with nothing to end. */
async function silentOver(sql, dir, now) {
  const until = unix(now) - REFUSED_FOR, live = marks(LIVE_STATES), over = `SELECT 'talk' AS what, id FROM tg_candidates WHERE state = 'open' AND last_at < ?
    UNION ALL SELECT 'guess', g.id FROM tg_letters g LEFT JOIN tg_nodes n ON n.id = g.matter AND n.kind = 'file' LEFT JOIN tg_candidates c ON c.id = g.matter AND c.state = 'open' WHERE g.state = 'maybe' AND (g.updated_at < ? OR (n.id IS NULL AND c.id IS NULL) OR n.state NOT IN (${live})) LIMIT 50`, of = [until, until, ...LIVE_STATES]
  if (!(await sql(over, of)).length) return
  await tell(sql, dir, { kind: 'mail-refused', now }, async (h) => { for (const x of await h.sql(over, of)) if (x.what === 'talk') await refuseIn(h, x); else h.alsoIs('letters', x.id, { state: 'no', why: null, updated_at: h.at }) })
}
