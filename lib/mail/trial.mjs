// THE TRIAL (core step 1015, part 2, 11 and 12; the agreed drawings «Проверьте разбор»). A box connected before the mail learned to sort is on hold: on the person's press the mail sorts its latest letters for a look, changes nothing in Gmail and
// says nothing to anybody; the person looks whether something was lost, and only then the mail begins to read. Until the trial has ended the mail of the day is the trial and nothing beside it.
// 🔒 IT LEAVES NO TRACE HERE. Its rows are strangers' words: drawn out of the mail's answer for the person's screen and dropped — no table, no file, no log, no message, no head's input (`door.test.mjs` looks through all of them). The mail keeps
// them three days, this element nothing. Pure: the branch's door gives `ask`, the screens read what comes back.
import { gmailOf, key, NAME } from './record.mjs'

const STATES = new Set(['waiting', 'running', 'ready', 'ended']), PARTS = ['lost', 'doubtful', 'access', 'junk']
const count = (v) => (Number.isSafeInteger(v) && v > 0 ? v : 0)
const words = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '') || null
const numbers = (o, names) => (o && typeof o === 'object' ? Object.fromEntries(names.map((k) => [k, count(o[k])])) : null)

/** Is the mail of the day the trial: the box is on hold and its trial has not ended, begun or not. @param {any} s the state of the box */
export const onTrial = (s) => s?.hold === true && s.trial?.state !== 'ended'

/** A letter of the list. A closed one shows no subject, even when it came; whatever part nobody here knows is a doubt: it is looked at, never hidden among the dropped. */
function rowOf(x) {
  if (!NAME.test(String(x?.id ?? '')) || !count(x.at)) return null
  const shut = !['letter', 'junk'].includes(x.kind), part = PARTS.includes(x.part) ? x.part : 'doubtful'
  return { id: String(x.id), part, kind: shut ? 'access' : x.kind, from: words(x.from, 80), address: words(x.address, 200), subject: shut ? null : words(x.subject, 200), line: words(x.line, 160), at: x.at, whyText: words(x.whyText, 160), wrong: x.wrong === true, gmail: gmailOf(x.gmail) }
}
/** The trial as the screens read it. → null — it is no trial. Pure. @param {any} b the mail's answer */
export function readTrial(b) {
  if (!STATES.has(b?.state)) return null
  return { state: b.state, total: Number.isSafeInteger(b.total) && b.total >= 0 ? b.total : null, done: count(b.done), trouble: words(b.trouble, 200), until: count(b.until) || null,
    counts: numbers(b.counts, ['letters', 'alive', 'junk', 'access', 'doubtful', 'wrong']), answered: numbers(b.answered, ['letters', 'lost']), list: (Array.isArray(b.list) ? b.list : []).slice(0, 200).map(rowOf).filter(Boolean), next: key(b.next) }
}
/** The press as the mail takes it, or null: { do: "trial-begin" } · { do: "trial-end" } · { do: "trial-wrong", letter, wrong: true | null } — null takes it back. Pure. */
export function trialPress(b, lang) {
  if (b?.do === 'trial-begin') return { id: 'trial', begin: true, lang }
  if (b?.do === 'trial-end') return { id: 'trial', end: true, lang }
  return b?.do === 'trial-wrong' && NAME.test(String(b.letter ?? '')) && [true, null].includes(b.wrong) ? { id: 'trial', letter: String(b.letter), wrong: b.wrong, lang } : null
}

/**
 * The trial's part of the branch's door. `ask(method, body?, query?)` — one question to the mail's `/api/mail-group`, its refusal as it is: `no_hold` — the box reads already, `not_ready` — it is still being sorted, `no_trial` — it never had one.
 * @param {{ ask: (method: 'GET' | 'POST', body: object | null, query?: Record<string, string | null>) => Promise<{ status: number, body: any }>, lang: string }} io @param {{ cursor?: string | null } | { press: any }} what @returns {Promise<{ status: number, body: any }>}
 */
export async function trialDoor({ ask, lang }, what) {
  const press = 'press' in what ? trialPress(what.press, lang) : null
  if ('press' in what && !press) return { status: 400, body: { ok: false, error: 'bad_input' } }
  const r = press ? await ask('POST', press) : await ask('GET', null, { id: 'trial', cursor: key('cursor' in what ? what.cursor : null) }), b = r.body
  if (r.status !== 200 || !b?.ok || b.here === false) return r
  if (press && 'letter' in press) return { status: 200, body: { ok: true, here: true, letter: press.letter, wrong: b.wrong === true, counts: numbers(b.counts, ['letters', 'alive', 'junk', 'access', 'doubtful', 'wrong']) } }
  const t = readTrial(b)
  return t ? { status: 200, body: { ok: true, here: true, ...t } } : { status: 502, body: { ok: false, here: true, error: 'silent' } }
}
