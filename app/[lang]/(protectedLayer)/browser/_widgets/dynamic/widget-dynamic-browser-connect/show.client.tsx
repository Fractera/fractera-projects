"use client"
// @local — the show that ends the road of the connection (core step 1043, the six agreed screens, Telegram 6681): the choice, what to choose, the person looks, they decide, its end, the time that is over. What stands is said by the server
// (`lib/chrome/show.mjs`), the phone draws it: closed and opened again it is the same screen with the time that is really left. The countdown runs here alone; after an answer nobody is asked again, but once when the person comes back to the app.
// 🔒 «Отправляй» goes quiet with the tap itself (`held`), before any answer; that only one sending goes is held by the server. 🔒 What came from the page is drawn as text.
import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import ComputerPick from "@/_tools/tool-computer-pick/client/computer-pick.client"
import type { PickDoors, PickWords } from "@/_tools/tool-computer-pick/types/computer-pick"
import { Progress } from "@/components/ui/progress"
import { endShow, leftOf, lookShow, moving, type Pick, pictureOfShow, pressShow, type ShowPage, type ShowView } from "@/lib/chrome/show.client"
import { refusedWords, waitingLine } from "@/lib/chrome/show-words.mjs"
import { othersWords } from "@/lib/chrome/words.mjs"
import { cn } from "@/lib/utils"
import barber from "./show-barbershop.webp"
import restaurant from "./show-restaurant.webp"
import { KEY, put, RoadHead, TEXT } from "./screen.client"
import type { ShowUi } from "./show.i18n"

