// WHAT A PAGE ASKS, AS THE ENGINE SAYS IT (core step 1043, part V-2, `1043/contract-steps.md`; the architect, 1 January 2027, 6810: «не должна быть каких-то хардкор решений»), pure, for the server and the phone.
// 🔒 No question, option or count of steps of any page is known here. What can be pressed is read from `options`, `field` and `go`; `kind` is a hint for the look and may be a word nobody has heard of.
//   askOf · endOf — an answer of the engine made whole, null — it is not that · actOf — what the person pressed, checked against what was asked · canSkip, asksNothing
//   sayWords · sayChosen — in the person's own way: a day and an hour by their language, `today` by the clock of their wall, given by the caller
// 🔒 `name` goes back letter for letter, so it is never trimmed or cut; `local` is only shown.
import { daysFrom } from '../day-words.mjs'
import { sayDay, wallBy } from '../clock-wall.mjs'

/** @typedef {{ page: string, local: string | null, iso?: string | null }} Words */
/** @typedef {{ name: string, local: string | null, iso: string | null, on: boolean }} Option */
/** One answer given before; `none` — surely nothing was chosen of what was offered. @typedef {{ question: Words, answers: Words[], text: Words | null, typed: boolean, passed: boolean, none: boolean }} Chosen */
/** @typedef {{ by: string, back: 'same_tab' | 'new_tab' | null, again: string | null, left: boolean }} Broke */
/** @typedef {{ move: string | number, chrome: { name: string | null, system: string | null }, front: boolean, question: Words, kind: string, must: boolean, options: Option[], field: { name: string, type: string } | null, go: { name: string, local: string | null } | null, other: string[], chosen: Chosen[], account: string | null }} Ask */
/** One press of the person. `value` — what the signature is for beside the show and its move; `input` — the same for the engine. @typedef {{ do: 'pick' | 'type' | 'skip' | 'press', value?: string, input: Record<string, any> }} Act */

const full = (/** @type {unknown} */ v) => (typeof v === 'string' && v.trim() ? v : null)
const rows = (/** @type {unknown} */ v) => (Array.isArray(v) ? v : [])
/** Words of the page, with the person's beside them; a bare line is the page's. @returns {Words} */
const wordsIn = (/** @type {any} */ v) => (typeof v === 'string' || typeof v === 'number' ? { page: String(v), local: null, iso: null } : { page: full(v?.page) ?? full(v?.name) ?? '', local: full(v?.local), iso: full(v?.iso) })
const isSaid = (/** @type {Words} */ w) => Boolean(w.page || w.local || w.iso)
/** @returns {Chosen} */
function chosenIn(/** @type {any} */ c) {
  const text = [c?.text, c?.typed].filter((v) => v && typeof v !== 'boolean').map(wordsIn).find(isSaid) ?? null
  return { question: wordsIn(c?.question), answers: rows(c?.answers).map(wordsIn).filter(isSaid), text, typed: Boolean(c?.typed) || text !== null, passed: c?.passed === true, none: Array.isArray(c?.answers) && !c.answers.length && !c.typed && !text }
}
/** @param {any} b @returns {Broke | null} */
export const brokeIn = (b) => (b && typeof b === 'object' ? { by: full(b.by) ?? '', back: b.back === 'same_tab' || b.back === 'new_tab' ? b.back : null, again: full(b.again), left: b.left === true } : null)

/** The page asks. @param {any} a @returns {{ show: string, until: number, ask: Ask, broke: Broke | null } | null} */
export function askOf(a) {
  const until = Date.parse(a?.until ?? '')
  if (!full(a?.show) || a.ended === true || !(Number.isInteger(a.move) || full(a.move)) || !Number.isFinite(until)) return null
  const named = (/** @type {any} */ o) => full(o?.name) !== null
  return {
    show: a.show, until, broke: brokeIn(a.broke),
    ask: {
      move: a.move, chrome: { name: full(a.chrome?.name), system: full(a.chrome?.system) }, front: a.front !== false, question: wordsIn(a.question), kind: full(a.kind) ?? 'unknown', must: a.must !== false,
      options: rows(a.options).filter(named).map((o) => ({ name: o.name, local: full(o.local), iso: full(o.iso), on: o.on === true })),
      field: a.field && typeof a.field === 'object' ? { name: full(a.field.name) ?? '', type: full(a.field.type) ?? '' } : null, go: named(a.go) ? { name: a.go.name, local: full(a.go.local) } : null,
      other: rows(a.other).map((o) => wordsIn(o)).filter(isSaid).map((w) => w.local ?? w.page), chosen: rows(a.chosen).map(chosenIn), account: full(a.account),
    },
  }
}
/** The page has told its end, or nobody could read it. @param {any} a @returns {{ outcome: 'told' | 'unknown', said: Words | null, broke: Broke | null } | null} */
export function endOf(a) {
  if (a?.ended !== true || !['told', 'unknown'].includes(a.outcome)) return null
  const said = a.said ? wordsIn(a.said) : null
  return a.outcome === 'told' && said && isSaid(said) ? { outcome: 'told', said, broke: brokeIn(a.broke) } : { outcome: 'unknown', said: null, broke: brokeIn(a.broke) }
}

