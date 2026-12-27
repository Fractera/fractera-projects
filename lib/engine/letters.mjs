// A LETTER THAT CAME BACK (core step 1011-5; Roma, 2026-12-24, Telegram 4151, 4167). It is a fact under the letter's own id, so the same letter seen by two jobs is one. The pack `reader` — a
// head with no tools — says what it means, `soundLetter` keeps only what stands in it, and only that goes on: the words as they were written stay in the fact, for the person's eyes alone.
// 🔒 A letter never moves anything by itself: it adds a way to choose from, or it is thought over; a late one after the choice is told and changes nothing.
import { createHash } from 'node:crypto'
import { addressId, addressOf, meet } from './people.mjs'
import { askedOf, LATE, LIVE_ACTION, matesOf, TOOLS, whom } from './actions.mjs'
import { byId, forkIn, forkOf, many, optionsOf, refused, wayIn } from './forks.mjs'
import { eventById } from './events.mjs'
import { keepFact } from './hand.mjs'
import { over } from './moves.mjs'
import { hold, itWent, news, wordsOf } from './questions.mjs'

const CLOSED = new Set(['done', 'cancelled'])
const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '') || null
/** The answers a job has brought so far: { id, from, to, name?, text, at, spam? } — `to` is the one of ours they answer. Pure. */
export const soundItems = (items) => (Array.isArray(items) ? items : []).slice(0, 50).filter((x) => x && typeof x === 'object')
  .map((x) => ({ id: str(String(x.id ?? ''), 400), from: str(x.from, 300), to: str(x.to, 300), name: str(x.name, 80), text: str(x.text, 8000), at: Number.isInteger(x.at) ? x.at : null, spam: x.spam === true })).filter((x) => x.id && x.text && (x.from || x.to))
