"use client"
// @local — the day of a box that waits for its trial (core step 1015, part 2, 12): the trial and nothing beside it, no letters, no «no letters yet». How far it is, in words; its card, its list and its keys come with the agreed drawings.
import { EmptyState } from "@/components/ui/empty-state"
import type { MailState } from "@/lib/mail/face"
import { fill } from "@/lib/words"
import type { MailWords } from "../../../_libs/words.i18n"

export function TrialNote({ state, words: w }: { state: MailState; words: MailWords }) {
  const t = state.trial, said = t?.state === "running" ? w.trial.running : t?.state === "ready" ? w.trial.ready : w.trial.waiting
  return <div className="px-3 pt-10" data-block="mail-trial-note" data-trial={t?.state ?? "waiting"} role="status"><EmptyState data-block="mltr1" hint={t?.state === "running" ? (t.total ? fill(said.text, { done: t.done, total: t.total }) : w.trial.counting) : said.text} title={said.title} /></div>
}
