// A TASK THE PERSON GAVE BY ONE PRESS (core step 1042, plan 12; the agreed screen 73): «Найди свободное время на стрижку рядом со мной». Its words stand in the HQ's chat of the day as their own, a matter is born of them,
// and that matter's own secretary searches the internet: the chat of a day does not search by itself. Nobody thinks whether to bear it (the press is the order), and an open question of that chat is left alone: this is no answer to it.
// 🔒 One press is one matter and one run: everything goes by the number the phone made for the press (`press`), and the same number said twice finds what was done. A run that did not start is started by the next press.
import { runMatter } from '../matters/dispatch.mjs'
import { handTask, routeOf } from '../matters/hand.mjs'
import { treeOf } from '../projects/matter-card.mjs'
import { deskSay } from './desk.mjs'
import { tell } from './hand.mjs'

export const PRESS = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
/** What the secretary is asked beside their words. Nothing in a browser is promised here: the free hours and the booking come later. */
const HOW = ' Search the internet for it now and answer with two or three real options, each with its address or link. Where they are and in which language to search: what this node knows of them, else ask it in one short question. ' +
  'Say plainly what you could not see (free hours stand behind the booking pages). Book nothing, write to nobody, open nothing in their Chrome.'
const SAID = { ru: 'Завёл дело «{title}». Ищу в интернете и напишу, когда найду.', en: 'I opened the matter “{title}”. I am searching the internet and will write when I find it.' }

const going = new Map()
/** @param {{ sql: any, dir: string, env?: Record<string, string | undefined>, lang?: string, zone?: string, person: { who: string | null }, now?: Date, fetchImpl?: typeof fetch }} at
 *  @param {{ press: string, text: string }} said @returns {Promise<{ ok: true, matter: string } | { ok: false, why: string }>} */
export function seek(at, said) {
  // two requests of one press at one moment go as one
  let p = going.get(said.press)
  if (!p) { p = once(at, said).finally(() => going.delete(said.press)); going.set(said.press, p) }
  return p
}

async function once({ sql, dir, env = process.env, lang = 'ru', zone, person, now = new Date(), fetchImpl = fetch }, { press, text }) {
  const words = String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, 200), tg = person.who ?? null, matter = `m${press.replace(/-/g, '')}`.slice(0, 32)
  if (!words || !PRESS.test(press)) return { ok: false, why: 'no-words' }
  const tree = treeOf(dir), project = tree.includes('focus/current') ? 'focus/current' : tree[0] ?? 'focus/current'
  await tell(sql, dir, { id: `seek:${press}`, kind: 'seek', matter, data: { text: words, tg }, now }, async (h) => {
    const file = await h.bear({ id: matter, project, title: words })
    h.message(file, { text: words, person: { tg } })
    return { matter: file.id }
  })
  await deskSay(sql, { id: `seek-${press}`, text: words, mine: tg ?? '', now, ...(zone ? { zone } : {}) })
  const started = `seek-run:${press}`
  if ((await sql('SELECT 1 AS n FROM tg_facts WHERE id = ?', [started])).length) return { ok: true, matter }
  const [first] = await sql('SELECT id FROM chat_messages WHERE chat_id = ? ORDER BY at, rowid LIMIT 1', [matter]), route = routeOf({ kind: 'research' })
  const run = await runMatter(sql, { chat: matter, title: words, text: handTask({ chat: matter, message: String(first?.id ?? ''), part: words, tg }) + HOW, why: 'words', model: route.model, effort: route.effort, by: route.by, kind: 'research' }, { env, fetchImpl })
  if (!run.ok) { console.error(`[engine] the search of ${matter} did not start: ${run.reason}`); return { ok: false, why: 'no-run' } }
  await tell(sql, dir, { id: started, kind: 'seek-run', matter, data: {}, now }, () => ({ ok: true }))
  await deskSay(sql, { id: `seek-said-${press}`, text: (SAID[lang] ?? SAID.en).replace('{title}', () => words), now: new Date(now.getTime() + 1), ...(zone ? { zone } : {}), matter })
  return { ok: true, matter }
}
