// AN ACT IS SAID IN A MATTER'S OWN CHAT AND IN THE BOT TOO (core step 1024; Roma, 2026-12-27, Telegram 5164: «Взаимодействие с делами и в основном чате и в чате дела должно происходить при помощи голосовых в том
// числе»). The plan's chat hears every phrase by the engine already (`desk-door.mjs`); in these two somebody else answers, so the engine is asked ONLY for acts: what is none of them goes its usual way with the very same
// words, and nothing was written. The answer stands where the words were said, and nowhere else (`placeKey`). The core looks for this file: it is here — the command `npm run projects -- acts` is there.
import { ymd } from '../cron/occurs.mjs'
import { personZone } from '../projects/telegram.mjs'
import { newId } from '../projects/threads.mjs'
import { askedAt, freeBy, plainAsk } from './acts-ask.mjs'
import { mayAct } from './acts-read.mjs'
import { keepFact, tell } from './hand.mjs'
import { pressed } from './loop.mjs'

/**
 * Words said in a matter's chat or in the bot. A key of the question about acts that stands there is pressed at once; else they are kept to be thought over, for acts alone. → { fact, again? } — `work` does the
 * rest, its answer is the fact's; null — no act can be in these words, nobody was asked
 * @param {{ sql: import('./hand.mjs').Sql, dir: string, env?: Record<string, string | undefined>, lang?: string, zone?: string, now?: Date, person: { who: string | null, alone: boolean }, day?: any }} at
 * @param {{ id: string, text: string, where: { matter?: string, bot?: string }, talk?: Record<string, unknown> | null, of?: string | null, all?: boolean, soft?: boolean }} said `id` — the message's own: it came twice, it is one; `talk` — the run of the matter's
 *   secretary these words go to when there is no act in them; `of` — the matter the bot's router read in them; `all` — the net of stems is not asked; `soft` — whoever called has another way: a head at its limit is no reason to wait
 */
export async function heardActs({ sql, dir, env = process.env, lang = 'ru', zone = null, now = new Date(), person, day }, { id, text, where, talk = null, of = null, all = false, soft = false }) {
  const words = String(text ?? '').trim().slice(0, 4000), fact = `acts:${id}`
  if (!words) return null
  const [had] = await sql('SELECT answer FROM tg_facts WHERE id = ?', [fact]), asked = had ? null : await askedAt(sql, where), key = asked ? plainAsk(asked, words, ymd(now)) : null
  let press = had ? JSON.parse(had.answer ?? '{}').press ?? null : null
  if (key) { // written down before it is pressed: the same message again presses the same key, never another one
    press = { question: asked.id, value: key }
    await tell(sql, dir, { id: fact, kind: 'acts', matter: asked.matter, data: { text: words, where }, now }, () => ({ road: 'pressed', press }))
  }
  if (press) await pressed(sql, dir, { ...press, now, lang, byWords: true, free: freeBy({ sql, dir, person, zone: zone ?? personZone(env), now, day }) })
  if (had || key) return { fact, ...(had ? { again: true } : {}) }
  if (!asked && !all && !mayAct(words)) return null
  await keepFact(sql, dir, { id: fact, kind: asked || where.matter || of ? 'said' : 'new', matter: asked?.matter ?? where.matter ?? of ?? newId(), now,
    data: { text: words, title: words.replace(/\s+/g, ' ').slice(0, 200), only: true, where, ...(of && !asked ? { of } : {}), tg: person?.who ?? null, ...(talk ? { talk } : {}), ...(soft ? { soft: true } : {}) } })
  return { fact }
}

const ASK = { shift: 'when', alike: 'which' }
/** What became of them → { road: 'acts', did, ask, text } | { road: 'none' } | { road: 'waits' } — not thought over yet. The road is `acts` for a pressed key too. */
export async function actsCame(sql, fact) {
  const read = async (id) => { const [f] = await sql('SELECT state, answer FROM tg_facts WHERE id = ?', [id]); return f?.answer ? JSON.parse(f.answer) : f?.state === 'done' ? {} : null }
  let a = await read(fact)
  if (!a) return { road: 'waits' }
  if (a.road === 'pressed') a = await read(`press:${a.press?.question ?? a.question}`) ?? {}
  return a.road === 'acts' ? { road: 'acts', did: a.did ?? [], ask: a.ask ? ASK[a.ask] ?? a.ask : null, text: a.text ?? null } : { road: 'none' }
}
