// The work of the door POST /api/mail-letters (core step 1015): the element that gives `mailbox` asks whose its letters are and tells which came. The contract in JSON, call by call — `lib/engine/mail-examples.json`.
//   { do: 'whose', lang, letters } → { ok, ours: [{ id, by, asked? }], matters: [{ ref, line }] } — before any model of the mail; with no letters it is a probe
//   { do: 'here', lang, letters } → { ok, taken: [id], refused?: [{ id, why }] } — one bad letter never stops the others
//   503 — nothing was written, every letter of the call stays owed; never 404: to the mail that is «no such door», and it would tell nothing any more.
// 🔒 Heard only from the mail itself. Nothing of a letter goes into an answer of refusal or a log: its number alone. Pure: no request, no key — route.ts gives the rest.
import { LETTERS_IN } from '../../../lib/engine/mail-in.mjs'

const refuse = (status, error, reason) => ({ status, body: { ok: false, error, reason } })
const LANG = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/

/** @param {any} input @param {{ kind: string, id?: string } | null | undefined} caller
 *  @param {{ mail?: () => Promise<string | null>, whose?: (letters: any[]) => Promise<any>, here?: (letters: any[], how: { lang: string }) => Promise<any>, came?: (lang: string) => Promise<unknown> }} io
 *   `mail` — the id of the element that gives the mailbox; `came` — letters came, so there is a box: what waited for one goes on */
export async function handle(input, caller, { mail = async () => null, whose, here, came = async () => null }) {
  if (!caller) return refuse(401, 'bad_key', 'no key of this node')
  if (caller.kind !== 'node' && (!caller.id || caller.id !== await mail())) return refuse(403, 'not_the_mail', 'only the element that gives `mailbox` says what came to it')
  const letters = input?.letters, lang = LANG.test(String(input?.lang ?? '')) ? input.lang : 'ru'
  if (!['whose', 'here'].includes(input?.do) || !Array.isArray(letters) || letters.length > LETTERS_IN) return refuse(422, 'bad_input', '{ do: "whose" | "here", lang, letters: [up to 50] }')
  let body
  try {
    if (input.do === 'whose') body = { ok: true, ...(await whose(letters)) }
    else { const { taken, refused } = await here(letters, { lang }); body = { ok: true, taken, ...(refused.length ? { refused } : {}) } }
  } catch (e) {
    if (e?.code === 'BUSY') return refuse(503, 'busy', 'the matters are being written: call again at the next look')
    console.error(`[mail-letters] ${input.do} of ${letters.length} did not work: ${String(e?.message ?? e).slice(0, 200)}`)
    return refuse(503, 'silent', 'the matters did not answer: call again at the next look')
  }
  // the letters are answered already: what waits for a box is asked again at the next call, whatever happens to it now
  if (letters.length) await came(lang).catch((e) => console.error(`[mail-letters] what waited for a box waits on: ${String(e?.message ?? e).slice(0, 200)}`))
  return { status: 200, body }
}
