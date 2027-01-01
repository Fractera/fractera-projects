// @part tg-plate — a plate of the home that needs the person (core step 1012-2, the browser's; 1015, «Ждут вас», the agreed screens 1 and 2): a sign on orange with a mark on its corner, what it is, one sentence. With a key of its own it
// opens by the words and acts by the key; without one the whole plate is the way, and an arrow says so. Two unlike things are two plates with air between them (Roma, 2026-12-26, Telegram 4768).
// With a key beside it, or calm, the title goes onto a second line when it is long (1043: at 320 points «Перейдите в браузер» and “The browser is connected” were cut).
// `busy` (1043, order T) — it is being looked at this minute: an orange frame that softly lights up and goes out, over a calm card (the architect, 1 January 2027, 6709). `onPress` — the card itself is the key, in the place of a way.
// `calm` (1043, part W) — the same plate when nothing is wanted of the person: a white card, its sign green (it works) or grey (they turned it off), as high as the orange one, so nothing moves when one takes the other's place.
import { ChevronRight } from "lucide-react"
import type { ReactNode } from "react"
import Link from "@/components/tg/tg-link.client"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const CALM = { green: "bg-(--tg-tile-green)", gray: "bg-(--tg-tile-gray)" }

/** The frame that softly lights up and goes out while something is being looked at. */
export const TgFrame = () => <span aria-hidden className="pointer-events-none absolute inset-0 animate-[frame-breathe_2s_ease-in-out_infinite] rounded-xl border-(--tg-tile-orange) border-2 ring-(--tg-tile-orange)/25 ring-4 motion-reduce:animate-none" data-block="tg-browser-frame" />

/** `data-block` of the caller is its address on the page; `sign` — its icon; `mark` — a number or «!» on the sign's corner; `alert` — the sentence has just changed because of a press; `children` — the key; a line break in `text` is a new line. */
export function TgPlate({ href, onPress, sign, mark, title, text, alert, busy, calm, children, ...rest }: { href: string; onPress?: () => void; busy?: boolean; calm?: "green" | "gray"; sign: ReactNode; mark?: string | null; title: string; text: string; alert?: boolean; children?: ReactNode; [attr: `data-${string}`]: string | undefined }) {
  const face = cn("flex min-w-0 flex-1 items-center gap-3 rounded-[inherit] px-3 py-2.5", calm ? "active:bg-muted" : "active:bg-(--tg-tile-orange)/10"), inside = (
    <>
      <span className={cn("relative grid size-[42px] shrink-0 place-items-center rounded-[11px] text-(--tg-tile-fg)", calm ? CALM[calm] : "bg-(--tg-tile-orange)")}>
        {sign}
        {mark ? <span className="-top-2 -right-2 absolute grid h-[21px] min-w-[21px] place-items-center rounded-full border-2 border-[var(--tg-page)] bg-(--tg-tile-red) px-0.5 font-bold text-[13px] tabular-nums leading-none">{mark}</span> : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-px">
        <span className={cn("font-semibold text-[length:var(--fs-body)] leading-tight", children || calm ? "text-pretty break-words" : "truncate")}>{title}</span>
        <span className="whitespace-pre-line text-pretty break-words text-[length:var(--fs-small)] text-foreground leading-snug" role={alert ? "alert" : undefined}>{text}</span>
      </span>
      {children || onPress ? null : <ChevronRight aria-hidden className="size-4 shrink-0 opacity-60" />}
    </>
  )
  return (
    // the first stands close under the group it belongs to, the next one keeps the air of two different things; as high with one line as with two
    <section aria-busy={busy || undefined} aria-live={busy ? "polite" : undefined} className={cn("-mt-3.5 relative flex min-h-[5.125rem] items-stretch rounded-xl border [[data-tg-plate]+&]:-mt-2", calm ? "border-transparent bg-[var(--tg-card)]" : "border-(--tg-tile-orange) bg-[color-mix(in_oklab,var(--tg-tile-orange)_13%,var(--tg-card))]", busy && "in-data-browser-rest:invisible")} data-block="tg-plate" data-tg-plate="" {...rest}>
      {onPress ? <Button className={cn(face, "h-auto justify-start text-left font-normal")} onClick={onPress} size="bare" type="button" variant="bare">{inside}</Button> : <Link className={face} href={href}>{inside}</Link>}
      {children ? <div className="flex shrink-0 items-center pr-3" data-block="tg-plate-act">{children}</div> : null}
      {busy ? <TgFrame /> : null}
    </section>
  )
}
