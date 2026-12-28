"use client"
// @local — the end of the connection (core step 1033, the drawing 94): what is connected, brought and guarded — the mail's own numbers, asked at this very opening — and the next stage. 🔒 Only what really happened stands here: no folder or
// rule was brought, no line of it; the lock is said as it is, green or red.
import { Check, LockOpen } from "lucide-react"
import { TG_SETTING } from "@/components/tg/tg-settings.client"
import Link from "@/components/tg/tg-link.client"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import type { MailState } from "@/lib/mail/face"
import { cn } from "@/lib/utils"
import { fill } from "@/lib/words"
import type { ConnectWords } from "../../../_libs/connect.i18n"
import { BIG, CARD, Go, SMALL, StepFrame, StepTitle } from "./steps.client"

export function Done({ lang, s, state }: { lang: string; s: ConnectWords; state: MailState }) {
  const d = s.done, b = state.brought, open = state.lock === false
  const rows = [
    { key: "box", title: state.box?.address ?? "Gmail", text: d.reads }, ...(b?.folders ? [{ key: "folders", title: d.folders, text: fill(d.brought, { n: b.folders }) }] : []), ...(b?.rules ? [{ key: "rules", title: d.rules, text: fill(d.broughtRules, { n: b.rules }) }] : []),
    { key: "lock", title: d.lock, text: open ? d.lockOff : d.lockOn, bad: open },
  ]
  return (
    <StepFrame keys={<><Go off onPress={() => {}} words={d.go} /><Link className={cn(buttonVariants({ variant: "link" }), "h-10 w-full font-normal text-[length:var(--fs-body)]")} href={`/${lang}/mail?side=chat`}>{d.later}</Link></>}>
      <StepTitle>{d.title}</StepTitle>
      <ul className={cn(TG_SETTING, "divide-y divide-border px-3.5")} data-block="mail-done">
        {rows.map((x) => (
          <li className="flex items-center gap-3 py-3" data-block="mail-done-row" data-row={x.key} key={x.key}>
            <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-full text-(--tg-tile-fg)", x.bad ? "bg-(--tg-tile-red)" : "bg-(--tg-tile-green)")}>{x.bad ? <LockOpen className="size-[18px]" strokeWidth={2.4} /> : <Check className="size-5" strokeWidth={2.6} />}</span>
            <span className="flex min-w-0 flex-col gap-0.5"><b className="break-words font-semibold text-[length:var(--fs-body)] leading-tight">{x.title}</b><span className={SMALL}>{x.text}</span></span>
          </li>
        ))}
      </ul>
      <div className={cn(CARD, "gap-2 ring-2 ring-primary ring-inset")} data-block="mail-done-next">
        <p className={cn("flex items-center justify-between gap-2", SMALL)} data-block="mail-done-stage">{d.next}<Badge data-block="mail-done-soon" variant="secondary">{d.soon}</Badge></p>
        <p className="text-balance font-semibold text-[length:var(--fs-body)] leading-tight" data-block="mail-done-sort">{d.sort}</p>
        <p className={cn(SMALL, "text-(--tg-quiet)")} data-block="mail-done-text">{d.sortText}</p>
        <p className="flex items-center gap-2 font-semibold text-[color-mix(in_oklab,var(--tg-tile-green)_58%,var(--foreground))] text-[length:var(--fs-body)]" data-block="mail-done-best"><span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-(--tg-tile-green) text-(--tg-tile-fg)"><Check className="size-3.5" strokeWidth={3} /></span><span className="underline decoration-2 underline-offset-4">{d.best}</span></p>
      </div>
    </StepFrame>
  )
}
