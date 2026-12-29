"use client"
// @part artifact-live — a checklist artifact as a place of work, on its OWNER'S screens only (step 8, parts 1 and 2; Roma, 2026-12-22: «открыть
// артефакт нажать чек бокс и продиктовать: труба моя пол дюйма пластиковая»; the stills of this screen — «интерфейс в принципе хороший», «Согласовано
// И выглядит превосходно»). Every task line of the text is a living tick with a field under it: words, typed or spoken, — or what the line's mark
// asks for (`live-fields`: a number, a choice, photos); the bar at the bottom says how much is done and holds «Готово». The text itself stays the
// kit's (`artifact-markdown` draws it) and is never rewritten. The microphone stands inside the field on the right — as on the still he
// approved. Speech is the voice tool's own mechanics (`useVoiceRecorder`), this file is its third look.
// 🔒 Never on a public page: `scripts/check-live-artifact.mjs` refuses an import from anywhere but the two owner's screens.

import { Mic } from "lucide-react"
import { type KeyboardEvent, type PointerEvent, type ReactNode, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react"
import { useVoiceRecorder, VOICE_BAR, type VoiceTargetRef } from "@/_tools/voice-input/client/use-voice-recorder"
import { headingsOf } from "@/_tools/artifact-markdown/types/artifact-markdown"
import { stampOf } from "@/_tools/thread-timeline/types/when"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { InputGroup, InputGroupAddon, InputGroupTextarea } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { H2, H3 } from "@/components/ui/typography"
import { TG_DOCK } from "@/components/tg/tg-dock"
import { ARTIFACT_KINDS } from "@/lib/artifacts/kinds.generated"
import { blocksOf } from "@/lib/artifacts/tasks.mjs"
import { plainText } from "@/lib/artifacts/text.mjs"
import type { ArtifactView } from "@/lib/artifacts/types"
import { useClock } from "@/lib/clock.client"
import { cn } from "@/lib/utils"
import type { LiveUi } from "./artifact-live.i18n"
import { LiveContext, type Task, useField, useLive } from "./live-field.client"
import { ChoiceField, Earlier, FRAME, NumberField, PhotoField, PhotoRow } from "./live-fields.client"
import { useLiveAnswers } from "./use-live-answers.client"

export { isLive } from "@/lib/artifacts/tasks.mjs"

const WORDS_MAX = 2000
/** A shorter press is a tap: the recording goes on until the next tap. */
const HOLD_MS = 350
const LONGEST = "02:00"

export function ArtifactLive({ artifact, lang, media, ui, children }: { artifact: ArtifactView; lang: string; media: string; ui: LiveUi; children: ReactNode }) {
  const answers = useLiveAnswers(artifact.id, lang)
  const speaking = useRef<(() => void) | null>(null)
  const pieces = useMemo(() => blocksOf(artifact.body), [artifact.body])
  const value = useMemo(() => ({ ...answers, artifact, lang, ui, media, pieces, speaking }), [answers, artifact, lang, ui, media, pieces])
  return <LiveContext value={value}>{children}</LiveContext>
}

/** A piece of the text, drawn by the kit as everywhere else. */
function Words({ body, className }: { body: string; className?: string }) {
  const { artifact, lang, media } = useLive()
  const View = ARTIFACT_KINDS["artifact-markdown"].View
  return <View artifact={{ ...artifact, body }} className={className} lang={lang} mediaUrl={(id) => media.replace("{id}", encodeURIComponent(id))} />
}

/** The text with its living lines. `article` — the page of its own: its headings carry the numbers and the addresses of the contents. */
export function ArtifactLiveBody({ article = false }: { article?: boolean }) {
  const live = useContext(LiveContext), clock = useClock()
  if (!live) return null
  const { artifact, pieces, state, ui, lang } = live
  const heads = article ? headingsOf(artifact.body) : []
  const sections = heads.filter((h) => h.level === 2)
  return (
    <div className={cn("flex min-w-0 flex-col gap-3 break-words", article && "gap-6")} data-artifact-kind="artifact-markdown" data-block="artifact-live" data-live={state ? "ready" : "loading"}>
      {pieces.map((b, i) => {
        if (b.kind === "task") return <Line key={b.key} task={b} />
        const head = b.kind === "heading" ? heads.find((h) => h.line === b.line) : undefined
        if (!head) return <Words body={b.text} key={`${b.kind}-${i}`} />
        const Tag = head.level === 2 ? H2 : H3
        const n = head.level === 2 && sections.length >= 2 ? String(sections.indexOf(head) + 1).padStart(2, "0") : null
        return (
          <Tag className="mt-4 scroll-mt-24 first:mt-0" data-block="artifact-live-head" id={head.id} key={head.id}>
            {n ? <span aria-hidden className="mr-3 font-mono font-normal opacity-50">{n}</span> : null}{head.text}
          </Tag>
        )
      })}
      {state?.old.length ? (
        <section className="flex flex-col gap-2 border-t border-border pt-3 text-[length:var(--fs-small)]" data-block="artifact-live-old">
          <p className="font-medium" data-block="artifact-live-old-head">{ui.old}</p>
          {state.old.map((o) => (
            <div className="flex flex-col gap-1.5" data-block="artifact-live-old-line" key={o.part}>
              <p className="whitespace-pre-line text-muted-foreground" data-block="artifact-live-old-words">{o.line}{o.text ? <> — <span className="text-foreground">{o.text}</span></> : null} · {stampOf(o.at, lang, ui.yesterday, clock)}</p>
              <PhotoRow ids={o.photos} />
            </div>
          ))}
        </section>
      ) : null}
    </div>
  )
}

function Line({ task }: { task: Task }) {
  const { state, pending, change, ui } = useLive()
  const id = useId()
  const p = state?.parts[task.key]
  const tick = p?.tick
  const waits = pending[`${task.key}:tick`]
  const on = waits ? waits.value === "1" : tick?.on ?? task.on
  const line = useMemo(() => plainText(task.words), [task.words])
  const field = task.field
  const kind = field?.kind ?? "text"
  // words given while the line had no other field stay under it, and stay there while they are mended
  const said = Boolean(p?.words?.text || pending[`${task.key}:words`])
  const [spoke, setSpoke] = useState(false)
  useEffect(() => { if (said) setSpoke(true) }, [said])
  const chosen = p?.choice?.text
  const before = [kind === "number" ? null : p?.number?.text, field?.kind === "choice" && chosen && field.options.includes(chosen) ? null : chosen].filter(Boolean)
  return (
    <div className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 pb-1.5" data-block="artifact-live-line" data-live-on={String(on)} data-live-part={task.key} style={task.depth ? { marginInlineStart: `${task.depth * 1.25}rem` } : undefined}>
      <Checkbox
        aria-labelledby={id}
        checked={on}
        className="size-6 rounded-[7px] [&_svg]:size-4"
        disabled={!state && !waits}
        onCheckedChange={(v) => change({ part: task.key, field: "tick", value: v ? "1" : "0", line, base: tick?.n ?? 0 })}
      />
      <div data-block="artifact-live-words" id={id}><Words body={task.words} className={on ? "opacity-70" : "[&_p]:text-foreground"} /></div>
      <div className="col-start-2 flex min-w-0 flex-col gap-2" data-block="artifact-live-given" data-live-field={kind}>
        {field?.kind === "number" ? <NumberField line={line} part={task.key} unit={field.unit} /> : null}
        {field?.kind === "choice" ? <ChoiceField line={line} options={field.options} part={task.key} /> : null}
        {field?.kind === "photo" ? <PhotoField line={line} part={task.key} /> : <PhotoRow ids={p?.photos?.ids ?? []} />}
        {kind === "text" || said || spoke ? <Answer label={field?.kind === "text" ? field.label : ""} line={line} part={task.key} /> : null}
        {before.map((text) => <p className="px-1 text-[length:var(--fs-small)] text-muted-foreground" data-block="artifact-live-before" key={text}>{ui.before.replace("{text}", String(text))}</p>)}
      </div>
    </div>
  )
}

const capital = (s: string) => (s ? s[0].toLocaleUpperCase() + s.slice(1) : s)

/** The field for words, typed or spoken. What is being written here is never replaced by another device under the person's hands. `label` — what
 *  the line's mark says it waits for. */
function Answer({ part, line, label }: { part: string; line: string; label: string }) {
  const { lang, ui, speaking } = useLive()
  const area = useRef<HTMLTextAreaElement | null>(null)
  const { kept, draft, shown, mark: keeps, ready, begin, write, save, leave, setDraft } = useField(part, "words", line)
  // the field is as tall as its words — older phones do not know `field-sizing`
  useEffect(() => {
    const el = area.current
    if (!el) return
    el.style.height = "auto"
    if (el.scrollHeight) el.style.height = `${el.scrollHeight}px`
  }, [shown])

  // the tool puts speech where the caret stood; a field nobody is writing in takes it at its end, and the phone's keyboard stays down
  const target = useMemo(() => {
    const at = (edge: "selectionStart" | "selectionEnd") => { const el = area.current; return el && document.activeElement === el ? el[edge] : el?.value.length ?? 0 }
    return { current: { get selectionStart() { return at("selectionStart") }, get selectionEnd() { return at("selectionEnd") }, focus() {}, setSelectionRange() {} } } as unknown as VoiceTargetRef
  }, [])
  const heard = useCallback((text: string) => {
    const words = text.slice(0, WORDS_MAX)
    begin()
    if (draft !== null) setDraft(words)
    save(words)
  }, [begin, draft, save, setDraft])
  const v = useVoiceRecorder({ targetRef: target, value: shown, onChange: heard, lang, apiUrl: `/${lang}/tg/api/transcribe` })
  const { draft: speech, accept, stop, recording } = v
  // the words are put down at once: they stand in a field the person can mend by hand
  useEffect(() => { if (speech !== null) accept() }, [speech, accept])
  useEffect(() => { if (recording && v.elapsed >= LONGEST) stop() }, [recording, stop, v.elapsed])
  useEffect(() => {
    if (!recording) return
    speaking.current = stop
    return () => { if (speaking.current === stop) speaking.current = null }
  }, [recording, speaking, stop])

  // Hold and speak, let go — or tap to begin and tap to end. The permission window of a phone takes the finger away before the recording
  // begins: that press only asked — a recording nobody holds ends the moment it begins, and the next press speaks.
  const press = useRef<number | null>(null)
  const letGo = useRef(false)
  useEffect(() => { if (recording && letGo.current) { letGo.current = false; stop() } }, [recording, stop])
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault()
    if (recording) { press.current = null; stop(); return }
    speaking.current?.()
    e.currentTarget.setPointerCapture(e.pointerId)
    press.current = Date.now()
    letGo.current = false
    v.start()
  }
  const up = (e: PointerEvent<HTMLButtonElement>) => {
    const since = press.current
    press.current = null
    if (since === null || (e.type !== "pointercancel" && Date.now() - since <= HOLD_MS)) return
    if (recording) stop()
    else letGo.current = true
  }
  const byKey = (e: KeyboardEvent) => {
    if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return
    e.preventDefault()
    if (recording) stop()
    else { speaking.current?.(); letGo.current = false; v.start() }
  }
  const [inTelegram, setInTelegram] = useState(false)
  useEffect(() => setInTelegram("TelegramWebviewProxy" in window), [])
  const note = v.note && inTelegram && v.note === v.strings.micDenied ? ui.micTelegram : v.note
  const mark = v.busy ? ui.hearing : keeps
  const word = recording ? ui.micStop : v.supported ? ui.mic : ui.micOff

  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-block="artifact-live-answer">
      <InputGroup className={cn(FRAME, recording && "border-destructive")} data-block="artifact-live-field">
        <div className={cn("flex min-w-0 flex-1 flex-col", recording && "hidden")} data-block="artifact-live-text">
          <InputGroupTextarea
            aria-label={ui.field.replace("{line}", line)}
            className={cn("min-h-0 px-3 py-2.5 leading-snug placeholder:opacity-70 text-[length:var(--fs-body)] md:text-[length:var(--fs-body)]", mark && "pb-0.5")}
            maxLength={WORDS_MAX}
            onBlur={leave}
            onChange={(e) => write(e.target.value.slice(0, WORDS_MAX))}
            placeholder={capital(label) || ui.placeholder}
            readOnly={!ready}
            ref={area}
            rows={1}
            value={shown}
          />
          {mark ? <p aria-live="polite" className="px-3 pb-2 text-[length:var(--fs-eyebrow)] text-muted-foreground tabular-nums" data-block="artifact-live-mark">{mark}</p> : null}
        </div>
        {recording ? (
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2 overflow-hidden pl-3" data-block="artifact-live-sound" ref={(el) => { if (el) v.setBarCapacity(Math.floor((el.clientWidth - 56) / (VOICE_BAR.width + VOICE_BAR.gap))) }}>
            <span className="text-[length:var(--fs-small)] tabular-nums" role="timer">{v.elapsed}</span>
            <span aria-hidden className="flex min-w-0 flex-1 items-center overflow-hidden" style={{ gap: VOICE_BAR.gap }}>
              {v.bars.map((h, i) => <span className="shrink-0 rounded-sm bg-destructive" key={i} style={{ width: VOICE_BAR.width, height: Math.min(28, h) }} />)}
            </span>
          </div>
        ) : null}
        <InputGroupAddon align="inline-end" className="self-center py-0 pr-0.5 has-[>button]:mr-0" data-block="artifact-live-mic">
          <Button
            aria-label={word}
            aria-pressed={recording}
            className={cn("size-10 touch-none rounded-full text-primary select-none", recording && "size-9 bg-destructive text-(--tg-tile-ink,var(--background)) hover:bg-destructive hover:text-(--tg-tile-ink,var(--background))")}
            disabled={v.busy || !v.supported || !ready}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={byKey}
            onPointerCancel={up}
            onPointerDown={down}
            onPointerUp={up}
            size="icon"
            type="button"
            variant="ghost"
          >
            {v.busy ? <Spinner /> : <Mic aria-hidden className="size-5" />}
          </Button>
        </InputGroupAddon>
      </InputGroup>
      <Earlier list={kept?.earlier} />
      {note ? <p className="px-1 text-[length:var(--fs-small)] text-destructive" data-block="artifact-live-note" role="alert">{note}{v.noteLink ? <> <a className="underline underline-offset-2" href={v.noteLink.href} rel="noopener noreferrer" target="_blank">{v.noteLink.label}</a></> : null}</p> : null}
    </div>
  )
}

