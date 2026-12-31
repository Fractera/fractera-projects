"use client"
// The browser side of `browser/api/chrome` (core step 1042, part 2, plan 11, part B): a long answer is asked again by its number, so no request of the phone lasts over 90 s.
// An opening carries the launch Telegram signed for this very person; the core signs one press by it. `line` of a refusal comes ready to be shown.
import { lineOf } from "./words.mjs"

export type Row = { id: string; mail: string | null; on: boolean }
export type Refused = { ok: false; error: string; line: string }
export type Listed = { ok: true; at: number; account: string | null; chromes: Row[] }
export type Opened = { ok: true; number: string; chrome: string; mail: string | null; host?: string | null; title?: string | null; sentence?: string | null; picture?: string | null }
export type Last = { list: Omit<Listed, "ok"> | null; opened: { at: number; mail: string | null } | null }

const LOOK_EVERY = 3000, LOOK_FOR = 150_000
export const doorOfChrome = (lang: string) => `/${lang}/browser/api/chrome`
export const pictureOf = (lang: string, o: Opened) => (o.picture ? `${doorOfChrome(lang)}?picture=${o.number}&file=${o.picture}` : null)
const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))
type Answer = { ok?: boolean; state?: string; number?: string; error?: string; line?: string }

/** `lost` — what a silence means here: a list is asked again, a page may stand open in the Chrome already. */
async function whole<T>(lang: string, body: object, lost: "silent" | "cut_short"): Promise<T | Refused> {
  const no = (word: string, line?: string): Refused => ({ ok: false, error: word, line: line ?? lineOf(word, lang) }), door = doorOfChrome(lang)
  const read = async (r: Response) => (await r.json().catch(() => null)) as Answer | null
  let a: Answer | null
  try { a = await read(await fetch(door, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })) } catch { return no(lost) }
  for (const from = performance.now(); a?.ok && a.state === "working" && a.number;) {
    if (performance.now() - from > LOOK_FOR) return no("claude_silent")
    await rest(LOOK_EVERY)
    // the phone lost its network for a moment: the request goes on there, so the look is made again
    a = await fetch(`${door}?look=${a.number}`, { cache: "no-store" }).then(read).then((b) => b ?? a, () => a)
  }
  return a?.ok ? (a as T) : no(a?.error ?? lost, a?.line)
}

export const askChromes = (lang: string) => whole<Listed>(lang, { do: "list" }, "silent")
/** One press of the person, one page: "site" — fractera.ai, "name" — our page «Чей это Chrome?». */
export function openIn(lang: string, chrome: string, what: "site" | "name") {
  let initData = ""
  try { initData = sessionStorage.getItem("tg-init") ?? "" } catch { /* no storage: the core refuses */ }
  return whole<Opened>(lang, { do: "open", chrome, what, initData }, "cut_short")
}
/** What the last check saw, with the names of this minute; nobody is asked. */
export async function lastSeen(lang: string): Promise<Last | null> {
  try { const b = (await (await fetch(`${doorOfChrome(lang)}?last=1`, { cache: "no-store" })).json()) as { ok?: boolean } & Last; return b.ok ? b : null } catch { return null }
}
