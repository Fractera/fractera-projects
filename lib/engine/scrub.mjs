// WHAT IS ERASED IS NAMED NOWHERE (core step 1024; the core's third word, 27 December 2026: «What he has erased is nowhere»). An act closes several matters by one line, a question about a day names all of them, and
// the person names them in one breath: each such line stands with ANOTHER matter, or with none, and does not go with the erased one. In them its name gives way to «стёртое дело» and its id is taken out.
// 🔒 Only what acts wrote and the words that ordered them: a common word in any other talk is not a name. A longer name that holds this one («Барбекю на пляже») is left whole; a name another matter wears too stays.
import { replaceParts } from '../chat/store.mjs'

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const nameIn = (t, flags) => new RegExp(`(?<![\\p{L}\\p{N}])${t.trim().split(/\s+/).map(esc).join('\\s+')}(?![\\p{L}\\p{N}])`, flags)
/** Every name of the erased one in these words gives way. Pure. @param {string} text @param {{ names: string[], longer: string[], word: string }} q `longer` — the names of others that hold one of these */
export function unnamed(text, { names, longer, word }) {
  const kept = []
  let t = text
  for (const l of longer) t = t.replace(nameIn(l, 'giu'), (m) => { kept.push(m); return `\u0001${kept.length - 1}\u0001` })
  for (const n of names) t = t.replace(nameIn(n, 'giu'), word)
  return t.replace(/\u0001(\d+)\u0001/g, (_, i) => kept[i])
}
/** The same in everything a row holds: its strings lose the name, its lists and maps whatever stands for the matter. Pure. */
export function scrubbed(v, q) {
  const its = (x) => x === q.matter || (x && typeof x === 'object' && (x.id === q.matter || x.matter === q.matter))
  if (typeof v === 'string') return unnamed(v, q)
  if (Array.isArray(v)) return v.filter((x) => !its(x)).map((x) => scrubbed(x, q))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([, x]) => !its(x)).map(([k, x]) => [k, scrubbed(x, q)]))
  return v
}

/** Which names go: the matter's and those of its events, but none that another matter wears. → { matter, names, longer, word } */
export async function namesOf(sql, file, word) {
  const key = (t) => String(t ?? '').replace(/\s+/g, ' ').trim().toLowerCase(), others = [...await sql("SELECT title FROM tg_nodes WHERE kind = 'file' AND id != ?", [file.id]), ...await sql('SELECT DISTINCT title FROM tg_events WHERE matter != ?', [file.id])].map((r) => r.title).filter(Boolean)
  const worn = new Set(others.map(key)), names = [...new Set([file.title, ...(await sql('SELECT title FROM tg_events WHERE matter = ?', [file.id])).map((r) => r.title)].map((t) => String(t ?? '').trim()).filter((t) => t && !worn.has(key(t))))].sort((a, b) => b.length - a.length)
  return { matter: file.id, names, longer: [...new Set(others)].filter((t) => names.some((n) => nameIn(n, 'iu').test(t))).sort((a, b) => b.length - a.length).slice(0, 200), word }
}

/** Done after the matter's own rows went; done twice it is the same. `kinds` — the questions of the acts, `records` — how a record of an act begins. @param {any} sql @param {{ matter: string, names: string[], longer: string[], word: string, kinds: string[], records: string[] }} q */
export async function scrubActs(sql, { kinds, records, ...q }) {
  const read = (v) => { try { return JSON.parse(v ?? 'null') } catch { return null } }, put = async (table, id, was, is) => { const keys = Object.keys(is).filter((k) => is[k] !== was[k]); if (keys.length) await sql(`UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...keys.map((k) => is[k]), id]) }
  const json = (v) => (v === null ? null : JSON.stringify(scrubbed(read(v), q))), marks = kinds.map(() => '?').join(', '), told = []
  for (const r of await sql(`SELECT id, text, about, buttons FROM tg_questions WHERE kind IN (${marks})`, kinds)) { told.push(`ask-${r.id}`, `took-${r.id}`); await put('tg_questions', r.id, r, { text: unnamed(r.text, q), about: json(r.about), buttons: json(r.buttons) }) }
  for (const r of await sql(`SELECT id, text FROM tg_thread_events WHERE ${records.map(() => 'instr(text, ?) > 0').join(' OR ')}`, records)) await put('tg_thread_events', r.id, r, { text: unnamed(r.text, q) })
  for (const r of await sql("SELECT id, data, thought, answer FROM tg_facts WHERE thought LIKE '%\"acts\":%' OR answer LIKE '%\"road\":\"acts\"%' OR id LIKE 'tell:%' OR data LIKE '%\"where\":{%'", [])) { told.push(r.id.replace(/^(?:new|said|acts):/, '')); const d = read(r.data); if (d?.where?.matter === q.matter) delete d.talk // the task of a secretary that is no more names its chat
    await put('tg_facts', r.id, r, { data: JSON.stringify(scrubbed(d, q)), thought: json(r.thought), answer: json(r.answer) }) }
  const mine = new Set(told)
  for (const m of await sql("SELECT id, parts FROM chat_messages WHERE chat_id LIKE 'day-%' OR id IN (SELECT substr(id, instr(id, ':') + 1) FROM tg_facts WHERE id LIKE 'acts:%' OR id LIKE 'said:%') OR id LIKE 'ask-%' OR id LIKE 'took-%' OR id LIKE 'plain-%'", [])) {
    if (!mine.has(m.id) && !m.id.startsWith('plain-')) continue
    const parts = scrubbed(read(m.parts) ?? [], q)
    if (JSON.stringify(parts) !== m.parts) await replaceParts(sql, m.id, parts)
  }
}
