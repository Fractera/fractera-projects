"use client"
// The browser of the person as every screen shows it (core step 1043, part W and order T): one watch for the whole window (`watch.mjs`), whose word is `stateOf` of `home.mjs`. The home, «Работа в браузере» and the row of «Настройки» ask this hook and nobody else.
// A screen opened, come back to or refreshed asks for a check before it says anything of the browser; while an answer is less than a minute old it is shown as it is. No timer.
// What was known last is kept in the phone: of an old answer the screen takes the hour alone, a switch turned off and a node without this road stand from its first frame (`data-browser-rest`, `rest.mjs`).
import { useLayoutEffect, useSyncExternalStore } from "react"
import { readBrowser } from "../browser/door.client"
import type { BrowserState } from "../browser/face"
import { useClock } from "../clock.client"
import { checkNow, lastSeen } from "./door.client"
import { KEPT, REST } from "./rest.mjs"
import { FIRST, type Known, watchOf } from "./watch.mjs"

const watches = new Map<string, ReturnType<typeof watchOf>>()
function watchIn(lang: string) {
  let w = watches.get(lang)
  if (!w) {
    w = watchOf({
      last: (fresh) => lastSeen(lang, fresh), gate: (fresh) => readBrowser(lang, fresh), check: (how) => checkNow(lang, how),
      kept: () => { try { return JSON.parse(localStorage.getItem(KEPT) ?? "null") as Known | null } catch { return null } },
      // the numbers of the Chromes stay with the node, how many they are is kept; a check and a show are asked of anew
      keep: ({ last, gate, came }, is) => { try { localStorage.setItem(KEPT, JSON.stringify({ last: last && { ...last, show: false, busy: false, check: null, list: last.list && { ...last.list, chromes: last.list.chromes.map(() => "") } }, gate, came, rest: is === "off" || is === "former" })) } catch { /* no storage */ } },
    })
    watches.set(lang, w)
  }
  return w
}

export function useBrowserIs(lang: string) {
  useClock() // its hours are drawn again when the clock is changed
  const w = watchIn(lang), view = useSyncExternalStore(w.hear, w.get, () => FIRST)
  // before the first paint of the screen: what was seen on the screen before must not stand here as an answer of now
  useLayoutEffect(() => {
    const open = () => void w.open(), back = () => { if (document.visibilityState === "visible") open() }
    open()
    document.documentElement.removeAttribute(REST)
    window.addEventListener("tg-refresh", open)
    document.addEventListener("visibilitychange", back)
    return () => { window.removeEventListener("tg-refresh", open); document.removeEventListener("visibilitychange", back) }
  }, [w])
  return { ...view, check: () => void w.check(), again: () => void w.open(), read: () => w.read(), during: <T>(work: () => Promise<T>) => w.during(work), tookGate: (gate: BrowserState) => w.tell({ gate }), tookSwitch: (allowed: boolean) => { w.tell({ last: { allowed } }); if (allowed) void w.open() } }
}
