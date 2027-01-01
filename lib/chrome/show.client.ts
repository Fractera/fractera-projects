"use client"
// The browser side of `browser/api/show` (core step 1043): the two presses, and the state asked again until its step has ended — never after an answer.
import { askDoor } from "@/lib/early-door.mjs"
import { launch } from "./door.client"
import { lineOf } from "./words.mjs"

export type Pick = { service: string } | { place: string; guests: number }
export type ShowPage = "barbershop" | "restaurant"
/** `now`, `until` — the server's clock; `came` — this device's own moment when the answer came: what is left is counted from their difference, so a wrong clock changes nothing. */
export type ShowView = {
  id: string; page: ShowPage; pick: Pick; phase: "filling" | "wait" | "sending" | "done" | "late" | "refused"; now: number; until: number | null; came: number
  chosen: Record<string, string | number> | null; mail: string | null; front: boolean; picture: boolean; outcome: "sent" | "not_sent" | "unknown" | null; word: string | null; after: number | null
}
type Answer = { ok?: boolean; given?: boolean; show?: Omit<ShowView, "came"> | null; error?: string; line?: string }
const door = (lang: string) => `/${lang}/browser/api/show`
export const pictureOfShow = (lang: string, id: string) => `${door(lang)}?picture=${id}`
export const moving = (s: ShowView) => s.phase === "filling" || s.phase === "sending"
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
export async function pressShow(lang: string, body: { do: "fill"; id: string; page: ShowPage; pick: Pick } | { do: "send"; id: string }): Promise<{ show: ShowView } | { off: string } | { lost: true }> {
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
