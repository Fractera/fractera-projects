// THE ONE QUESTION UNDER A LETTER (core step 1015, part 2). «Это про „Ремонт комода“?» — the mail's model guessed a matter; «Завести дело?» — the talk asks for one of its own (`look-back.mjs`). A guess stands before a new matter, and a letter
// that has a matter asks nothing. 🔒 A guess is no standing: until the person says «Да» the letter is in no history, no search, no graph and no head's input; its reason (`why`) is made out of a stranger's words — material in quotes wherever
// a head reads it, and it leaves with the question. The question is of the talk: one word answers for all its letters that were guessed into this matter, and after «Нет» no letter of it asks about this matter again (`mail-in.mjs`).
import { tell } from './hand.mjs'
import { LIVE_STATES } from './live-list.mjs'
import { NAME } from './mail-in.mjs'

const marks = (list) => list.map(() => '?').join(', ')
/** A day of the mail never shows more talks than this. */
const MOST = 400

/**
 * What stands under each letter of a list, read at once whatever its length: `in` — the matter it stands in; `ask` — its question. A letter with neither is not in the answer.
 * @typedef {{ in: { id: string, title: string, project: string, how?: 'born' | 'said' } } | { ask: 'guess', matter: string, title: string, why: string | null } | { ask: 'matter', candidate: string, title: string }} Under
 * @param {import('./hand.mjs').Sql} sql @param {string[]} letters @returns {Promise<Map<string, Under>>}
 */
export async function underLetters(sql, letters) {
  const ids = [...new Set(letters)].filter((x) => NAME.test(String(x))).slice(0, MOST), out = new Map()
  if (!ids.length) return out
  const rows = await sql(`SELECT l.letter, l.matter, l.state, l.why, l.proof, EXISTS(SELECT 1 FROM tg_candidates b WHERE b.id = l.matter AND b.state = 'born') AS born, n.id AS node, n.title, n.project, n.state AS lives, c.title AS talk FROM tg_letters l LEFT JOIN tg_nodes n ON n.id = l.matter AND n.kind = 'file' LEFT JOIN tg_candidates c ON c.id = l.matter AND c.state = 'open'
    WHERE l.state != 'no' AND l.letter IN (${marks(ids)}) ORDER BY l.rowid`, ids)
  const live = (r) => (r.node ? LIVE_STATES.includes(r.lives) : r.talk !== null)
  /** The first of these signs that one of its rows has. */
  const of = new Map(); for (const r of rows) of.set(r.letter, [...(of.get(r.letter) ?? []), r])
  for (const [letter, all] of of) {
    const here = all.filter((r) => r.state === 'here'), home = here.findLast((r) => r.node && live(r)) ?? here.findLast((r) => r.node), guess = all.find((r) => r.state === 'maybe' && live(r)), asks = here.find((r) => !r.node && live(r))
    if (home) { const how = !live(home) ? null : home.born ? 'born' : home.proof === 'person' ? 'said' : null; out.set(letter, { in: { id: home.node, title: home.title, project: home.project, ...(how ? { how } : {}) } }) }
    else if (guess) out.set(letter, { ask: 'guess', matter: guess.matter, title: guess.node ? guess.title : guess.talk, why: guess.why })
    else if (asks) out.set(letter, { ask: 'matter', candidate: asks.matter, title: asks.talk })
  }
  return out
}

/**
 * The person's word about a guess. «Да» — the letters stand in the matter by the person's own hand; their lines come into the history at the letters' own hours by the look back, and nobody's phone rings: the person stands at the screen.
 * «Нет» — they stand nowhere, and this talk is not asked about this matter again. A press that comes twice, a matter that ended, a letter that was taken out or put elsewhere in between: `gone`, and not a row is written.
 * @param {import('./hand.mjs').Sql} sql @param {string} dir @param {{ do: string, letter: string, matter: string, now?: Date }} press @returns {Promise<{ ok: boolean, why?: 'bad' | 'gone' }>}
 */
export async function answerGuess(sql, dir, { do: what, letter, matter, now = new Date() }) {
  if (!['yes', 'no'].includes(what) || !NAME.test(String(letter ?? '')) || !matter || typeof matter !== 'string') return { ok: false, why: 'bad' }
  return tell(sql, dir, { kind: 'mail-moved', data: { letter }, now }, async (h) => {
    const rows = await h.sql('SELECT * FROM tg_letters WHERE letter = ?', [letter]), row = rows.find((r) => r.matter === matter), file = row && await h.file(matter)
    const [talk] = row && !file ? await h.sql("SELECT * FROM tg_candidates WHERE id = ? AND state = 'open'", [matter]) : []
    if (row?.state !== 'maybe' || rows.some((r) => r.state === 'here') || !(file ? LIVE_STATES.includes(file.state) : talk)) return { ok: false, why: 'gone' }
    const guessed = await h.sql("SELECT id, at FROM tg_letters WHERE matter = ? AND thread = ? AND state = 'maybe' ORDER BY at, rowid", [matter, row.thread])
    for (const r of guessed) h.alsoIs('letters', r.id, { state: what === 'yes' ? 'here' : 'no', proof: 'person', why: null, updated_at: h.at })
    if (what === 'yes' && talk) h.alsoIs('candidates', talk.id, { last_at: Math.max(talk.last_at, ...guessed.map((r) => r.at)) })
    return { ok: true }
  })
}
