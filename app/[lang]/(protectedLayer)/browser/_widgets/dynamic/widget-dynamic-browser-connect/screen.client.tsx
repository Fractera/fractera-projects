"use client"
// @local — one screen of the road that connects the person's Chrome (core step 1042, plan 12; the agreed drawings 47–50, 52–73; 1043 — r1, r2, r3): a card with its heading, its picture and its keys. It decides nothing: the place, the keys and what they do come from outside.
// 🔒 The keys stand at the bottom of the card and stay in sight above the field while the rest is scrolled (`--road-dock` — the height of the field): on a short phone no key is below the edge.
import { ChevronRight, Check } from "lucide-react"
import { type ReactNode, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { H2 } from "@/components/ui/typography"
import { TG_SWITCH } from "@/components/tg/tg-settings.client"
import { KEYS, type Key, keysOf, MAIN as MAIN_OF, type Place } from "@/lib/chrome/road.mjs"
import { cn } from "@/lib/utils"
import { Picture } from "../../../_components/picture"
import type { PictureName } from "../../../_libs/pictures"
import type { PictureWords } from "../../../_libs/pictures.i18n"
import type { Pictured, RoadUi } from "./road.i18n"

/** The screens that are one picture and the drawing each shows. */
const PICTURE: Record<Pictured, PictureName> = { avatar: "avatar", menu: "menu", create: "create", mail: "mail", ext: "extension", dots: "dots", store: "store", search: "search", install: "install", confirm: "confirm", authorize: "authorize", before: "before", next: "next", go: "go", hello: "hello", limit: "limit" }
const pictured = (at: Place["at"]): at is Pictured => at in PICTURE
/** When a limit begins anew, in words: an hour for the five hours, a day for the week. */
export type When = { words: string; day: boolean; note?: string | null }

export const TEXT = "text-pretty text-[16px] leading-[1.45]", QUIET = "text-pretty text-[14.5px] text-(--tg-quiet) leading-[1.45]"
export const KEY = "h-auto min-h-[46px] w-full whitespace-normal rounded-xl px-3 py-2 text-[15px] leading-tight", MAIN = "bg-foreground font-semibold text-background hover:bg-foreground/90", OTHER = "border-(--tg-note)/45 bg-(--tg-card) font-normal"
export const put = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (h, k: string) => (k in v ? String(v[k]) : h))

/** The heading of a card of this window. */
export const RoadHead = ({ words, small = false }: { words: ReactNode; small?: boolean }) => <H2 aria-level={2} className={cn("text-pretty font-bold normal-case leading-tight tracking-normal", small ? "text-[19px] md:text-[19px]" : "text-[20px] md:text-[20px]")} data-block="brrdh1" variant="ui">{words}</H2>

