// WHICH ELEMENT IS THE MAIL — asked of the core by the two doors that hear the mail alone (`api/mail-word`, `api/mail-letters`; core step 1015). 🔒 The core silent is not «nobody»: after a build of the core every element of the
// node starts together, and the first call may find it down. Then this throws, the door answers 503 and the mail calls again; «nobody gives a mailbox» is null, and whoever calls is not the mail.
import { neighbourDoor } from '../neighbour.mjs'

const NOBODY = /no element on this node gives/i
/** @param {(id: string) => Promise<{ id: string }>} [door] @returns {Promise<string | null>} */
export async function mailElement(door = neighbourDoor) {
  try { return (await door('provides:mailbox')).id } catch (e) { if (NOBODY.test(String(e?.message ?? e))) return null; throw e }
}
/** The same for a door: who is refused, or null — it is the mail, or the node itself. @param {{ kind: string, id?: string } | null | undefined} caller @param {() => Promise<string | null>} mail */
export async function notTheMail(caller, mail) {
  if (!caller) return { status: 401, error: 'bad_key', reason: 'no key of this node' }
  if (caller.kind === 'node') return null
  let id
  try { id = await mail() } catch { return { status: 503, error: 'silent', reason: 'the core did not say which element is the mail: call again at the next look' } }
  return caller.id && caller.id === id ? null : { status: 403, error: 'not_the_mail', reason: 'only the element that gives `mailbox` says what came to it' }
}
