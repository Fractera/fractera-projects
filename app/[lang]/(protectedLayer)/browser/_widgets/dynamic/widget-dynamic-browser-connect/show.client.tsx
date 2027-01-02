"use client"
// @local — the show that ends the road of the connection (core step 1043, part V-2): which of our two test sites, the site opens, its questions one by one (`question.client.tsx`), its end or the time that is over. What stands is said by the server
// (`lib/chrome/show.mjs`), the phone draws it: closed and opened again it is the same question. After an answer nobody is asked again, but once when the person comes back to the app.
// 🔒 With the tap itself, before any answer, the question goes away and a card says what was pressed (`held`; the architect, 6901); a refusal or a break brings it back as it stood; that only one move goes is held by the server. 🔒 What came from the page is drawn as text.
import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import ComputerPick from "@/_tools/tool-computer-pick/client/computer-pick.client"
import type { PickDoors, PickWords } from "@/_tools/tool-computer-pick/types/computer-pick"
import { sayChosen, sayWords } from "@/lib/chrome/question.mjs"
import { type Answered, endShow, leftOf, lookShow, moving, pressShow, type ShowPage, type ShowView, type Waits } from "@/lib/chrome/show.client"
import { PRESSED, refusedWords } from "@/lib/chrome/show-words.mjs"
import { brokeWords, othersWords } from "@/lib/chrome/words.mjs"
import { theClock } from "@/lib/clock-window.mjs"
import { cn } from "@/lib/utils"
import { Going, Question, Rows } from "./question.client"
import { KEY, put, RoadHead, TEXT } from "./screen.client"
import type { QuestionUi, ShowUi } from "./show.i18n"

const LOST_EVERY = 3000

type At = { s: "ask" } | { s: "view"; view: ShowView }
type Act = { key: string; label: string; main?: boolean; do: () => void }

/** What stands in the place of a question from the tap to the answer of the site; a show found on its way has no words of the press. «Не отправлять» goes to no site. */
export const Passing = ({ held, ui }: { held: { act: string; label: string } | null; ui: QuestionUi }) => (
  <div className="flex flex-col gap-2.5 pb-[18px]" data-block="brshw6" data-show-passing="" role="status">
    {held ? <RoadHead small words={put(ui.thanks, { what: held.label })} /> : null}
    <p className={cn(TEXT, "flex items-center gap-2.5 text-(--tg-quiet)")} data-block="brshw7"><Spinner aria-hidden className="shrink-0" />{held?.act === "hold" ? null : ui.passing}</p>
  </div>
)

