"use client"
// @local — one question of a page led in the person's Chrome (core step 1043, part V-2; the agreed drawings steps-1, 2 to 4, and steps-2), ONE screen for every question of every page (the architect, 6810: «не должна быть каких-то хардкор решений»).
// 🔒 It is drawn from what the engine said and from nothing else: `options` are keys (ticks for `many`), `field` is a field, `go` is a button that may send, so all that was answered stands before it. `kind` only chooses a hint and a heading; one that nobody has heard of is drawn by the same three.
// 🔒 What came from the page is drawn as text. A press goes quiet at once (`quiet`); that one move alone goes is held by the server.
// Part W2 (`1043/contract-sites.md`): what was said beforehand stands marked (`ask.said`, `view.mark`) and one press confirms it; `Going` — the road that goes by itself: what is done now, what was chosen, «Не отправлять» always in sight; `Rows` marks what was done without the person.
import { Check } from "lucide-react"
import { type FormEvent, type ReactNode, useId, useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { asksNothing, type Ask, canSkip, type Chosen, type Option, sayChosen, sayWords } from "@/lib/chrome/question.mjs"
import type { Answered, ShowView } from "@/lib/chrome/show.client"
import { waitingLine } from "@/lib/chrome/show-words.mjs"
import { brokeWords } from "@/lib/chrome/words.mjs"
import { useClock } from "@/lib/clock.client"
import { cn } from "@/lib/utils"
import { KEY, put, RoadHead, TEXT } from "./screen.client"
import type { QuestionUi, ShowUi } from "./show.i18n"

const MAIN = "bg-foreground text-background hover:bg-foreground/90", OTHER = "border-(--tg-note)/45 bg-(--tg-card)"
const HINT = "text-pretty text-[15.5px] text-(--tg-quiet) leading-[1.45]", ROW = "flex flex-wrap justify-between gap-x-4 gap-y-1 border-(--tg-note)/25 border-t py-2.5 text-[16px] leading-tight"
/** What the phone's own keyboard is for a field; anything else is plain text. */
const TYPES: Record<string, string> = { day: "date", time: "time", number: "number", mail: "email" }
const typeOf = (a: Ask) => TYPES[a.field?.type ?? ""] ?? "text"

/** «● words»: what goes on. */
const Dot = ({ words, tone = "bg-(--tg-safe)" }: { words: ReactNode; tone?: string }) => <p className="flex gap-2 text-[15.5px] leading-[1.35]" data-block="brqst1" role="status"><span aria-hidden className={cn("mt-[5px] size-2.5 shrink-0 rounded-full", tone)} /><span className="min-w-0 break-words">{words}</span></p>

const answerIn = (c: Chosen, ui: QuestionUi, tongue: string, today: string) => c.passed ? ui.blank : sayChosen(c, tongue, today) ?? (c.none ? ui.none : ui.unread)

/** What was answered, question by question; of the buttons only the one the agent pressed by itself. */
export function Rows({ chosen, ui, tongue, today }: { chosen: Chosen[]; ui: QuestionUi; tongue: string; today: string }) {
  const rows = chosen.filter((c) => !c.button || c.by)
  return !rows.length ? null : <dl data-block="brqstb" data-show-chosen="">{rows.map((c, i) => (
    <div className={ROW} data-block="brqstc" data-by={c.by ?? undefined} key={`${i}-${c.question.page}`}>
      <dt className="max-w-full break-words text-(--tg-quiet)" data-block="brqstd">{c.button ? ui.button : sayWords(c.question, tongue, today)}</dt>
      <dd className="ml-auto max-w-full break-words text-right font-semibold" data-block="brqste">{answerIn(c, ui, tongue, today)}{c.by ? <span className="ml-2 whitespace-nowrap font-normal text-(--tg-quiet) text-[14px]" data-itself="">{ui.itself}</span> : null}</dd>
    </div>
  ))}</dl>
}

/** The road goes by itself: nothing is asked here, and one key stops it. */
export function Going({ view, ui, opening, stopping, onHold }: { view: ShowView; ui: ShowUi; opening: string; stopping: boolean; onHold: () => void }) {
  const today = useClock().today(), { ask, tongue } = view, asked = ask ? sayWords(ask.question, tongue, today) : ""
  const now = stopping ? ui.road.stopping : !ask ? opening : ask.said && asked ? put(ui.road.answering, { what: asked }) : ask.go && !ask.said ? ui.question.pressing : ui.question.passing
  return (
    <>
      <RoadHead small words={ui.road.title} />
      <Dot tone="bg-(--tg-tile-orange)" words={now} />
      {ask ? <Rows chosen={ask.chosen} tongue={tongue} today={today} ui={ui.question} /> : null}
      <div className="sticky bottom-(--road-dock,0px) z-10 flex flex-col gap-2.5 bg-(--tg-card) pt-1.5 pb-[18px]" data-block="browser-show-keys"><Button className={cn(KEY, "font-semibold", OTHER)} data-show-key="hold" disabled={stopping} onClick={onHold} type="button" variant="outline">{ui.question.send.hold}</Button></div>
    </>
  )
}

export function Question({ lang, view, ask, ui, quiet, onAnswer, onHold, onSaid }: {
  lang: string; view: ShowView; ask: Ask; ui: QuestionUi; /** a press is on its way */ quiet: boolean
  /** `label` — what was pressed, as a line of the talk */ onAnswer: (a: Answered, label: string) => void; onHold: () => void; /** a press that stays on the phone */ onSaid: (label: string) => void
}) {
  const clock = useClock(), field = useId(), today = clock.today(), tongue = view.tongue
  const [ticked, setTicked] = useState(() => new Set(ask.said?.options ?? ask.options.filter((o) => o.on).map((o) => o.name))), written = view.mark?.value && view.mark.value !== "account" ? view.mark.value : "", [value, setValue] = useState(written), [fits, setFits] = useState(written !== ""), [other, setOther] = useState(false) // `other` — another mail than the account's
  const said = (o: Option) => sayWords(o, tongue, today), asked = sayWords(ask.question, tongue, today)
  const many = ask.kind === "many" && ask.options.length > 0, unknown = ask.kind === "unknown" || asksNothing(ask), own = ask.field && ask.account ? ask.account : null, bare = Boolean(ask.go) && !ask.options.length && !ask.field
  const button = ask.go ? ask.go.local ?? ask.go.name : "", sending = ask.kind === "send", goLabel = sending ? ui.send.go : put(ui.send.press, { button })
  const answerOf = (c: Chosen) => answerIn(c, ui, tongue, today), marked = (o: Option) => ask.said?.options?.includes(o.name) === true, named = ask.field && view.mark && view.mark.value === null ? view.mark.words : null // `named` — an address said beforehand, masked

  const last = ask.chosen.at(-1), inMine = (w: string | null) => (w === ask.question.page ? asked : w === ask.go?.name ? button : w), broke = quiet ? null : brokeWords(view.broke && { ...view.broke, again: inMine(view.broke.again) }, lang), first = !last
  const line = quiet ? <Dot tone="bg-(--tg-tile-orange)" words={view.act === "press" ? ui.pressing : ui.passing} />
    : view.word ? <p className="text-pretty text-[15.5px] text-destructive leading-[1.4]" data-block="brqstg" role="alert">{waitingLine(view.word, lang, { after: view.after, press: view.act === "press" })}</p>
    : broke ? <div className="flex flex-col gap-1.5" data-block="brqst2" data-show-broke=""><Dot tone="bg-(--tg-tile-orange)" words={broke.title} />{broke.text.map((t) => <p className={HINT} data-block="brqst3" key={t}>{t}</p>)}</div>
      : last ? <Dot words={last.button ? put(ui.pressed, { what: answerOf(last) }) : last.passed ? put(ui.passed, { what: sayWords(last.question, tongue, today) }) : put(last.answers.length || !last.typed ? ui.picked : ui.typed, { what: answerOf(last) })} /> : <Dot words={ui.ruling} />
  const openedAt = ask.chrome.system ? put(ui.openedOn, { system: /^mac/i.test(ask.chrome.system) ? "Mac" : ask.chrome.system }) : ui.opened
  const heading = other ? ui.mail.title : unknown ? ui.unknown.title : bare && (sending || !asked) ? ui.send.title : asked || ui.noWords
  const hint = other ? ui.mail.text : unknown || bare ? null : ask.said || view.mark ? ui.said : ask.options.length ? ui.hints[ask.kind] : null
  const words = (t: string, id: string) => <p className={cn(TEXT, "break-words")} data-block="brqst4" key={id}>{t}</p>

  const key = (name: string, label: ReactNode, main: boolean, press: () => void, id = name, off = false) => <Button className={cn(KEY, "font-semibold", main ? MAIN : OTHER)} data-show-key={name} disabled={quiet || off} key={id} onClick={press} type="button" variant={main ? "default" : "outline"}>{label}</Button>
  /** A mail is shown masked in the talk too. */
  const masked = (v: string) => (typeOf(ask) === "email" ? v.replace(/^(.{1,2})[^@]*(?=@)/, "$1…") : v)
  const write = (e: FormEvent) => { e.preventDefault(); const v = value.trim(); if (v && fits && !quiet) onAnswer({ do: "type", value: v }, sayChosen({ question: ask.question, answers: [], text: { page: masked(v), local: null }, typed: true, passed: false, none: false, button: false }, tongue, today) ?? masked(v)) }
  const takeOwn = (label: string) => onAnswer({ do: "type", value: "account" }, label), typing = ask.field && ((!own && !named) || other)

  const keys: ReactNode[] = []
  if (many) keys.push(key("choose", ticked.size || ask.must ? ui.choose : ui.nothing, true, () => { const on = ask.options.filter((o) => ticked.has(o.name)); onAnswer({ do: "pick", options: on.map((o) => o.name) }, on.map(said).join(", ") || ui.nothing) }, "choose", ask.must && !ticked.size))
  if (typing) keys.push(<Button className={cn(KEY, "font-semibold", MAIN)} data-show-key="write" disabled={quiet || !value.trim() || !fits} form={`${field}-form`} key="write" type="submit">{ui.write}</Button>)
  if (typing && own) keys.push(key("own", put(ui.mail.take, { mail: own }), false, () => takeOwn(own)))
  if (ask.go) keys.push(key("press", goLabel, !many && !typing, () => onAnswer({ do: "press" }, goLabel)))
  if (bare) keys.push(key("hold", ui.send.hold, false, onHold))
  if (canSkip(ask)) keys.push(key("skip", unknown ? ui.unknown.further : ui.skip, unknown && !keys.length, () => onAnswer({ do: "skip" }, unknown ? ui.unknown.further : ui.skip)))

  return (
    <>
      {first ? <><RoadHead small words={openedAt} />{line}</> : line}
      {first && !other && !unknown && !bare ? words(asked ? put(ui.asks, { what: asked }) : ui.noWords, "asked") : <RoadHead small words={heading} />}
      {unknown && asked ? words(put(ui.unknown.written, { what: asked }), "written") : null}
      {unknown && !asked && ask.other.length ? words(put(ui.unknown.written, { what: ask.other.join(", ") }), "other") : null}
      {unknown ? <p className={HINT} data-block="brqst5">{ui.unknown.text}</p> : null}
      {bare && sending && asked && asked !== button ? words(asked, "page") : null}
      {hint ? <p className={HINT} data-block="brqst6">{hint}</p> : null}
      {view.ask && !ask.front && !quiet ? words(ui.notFront, "front") : null}
      {ask.options.length && !other ? (
        <div aria-label={asked || heading} className="flex flex-col gap-2.5" data-block="brqst7" data-show-options="" role="group">
          {ask.options.map((o, i) => many ? (
            <Label className="min-h-[46px] items-center gap-3 rounded-xl border border-(--tg-note)/45 px-3 py-2.5 font-semibold text-[15px] leading-tight" data-block="brqst8" key={`${i}-${o.name}`}>
              <Checkbox checked={ticked.has(o.name)} className="size-[26px] rounded-lg border-(--tg-note)/60 data-checked:border-(--tg-safe) data-checked:bg-(--tg-safe) [&_svg]:size-[18px]!" disabled={quiet} onCheckedChange={(v) => setTicked((t) => { const next = new Set(t); if (v === true) next.add(o.name); else next.delete(o.name); return next })} /><span className="min-w-0 break-words">{said(o)}</span>
            </Label>
          ) : key("option", <span className="flex min-w-0 items-center justify-center gap-2 break-words" data-marked={marked(o) || undefined}>{marked(o) ? <Check aria-hidden className="size-4.5 shrink-0" /> : null}{said(o)}</span>, marked(o), () => onAnswer({ do: "pick", options: [o.name] }, said(o)), `${i}-${o.name}`))}
        </div>
      ) : null}
      {(own || named) && !other ? (
        <div className="flex flex-col gap-2.5" data-block="brqst9">
          {named ? key("said", <span className="flex min-w-0 flex-col gap-0.5" data-marked=""><span className="flex items-center justify-center gap-2 break-all"><Check aria-hidden className="size-4.5 shrink-0" />{named}</span><span className="font-normal text-[13.5px] opacity-80">{ui.mail.said}</span></span>, true, () => onAnswer({ do: "said" }, named)) : null}
          {own ? key("own", <span className="flex min-w-0 flex-col gap-0.5"><span className="break-all">{own}</span><span className="font-normal text-(--tg-quiet) text-[13.5px]">{ui.mail.own}</span></span>, false, () => takeOwn(own)) : null}
          {key("other", ui.mail.other, false, () => { onSaid(ui.mail.other); setOther(true) })}
        </div>
      ) : null}
      {typing ? (
        <form data-block="brqsta" id={`${field}-form`} noValidate onSubmit={write}>
          <Input aria-label={ask.field?.name || asked || heading} autoComplete="off" className="h-12 rounded-xl border-(--tg-note)/45 px-3.5 text-[16px] md:text-[16px]" disabled={quiet} id={field} onChange={(e) => { setValue(e.target.value); setFits(e.target.validity.valid) }} placeholder={typeOf(ask) === "email" ? ui.mail.example : undefined} step={ask.field?.type === "number" ? "any" : undefined} type={typeOf(ask)} value={value} />
        </form>
      ) : null}
      {ask.go ? <Rows chosen={ask.chosen} tongue={tongue} today={today} ui={ui} /> : null}
      {ask.go ? <p className={HINT} data-block="brqstf">{put(sending ? ui.send.text : ui.send.may, { key: goLabel, button })}</p> : null}
      <div className={cn("sticky bottom-(--road-dock,0px) z-10 flex flex-col gap-2.5 bg-(--tg-card) pb-[18px]", keys.length ? "pt-1.5" : "")} data-block="browser-show-keys">{keys}</div>
    </>
  )
}
