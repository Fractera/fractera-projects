"use client"
// @part use-live-answers — the person's answers of one living artifact on this device (step 8, part 1): the state the server keeps, what this
// device changed and has not heard «kept» for yet, and «Готово». A change is shown at once, kept on the device and sent; with no network it waits
// in the device's own storage and goes by itself. Only what THIS device changed is ever sent, so two devices never overwrite each other's lines.
// The open screen reads again when the person comes back to it and every ten seconds — one SELECT, no model.

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { LiveState } from "@/lib/artifacts/tasks.mjs"

export type Change = { id: string; part: string; field: "tick" | "words"; value: string; line: string; base: number }
export type Saving = "loading" | "failed" | "saved" | "saving" | "offline"
export type Sent = "sent" | "queued" | "not-run" | "not-sent" | null
type Answer = { ok?: boolean; error?: string; state?: LiveState; sent?: boolean; run?: { ok?: boolean; started?: boolean; queued?: number } | null }

const EVERY_MS = 10_000
const DEVICE = "fractera-device"
const keep = (key: string, value: string | null) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value) } catch { /* a private window keeps nothing */ } }
const kept = (key: string) => { try { return localStorage.getItem(key) } catch { return null } }
const uuid = () => (typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`)

let device = ""
function thisDevice(): string {
  if (device) return device
  device = kept(DEVICE) ?? uuid()
  keep(DEVICE, device)
  return device
}

export function useLiveAnswers(artifact: string, lang: string) {
  const url = `/${lang}/tg/api/answers`
  const store = `fractera-answers:${artifact}`
  const [state, setState] = useState<LiveState | null>(null)
  const [pending, setPending] = useState<Record<string, Change>>({})
  const [trouble, setTrouble] = useState<"none" | "offline" | "failed">("none")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<Sent>(null)
  // the truth for the code between two renders; the state above is for the eyes
  const mine = useRef<Record<string, Change>>({})
  const flying = useRef<Promise<boolean> | null>(null)

  const put = useCallback((next: Record<string, Change>) => {
    mine.current = next
    setPending(next)
    keep(store, Object.keys(next).length ? JSON.stringify(next) : null)
  }, [store])
  /** An answer that was on its way while a newer one arrived never takes the screen back. */
  const take = useCallback((next: LiveState) => setState((now) => (now && now.last > next.last ? now : next)), [])

  /** Send what waits, again and again until nothing does; true — everything is kept. One at a time. */
  const flush = useCallback((): Promise<boolean> => {
    if (flying.current) return flying.current
    const work = (async () => {
      for (let list = Object.values(mine.current); list.length; list = Object.values(mine.current)) {
        const r = await fetch(url, { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ id: artifact, device: thisDevice(), answers: list.slice(0, 50) }) }).catch(() => null)
        const j = (await r?.json().catch(() => null)) as Answer | null
        if (!r?.ok || !j?.ok || !j.state) { setTrouble(r ? "failed" : "offline"); return false }
        const heard = new Set(list.slice(0, 50).map((c) => c.id))
        take(j.state)
        put(Object.fromEntries(Object.entries(mine.current).filter(([, c]) => !heard.has(c.id))))
      }
      setTrouble("none")
      return true
    })().finally(() => { flying.current = null })
    flying.current = work
    return work
  }, [artifact, put, take, url])

  const read = useCallback(async () => {
    if (Object.keys(mine.current).length) { await flush(); return }
    const r = await fetch(`${url}?id=${encodeURIComponent(artifact)}`, { cache: "no-store" }).catch(() => null)
    const j = (await r?.json().catch(() => null)) as Answer | null
    if (r?.ok && j?.ok && j.state) { take(j.state); setTrouble("none") } else setTrouble(r ? "failed" : "offline")
  }, [artifact, flush, take, url])

  useEffect(() => {
    try {
      const waits = JSON.parse(kept(store) ?? "null") as Record<string, Change> | null
      if (waits && typeof waits === "object") put({ ...waits, ...mine.current })
    } catch { /* a broken record waits for nothing */ }
    // a change that waited is sent first, and its answer carries the state; with nothing waiting this is the first read
    void read()
    const look = () => { if (document.visibilityState === "visible") void read() }
    const timer = setInterval(look, EVERY_MS)
    document.addEventListener("visibilitychange", look)
    window.addEventListener("focus", look)
    window.addEventListener("online", look)
    return () => {
      clearInterval(timer)
      document.removeEventListener("visibilitychange", look)
      window.removeEventListener("focus", look)
      window.removeEventListener("online", look)
    }
  }, [put, read, store])

  const change = useCallback((c: Omit<Change, "id">) => {
    put({ ...mine.current, [`${c.part}:${c.field}`]: { ...c, id: uuid() } })
    setSent(null)
    void flush()
  }, [flush, put])

  const done = useCallback(async () => {
    setSending(true)
    setSent(null)
    let how: Sent = "not-sent"
    if (await flush()) {
      const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: artifact, done: true }) }).catch(() => null)
      const j = (await r?.json().catch(() => null)) as Answer | null
      if (r?.ok && j?.ok && j.state) {
        take(j.state)
        how = !j.run ? null : !j.run.ok ? "not-run" : j.run.started ? "sent" : "queued"
      }
    }
    setSent(how)
    setSending(false)
  }, [artifact, flush, take, url])

  const waiting = Object.keys(pending).length > 0
  const saving: Saving = trouble === "offline" ? "offline" : waiting ? (trouble === "failed" ? "offline" : "saving") : !state ? (trouble === "failed" ? "failed" : "loading") : "saved"
  return useMemo(() => ({ state, pending, saving, waiting, sending, sent, change, done }), [state, pending, saving, waiting, sending, sent, change, done])
}
