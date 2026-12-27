"use client"
// @part tg-acts — the keys of a card about the person's matters (core step 1024): «Вернуть» on what words did, the answers of a question about it. The chat of a day and the chat of a matter draw the same cards
// (`lib/engine/acts-face.mjs`) and press them here, at the one door `tg/api/ask`; a key names its own question and its number, whichever question stands open beside it.

import { useCallback, useMemo, useState } from "react"
import type { ChatButton } from "@/_tools/chat/types/chat"

const KEY = /^act:([a-z0-9]{8,40}):(\d{1,2})$/
/** What the press did is written by the engine and comes as a line of its own, a moment later: the talk is read at once and once more. */
const COMES_MS = 900

/** `press` — true when the key was one of these. `onDone` reads the talk anew. */
export function useActs({ lang, onDone, ui }: { lang: string; onDone: () => Promise<unknown>; ui: { failed: string; gone: string; past?: string } }): { press: (key: ChatButton) => boolean; busy: boolean; failed: string } {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState("")
  const press = useCallback((key: ChatButton) => {
    const [, id, v] = KEY.exec(key.press ?? "") ?? []
    if (!id) return false
    setBusy(true)
    setFailed("")
    void fetch(`/${lang}/tg/api/ask`, { method: "POST", cache: "no-store", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, v: Number(v) }) })
      .then((r) => r.json() as Promise<{ ok?: boolean; error?: string }>).catch(() => ({ ok: false, error: "offline" }))
      .then(async (r) => {
        if (!r.ok) setFailed(r.error === "answered" || r.error === "gone" ? ui.gone : r.error === "past" ? ui.past ?? ui.failed : ui.failed)
        await onDone()
        if (r.ok) { await new Promise((done) => setTimeout(done, COMES_MS)); await onDone() }
        setBusy(false)
      })
    return true
  }, [lang, onDone, ui.failed, ui.gone, ui.past])
  return useMemo(() => ({ press, busy, failed }), [press, busy, failed])
}
