"use client"
// The browser side of `browser/api/show` (core step 1043, part V-2): one press — one move, and the state asked again until its step has ended, never after an answer.
import { askDoor } from "@/lib/early-door.mjs"
import { launch } from "./door.client"
import type { Ask, Broke, Words } from "./question.mjs"
import type { Page } from "./site.mjs"
import { lineOf } from "./words.mjs"

export type ShowPage = Page
/** `now`, `until` — the server's clock; `came` — this device's own moment when the answer came: what is left is counted from their difference, so a wrong clock changes nothing. `tongue` — the language of the person's profile: days and hours are said in it. */
export type ShowView = {
  id: string; page: ShowPage; tongue: string; phase: "opening" | "asks" | "moving" | "done" | "late" | "refused"; now: number; until: number | null; came: number
  ask: Ask | null; act: string | null; broke: Broke | null; pressed: boolean; outcome: "told" | "unknown" | "held" | null; said: Words | null; word: string | null; after: number | null
}
export type Answered = { do: "pick"; options: string[] } | { do: "type"; value: string } | { do: "skip" } | { do: "press" }
type Answer = { ok?: boolean; given?: boolean; show?: Omit<ShowView, "came"> | null; error?: string; line?: string }
const door = (lang: string) => `/${lang}/browser/api/show`
export const moving = (s: ShowView) => s.phase === "opening" || s.phase === "moving"
/** What is left of a show that waits, ms. */
export const leftOf = (s: ShowView, now = Date.now()) => Math.max(0, (s.until ?? 0) - s.now - (now - s.came))

const whole = (a: Answer | null): ShowView | null => (a?.show ? { ...a.show, came: Date.now() } : null)
/** Is there a show, and can there be one at all? null — nobody answered: the road then ends as before. */
export async function seeShow(lang: string): Promise<{ given: boolean; show: ShowView | null } | null> {
  broughtBack()
  try { const { body } = await askDoor<Answer>(door(lang), { fresh: true }); return body?.ok ? { given: body.given === true, show: whole(body) } : null } catch { return null }
}
/** undefined — nobody answered; null — there is no show. */
export async function lookShow(lang: string): Promise<ShowView | null | undefined> {
  try { const a = (await (await fetch(`${door(lang)}?wait=1`, { cache: "no-store" })).json()) as Answer; return a.ok ? whole(a) : undefined } catch { return undefined }
}
/** One press. A broken answer is told apart from a refusal: the show itself is asked then. */
export async function pressShow(lang: string, body: { id: string } & ({ do: "open"; page: ShowPage } | { do: "hold" } | ({ move: string | number } & Answered))): Promise<{ show: ShowView } | { off: string } | { lost: true }> {
  try {
    const a = (await (await fetch(door(lang), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, initData: launch() }) })).json()) as Answer, show = whole(a)
    return a.error === "switched_off" ? { off: a.line ?? lineOf("switched_off", lang) } : show ? { show } : { lost: true }
  } catch { return { lost: true } }
}
export const endShow = (lang: string, id: string) => fetch(door(lang), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ do: "end", id }), keepalive: true }).catch(() => null)

const BACK = "tg-show-back"
/** true — once an opening of the Mini App, and never after this window was seen in it. */
export function broughtBack(): boolean {
  try { if (sessionStorage.getItem(BACK)) return false; sessionStorage.setItem(BACK, "1"); return true } catch { return false }
}
