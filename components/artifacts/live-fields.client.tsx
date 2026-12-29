"use client"
// @local — the fields a mark gives a line of the living checklist (step 8, part 2; the still Roma approved on 2026-12-23: «Согласовано И выглядит
// превосходно»): a number with its unit, a choice in one tap, photos from the phone's own picker. The words' field with the microphone stays in
// `artifact-live`; a mark `{text: …}` only names it. One look for all: the same frame, a finger's height, what is kept says its time under it.
// Closed like the rest: `scripts/check-live-artifact.mjs`.

import { Camera, Undo2, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { stampOf } from "@/_tools/thread-timeline/types/when"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Spinner } from "@/components/ui/spinner"
import { type EarlierWords, TAKES } from "@/lib/artifacts/tasks.mjs"
import { useClock } from "@/lib/clock.client"
import { cn } from "@/lib/utils"
import { photosWord } from "./artifact-live.i18n"
import { useField, useLive } from "./live-field.client"
import { slotOf } from "./use-live-answers.client"

export const FRAME = "h-auto min-h-11 rounded-[10px] bg-background shadow-none"
const BODY = "text-[length:var(--fs-body)] md:text-[length:var(--fs-body)]"
const QUIET = "text-[length:var(--fs-eyebrow)] text-muted-foreground tabular-nums"

/** What another device wrote into the same field at the same time. */
export function Earlier({ list }: { list?: EarlierWords[] }) {
  const { lang, ui } = useLive(), clock = useClock()
  return list?.map((e) => <p className="px-1 text-[length:var(--fs-small)] text-muted-foreground" data-block="artifact-live-earlier" key={`${e.at}-${e.text}`}>{ui.earlier.replace("{when}", stampOf(e.at, lang, ui.yesterday, clock)).replace("{text}", e.text)}</p>)
}
const Mark = ({ children }: { children: string | null }) => (children ? <p aria-live="polite" className={cn(QUIET, "px-1")} data-block="artifact-live-mark">{children}</p> : null)

/** «12,90», «-3», «1 200» — or null while it is not a number yet; an emptied field takes the answer back. */
const numberOf = (text: string) => { const t = text.replace(/\s+/g, " ").replace(/^([-+]?)(?=[.,])/, (sign) => `${sign}0`); return TAKES.number(t) ? t : null }

export function NumberField({ part, line, unit }: { part: string; line: string; unit: string }) {
  const f = useField(part, "number", line, numberOf)
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-block="artifact-live-number">
      <InputGroup className={cn(FRAME, unit.length > 4 ? "max-w-64" : "max-w-[182px]")} data-block="artifact-live-number-frame">
        <div className="flex min-w-0 flex-1 flex-col" data-block="artifact-live-number-text">
          <InputGroupInput
            aria-label={unit ? `${line}, ${unit}` : line}
            autoComplete="off"
            className={cn("h-auto px-3 py-2.5 leading-snug tabular-nums placeholder:opacity-70", BODY, f.mark && "pb-0.5")}
            inputMode="decimal"
            maxLength={20}
            onBlur={f.leave}
            onChange={(e) => f.write(e.target.value.replace(/[^\d.,\s+-]/g, ""))}
            placeholder="0"
            readOnly={!f.ready}
            value={f.shown}
          />
          {f.mark ? <p aria-live="polite" className={cn(QUIET, "px-3 pb-2")} data-block="artifact-live-mark">{f.mark}</p> : null}
        </div>
        {unit ? <InputGroupAddon align="inline-end" className="py-0 pr-3.5 pl-1" data-block="artifact-live-unit"><InputGroupText className={cn("whitespace-nowrap", BODY)}>{unit}</InputGroupText></InputGroupAddon> : null}
      </InputGroup>
      <Earlier list={f.kept?.earlier} />
    </div>
  )
}

/** As many options side by side as fit a phone whole: three short ones, two of a word, else one under another. */
const columnsOf = (options: string[]) => { const long = Math.max(...options.map((o) => [...o].length)); return options.length <= 3 && long <= 4 ? options.length : long <= 10 ? 2 : 1 }

export function ChoiceField({ part, line, options }: { part: string; line: string; options: string[] }) {
  const { state, pending, change, lang, saving, ui } = useLive(), clock = useClock()
  const kept = state?.parts[part]?.choice
  const waits = pending[slotOf(part, "choice")]
  const on = waits?.value ?? kept?.text ?? ""
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-block="artifact-live-choice">
      <RadioGroup
        aria-label={line}
        className="max-w-[26rem] gap-2"
        disabled={!state && !waits}
        onValueChange={(value) => change({ part, field: "choice", value, line, base: waits?.base ?? kept?.n ?? 0 })}
        style={{ gridTemplateColumns: `repeat(${columnsOf(options)}, minmax(0, 1fr))` }}
        value={on}
      >
        {options.map((o) => (
          <Label className={cn("min-h-11 cursor-pointer gap-2.5 rounded-[10px] border border-input bg-background px-3 py-2 leading-snug font-normal transition-colors has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5", BODY)} key={o}>
            <RadioGroupItem className="size-[18px] shadow-none data-[state=checked]:border-primary" value={o} />
            <span className="min-w-0 break-words">{o}</span>
          </Label>
        ))}
      </RadioGroup>
      <Mark>{waits ? (saving === "offline" ? ui.waits : ui.keeping) : kept?.text && options.includes(kept.text) ? ui.kept.replace("{when}", stampOf(kept.at, lang, ui.yesterday, clock)) : null}</Mark>
      <Earlier list={kept?.earlier} />
    </div>
  )
}

