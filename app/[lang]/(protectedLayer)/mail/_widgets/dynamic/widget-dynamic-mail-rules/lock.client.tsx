"use client"
// @local — the letters with passwords (core step 1033, the drawings 87–89): a card of its own above the rules, not one of them and never deleted. Guarded — green with a shield; let in — red with an open lock and what it means. 🔒 Back
// on at once, off only after the question that says beforehand where the passwords will go; the card changes by the mail's word, not by the finger's.
import { LockOpen, ShieldCheck } from "lucide-react"
import { useState } from "react"
import { TG_SWITCH } from "@/components/tg/tg-settings.client"
import { Button } from "@/components/ui/button"
import { Label as FieldLabel } from "@/components/ui/label"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { RulesWords } from "../../../_libs/rules.i18n"

const KEY = "h-12 w-auto flex-1 rounded-[13px] font-semibold text-[length:var(--fs-body)]", SMALL = "text-pretty text-[length:var(--fs-small)] leading-snug"
const SAFE = "text-[color-mix(in_oklab,var(--tg-tile-green)_58%,var(--foreground))]", RISK = "text-[color-mix(in_oklab,var(--tg-tile-red)_72%,var(--foreground))]"

/** `on` — what the mail said last; `onTurn` — the person's word: `false` comes only after the question. */
export function LockCard({ on, busy, l, onTurn }: { on: boolean; busy: boolean; l: RulesWords["lock"]; onTurn: (on: boolean) => void }) {
  const [asks, setAsks] = useState(false), Sign = on ? ShieldCheck : LockOpen
  return (
    <>
      <div className={cn("flex flex-col gap-2.5 rounded-2xl border-2 px-3.5 py-3.5", on ? "border-(--tg-safe) bg-[color-mix(in_oklab,var(--tg-tile-green)_10%,var(--tg-card))]" : "border-(--tg-risk) bg-[color-mix(in_oklab,var(--tg-tile-red)_10%,var(--tg-card))]")} data-block="mail-lock" data-on={on}>
        <div className="flex items-center gap-2.5" data-block="mail-lock-head">
          <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-[11px] text-(--tg-tile-fg)", on ? "bg-(--tg-safe)" : "bg-(--tg-risk)")}><Sign className="size-6" strokeWidth={2} /></span>
          <FieldLabel className="flex min-w-0 flex-1 flex-col items-start gap-0.5" htmlFor="mail-lock-turn"><b className="font-bold text-[length:var(--fs-body)] leading-tight">{l.title}</b><span className={cn("font-semibold text-[length:var(--fs-small)] leading-tight", on ? SAFE : RISK)}>{on ? l.on : l.off}</span></FieldLabel>
          <Switch checked={on} className={TG_SWITCH} disabled={busy} id="mail-lock-turn" onCheckedChange={(v) => (v ? onTurn(true) : setAsks(true))} />
        </div>
        <p className={SMALL} data-block="mail-lock-text">{on ? l.text : l.offText}</p>
        <p className={cn("border-t pt-2.5", SMALL, on ? "border-(--tg-safe)/25 text-foreground/60" : cn("border-(--tg-risk)/25 font-semibold", RISK))} data-block="mail-lock-note">{on ? l.limits : l.offNote}</p>
      </div>
      <Sheet onOpenChange={setAsks} open={asks}>
        <SheetContent className="gap-0 rounded-t-[22px] px-[18px] pt-2.5 pb-7" data-block="mail-lock-sheet" showCloseButton={false} side="bottom">
          <span aria-hidden className="mx-auto mb-5 h-[5px] w-10 rounded-full bg-border" />
          <SheetTitle className="font-bold text-[length:var(--fs-h3)] leading-tight">{l.ask.title}</SheetTitle>
          <SheetDescription className="mt-2 text-pretty text-[length:var(--fs-body)] text-foreground leading-snug">{l.ask.text}</SheetDescription>
          <p className={cn("mt-2 mb-4 text-pretty font-semibold text-[length:var(--fs-body)] leading-snug", RISK)} data-block="mail-lock-warn">{l.ask.note}</p>
          <div className="flex gap-2" data-block="mail-lock-acts"><Button className={KEY} onClick={() => setAsks(false)} type="button">{l.ask.stay}</Button><Button className={cn(KEY, RISK)} onClick={() => { setAsks(false); onTurn(false) }} type="button" variant="destructive">{l.ask.go}</Button></div>
        </SheetContent>
      </Sheet>
    </>
  )
}
