"use client"
// @local — the keys of a letter at the bottom of its step in the history of its matter (core step 1015, the drawing 1b; Roma's «Да» of 27 December 2026, card d29df406): «Открыть письмо» and «Не из этого дела» side by side; taken out, the same
// step asks where the letter goes, its answers under one another. They are the keys of the letter's card in the talk (`lib/engine/letter-cards.mjs`), pressed at the same door; the step is read anew and says what became of it.

import Link from "next/link"
import type { ChatButton } from "@/_tools/chat/types/chat"
import { useActs } from "@/components/tg/tg-acts.client"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** As high as «Перейти в чат» under it; a matter's long title takes a second line and is never cut. */
const KEY = "h-auto min-h-10 rounded-lg px-2 py-2 text-balance whitespace-normal"

export function LetterKeys({ ask, keys, lang, matter, onDone, ui }: { ask: string | null; keys: ChatButton[]; lang: string; matter: string; /** reads the history anew */ onDone: () => Promise<unknown>; ui: { failed: string; gone: string } }) {
  const acts = useActs({ lang, matter, onDone, ui })
  return (
    <div className="flex flex-col gap-2" data-block="tg-letter-keys">
      {ask ? <p className="text-pretty text-[length:var(--fs-body)] font-medium leading-snug" data-block="tg-letter-ask">{ask}</p> : null}
      <div className={cn("grid gap-2", keys.length === 2 && "grid-cols-2")} data-block="tg-letter-row">
        {keys.map((k) => k.href
          ? <Link className={cn(buttonVariants({ variant: "secondary" }), KEY)} href={k.href} key={k.label}>{k.label}</Link>
          : <Button className={KEY} disabled={acts.busy} key={k.press ?? k.label} onClick={() => { acts.press(k) }} variant="secondary">{k.label}</Button>)}
      </div>
      {acts.failed ? <Alert data-block="tg-letter-failed" variant="destructive"><AlertDescription>{acts.failed}</AlertDescription></Alert> : null}
    </div>
  )
}
