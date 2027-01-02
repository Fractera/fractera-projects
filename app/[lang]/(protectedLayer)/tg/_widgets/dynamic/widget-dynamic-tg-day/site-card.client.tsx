"use client"
// @local — the card of a booking on a site under the talk of a day (core step 1043, the bridge, part 1; the drawing `1043/drawings/bridge-2.png`): the visit and its hour, a dot that says how the booking stands, the site by its name with
// the way to it, the keys. Its words and its keys come from the door (`lib/engine/site-cards.mjs`); here they are only drawn, every state of the same parts. Bound to this widget.
// 🔒 The way to the site is a plain link into the browser of their phone: inside Telegram by its own event, for a Mini App opens no new tab.
import type { MouseEvent } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { openOutside } from "@/components/tg/tg-outside.client"
import type { SiteCard, SiteKey } from "@/lib/engine/site-cards.mjs"
import { cn } from "@/lib/utils"

export type { SiteKey }

const KEY = "h-auto min-h-12 w-full min-w-0 whitespace-normal rounded-xl px-3 py-2 text-[length:var(--fs-body)] font-semibold leading-tight", MAIN = "bg-foreground text-background hover:bg-foreground/90"
const DOT: Record<SiteCard["dot"], string> = { orange: "bg-(--tg-tile-orange)", green: "bg-(--tg-tile-green)", gray: "bg-(--tg-tile-gray)" }

export function SiteCardView({ card: c, busy, onKey }: { card: SiteCard; busy?: boolean; onKey: (id: string, key: SiteKey) => void }) {
  const go = (e: MouseEvent) => { e.preventDefault(); openOutside(c.site.url) }
  return (
    <Card className="my-1.5 w-full min-w-0 gap-3 rounded-2xl border-0 bg-(--tg-card) p-4 shadow-none ring-0" data-block="tg-site-card" data-site-state={c.state}>
      <div className="flex min-w-0 flex-col gap-1.5" data-block="tg-site-words">
        <p data-block="vvfqi" className="text-balance break-words font-semibold text-[length:var(--fs-lead)] leading-snug">{c.title}</p>
        <p data-block="nsned" className="break-words text-[length:var(--fs-body)] tabular-nums leading-snug">{c.when}</p>
        <p data-block="khg6w" className="flex min-w-0 items-center gap-2.5 text-[length:var(--fs-body)] leading-snug" data-dot={c.dot}>
          <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", DOT[c.dot])} />
          <span className="min-w-0 text-pretty break-words">{c.line}</span>
        </p>
        {c.more ? <p data-block="zgmu2" className="text-pretty break-words text-[length:var(--fs-body)] leading-snug" data-site-more="">{c.more}</p> : null}
        {c.quiet ? <p data-block="vne7l" className="text-pretty break-words text-(--tg-quiet) text-[length:var(--fs-body)] leading-snug" data-site-quiet="">{c.quiet}</p> : null}
      </div>
      <Separator />
      <div className="flex min-w-0 items-center gap-3" data-block="tg-site-of">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-[1.5rem] leading-none">{c.site.sign}</span>
        <span className="flex min-w-0 flex-col" data-block="tg-site-name">
          <span className="truncate font-semibold text-[length:var(--fs-body)] leading-snug">{c.site.name}</span>
          <span className="truncate text-(--tg-quiet) text-[length:var(--fs-body)] leading-snug">{c.site.host}</span>
        </span>
      </div>
      <a className={cn(buttonVariants({ variant: "outline" }), KEY)} data-site-go="" href={c.site.url} onClick={go} rel="noopener noreferrer" target="_blank">{c.go}</a>
      {c.keys.length ? (
        <div className="mt-1 flex min-w-0 flex-col gap-2" data-block="tg-site-keys">
          {c.keys.map((k) => <Button className={cn(KEY, k.main && MAIN)} data-site-key={k.v ?? k.act} disabled={busy} key={k.v ?? k.act} onClick={() => onKey(c.id, k)} type="button" variant={k.main ? "default" : "outline"}>{k.label}</Button>)}
        </div>
      ) : null}
    </Card>
  )
}

export const SiteCards = ({ cards, busy, onKey }: { cards: SiteCard[]; busy?: boolean; onKey: (id: string, key: SiteKey) => void }) => cards.map((c) => <SiteCardView busy={busy} card={c} key={c.id} onKey={onKey} />)