export function Show({ lang, ui, going, wish, on, pick, doors, elsewhere }: {
  lang: string; ui: ShowUi; /** the choice of the computer (part V): the chosen one is not there and others are; `elsewhere` — none of them is theirs */ pick: PickWords; doors: PickDoors; elsewhere: () => void; /** the show that stood when the window was opened */ going: ShowView | null; /** said beforehand (part W2): its show begins by itself, for their words or the key in the bot were the press */ wish: Waits | null
  on: { chose: (label: string) => void; home: () => void; turned: () => void; off: (line: string) => void; spent: (line: string, until: number | null) => void }
}) {
  const [at, setAt] = useState<At>(going ? { s: "view", view: going } : { s: "ask" })
  const [held, setHeld] = useState<{ act: string; label: string } | null>(null) // a press is on its way: its word of the contract and what was pressed
  const [stopping, setStopping] = useState(false) // «Не отправлять» on the road that goes by itself
  const live = useRef(true), busy = useRef(false), began = useRef(false)
  const view = at.s === "view" ? at.view : null

  /** The state of the server comes to the screen. A limit spent before the site has opened has its screen in the road already; later the question waits. */
  const take = useCallback((v: ShowView) => {
    if (v.phase === "refused" && v.word === "plan_limit") {
      void endShow(lang, v.id)
      on.spent(`${refusedWords("plan_limit", lang, v.after).title}.`, v.after ? Date.now() + v.after * 1000 : null)
      return
    }
    setAt({ s: "view", view: v })
  }, [lang, on])
  /** Asked until the step has ended. `none` — what stands when the server knows no such show. */
  const follow = useCallback(async (from: ShowView | null, none: () => void, then: (v: ShowView) => void = take) => {
    let v: ShowView | null | undefined = from ?? undefined
    while (live.current && (v === undefined || (v && moving(v)))) {
      const t = performance.now(), was: ShowView | null = v?.auto ? v : null
      // a road that goes by itself is shown turn by turn
      if (was) setAt({ s: "view", view: was })
      v = await lookShow(lang, was?.turn)
      // no answer, or one too quick to have waited: the next question a little later
      if (live.current && (v === undefined || (v && moving(v) && !(v.auto && v.turn !== was?.turn))) && performance.now() - t < LOST_EVERY) await new Promise((ok) => setTimeout(ok, LOST_EVERY))
    }
    if (!live.current) return
    if (v) then(v)
    else none()
  }, [lang, take])

  const begin = useCallback(async (page: ShowPage, said?: string | null) => {
    if (busy.current) return
    busy.current = true
    const before = at, t = Date.now(), v: ShowView = { id: crypto.randomUUID(), page, tongue: lang, phase: "opening", now: t, until: null, came: t, ask: null, act: null, broke: null, pressed: false, outcome: null, said: null, word: null, after: null, auto: false, stopping: false, turn: "", wish: said ?? null, mark: null, did: null }
    setStopping(false)
    setAt({ s: "view", view: v })
    const a = await pressShow(lang, { do: "open", id: v.id, page, ...(said ? { wish: said } : {}) })
    if (live.current) {
      if ("off" in a) { setAt(before); on.off(a.off) }
      // never heard of: nothing was begun
      else await follow("show" in a ? a.show : null, () => setAt({ s: "view", view: { ...v, phase: "refused", word: "silent" } }))
    }
    busy.current = false
  }, [at, follow, lang, on])

  const asked = useRef<string | null>(null)
  useEffect(() => {
    if (!wish || asked.current === wish.id) return
    asked.current = wish.id
    const go = async () => { while (live.current && busy.current) await new Promise((ok) => setTimeout(ok, 120)); if (live.current) void begin(wish.page, wish.id) }
    void go()
  }, [begin, wish])
  /** It is heard between two moves; the road itself tells the end. */
  const stop = (v: ShowView) => { setStopping(true); on.chose(ui.question.send.hold); void pressShow(lang, { do: "hold", id: v.id }).then((a) => { if (live.current && "lost" in a) setStopping(false) }) }

  /** One answer to the question that stands. */
  const answer = useCallback(async (v: ShowView, body: Answered | { do: "hold" }, label: string) => {
    if (busy.current || !v.ask) return
    busy.current = true
    const move = v.ask.move
    setHeld({ act: body.do, label })
    on.chose(label)
    const a = await pressShow(lang, body.do === "hold" ? { do: "hold", id: v.id } : { ...body, id: v.id, move })
    if (live.current) {
      if ("off" in a) on.off(a.off)
      // the same question with no word of why: the press was lost on its way
      else await follow("show" in a ? a.show : null, () => setAt({ s: "ask" }), (s) => take("lost" in a && s.phase === "asks" && s.ask?.move === move && !s.word && body.do !== "hold" ? { ...s, act: body.do, word: "silent" } : s))
    }
    busy.current = false
    if (live.current) setHeld(null)
  }, [follow, lang, on, take])

  useEffect(() => {
    live.current = true
    if (going && !began.current) {
      began.current = true
      // the lines of the talk as they stood
      const today = theClock().today()
      if (!going.wish) on.chose(ui.pages[going.page])
      // what the agent did by itself is no line of theirs
      for (const c of going.ask?.chosen ?? []) { const said = c.passed || c.button || c.by ? null : sayChosen(c, going.tongue, today); if (said) on.chose(said) }
      if (going.phase === "refused") take(going)
      if (moving(going)) void follow(going, () => setAt({ s: "ask" }))
    }
    return () => { live.current = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the show that stood when the window was opened
  }, [])

  // the question waits by the server's moment; this device counts only how long it has been. Then the time is over, unless a press is on its way
  const waits = view?.phase === "asks" ? view : null
  useEffect(() => {
    if (!waits) return
    const end = () => { if (!busy.current) setAt((a) => (a.s === "view" && a.view.id === waits.id && a.view.phase === "asks" && !leftOf(a.view) ? { s: "view", view: { ...a.view, phase: "late", ask: null, broke: null, word: null } } : a)) }
    const t = setTimeout(end, leftOf(waits) + 50)
    // they come back to the app: another window may have answered meanwhile
    const back = () => { if (document.visibilityState === "visible" && !busy.current) void lookShow(lang).then((v) => { if (live.current && !busy.current && v?.id === waits.id && (v.phase !== "asks" || v.ask?.move !== waits.ask?.move)) void follow(v, () => {}) }) }
    document.addEventListener("visibilitychange", back)
    return () => { clearTimeout(t); document.removeEventListener("visibilitychange", back) }
  }, [follow, lang, waits])

  const screen = !view ? at.s : view.auto && moving(view) ? "road" : view.ask ? `asks-${view.ask.move}` : view.phase
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } on.turned() }, [on, screen])

  const leave = () => { if (view) void endShow(lang, view.id); on.home() }
  const to = (label: string, next: () => void) => () => { if (busy.current) return; on.chose(label); next() }
  const page = (p: ShowPage, label: string, main: boolean): Act => ({ key: p, label, main, do: to(ui.pages[p], () => void begin(p)) })
  const notNow: Act = { key: "not-now", label: ui.notNow, do: leave }, done: Act = { key: "done", label: ui.done, main: true, do: leave }
  const again = (v: ShowView): Act => ({ key: "again", label: ui.again, main: true, do: to(ui.again, () => void begin(v.page, v.wish)) })

  // the chosen computer is not there and others are: the same choice as everywhere, and the show they asked for begins by itself on the chosen one
  if (view?.phase === "refused" && view.word === "others") return (
    <Card className="gap-3 overflow-clip rounded-2xl bg-(--tg-card) px-[18px] pt-5 pb-[18px] text-foreground" data-block="browser-road" data-screen="show" data-show="others">
      <ComputerPick doors={doors} lang={lang} on={{
        chose: on.chose, turned: on.turned, none: () => { void endShow(lang, view.id); elsewhere() }, done: () => void begin(view.page, view.wish),
        refused: (r) => { if (r.error === "switched_off") { on.off(r.line); return false } if (r.error !== "plan_limit") return false; void endShow(lang, view.id); on.spent(r.line, r.after ? Date.now() + r.after * 1000 : null); return true },
      }} title={Object.values(othersWords(lang, 2)).join(". ")} words={pick} />
    </Card>
  )

  const sent = view?.phase === "moving" || held !== null
  let title = "", body: React.ReactNode = null, keys: Act[] = []
  const say = (t: string) => <p className={cn(TEXT, "break-words")} data-block="brshw1" key={t}>{t}</p>
  if (!view) { title = ui.ask.title; body = say(ui.ask.text); keys = [page("barbershop", ui.pages.barbershop, true), page("restaurant", ui.pages.restaurant, true), notNow] }
  else if (view.auto && moving(view)) body = <Going onHold={() => stop(view)} opening={ui.watch.doing} stopping={stopping || view.stopping} ui={ui} view={view} />
  else if (view.phase === "opening") {
    title = ui.watch.title
    body = <>{say(ui.watch.text)}{say(ui.watch.find)}<p className="text-pretty text-(--tg-quiet) text-[15.5px] leading-[1.45]" data-block="brshw3" role="status"><span aria-hidden className="mr-2.5 inline-block size-3 rounded-full bg-(--tg-tile-orange)" />{ui.watch.doing}</p></>
  }
  else if (view.ask) body = (
    <>
      {sent ? <Passing held={held} ui={ui.question} /> : null}
      <div className={sent ? "hidden" : "contents"} data-block="brshw5"><Question ask={view.ask} key={`${view.id}-${view.ask.move}`} lang={lang} onAnswer={(a, label) => void answer(view, a, label)} onHold={() => void answer(view, { do: "hold" }, ui.question.send.hold)} onSaid={on.chose} quiet={sent} ui={ui.question} view={view} /></div>
    </>
  )
  else if (view.phase === "done") {
    const end = view.outcome ?? "unknown", left = brokeWords(view.broke, lang, true), site = view.said && end === "told" ? sayWords(view.said, view.tongue, theClock().today()) : null, other: ShowPage = view.page === "barbershop" ? "restaurant" : "barbershop"
    title = ui.ended[end].title
    body = <>{site ? <p className={cn(TEXT, "whitespace-pre-line break-words font-semibold")} data-block="brshw4" data-show-said="">{site}</p> : null}{view.did ? <><Rows chosen={view.did} tongue={view.tongue} today={theClock().today()} ui={ui.question} />{say(ui.road.did)}</> : null}{say(ui.ended[end].text)}{end === "held" && view.pressed ? say(PRESSED[lang === "ru" ? "ru" : "en"]) : null}{left?.text.map(say)}</>
    keys = [...(end === "told" ? [page(other, ui.other[other], false)] : []), done]
  }
  else if (view.phase === "late") { title = view.pressed ? ui.late.pressed : ui.late.title; body = <>{say(ui.late.text)}{view.pressed ? say(PRESSED[lang === "ru" ? "ru" : "en"]) : null}</>; keys = [again(view), notNow] }
  else {
    const w = refusedWords(view.word ?? "broken", lang, view.after, view.pressed)
    title = w.title
    body = say(w.text)
    keys = w.again ? [again(view), notNow] : [{ ...notNow, main: true }]
  }

  return (
    <Card className="gap-3 overflow-clip rounded-2xl bg-(--tg-card) px-[18px] pt-5 pb-0 text-foreground" data-block="browser-road" data-screen="show" data-show={!view ? "ask" : view.auto && moving(view) ? "road" : held ? "moving" : view.phase} data-show-move={view?.ask?.move}>
      {title ? <RoadHead small words={title} /> : null}
      {body}
      {view?.ask || (view?.auto && moving(view)) ? null : <div className={cn("sticky bottom-(--road-dock,0px) z-10 flex flex-col gap-2.5 bg-(--tg-card) pb-[18px]", keys.length ? "pt-1.5" : "")} data-block="browser-show-keys">
        {keys.map((k) => <Button className={cn(KEY, "font-semibold", k.main ? "bg-foreground text-background hover:bg-foreground/90" : "border-(--tg-note)/45 bg-(--tg-card)")} data-show-key={k.key} key={k.key} onClick={k.do} type="button" variant={k.main ? "default" : "outline"}>{k.label}</Button>)}
      </div>}
    </Card>
  )
}
