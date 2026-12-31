"use client"
// The browser side of `browser/api/chrome` (core step 1042, part 2, plan 11, part B): a long answer is asked again by its number, so no request of the phone lasts over 90 s.
// An opening carries the launch Telegram signed for this very person; the core signs one press by it. `line` of a refusal comes ready to be shown.
import { lineOf } from "./words.mjs"

export type Row = { id: string; mail: string | null; on: boolean }
export type Refused = { ok: false; error: string; line: string }
export type Listed = { ok: true; at: number; account: string | null; chromes: Row[] }
export type Opened = { ok: true; number: string; chrome: string; mail: string | null; host?: string | null; title?: string | null; sentence?: string | null; picture?: string | null }
export type Last = { list: Omit<Listed, "ok"> | null; opened: { at: number; mail: string | null } | null }

const LOOK_EVERY = 3000, LOOK_FOR = 150_000, LOOK_MOST = 20_000
/** A cut request may still be on its way to the browser (a signature, a key): so many looks its number may be unknown there. */
const UNHEARD = 5
export const doorOfChrome = (lang: string) => `/${lang}/browser/api/chrome`
export const pictureOf = (lang: string, o: Opened) => (o.picture ? `${doorOfChrome(lang)}?picture=${o.number}&file=${o.picture}` : null)
const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))
type Answer = { ok?: boolean; state?: string; error?: string; line?: string }

/** `lost` — what a silence means here: a list is asked again, a page may stand open in the Chrome already. 🔒 The number is made here, before the request goes: the wait of a phone is
 *  cut by a network, by a machine between or by its own sleep while the page opens all the same, so a break is told only after that number was asked. The request itself goes once. */
async function whole<T>(lang: string, kind: "l" | "n" | "o", body: object, lost: "silent" | "cut_short"): Promise<T | Refused> {
  const no = (word: string, line?: string): Refused => ({ ok: false, error: word, line: line ?? lineOf(word, lang) }), door = doorOfChrome(lang), number = `${kind}-${crypto.randomUUID()}`
  /** null — the door did not answer: no network, or somebody else spoke in its place (a refusal of the door always brings its line). */
  const ask = async (url: string, init: RequestInit): Promise<Answer | null> => {
    try { const r = await fetch(url, init), a = (await r.json()) as Answer | null; return a && (r.status < 500 || a.ok || a.line) ? a : null } catch { return null }
  }
  let a = await ask(door, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, number }) })
  const cut = !a
  for (let n = 1, waited = 0; !a || (a.ok && a.state === "working") || (cut && n <= UNHEARD && a.error === lost); n++) {
    if (waited > LOOK_FOR) return no(a?.ok ? "claude_silent" : lost)
    const from = performance.now()
    await rest(LOOK_EVERY)
    a = await ask(`${door}?look=${number}`, { cache: "no-store" })
    // a phone that slept in between has not waited: it looks on
    waited += Math.min(performance.now() - from, LOOK_MOST)
  }
  return a.ok ? (a as T) : no(a.error ?? lost, a.line)
}

export const askChromes = (lang: string) => whole<Listed>(lang, "l", { do: "list" }, "silent")
/** One press of the person, one page: "site" — fractera.ai, "name" — our page «Чей это Chrome?». */
export function openIn(lang: string, chrome: string, what: "site" | "name") {
  let initData = ""
  try { initData = sessionStorage.getItem("tg-init") ?? "" } catch { /* no storage: the core refuses */ }
  return whole<Opened>(lang, what === "name" ? "n" : "o", { do: "open", chrome, what, initData }, "cut_short")
}
/** What the last check saw, with the names of this minute; nobody is asked. */
export async function lastSeen(lang: string): Promise<Last | null> {
  try { const b = (await (await fetch(`${doorOfChrome(lang)}?last=1`, { cache: "no-store" })).json()) as { ok?: boolean } & Last; return b.ok ? b : null } catch { return null }
}
