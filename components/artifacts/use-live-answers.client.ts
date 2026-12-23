"use client"
// @part use-live-answers — the person's answers of one living artifact on this device (step 8, parts 1 and 2): the state the server keeps, what this
// device changed and has not heard «kept» for yet, the photos on their way, and «Готово». A change is shown at once, kept on the device and
// sent; with no network it waits in the device's own storage and goes by itself, a photo too (`photo-queue`). Only what THIS device changed is ever
// sent, so two devices never overwrite each other's lines. The open screen reads again when the person comes back to it and every ten seconds —
// one SELECT, no model.

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { type LiveState, TAKES } from "@/lib/artifacts/tasks.mjs"
import { forgetWaiting, keepWaiting, waitingOf } from "./photo-queue.client"
import { shrunk } from "./shrink-photo.client"

export type ValueField = "words" | "number" | "choice"
export type Change = { id: string; part: string; field: "tick" | "photo" | ValueField; value: string; line: string; base: number }
/** A photo that is not an answer yet: on its way, or waiting for the network. `src` — its picture on this device; `held` — it outlives the screen. */
export type Upload = { id: string; part: string; line: string; src: string; blob: Blob; state: "going" | "waits"; held: boolean }
export type PhotoTrouble = "bad" | "many" | null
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

/** Where a change of a line waits: one place per field, a photo taken away or returned — by its own id. */
export const slotOf = (part: string, field: Change["field"], value = "") => (field === "photo" ? `${part}:photo:${value.replace(/^[-+]/, "")}` : `${part}:${field}`)