/** The bar pinned at the bottom of the screen: how much is done, whether it is kept, «Готово». `place` — the Mini App or a page of the site. */
export function ArtifactLiveDock({ place }: { place: "tg" | "page" }) {
  const live = useContext(LiveContext)
  if (!live) return null
  const { state, pending, saving, waiting, sending, sent, done, pieces, ui } = live
  const tasks = pieces.filter((b): b is Task => b.kind === "task")
  const n = tasks.filter((t) => { const w = pending[`${t.key}:tick`]; return w ? w.value === "1" : state?.parts[t.key]?.tick?.on ?? t.on }).length
  const something = waiting || Boolean(state?.fresh) || Boolean(state?.unheard)
  const hint = sent === "sent" ? ui.sent : sent === "queued" ? ui.queued : sent === "not-run" ? ui.notRun : sent === "not-sent" ? ui.notSent : state?.unheard ? ui.notRun : something ? ui.hint : ui.nothingNew
  return (
    <div className={cn(place === "tg" ? TG_DOCK : "sticky bottom-0 z-10 border-t border-border bg-card py-3", "flex items-center gap-3.5")} data-block="artifact-live-dock" data-live-saving={saving} data-live-sent={sent ?? ""}>
      <div aria-live="polite" className="min-w-0 flex-1" data-block="artifact-live-sum">
        <p className="font-semibold tabular-nums" data-block="artifact-live-count">{ui.sum.replace("{n}", String(n)).replace("{all}", String(tasks.length))} · {ui[saving]}</p>
        <p className={cn("text-[length:var(--fs-small)] leading-snug", sent === "not-run" || sent === "not-sent" ? "text-destructive" : "text-muted-foreground")} data-block="artifact-live-hint">{hint}</p>
      </div>
      <Button className="h-12 shrink-0 rounded-xl px-5 font-semibold" data-live-act="done" disabled={!state || !something || sending} onClick={() => void done()} type="button">{sending ? <Spinner /> : null}{ui.done}</Button>
    </div>
  )
}
