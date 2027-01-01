"use client"
// The browser side of `browser/api/chrome` (core step 1042): a long answer is asked again by its number, so no request of the phone lasts over 90 s.
// An opening carries the launch Telegram signed for this very person; the core signs one press by it. `line` of a refusal comes ready to be shown.
import { askDoor } from "@/lib/early-door.mjs"
import type { Limit } from "./road.mjs"
import { lineOf } from "./words.mjs"

export type Refused = { ok: false; error: string; line: string; after?: number }
export type Listed = { ok: true; at: number; account: string | null; chromes: string[]; limit: Limit | null }
export type Opened = { ok: true; number: string; chrome: string }
export type Stop = { at: string; until: number | null; began: number | null }
/** What is known with nobody asked. `out` — nobody is signed in to Claude on the node; `allowed` — the switch «Мой браузер» as it stands with us, null — never moved here; `show` — a show goes on at this instant; `clock` — the person has said whose hour is theirs; `here` — somebody on this node gives `chrome-open`. */
export type Last = { list: Omit<Listed, "ok"> | null; mine: { chrome: string; on: boolean } | null; allowed?: boolean | null; self: boolean; out: boolean; show?: boolean; stop: Stop | null; clock: boolean; here: boolean }

const LOOK_EVERY = 3000, LOOK_FOR = 150_000, LOOK_MOST = 20_000
/** A cut request may still be on its way to the browser (a signature, a key): so many looks its number may be unknown there. */
const UNHEARD = 5
export const doorOfChrome = (lang: string) => `/${lang}/browser/api/chrome`
export const lastOfChrome = (lang: string) => `${doorOfChrome(lang)}?last=1`
const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))
type Answer = { ok?: boolean; state?: string; error?: string; line?: string; after?: number }

/** `lost` — what a silence means here: a list is asked again, a page may stand open in the Chrome already. 🔒 The number is made here, before the request goes: the wait of a phone is
 *  cut by a network, by a machine between or by its own sleep while the page opens all the same, so a break is told only after that number was asked. The request itself goes once. */
async function whole<T>(lang: string, kind: "l" | "n", body: object, lost: "silent" | "cut_short"): Promise<T | Refused> {
  const no = (word: string, line?: string, after?: number): Refused => ({ ok: false, error: word, line: line ?? lineOf(word, lang), ...(after ? { after } : {}) }), door = doorOfChrome(lang), number = `${kind}-${crypto.randomUUID()}`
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
  return a.ok ? (a as T) : no(a.error ?? lost, a.line, a.after)
}

export const askChromes = (lang: string) => whole<Listed>(lang, "l", { do: "list" }, "silent")
export const launch = () => { try { return sessionStorage.getItem("tg-init") ?? "" } catch { return "" /* no storage: the core refuses */ } }
/** One press of the person, one page: ours, with the house. */
export const openIn = (lang: string, chrome: string) => whole<Opened>(lang, "n", { do: "open", chrome, initData: launch() }, "cut_short")
/** What the person's own press leaves with us: the chosen Chrome, the two switches, where the road stopped, the reminder, the link. */
export async function tell(lang: string, body: { do: "mine"; chrome: string } | { do: "self" | "switch"; on: boolean } | { do: "stop"; stop: Stop | null } | { do: "remind"; at: number } | { do: "link" }): Promise<boolean> {
  try { const r = await fetch(doorOfChrome(lang), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body.do === "link" ? { ...body, initData: launch() } : body) }); return ((await r.json()) as Answer).ok === true } catch { return false }
}
export async function lastSeen(lang: string, fresh = true): Promise<Last | null> {
  try { const { body: b } = await askDoor<{ ok?: boolean } & Last>(lastOfChrome(lang), { fresh }); return b?.ok ? b : null } catch { return null }
}