export function useLiveAnswers(artifact: string, lang: string) {
  const url = `/${lang}/tg/api/answers`
  const store = `fractera-answers:${artifact}`
  const [state, setState] = useState<LiveState | null>(null)
  const [pending, setPending] = useState<Record<string, Change>>({})
  const [uploads, setUploads] = useState<Upload[]>([])
  const [trouble, setTrouble] = useState<"none" | "offline" | "failed">("none")
  const [refused, setRefused] = useState<Record<string, PhotoTrouble>>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<Sent>(null)
  // the truth for the code between two renders; the state above is for the eyes
  const mine = useRef<Record<string, Change>>({})
  const seen = useRef<LiveState | null>(null)
  const flying = useRef<Promise<boolean> | null>(null)
  const queue = useRef<Upload[]>([])
  const pumping = useRef<Promise<boolean> | null>(null)
  /** the pictures of this device's own photos by the storage id they got: a kept photo is not loaded back from the server */
  const [local, setLocal] = useState<Record<string, string>>({})

  const put = useCallback((next: Record<string, Change>) => {
    mine.current = next
    setPending(next)
    keep(store, Object.keys(next).length ? JSON.stringify(next) : null)
  }, [store])
  const line = useCallback((next: Upload[]) => { queue.current = next; setUploads(next) }, [])
  const pictures = useRef<string[]>([])
  const picture = useCallback((blob: Blob) => { const src = URL.createObjectURL(blob); pictures.current.push(src); return src }, [])
  useEffect(() => { const list = pictures.current; return () => { for (const src of list.splice(0)) URL.revokeObjectURL(src) } }, [])
  /** An answer that was on its way while a newer one arrived never takes the screen back. */
  const take = useCallback((next: LiveState) => {
    if (seen.current && seen.current.last > next.last) return
    seen.current = next
    setState(next)
  }, [])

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

  /** The photos that wait, one after another; true — every one is an answer now (or was refused in words). */
  const pump = useCallback((): Promise<boolean> => {
    if (pumping.current) return pumping.current
    const work = (async () => {
      for (let u = queue.current[0]; u; u = queue.current[0]) {
        const { id, part, src, blob } = u
        line(queue.current.map((x) => (x.id === id ? { ...x, state: "going" } : x)))
        const form = new FormData()
        for (const [k, v] of Object.entries({ id: artifact, device: thisDevice(), part, line: u.line, answer: id })) form.set(k, v)
        form.set("file", blob, "photo")
        const r = await fetch(url, { method: "POST", body: form }).catch(() => null)
        const j = (await r?.json().catch(() => null)) as Answer | null
        const why = j?.error === "too-many" ? "many" : j?.error === "bad-photo" ? "bad" : null
        if (!j?.ok && !why) { line(queue.current.map((x) => ({ ...x, state: "waits" }))); setTrouble(r ? "failed" : "offline"); return false }
        if (j?.state) {
          const had = new Set(seen.current?.parts[part]?.photos?.ids ?? [])
          const fresh = j.state.parts[part]?.photos?.ids.findLast((x) => !had.has(x))
          if (fresh) setLocal((l) => ({ ...l, [fresh]: src }))
          take(j.state)
        }
        setRefused((now) => ({ ...now, [part]: why }))
        line(queue.current.filter((x) => x.id !== id))
        void forgetWaiting(id)
      }
      return true
    })().finally(() => { pumping.current = null })
    pumping.current = work
    return work
  }, [artifact, line, take, url])

  const read = useCallback(async () => {
    if (queue.current.length) void pump()
    if (Object.keys(mine.current).length) { await flush(); return }
    const r = await fetch(`${url}?id=${encodeURIComponent(artifact)}`, { cache: "no-store" }).catch(() => null)
    const j = (await r?.json().catch(() => null)) as Answer | null
    if (r?.ok && j?.ok && j.state) { take(j.state); setTrouble("none") } else setTrouble(r ? "failed" : "offline")
  }, [artifact, flush, pump, take, url])

  useEffect(() => {
    try {
      const waits = JSON.parse(kept(store) ?? "null") as Record<string, Change> | null
      const good = Object.entries(waits && typeof waits === "object" ? waits : {}).filter(([, c]) => TAKES[c?.field]?.(String(c.value)))
      if (good.length) put({ ...Object.fromEntries(good), ...mine.current })
    } catch { /* a broken record waits for nothing */ }
    void waitingOf(artifact).then((rows) => {
      const late = rows.filter((r) => !queue.current.some((u) => u.id === r.id))
      if (!late.length) return
      line([...late.map((r) => { const blob = new Blob([r.bytes], { type: r.type }); return { id: r.id, part: r.part, line: r.line, src: picture(blob), blob, state: "waits" as const, held: true } }), ...queue.current])
      void pump()
    })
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
  }, [artifact, line, picture, pump, put, read, store])

  const change = useCallback((c: Omit<Change, "id">) => {
    if (!TAKES[c.field](c.value)) return
    put({ ...mine.current, [slotOf(c.part, c.field, c.value)]: { ...c, id: uuid() } })
    setSent(null)
    void flush()
  }, [flush, put])

  /** Photos of the phone's picker for a line: shown at once, shrunk here, sent one by one. */
  const give = useCallback(async (part: string, words: string, files: File[]) => {
    setSent(null)
    setRefused((now) => ({ ...now, [part]: null }))
    for (const f of files) {
      const blob = await shrunk(f)
      if (!blob) { setRefused((now) => ({ ...now, [part]: "bad" })); continue }
      const id = uuid()
      line([...queue.current, { id, part, line: words, src: picture(blob), blob, state: "going", held: false }])
      const held = await keepWaiting({ id, artifact, part, line: words, type: blob.type, bytes: await blob.arrayBuffer(), at: Date.now() })
      line(queue.current.map((u) => (u.id === id ? { ...u, held } : u)))
    }
    void pump()
  }, [artifact, line, picture, pump])

  const done = useCallback(async () => {
    setSending(true)
    setSent(null)
    let how: Sent = "not-sent"
    if ((await flush()) && (await pump())) {
      const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: artifact, done: true }) }).catch(() => null)
      const j = (await r?.json().catch(() => null)) as Answer | null
      if (r?.ok && j?.ok && j.state) {
        take(j.state)
        how = !j.run ? null : !j.run.ok ? "not-run" : j.run.started ? "sent" : "queued"
      }
    }
    setSent(how)
    setSending(false)
  }, [artifact, flush, pump, take, url])

  const waiting = Object.keys(pending).length > 0 || uploads.length > 0
  const saving: Saving = trouble === "offline" ? "offline" : waiting ? (trouble === "failed" ? "offline" : "saving") : !state ? (trouble === "failed" ? "failed" : "loading") : "saved"
  return useMemo(() => ({ state, pending, uploads, refused, local, saving, waiting, sending, sent, change, give, done }), [state, pending, uploads, refused, local, saving, waiting, sending, sent, change, give, done])
}
