"use client"
// @local — the one question under a letter (core step 1015, part 2, the drawings 4 and 5): «Это про „Ремонт комода“?» · «Похоже на новое дело». Under its row in the day, or as a card of its own on the letter's page. Answered, the link
// to the matter stands where the question was; «Нет» and «Не нужно» take the question away. The keys are pressed once; a refusal gives the question back with words. The door is `tg/api/letters`: it writes, this draws.
import { ChevronRight, Folder } from "lucide-react"
import { useRef, useState } from "react"
import Link from "@/components/tg/tg-link.client"
import { Button } from "@/components/ui/button"
import type { LetterUnder } from "@/lib/mail/face"
import { cn } from "@/lib/utils"
import { fill } from "@/lib/words"
import type { MailWords } from "../_libs/words.i18n"

/** The list of a day that was asked a moment ago is stale once a word was given: the day asks anew. */
let answeredAt = 0
export const answeredJustNow = () => Date.now() - answeredAt < 10_000

type Done = { born: boolean; title: string; href: string } | "no"

export function LetterAsk({ under: u, lang, card, words: w }: { under: LetterUnder; lang: string; card?: boolean; words: MailWords }) {
  const a = w.letters.ask, [done, setDone] = useState<Done | null>(null), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false), pressed = useRef(false)
  const answered: Done | null = "done" in u ? { born: u.done === "born", title: u.title, href: u.href } : done
  if (answered === "no") return null
  const shell = card ? "flex flex-col rounded-xl bg-[var(--tg-card)] p-3.5" : "flex flex-col pr-4 pb-3 pl-16"
  if (answered) return (
    <div className={cn(shell, !card && "-mt-3 pb-1")} data-block="mail-ask-done">
      <Link className="flex min-h-11 items-center gap-2 font-medium text-[length:var(--fs-small)] text-primary" data-block="mail-ask-link" href={answered.href}>
        <Folder aria-hidden className="size-4 shrink-0" /><span className="min-w-0 break-words">{fill(answered.born ? a.born : a.in, { t: answered.title })}</span><ChevronRight aria-hidden className="size-4 shrink-0" />
      </Link>
    </div>
  )
  if ("done" in u) return null
  const press = async (yes: boolean) => {
    if (pressed.current) return
    pressed.current = true
    setBusy(true)
    setFailed(false)
    const body = u.ask === "guess" ? { do: yes ? "yes" : "no", letter: u.letter, matter: u.matter } : { do: yes ? "bear" : "refuse", candidate: u.candidate }
    const r = await fetch(`/${lang}/tg/api/letters`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((x) => x.json() as Promise<{ ok: boolean; href?: string }>).catch(() => null)
    answeredAt = Date.now()
    if (!r?.ok) { pressed.current = false; setBusy(false); return setFailed(true) }
    if (!yes) return setDone("no")
    setDone({ born: u.ask === "matter", title: u.title, href: r.href ?? "" })
  }
  const key = "h-[44px] flex-1 rounded-[14px] text-[length:var(--fs-body)] font-semibold"
  return (
    <div className={shell} data-block="mail-ask">
      <p className="text-pretty font-medium text-[length:var(--fs-body)] leading-snug" data-block="mail-ask-words">{u.ask === "guess" ? fill(a.guess, { t: u.title }) : a.matter}</p>
      {card && u.ask === "guess" && u.why ? <p className="mt-0.5 text-pretty text-[length:var(--fs-small)] text-muted-foreground leading-snug" data-block="mail-ask-why">{u.why}</p> : null}
      <div className="mt-2.5 flex gap-[8px]" data-block="mail-ask-keys">
        <Button className={key} disabled={busy} onClick={() => void press(true)} type="button">{u.ask === "guess" ? a.yes : a.bear}</Button>
        <Button className={key} disabled={busy} onClick={() => void press(false)} type="button" variant="secondary">{u.ask === "guess" ? a.no : a.noNeed}</Button>
      </div>
      {failed ? <p className="mt-2 text-[length:var(--fs-small)]" data-block="mail-ask-failed" role="alert">{w.box.failed}</p> : null}
    </div>
  )
}
