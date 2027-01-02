"use client"
// What the choice of a computer asks of `browser/api/chrome` (core step 1043, part V): the connected ones with their signs, one page on one of them, and the press made there. One set of doors for the road, «Открыть браузер» and the show.
import type { PickDoors, PickRound } from "@/_tools/tool-computer-pick/types/computer-pick"
import { dayAndHour } from "../browser/ago.mjs"
import { doorOfChrome, launch, openIn, type Refused } from "./door.client"
import { type Computer, lineOfComputer, shortOf, titleOf } from "./signs.mjs"

const ask = async <T>(url: string): Promise<T | null> => {
  try { const r = await fetch(url, { cache: "no-store" }), a = (await r.json()) as (T & { ok?: boolean }) | null; return r.ok && a?.ok ? a : null } catch { return null }
}
/** «Открыть на всех» is led by the server; a press whose answer was lost is asked for by its number, as the round itself. */
async function begin(lang: string, round: string): Promise<PickRound | Refused | null> {
  try { const a = (await (await fetch(doorOfChrome(lang), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ do: "all", round, initData: launch() }) })).json()) as { ok?: boolean; round?: PickRound } & Refused; return a.round ?? (a.line ? a : null) } catch { return null }
}
/** `during` — what the screen around it holds back while a page is being opened. */
export const pickDoors = (lang: string, during: <T>(work: () => Promise<T>) => Promise<T> = (work) => work()): PickDoors => ({
  computers: async () => (await ask<{ computers: Computer[] }>(`${doorOfChrome(lang)}?computers=1`))?.computers.map((c) => ({ id: c.id, title: titleOf(c, lang), line: lineOfComputer(c, lang, (ms) => dayAndHour(ms, lang)), short: shortOf(c, lang), known: c.signs !== null, mine: c.mine })) ?? null,
  open: (chrome, round, tab) => during(() => openIn(lang, chrome, { round, tab })),
  all: (round) => begin(lang, round),
  where: async (round, seen) => { const a = await ask<{ round: PickRound | null }>(`${doorOfChrome(lang)}?round=${round}&seen=${seen}`); return a ? a.round ?? "gone" : null },
  wait: (number) => ask(`${doorOfChrome(lang)}?chosen=${number}`),
})