/** So long a filled-in page waits, by the contract: the whole of the strip. */
const WAITS = 120_000
const LOST_EVERY = 3000
const READY: Record<ShowPage, string> = { barbershop: barber.src, restaurant: restaurant.src }
const ROWS = ["service", "place", "day", "time", "guests"] as const
const FRAME = "aspect-[1000/514] w-full rounded-[14px] border border-(--tg-note)/40 object-cover object-top", LINE = "flex justify-between gap-4 border-(--tg-note)/25 border-t py-3 text-[16px] leading-tight"
const clock = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` }

type At = { s: "ask" } | { s: "pick"; page: ShowPage; place?: string } | { s: "view"; view: ShowView }
type Act = { key: string; label: string; main?: boolean; quiet?: boolean; do: () => void }

export function Show({ lang, ui, going, on, pick, doors, elsewhere }: {
  lang: string; ui: ShowUi; /** the choice of the computer (part V): the chosen one is not there and others are; `elsewhere` — none of them is theirs */ pick: PickWords; doors: PickDoors; elsewhere: () => void; /** the show that stood when the window was opened */ going: ShowView | null
  on: { chose: (label: string) => void; home: () => void; turned: () => void; off: (line: string) => void; spent: (line: string, until: number | null) => void }
}) {
  const [at, setAt] = useState<At>(going ? { s: "view", view: going } : { s: "ask" })
  const [held, setHeld] = useState(false) // a press is on its way
  const live = useRef(true), busy = useRef(false), began = useRef(false)
  const view = at.s === "view" ? at.view : null

  /** The state of the server comes to the screen. A spent limit has its screen in the road already. */
  const take = useCallback((v: ShowView) => {
    if (v.phase === "refused" && v.word === "plan_limit") {
      void endShow(lang, v.id)
      on.spent(`${refusedWords("plan_limit", lang, v.after).title}.`, v.after ? Date.now() + v.after * 1000 : null)
      return
    }
    setAt({ s: "view", view: v })
  }, [lang, on])
  /** Asked until the step has ended. `none` — what stands when the server knows no such show. */
  const follow = useCallback(async (from: ShowView | null, none: () => void) => {
    let v: ShowView | null | undefined = from ?? undefined
    while (live.current && (v === undefined || (v && moving(v)))) {
      const t = performance.now()
      v = await lookShow(lang)
      // no answer, or one too quick to have waited: the next question a little later
      if (live.current && (v === undefined || (v && moving(v))) && performance.now() - t < LOST_EVERY) await new Promise((ok) => setTimeout(ok, LOST_EVERY))
    }
    if (!live.current) return
    if (v) take(v)
    else none()
  }, [lang, take])

  const begin = useCallback(async (page: ShowPage, pick: Pick) => {
    if (busy.current) return
    busy.current = true
    const before = at, t = Date.now(), v: ShowView = { id: crypto.randomUUID(), page, pick, phase: "filling", now: t, until: null, came: t, chosen: null, mail: null, front: true, picture: false, outcome: null, word: null, after: null }
    setAt({ s: "view", view: v })
    const a = await pressShow(lang, { do: "fill", id: v.id, page, pick })
    if (live.current) {
      if ("off" in a) { setAt(before); on.off(a.off) }
      // never heard of: nothing was begun and nothing was sent
      else await follow("show" in a ? a.show : null, () => setAt({ s: "view", view: { ...v, phase: "refused", word: "silent" } }))
    }
    busy.current = false
  }, [at, follow, lang, on])

  const send = useCallback(async (v: ShowView) => {
    if (busy.current) return
    busy.current = true
    setHeld(true)
    on.chose(ui.send)
    const a = await pressShow(lang, { do: "send", id: v.id })
    if (live.current) {
      if ("off" in a) on.off(a.off)
      else await follow("show" in a ? a.show : null, () => setAt({ s: "ask" }))
    }
    busy.current = false
    if (live.current) setHeld(false)
  }, [follow, lang, on, ui])

  const labelOf = (v: ShowView) => (v.phase === "sending" || v.phase === "done" ? ui.send : "service" in v.pick ? ui.services[v.pick.service] : `${ui.places[v.pick.place]}, ${v.pick.guests}`)
  useEffect(() => {
    live.current = true
    if (going && !began.current) {
      began.current = true
      on.chose(labelOf(going))
      if (going.phase === "refused") take(going)
      if (moving(going)) void follow(going, () => setAt({ s: "ask" }))
    }
    return () => { live.current = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the show that stood when the window was opened
  }, [])

  // the countdown: this device counts only how long it has been, the moments are the server's. At nothing left the time is over, unless the press is on its way
  const waits = view?.phase === "wait" ? view : null, [left, setLeft] = useState(going ? leftOf(going) : WAITS)
  useEffect(() => {
    if (!waits) return
    const tick = () => { const ms = leftOf(waits); setLeft(ms); if (!ms && !busy.current) setAt((a) => (a.s === "view" && a.view.id === waits.id && a.view.phase === "wait" ? { s: "view", view: { ...a.view, phase: "late" } } : a)) }
    tick()
    const t = setInterval(tick, 250)
    // they come back to the app: another window may have sent it meanwhile
    const back = () => { if (document.visibilityState === "visible" && !busy.current) void lookShow(lang).then((v) => { if (live.current && !busy.current && v?.id === waits.id) void follow(v, () => {}) }) }
    document.addEventListener("visibilitychange", back)
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", back) }
  }, [follow, lang, waits])

  const screen = at.s === "view" ? at.view.phase : at.s === "pick" ? `pick-${at.page}${at.place ? "-guests" : ""}` : at.s
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } on.turned() }, [on, screen])

  const leave = () => { if (view) void endShow(lang, view.id); on.home() }
  const to = (label: string, next: () => void) => () => { if (busy.current) return; on.chose(label); next() }
  const page = (p: ShowPage, label: string, main: boolean): Act => ({ key: p, label, main, do: to(label, () => setAt({ s: "pick", page: p })) })
  const notNow: Act = { key: "not-now", label: ui.notNow, do: leave }
  const again = (v: ShowView): Act => ({ key: "again", label: ui.again, main: true, do: to(ui.again, () => void begin(v.page, v.pick)) })

  let title = "", body: React.ReactNode = null, keys: Act[] = []
  const say = (t: string, id = t) => <p className={TEXT} data-block="brshw1" key={id}>{t}</p>
  if (at.s === "ask") { title = ui.ask.title; body = say(ui.ask.text); keys = [page("barbershop", ui.pages.barbershop, true), page("restaurant", ui.pages.restaurant, true), notNow] }
  else if (at.s === "pick") {
    const { page: p, place } = at
    if (p === "barbershop") { title = ui.what.title; body = say(ui.what.text); keys = Object.entries(ui.services).map(([service, label]) => ({ key: service, label, do: to(label, () => void begin(p, { service })) })) }
    else if (!place) { title = ui.where; body = say(ui.what.text); keys = Object.entries(ui.places).map(([v, label]) => ({ key: v, label, do: to(label, () => setAt({ s: "pick", page: p, place: v })) })) }
    else { title = ui.guests; body = say(ui.what.text); keys = [1, 2, 3, 4].map((guests) => ({ key: String(guests), label: String(guests), do: to(String(guests), () => void begin(p, { place, guests })) })) }
  }
  else if (at.view.phase === "filling") {
    const v = at.view
    title = ui.watch.title
    body = (
      <>
        {say(ui.watch.text)}
        {say(ui.watch.find)}
        <img alt={ui.watch.alt[v.page]} className={FRAME} data-block="brshw2" src={READY[v.page]} />
        <p className="text-pretty text-(--tg-quiet) text-[15.5px] leading-[1.45]" data-block="brshw3" role="status"><span aria-hidden className="mr-2.5 inline-block size-3 rounded-full bg-(--tg-tile-orange)" />{ui.watch.doing}</p>
      </>
    )
  }
  else if (at.view.phase === "wait" || at.view.phase === "sending") {
    const v = at.view, sending = v.phase === "sending" || held, rows = [...ROWS.flatMap((k) => (v.chosen?.[k] === undefined ? [] : [[ui.ready.rows[k], String(v.chosen[k])]])), ...(v.mail ? [[ui.ready.rows.mail, v.mail]] : [])]
    title = ui.ready.title
    body = (
      <>
        {v.picture ? <img alt={ui.ready.alt} className={FRAME} data-block="brshw4" data-show-picture="" onError={() => setAt((a) => (a.s === "view" && a.view.id === v.id ? { s: "view", view: { ...a.view, picture: false } } : a))} src={pictureOfShow(lang, v.id)} /> : null}
        <dl data-block="brshw5">{rows.map(([name, value]) => <div className={LINE} data-block="brshw6" key={name}><dt data-block="kgssr" className="text-(--tg-quiet)">{name}</dt><dd data-block="ipuj7" className="min-w-0 break-words text-right font-semibold">{value}</dd></div>)}</dl>
        {v.front ? null : say(ui.ready.notFront)}
        <div data-block="brshw7">
          <Progress aria-label={ui.ready.bar} className="h-1.5 bg-muted [&_[data-slot=progress-indicator]]:bg-(--tg-tile-orange)" value={sending ? 0 : Math.min(100, (left / WAITS) * 100)} />
          <p className="mt-2 text-(--tg-quiet) text-[15px] tabular-nums" data-block="brshw8">{sending ? ui.ready.sending : put(ui.ready.left, { left: clock(left) })}</p>
        </div>
        {v.word && !sending ? <p className="text-pretty text-[15px] text-destructive leading-[1.4]" data-block="brshw9" role="alert">{waitingLine(v.word, lang)}</p> : null}
      </>
    )
    keys = [{ key: "send", label: ui.send, main: true, quiet: sending, do: () => void send(v) }]
  }
  else if (at.view.phase === "done") {
    const v = at.view, end = v.outcome ?? "unknown", other: ShowPage = v.page === "barbershop" ? "restaurant" : "barbershop"
    title = ui.ended[end].title
    body = ui.ended[end].text.map((t) => say(put(t, { mail: v.mail ?? ui.noMail }), t))
    keys = [...(end === "sent" ? [page(other, ui.other[other], false)] : []), { key: "done", label: ui.done, main: true, do: leave }]
  }
  else if (at.view.phase === "late") { title = ui.late.title; body = say(ui.late.text); keys = [again(at.view), notNow] }
  else {
    const v = at.view, w = refusedWords(v.word ?? "broken", lang, v.after)
    title = w.title
    body = say(w.text)
    keys = w.again ? [again(v), notNow] : [{ ...notNow, main: true }]
  }

  // the chosen computer is not there and others are: the same choice as everywhere, and the show they asked for begins by itself on the chosen one
  if (view?.phase === "refused" && view.word === "others") return (
    <Card className="gap-3 overflow-clip rounded-2xl bg-(--tg-card) px-[18px] pt-5 pb-[18px] text-foreground" data-block="browser-road" data-screen="show" data-show="others">
      <ComputerPick doors={doors} lang={lang} on={{
        chose: on.chose, turned: on.turned, none: () => { void endShow(lang, view.id); elsewhere() }, done: () => void begin(view.page, view.pick),
        refused: (r) => { if (r.error === "switched_off") { on.off(r.line); return false } if (r.error !== "plan_limit") return false; void endShow(lang, view.id); on.spent(r.line, r.after ? Date.now() + r.after * 1000 : null); return true },
      }} title={Object.values(othersWords(lang, 2)).join(". ")} words={pick} />
    </Card>
  )

  return (
    <Card className="gap-3 overflow-clip rounded-2xl bg-(--tg-card) px-[18px] pt-5 pb-0 text-foreground" data-block="browser-road" data-screen="show" data-show={screen}>
      <RoadHead small words={title} />
      {body}
      <div className={cn("sticky bottom-(--road-dock,0px) z-10 flex flex-col gap-2.5 bg-(--tg-card) pb-[18px]", keys.length ? "pt-1.5" : "")} data-block="browser-show-keys">
        {keys.map((k) => <Button className={cn(KEY, "font-semibold", k.main ? "bg-foreground text-background hover:bg-foreground/90" : "border-(--tg-note)/45 bg-(--tg-card)")} data-show-key={k.key} disabled={k.quiet} key={k.key} onClick={k.do} type="button" variant={k.main ? "default" : "outline"}>{k.label}</Button>)}
      </div>
    </Card>
  )
}
