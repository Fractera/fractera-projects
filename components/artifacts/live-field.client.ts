"use client"
// @local — what every field of the living checklist stands on (step 8, part 2): the context of `artifact-live` and one value of one line as the
// person writes it — the draft under their hands, the pause that keeps it, the words they saw when they began. Closed like the rest of it:
// `scripts/check-live-artifact.mjs`.

import { createContext, type RefObject, useCallback, useContext, useEffect, useRef, useState } from "react"
import { stampOf } from "@/_tools/thread-timeline/types/when"
import type { blocksOf } from "@/lib/artifacts/tasks.mjs"
import type { ArtifactView } from "@/lib/artifacts/types"
import { useClock } from "@/lib/clock.client"
import type { LiveUi } from "./artifact-live.i18n"
import { type useLiveAnswers, type ValueField } from "./use-live-answers.client"

export type Piece = ReturnType<typeof blocksOf>[number]
export type Task = Extract<Piece, { kind: "task" }>
export type Live = ReturnType<typeof useLiveAnswers> & { artifact: ArtifactView; lang: string; ui: LiveUi; media: string; pieces: Piece[]; speaking: RefObject<(() => void) | null> }
export const LiveContext = createContext<Live | null>(null)
/** The living checklist around — its parts stand nowhere else. */
export const useLive = () => useContext(LiveContext)!

/** What is typed is kept this long after the last key; a field that is left is kept at once. */
const PAUSE_MS = 1200
const same = (text: string) => text

/** One value of a line. `clean` — the text as it is kept, null — not one yet (a lone «-»): it is not sent. */
export function useField(part: string, field: ValueField, line: string, clean: (text: string) => string | null = same) {
  const { state, pending, saving, change, lang, ui } = useLive()
  const clock = useClock(), kept = state?.parts[part]?.[field]
  const waits = pending[`${part}:${field}`]
  const now = waits?.value ?? kept?.text ?? ""
  const [draft, setDraft] = useState<string | null>(null)
  // what the person saw when they began to write — what another device wrote after it is shown, not lost
  const base = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const seen = waits?.base ?? kept?.n ?? 0

  const save = useCallback((text: string) => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null }
    const value = clean(text.trim())
    if (value !== null && value !== now.trim()) change({ part, field, value, line, base: base.current })
  }, [change, clean, field, line, now, part])
  /** The person begins to change what they see now. */
  const begin = useCallback(() => { if (draft === null) base.current = seen }, [draft, seen])
  const write = useCallback((text: string) => { begin(); setDraft(text) }, [begin])
  const leave = useCallback(() => { if (draft !== null) { save(draft); setDraft(null) } }, [draft, save])

  const saveRef = useRef(save)
  useEffect(() => { saveRef.current = save }, [save])
  // kept after a pause; leaving the screen keeps it too
  useEffect(() => {
    if (draft === null) return
    timer.current = setTimeout(() => saveRef.current(draft), PAUSE_MS)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [draft])
  const last = useRef<string | null>(null)
  useEffect(() => { last.current = draft }, [draft])
  useEffect(() => {
    const hide = () => { if (document.visibilityState === "hidden" && last.current !== null) saveRef.current(last.current) }
    document.addEventListener("visibilitychange", hide)
    return () => { document.removeEventListener("visibilitychange", hide); if (last.current !== null) saveRef.current(last.current) }
  }, [])

  const typing = draft === null ? null : clean(draft.trim())
  const mark = typing !== null && typing !== now ? ui.keeping : waits ? (saving === "offline" ? ui.waits : ui.keeping) : kept?.text ? ui.kept.replace("{when}", stampOf(kept.at, lang, ui.yesterday, clock)) : null
  return { kept, draft, shown: draft ?? now, mark, ready: Boolean(state || waits), begin, write, save, leave, setDraft }
}
