"use client"
// The browser of the person as every screen shows it (core step 1043, part W): the last known answer of the element that gives `chrome-open` and the switch, ours or until it is moved here the older one's, made one word by `stateOf` (`home.mjs`).
// 🔒 No timer and no check by itself: our last answer is read again when a screen opens, when the person comes back to it or refreshes it. A Chrome is asked by their press alone (`check`): the same list as «Начать подключение» makes, it opens nothing.
// What was known last is kept in the phone, so a screen stands from its first frame, and a silence leaves it with its own hour.
import { useCallback, useEffect, useRef, useState } from "react"
import { readBrowser } from "../browser/door.client"
import type { BrowserState } from "../browser/face"
import { useClock } from "../clock.client"
import { askChromes, type Last, lastSeen } from "./door.client"
import { stateOf } from "./home.mjs"
import { lineOf } from "./words.mjs"

const KEPT = "tg-browser-is"
type Known = { last: Last | null; gate: BrowserState | null | undefined }

export function useBrowserIs(lang: string) {
  useClock() // its hours are drawn again when the clock is changed
  const [known, setKnown] = useState<Known>({ last: null, gate: undefined })
  const [asked, setAsked] = useState(false), [checking, setChecking] = useState(false), [trouble, setTrouble] = useState<string | null>(null)
  const live = useRef(true), busy = useRef(false), had = useRef<Known>({ last: null, gate: undefined })

  const take = useCallback((more: Partial<Known>) => {
    had.current = { ...had.current, ...more }
    setKnown(had.current)
    const { last, gate } = had.current
    // the numbers of the Chromes stay with the node; a show is asked of anew: what was known of it is over in two minutes
    try { localStorage.setItem(KEPT, JSON.stringify({ last: last && { ...last, show: false, list: last.list && { ...last.list, chromes: [] } }, gate })) } catch { /* no storage */ }
  }, [])
  const read = useCallback(async (fresh: boolean) => {
    await Promise.all([
      lastSeen(lang, fresh).then((last) => { if (live.current && last) take({ last }) }),
      // silent this minute: what was known of the switch stands
      readBrowser(lang, fresh).then((gate) => { if (live.current) take({ gate: gate ?? had.current.gate ?? null }) }),
    ])
    if (live.current) setAsked(true)
  }, [lang, take])

  /** «Проверить сейчас»: about ten seconds. A refusal leaves the state as it was and says its line. */
  const check = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setTrouble(null)
    setChecking(true)
    const a = await askChromes(lang), last = await lastSeen(lang)
    busy.current = false
    if (!live.current) return
    if (last) take({ last })
    setTrouble(a.ok ? (last ? null : lineOf("silent", lang)) : a.line)
    setChecking(false)
  }, [lang, take])

  useEffect(() => {
    live.current = true
    try { const was = JSON.parse(localStorage.getItem(KEPT) ?? "null") as Known | null; if (was?.last) { had.current = { last: was.last, gate: was.gate }; setKnown(had.current) } } catch { /* none */ }
    void read(false)
    const again = () => void read(true), back = () => { if (document.visibilityState === "visible") again() }
    window.addEventListener("tg-refresh", again)
    document.addEventListener("visibilitychange", back)
    return () => { live.current = false; window.removeEventListener("tg-refresh", again); document.removeEventListener("visibilitychange", back) }
  }, [read])
  return { ...known, is: stateOf(known.last, known.gate), asked, checking, trouble, check: () => void check(), again: () => void read(true), tookGate: (gate: BrowserState) => take({ gate }), tookSwitch: (allowed: boolean) => { const { last } = had.current; if (last) take({ last: { ...last, allowed } }) } }
}