/** There is nothing on the screen to answer with. @param {Ask} a */
export const asksNothing = (a) => !a.options.length && !a.field && !a.go
/** @param {Ask} a */
export const canSkip = (a) => !a.must || a.kind === 'unknown' || asksNothing(a)
/** @param {Ask} ask @param {any} b what the phone sent @returns {Act | null} null — nobody was asked that */
export function actOf(ask, b) {
  if (b?.do === 'pick') {
    const names = b.options, many = ask.kind === 'many'
    if (!ask.options.length || !Array.isArray(names) || new Set(names).size !== names.length || !names.every((n) => ask.options.some((o) => o.name === n))) return null
    return (many ? names.length > 0 || !ask.must : names.length === 1) ? { do: 'pick', value: JSON.stringify(names), input: { options: names } } : null
  }
  if (b?.do === 'type') return ask.field && full(b.value) && b.value.length <= 2000 ? { do: 'type', value: b.value, input: { value: b.value } } : null
  if (b?.do === 'skip') return canSkip(ask) ? { do: 'skip', input: {} } : null
  return b?.do === 'press' && ask.go ? { do: 'press', value: ask.go.name, input: { button: ask.go.name } } : null
}

const DAY = /^\d{4}-\d{2}-\d{2}$/, TIME = /^([01]\d|2[0-3]):[0-5]\d$/, BOTH = /^(\d{4}-\d{2}-\d{2})T([0-2]\d:[0-5]\d)(?::\d{2})?$/
/** Nearer than half a year nobody asks which year it is. */
const HALF = 183
const flat = wallBy([[0, 0]])
const head = (/** @type {string} */ s, /** @type {string} */ lang) => s.charAt(0).toLocaleUpperCase(lang) + s.slice(1)
const sayTime = (/** @type {string} */ time, /** @type {string} */ lang) => flat.say(flat.momentOf('2000-01-01', time), lang, { hour: 'numeric', minute: '2-digit' })
/** «Суббота, 2 января» · «Сегодня, 1 января» · further than half a year off with its year · «11:30»; null — it is neither a day nor an hour. @param {string | null | undefined} iso @param {string} lang @param {string} today */
export function sayIso(iso, lang, today) {
  const both = BOTH.exec(iso ?? '')
  if (both) { const day = sayIso(both[1], lang, today), time = sayIso(both[2], lang, today); return day && time ? `${day}, ${time}` : null }
  if (!iso || !(TIME.test(iso) || (DAY.test(iso) && Number.isFinite(Date.parse(iso))))) return null
  if (TIME.test(iso)) return sayTime(iso, lang)
  const off = daysFrom(today, iso), near = off === 0
  const day = sayDay(iso, lang, { ...(near ? {} : { weekday: 'long' }), day: 'numeric', month: 'long', ...(Math.abs(off) > HALF ? { year: 'numeric' } : {}) })
  return near ? `${head(new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(0, 'day'), lang)}, ${day}` : head(day, lang)
}
/** Words as the person reads them. @param {Words | Option} w @param {string} lang @param {string} today */
export const sayWords = (w, lang, today) => sayIso(w.iso, lang, today) ?? w.local ?? ('name' in w ? w.name : w.page)
/** One answer given before; null — what was answered is not known. @param {Chosen} c @param {string} lang @param {string} today */
export function sayChosen(c, lang, today) {
  if (c.answers.length) return c.answers.map((w) => sayWords(w, lang, today)).join(', ')
  return c.text ? sayIso(c.text.page, lang, today) ?? sayWords(c.text, lang, today) : null
}
