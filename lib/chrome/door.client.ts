"use client"
// The browser side of `browser/api/chrome` (core step 1042): a long answer is asked again by its number, so no request of the phone lasts over 90 s.
// An opening carries the launch Telegram signed for this very person; the core signs one press by it. `line` of a refusal comes ready to be shown.
import { askDoor } from "@/lib/early-door.mjs"
import type { Check } from "./home.mjs"
import type { Limit } from "./road.mjs"
import { lineOf } from "./words.mjs"

export type Refused = { ok: false; error: string; line: string; after?: number; /** the number it was asked under: a page may stand open all the same */ number?: string }
export type Listed = { ok: true; at: number; account: string | null; chromes: string[]; limit: Limit | null }
/** `front` — the tab was brought forward. On a server it usually cannot be (1043, T4): then the words lead to it. */
export type Opened = { ok: true; number: string; chrome: string; front?: boolean }
/** `free` — there is room again and they have not gone on yet: the step alone is left. */
export type Stop = { at: string; until: number | null; began: number | null; free?: boolean }
/** What is known with nobody asked. `now` — the server's moment, every other moment is measured against it; `check` — the one check of the HQ, while it runs or when it brought no answer; `busy` — a show or an opening holds the Chrome; `out` — nobody is signed in to Claude on the node; `allowed` — the switch «Мой браузер» as it stands with us, null — never moved here; `show` — a show goes on at this instant; `clock` — the person has said whose hour is theirs; `here` — somebody on this node gives `chrome-open`. */
export type Last = { now: number; list: Omit<Listed, "ok"> | null; mine: { chrome: string; on: boolean } | null; allowed?: boolean | null; self: boolean; out: boolean; outAt?: number | null; check?: Check | null; show?: boolean; busy?: boolean; stop: Stop | null; clock: boolean; here: boolean }

const LOOK_EVERY = 3000, LOOK_FOR = 150_000, LOOK_MOST = 20_000
/** A cut request may still be on its way to the browser (a signature, a key): so many looks its number may be unknown there. */
const UNHEARD = 5
export const doorOfChrome = (lang: string) => `/${lang}/browser/api/chrome`
export const lastOfChrome = (lang: string) => `${doorOfChrome(lang)}?last=1`
const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))
type Answer = { ok?: boolean; state?: string; tab?: boolean; number?: string; error?: string; line?: string; after?: number }

/** `lost` — what a silence means here: a list is asked again, a page may stand open in the Chrome already. 🔒 The number is made here, before the request goes: the wait of a phone is
 *  cut by a network, by a machine between or by its own sleep while the page opens all the same, so a break is told only after that number was asked. The request itself goes once. */
async function whole<T>(lang: string, kind: "l" | "n", body: object, lost: "silent" | "cut_short", tab?: (number: string) => void): Promise<T | Refused> {
  const no = (word: string, line?: string, after?: number): Refused => ({ ok: false, error: word, line: line ?? lineOf(word, lang), ...(after ? { after } : {}), number }), door = doorOfChrome(lang)
  let number = `${kind}-${crypto.randomUUID()}`
  /** null — the door did not answer: no network, or somebody else spoke in its place (a refusal of the door always brings its line). */
  const ask = async (url: string, init: RequestInit): Promise<Answer | null> => {
    try { const r = await fetch(url, init), a = (await r.json()) as Answer | null; return a && (r.status < 500 || a.ok || a.line) ? a : null } catch { return null }
  }
  let a = await ask(door, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, number }) })
  const cut = !a
  for (let n = 1, waited = 0; !a || (a.ok && a.state === "working") || (cut && n <= UNHEARD && a.error === lost); n++) {
    if (waited > LOOK_FOR) return no(a?.ok ? "claude_silent" : lost)
    // one of the same kind was going on already, and we have joined it: from now on it is looked up by its own number
    if (a?.ok && a.number) number = a.number
    if (a?.ok && a.tab) tab?.(number)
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
/** One press of the person, one page: ours, with the house. `tab` — told when the tab stands open, before the whole answer and maybe more than once; whether it came forward only the answer says. */
export const openIn = (lang: string, chrome: string, { page, round, tab }: { page?: "hq"; round?: string; tab?: (number: string) => void } = {}) => whole<Opened>(lang, "n", { do: "open", chrome, initData: launch(), ...(page ? { page } : {}), ...(round ? { round } : {}) }, "cut_short", tab)
/** «Открыть браузер» (1043, T3): our page in the chosen Chrome. The door opens it by a list of this minute alone, so an older one is asked anew first. */
export async function openHere(lang: string, chrome: string, tab?: () => void): Promise<Opened | Refused> {
  const a = await openIn(lang, chrome, { page: "hq", tab })
  if (a.ok || a.error !== "old_list") return a
  const l = await askChromes(lang)
  if (!l.ok) return l
  return l.chromes.includes(chrome) ? openIn(lang, chrome, { page: "hq", tab }) : { ok: false, error: "chrome_gone", line: lineOf("chrome_gone", lang) }
}
/** The one check of the HQ: begun or joined (`auto` — nobody pressed), or waited for. null — our own door did not answer. */
export async function checkNow(lang: string, how: { auto: boolean } | "wait"): Promise<Last | null> {
  try {
    const r = await fetch(how === "wait" ? `${doorOfChrome(lang)}?check=1` : doorOfChrome(lang), how === "wait" ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ do: "check", auto: how.auto }) })
    return ((await r.json()) as { last?: Last }).last ?? null
  } catch { return null }
}
/** What the person's own press leaves with us: the two switches, where the road stopped, the reminder, the link. */
export async function tell(lang: string, body: { do: "self" | "switch"; on: boolean } | { do: "stop"; stop: Stop | null } | { do: "remind"; at: number } | { do: "link" }): Promise<boolean> {
  try { const r = await fetch(doorOfChrome(lang), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body.do === "link" ? { ...body, initData: launch() } : body) }); return ((await r.json()) as Answer).ok === true } catch { return false }
}
export async function lastSeen(lang: string, fresh = true): Promise<Last | null> {
  try { const { body: b } = await askDoor<{ ok?: boolean } & Last>(lastOfChrome(lang), { fresh }); return b?.ok ? b : null } catch { return null }
}