const TILE = "size-19 shrink-0 rounded-[10px]"
const ACCEPT = "image/jpeg,image/png,image/webp"

function Tile({ src, dim = false, children }: { src: string; dim?: boolean; children?: React.ReactNode }) {
  return (
    <div className={cn(TILE, "relative overflow-hidden border border-border bg-muted")} data-block="artifact-live-photo">
      {/* eslint-disable-next-line @next/next/no-img-element -- a photo of the locked door, or a blob of this device */}
      <img alt="" className={cn("size-full object-cover", dim && "opacity-35")} decoding="async" draggable={false} src={src} />
      {children}
    </div>
  )
}

/** The photos of a line whose field is another one now, or whose line left the text — to look at. */
export function PhotoRow({ ids }: { ids: string[] }) {
  const { local, media } = useLive()
  return ids.length ? <div className="flex flex-wrap gap-2" data-block="artifact-live-photo-row">{ids.map((id) => <Tile key={id} src={local[id] ?? media.replace("{id}", encodeURIComponent(id))} />)}</div> : null
}

export function PhotoField({ part, line }: { part: string; line: string }) {
  const { state, pending, uploads, refused, local, media, change, give, lang, ui } = useLive(), clock = useClock()
  const pick = useRef<HTMLInputElement | null>(null)
  // a photo taken away in this screen stands dimmed until the screen is left — one tap returns it
  const [away, setAway] = useState<string[]>([])
  const kept = state?.parts[part]?.photos
  const gone = (id: string) => (pending[slotOf(part, "photo", id)]?.value.startsWith("-") ?? !kept?.ids.includes(id))
  const ids = [...new Set([...(kept?.ids ?? []), ...away])]
  const mine = uploads.filter((u) => u.part === part)
  const n = ids.filter((id) => !gone(id)).length + mine.length
  // Telegram on Android opens a plain list of files: it chooses a photo, it takes none
  const [canShoot, setCanShoot] = useState(true)
  useEffect(() => setCanShoot(!(/android/i.test(navigator.userAgent) && "TelegramWebviewProxy" in window)), [])
  const turn = (id: string, back: boolean) => {
    setAway((now) => (back ? now : [...new Set([...now, id])]))
    change({ part, field: "photo", value: `${back ? "+" : "-"}${id}`, line, base: 0 })
  }
  const word = canShoot ? ui.photo : ui.photoPick
  const trouble = refused[part]
  const mark = mine.some((u) => u.state === "waits") ? (mine.every((u) => u.held) ? ui.waits : ui.photoWaits) : mine.length ? ui.keeping : n && kept ? ui.photosKept.replace("{photos}", photosWord(lang, n)).replace("{when}", stampOf(kept.at, lang, ui.yesterday, clock)) : null
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-block="artifact-live-photos" data-live-photos={n}>
      <Input accept={ACCEPT} aria-hidden className="hidden" multiple onChange={(e) => { void give(part, line, [...(e.target.files ?? [])]); e.target.value = "" }} ref={pick} tabIndex={-1} type="file" />
      {ids.length + mine.length ? (
        <div className="flex flex-wrap gap-2" data-block="artifact-live-photo-list">
          {ids.map((id) => (
            <Tile dim={gone(id)} key={id} src={local[id] ?? media.replace("{id}", encodeURIComponent(id))}>
              {gone(id) ? (
                <Button className="absolute inset-0 size-full flex-col gap-1 rounded-none text-[length:var(--fs-eyebrow)] text-foreground hover:bg-transparent" onClick={() => turn(id, true)} type="button" variant="ghost"><Undo2 aria-hidden className="size-5" />{ui.photoBack}</Button>
              ) : (
                <Button aria-label={`${ui.photoAway}: ${line}`} className="absolute top-0 right-0 size-10 items-start justify-end rounded-none p-1 hover:bg-transparent" onClick={() => turn(id, false)} type="button" variant="ghost">
                  <span className="grid size-[22px] place-items-center rounded-full bg-foreground/70 text-background"><X aria-hidden className="size-3" strokeWidth={2.6} /></span>
                </Button>
              )}
            </Tile>
          ))}
          {mine.map((u) => <Tile dim key={u.id} src={u.src}><span className="absolute inset-0 grid place-items-center text-foreground">{u.state === "going" ? <Spinner className="size-5" /> : null}</span></Tile>)}
          <Button aria-label={`${word}: ${line}`} className={cn(TILE, "h-19 flex-col gap-1.5 border-input font-normal text-primary hover:text-primary text-[length:var(--fs-small)]")} disabled={!state} onClick={() => pick.current?.click()} type="button" variant="outline">
            <Camera aria-hidden className="size-[22px]" />{ui.photoMore}
          </Button>
        </div>
      ) : (
        <Button aria-label={`${word}: ${line}`} className={cn("h-11 w-full justify-start gap-2.5 rounded-[10px] border-input px-3 font-normal text-muted-foreground hover:text-muted-foreground", BODY)} disabled={!state} onClick={() => pick.current?.click()} type="button" variant="outline">
          <Camera aria-hidden className="size-5 text-primary" /><span className="opacity-70">{word}</span>
        </Button>
      )}
      <Mark>{mark}</Mark>
      {trouble ? <p className="px-1 text-[length:var(--fs-small)] text-destructive" data-block="artifact-live-note" role="alert">{trouble === "many" ? ui.photoMany : ui.photoBad}</p> : null}
    </div>
  )
}