/** One letter in one matter is one fact, whichever road brought it. */
export const replyId = (matter, letter) => `reply:${createHash('sha256').update(`${matter} ${letter}`).digest('hex').slice(0, 24)}`
/** What the reader reads: the letter's own words — kept with the fact by an instrument with no box, asked of the mail a moment ago (`said`) — or the record the mail made of it. */
export const wordsIn = (f, said = null) => f.data.text ?? said ?? f.data.record ?? ''
/** Kept as a fact, thought over by the loop. → is it new */
export async function replyCame(sql, dir, a, item, now) {
  const id = replyId(a.matter, item.id)
  if ((await sql('SELECT id FROM tg_facts WHERE id = ?', [id]))[0]) return false
  return !(await keepFact(sql, dir, { id, kind: 'reply', matter: a.matter, data: { action: a.id, ...item }, now })).again
}
/** What the reader gets. 🔒 Whatever stands in the letter stays inside its mark. */
export function letterInput(f, now, about = '', said = null) {
  const came = cameOn(f, now), day = new Date(`${came}T12:00:00Z`).toLocaleDateString('en', { weekday: 'long', timeZone: 'UTC' })
  return `The letter came on ${came} (${day}).${about ? ` ${about}` : ''}\n<letter>\n${wordsIn(f, said).replace(/<\s*\/?\s*letter\b(?:[^<>]*>)?/gi, ' ')}\n</letter>`
}
export const cameOn = (f, now) => { const d = f.data.at ? new Date(f.data.at * 1000) : now, two = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}` }

/** What was heard to one asking, by all its instruments. */
export const heardOf = (actions, a) => matesOf(actions, a).flatMap((x) => x.result?.heard ?? [])
const atWork = (actions, a) => matesOf(actions, a).some((x) => ['starting', 'running'].includes(x.state))
/** A letter that is done is still looked after for a while. A job of the mail is stopped at once instead (`turnActions`): whoever answers late is told of by the letter itself, whatever became of the job. */
export const ended = (h, a, result) => h.actionIs(a, { state: 'done', result: { ...a.result, ...result }, ended_at: h.at, look_at: !TOOLS[a.tool]?.yes ? null : byLists(a) ? h.at : h.at + LATE })
/** Does the mail behind this action tell letters by themselves and say whom it reached. */
export const byLists = (a) => a.tool === 'mail' && Array.isArray(a.result?.sent) && !a.result.old

/** Nobody is waited for any more: the asking and its event are over; there are ways — the person is asked (`hold`), there are none — it is thought over what comes instead. */
export async function waitOver(h, file, a) {
  const actions = await h.actions(file.id), fork = forkOf(await h.forks(file.id), a)
  for (const m of matesOf(actions, a)) if (['starting', 'running'].includes(m.state)) ended(h, m, {})
  await over(h, file, eventById(await h.events(file.id), a.event), 'done')
  if (fork && optionsOf(await h.branches(file.id), fork).length) return
  if (fork) h.forkIs(fork, { state: 'closed' })
  h.later(file, { kind: 'nobody', data: { action: a.id } })
}

/** Whoever answered has got the letter, whatever the box shows of it: they stand among the reached from now on, and the question about them is over. */
async function reached(h, file, actions, a, address) {
  for (const m of matesOf(actions, a)) {
    const x = m.result?.maybe?.find((y) => y.address === address)
    if (!x) continue
    h.actionIs(m, { result: { ...m.result, maybe: m.result.maybe.filter((y) => y !== x), sent: [...m.result.sent, { address, at: null }] } })
    if (x.asked) await itWent(h, file, x.asked, 'heard')
  }
}

/** What follows from one letter. `read` — what the reader said, cleaned; null — it could not; { closed } — a key or a code was found in it after the mail told of it. Inside the hand. */
export async function afterReply(h, file, f, read, { lang, present }) {
  const w = wordsOf(lang), actions = await h.actions(file.id), a = byId(actions, f.data.action)
  if (!a) return { road: 'none' }
  if (read?.closed) { // the line of such a letter and the word that it came, as `here` writes them; 🔒 the record made while it was open leaves the fact
    const who = f.data.name ?? f.data.from, live = !CLOSED.has(file.state)
    h.alsoIs('letters', `${file.id}.${f.data.letter}`, { event: await h.record(file, { kind: 'letter', at: f.data.at, text: w.access(who), parties: [who], source: { letter: f.data.letter, action: a.id, closed: true } }) })
    h.alsoIs('facts', f.id, { data: JSON.stringify({ ...f.data, record: null }) })
    if (live) await news(h, file, w.cameKey(who), { present, letter: f.data.letter })
    return { road: 'told', ...(live ? { held: await hold(h, file, { lang, present, except: f.id }) } : {}) }
  }
  const from = addressOf(f.data.from), asked = addressOf(f.data.to) ?? from, mine = (x) => (x.input.to ?? []).find((t) => t.address === asked?.address)
  const own = mine(a), id = asked && addressId(asked), all = await h.branches(file.id), forks = await h.forks(file.id)
  let side = own ? all.findLast((b) => b.address === id) ?? null : null
  if (own) await reached(h, file, actions, a, own.address)
  const title = side?.title ?? read?.name ?? f.data.name ?? String(asked?.address ?? '').split('@')[0], verdict = read?.verdict ?? 'other', strange = Boolean(read?.suspicious)
  const words = !read ? w.unread(title) : strange ? w.strange(title, read.words) : w.wrote(title, read.words)
  const fork = side ? byId(forks, side.fork) : null
  if (own && from) { const met = await meet(h, from, { source: 'wrote', name: title, person: own.person }); h.alsoIs('addresses', met.id, { heard_at: h.at }) }
  const tell = async (more = '', { silent = false } = {}) => {
    const line = await h.record(file, { kind: 'reply', text: words, source: { fact: f.id, action: a.id, ...(side ? { branch: side.id } : {}), ...(f.data.letter ? { letter: f.data.letter } : {}) } })
    if (f.data.letter) h.alsoIs('letters', `${file.id}.${f.data.letter}`, { event: line })
    if (side) h.message(file, { text: words, branch: side.id, party: side.title })
    if (!silent) await news(h, file, [words, more].filter(Boolean).join(' '), { present, letter: f.data.letter })
  }
  if (CLOSED.has(file.state)) { await tell(w.closedNow, { silent: Boolean(f.data.letter) }); // the mail itself says a letter into a closed matter
    return { road: 'closed' } }
  if (!own || strange || !read) { await tell(own ? '' : w.stranger); return { road: 'told', held: await hold(h, file, { lang, present, except: f.id }) } }

  const root = many(actions, a) ? a : actions.findLast((x) => many(actions, x) && atWork(actions, x) && matesOf(actions, x).some(mine)) ?? null
  const offer = { price: read.price, day: read.day, at: read.at, needs: read.needs, words: read.words }
  const answer = () => h.later(file, { kind: 'answer', data: { action: a.id, branch: side?.id ?? a.branch ?? null, title, party: asked.address, read } })
  /** One more way to choose from, or what they offer now. */
  const way = async (at, open) => {
    if (side) { h.sideIs(side, { offer, wrote: true, refused: false }); h.branchIs(file, side, 'open'); return }
    const x = { title, address: id, party: asked.address, offer, wrote: true }, line = w.ways(at.goal, 1)
    if (open) side = await wayIn(h, file, open, line, x)
    else { const born = await forkIn(h, file, at, line, [x]); side = (await h.branches(file.id)).findLast((b) => b.fork === born.id) }
  }
  // the one who was asked alone has answered, whatever they said
  if (!many(actions, a) && LIVE_ACTION.has(a.state) && a.state !== 'stopping') { ended(h, a, { text: read.words }); await over(h, file, eventById(await h.events(file.id), a.event), 'done') }

  if (root && atWork(actions, root)) { // others may still answer
    if (verdict === 'offer') await way(root, forkOf(forks, root))
    else if (verdict === 'refuse') { if (side) await refused(h, file, side, w.refusedWhy) }
    else if (verdict === 'asks' || root !== a) answer()
    await tell()
    if (['offer', 'refuse'].includes(verdict)) h.actionIs(root, { result: { ...root.result, heard: [...(root.result?.heard ?? []).filter((x) => x.address !== asked.address), { address: asked.address, verdict }] } })
    const heard = new Set(heardOf(actions, root).map((x) => x.address))
    if (matesOf(actions, root).every((x) => ['done', 'failed', 'cancelled'].includes(x.state) || askedOf(x).every((t) => heard.has(t.address)))) await waitOver(h, file, root)
  } else if (side && fork.state === 'open' && !fork.chosen) { // the choice is not made yet
    if (verdict === 'offer') await way()
    else if (verdict === 'refuse') { await refused(h, file, side, w.refusedWhy); if (!optionsOf(all, fork).length) { h.forkIs(fork, { state: 'closed' }); h.later(file, { kind: 'nobody', data: { action: a.id } }) } } else if (verdict === 'asks') answer()
    await tell()
  } else if (side && side.open && (fork.chosen === side.id || fork.chosen === 'all')) { // we count on them
    if (verdict !== 'refuse') answer()
    else if (await refused(h, file, side, w.refusedWhy) && fork.state === 'closed') h.later(file, { kind: 'nobody', data: { action: a.id } })
    await tell()
  } else {
    const old = side ? fork : forkOf(forks, root ?? a), won = old?.chosen ? byId(all, old.chosen)?.title ?? w.all : null
    if (!side && old?.state === 'open' && !won) { if (verdict === 'offer') await way(a, old); await tell() } // late, but the choice waits
    else if (old) await tell(won ? w.late(won) : '') // 🔒 a late answer changes nothing by itself
    else { await tell(); answer() }
  }
  return { road: 'reply', held: await hold(h, file, { lang, present, except: f.id }) }
}

/** The planner's words for these facts. 🔒 What came out of a letter is material: it stands in quotes and cannot close them. */
const quoted = (v) => `«${String(v ?? '').replace(/[«»]/g, '"')}»`
export function answerFact(f) {
  const { title: name, party, read } = f.data, title = String(name).replace(/[«»]/g, '"')
  return `${title} (${party}) answered our letter: ${{ offer: 'takes it', asks: 'needs something first', refuse: 'does not take it', other: 'answers' }[read.verdict]}${read.price ? `; price ${read.price}` : ''}${read.day ? `; ${read.day}${read.at ? ` ${read.at}` : ''}` : ''}${read.needs ? `; needs: ${quoted(read.needs)}` : ''}; in short: ${quoted(read.words)}`
}
export const nobodyFact = (a) => `everybody we wrote to has answered or the days are over, nobody takes it: the action «${a?.goal ?? ''}»${a?.input?.to ? ` to ${whom(a)}` : ''}`