export function RoadScreen({ place, ui, pictures, account, when, self, onSelf, onKey, onTask }: {
  place: Place; ui: RoadUi; pictures: PictureWords; account: string | null; when: When | null
  /** «Действовать самому» as it stands, and a turn of it */
  self: boolean; onSelf: (on: boolean) => void; onKey: (key: Key, label: string) => void; onTask: (words: string) => void
}) {
  const at = place.at
  const [marks, setMarks] = useState([false, false])
  const label = (k: Key) => (k === "remind" ? put(when?.day ? ui.remindOn : ui.remindAt, { when: when?.words ?? "" }) : ui.keys[k])
  const draw = (name: PictureName, alt: string) => <Picture account={account} alt={alt} name={name} words={pictures} />
  const head = (words: ReactNode, small = false) => <RoadHead small={small} words={words} />
  const renews = (hour: string, day: string) => (when ? put(when.day ? day : hour, { when: when.words }) : null)

  const inside = (): ReactNode => {
    if (pictured(at)) {
      const s = ui.shown[at]
      return (
        <>
          <div className="px-2" data-block="brrdh2">{head(<>{s.n ? <span className="text-[color-mix(in_oklab,var(--tg-tile-red)_62%,var(--tg-tile-orange))]">{s.n}. </span> : null}{s.title}</>, true)}</div>
          {at === "menu" && account ? <p className={cn(QUIET, "px-2")} data-block="brrdn1">{put(ui.account.needs, { mail: account })}</p> : null}
          {draw(PICTURE[at], s.alt)}
          {at === "dots" ? <p className={cn(QUIET, "px-2")} data-block="brrdn2">{ui.link}</p> : null}
        </>
      )
    }
    if (at === "welcome") return <>{head(ui.welcome.title)}<p className={TEXT} data-block="brrdw1">{ui.welcome.text}</p><p className={QUIET} data-block="brrdw2">{ui.welcome.quiet}</p></>
    if (at === "why1") { const w = ui.why[0]; return <>{head(w.title)}{w.text.map((t) => <p className={TEXT} data-block="brrdw3" key={t}>{t}</p>)}<p className={cn(TEXT, "font-bold")} data-block="brrdw4">{w.strong}</p>{draw("ask", w.alt)}</> }
    if (at === "why2") { const w = ui.why[1]; return <>{head(w.title)}<p className={TEXT} data-block="brrdw5">{w.text}</p>{draw("phone", w.alt)}<p className={QUIET} data-block="brrdw6">{w.quiet}</p></> }
    if (at === "why3") {
      const w = ui.why[2]
      return (
        <>
          {head(w.title)}<p className={TEXT} data-block="brrdw7">{w.text}</p>
          <ul className="rounded-[14px] bg-(--tg-tile-blue)/10 px-3.5 py-1.5" data-block="brrdw8">{w.steps.map(([sign, t]) => <li className={cn(TEXT, "flex gap-3 border-(--tg-note)/25 border-t py-2.5 first:border-t-0")} data-block="brrdw9" key={t}><span aria-hidden>{sign}</span>{t}</li>)}</ul>
          <p className={TEXT} data-block="brrdwa">{w.after}</p><p className={QUIET} data-block="brrdwb">{w.quiet}</p>
        </>
      )
    }
    if (at === "almost") {
      const used = place.limit?.used ?? 0
      return (
        <>
          {head(ui.almost.title)}
          <div data-block="brrda1">
            <Progress aria-label={ui.almost.bar} className="h-3 bg-muted [&_[data-slot=progress-indicator]]:bg-[color-mix(in_oklab,var(--tg-tile-red)_45%,var(--tg-tile-orange))]" value={used} />
            <p className="mt-2 flex justify-between gap-3 text-[14px] text-(--tg-quiet) tabular-nums" data-block="brrda2"><span>{put(place.limit?.window === "seven_day" ? ui.almost.ofWeek : ui.almost.ofFive, { n: used })}</span><span>{renews(ui.almost.atHour, ui.almost.onDay)}</span></p>
          </div>
          <p className={cn(TEXT, "text-[15.5px]")} data-block="brrda3">{ui.almost.text}</p>
          {when?.note ? <p className={QUIET} data-block="brrda4">{when.note}</p> : null}
        </>
      )
    }
    if (at === "spent") return (
      <>
        {head([ui.spent.title, renews(ui.spent.atHour, ui.spent.onDay)].filter(Boolean).join(". "))}
        {place.began ? <p className="text-pretty rounded-xl bg-(--tg-tile-orange)/10 px-3.5 py-3 text-[15px] leading-[1.42]" data-block="brrds1">{ui.spent.started[0]}<b>{place.began}%</b>{ui.spent.started[1]}</p> : null}
        {when ? null : <p className={cn(TEXT, "text-[15.5px]")} data-block="brrds2">{ui.spent.unknown}</p>}
        <p className={cn(TEXT, "text-[15.5px]")} data-block="brrds3">{ui.spent.kept}</p>
        {when?.note ? <p className={QUIET} data-block="brrds4">{when.note}</p> : null}
      </>
    )
    if (at === "account") return head(account ? <>{ui.account.text[0]}<span className="whitespace-nowrap">{account}</span>{ui.account.text[1]}</> : `${ui.account.text[0]}${ui.account.noMail}${ui.account.text[1]}`)
    // 1043: is their account among the profiles of this Chrome, how to go to it, and where the tab we opened stands
    if (at === "here") return <><div data-block="brrdg1">{head(ui.here.title)}<p className={cn(QUIET, "mt-1.5")} data-block="brrdg2">{put(ui.here.text, { mail: account ?? ui.here.noMail })}</p></div>{draw("here", ui.here.alt)}</>
    if (at === "into") return <><div data-block="brrdg3">{head(ui.into.title)}<p className={cn(QUIET, "mt-1.5")} data-block="brrdg4">{ui.into.text}</p></div>{draw("into", ui.into.alt)}</>
    if (at === "beside") return <><div data-block="brrdg5">{head(ui.beside.title)}<p className={cn(QUIET, "mt-1.5")} data-block="brrdg6">{ui.beside.text}</p></div>{draw("beside", ui.beside.alt)}</>
    if (at === "ready") return (
      <>
        <div data-block="brrdr1">{head(ui.ready.title)}<p className={cn(QUIET, "mt-1.5")} data-block="brrdr2">{ui.ready.text}</p></div>
        <div className="flex flex-col gap-2.5" data-block="brrdr3">
          {ui.ready.marks.map((t, i) => (
            <Label className="items-center gap-3 rounded-xl border border-(--tg-note)/30 p-3 font-normal text-[15.5px] leading-[1.3]" data-block="brrdr4" key={t}>
              <Checkbox checked={marks[i]} className="size-[26px] rounded-lg border-(--tg-note)/60 data-checked:border-(--tg-safe) data-checked:bg-(--tg-safe) [&_svg]:size-[18px]!" onCheckedChange={(v) => setMarks((m) => m.map((x, n) => (n === i ? v === true : x)))} />{t}
            </Label>
          ))}
        </div>
      </>
    )
    if (at === "seen") return <><div data-block="brrdg7">{head(ui.seen.title)}<p className={cn(QUIET, "mt-1.5")} data-block="brrdg8">{ui.seen.find}</p></div>{draw("house", ui.seen.alt)}</>
    if (at === "self") return (
      <>
        {head(ui.self.title)}<p className={TEXT} data-block="brrdf1">{ui.self.text}</p>{draw("self", ui.self.alt)}
        <Label className="justify-between gap-3 rounded-xl border border-(--tg-note)/45 px-3.5 py-3 font-bold text-[16px]" data-block="brrdf2">{ui.self.name}<Switch checked={self} className={TG_SWITCH} onCheckedChange={onSelf} /></Label>
        {[ui.self.on, ui.self.off].map(([b, t]) => <p className={TEXT} data-block="brrdf3" key={b}><b>{b}</b>{t}</p>)}<p className={QUIET} data-block="brrdf4">{ui.self.quiet}</p>
      </>
    )
    return (
      <>
        <span aria-hidden className="grid size-[58px] place-items-center rounded-full bg-(--tg-safe) text-(--tg-tile-fg)"><Check className="size-[34px]" strokeWidth={3} /></span>
        {head(ui.done.title)}<p className={TEXT} data-block="brrdd1">{ui.done.text}</p>
        <div className="flex flex-col gap-2.5" data-block="brrdd2">
          {ui.done.tasks.map(([sign, t]) => <Button className="h-auto w-full justify-start gap-3 whitespace-normal rounded-xl border-(--tg-note)/45 bg-(--tg-card) p-3 text-left font-normal text-[16px] leading-[1.35]" data-road-task="" key={t} onClick={() => onTask(t)} type="button" variant="outline"><span aria-hidden className="text-[22px]">{sign}</span><span className="flex-1">{t}</span><ChevronRight aria-hidden className="size-5 text-(--tg-note)" /></Button>)}
        </div>
        <p className={QUIET} data-block="brrdd3">{ui.done.quiet}</p>
      </>
    )
  }

  const keys = keysOf(place), main = at === "done" || (at === "spent" && !place.until) ? null : MAIN_OF[at] ?? KEYS[at][0], full = pictured(at)
  return (
    <Card className={cn("gap-3 overflow-clip rounded-2xl bg-(--tg-card) pb-0 text-foreground", full ? "px-2 pt-4" : "px-[18px] pt-5")} data-block="browser-road" data-screen={at}>
      {inside()}
      <div className={cn("sticky bottom-(--road-dock,0px) z-10 flex flex-col gap-2.5 bg-(--tg-card) pt-1.5", full ? "px-2 pb-3.5" : "pb-[18px]")} data-block="browser-road-keys">
        {keys.map((k) => <Button className={cn(KEY, k === main ? MAIN : OTHER)} data-road-key={k} disabled={k === "open" && marks.includes(false)} key={k} onClick={() => onKey(k, label(k))} type="button" variant={k === main ? "default" : "outline"}>{label(k)}</Button>)}
      </div>
    </Card>
  )
}
