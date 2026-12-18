"use client"
// @local — screen two of the Geochron landing: the engine of one day, a client island (engine.ru.html is the spec; its texts are in day-ru.json only).
// A section of (N + 0.6) × 100vh with a sticky 100vh stage: the scroll progress picks the event ((i + 0.5) / N is the centre of event i).
// One wheel or trackpad gesture = one jump between the six key moments (a burst counts once, a lock of ~900 ms); ↓ / ↑ = one event; a click on the scale =
// the nearest event; past the first or the last event the page is released. The phone is drawn once and never changes.
import "@fontsource-variable/geologica/wght.css"
import "@fontsource-variable/geist/wght.css"
import "@fontsource/share-tech-mono/400.css"
import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { H2, H3, H4 } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { DAY, EVENTS, KEY_INDEX, N, T0, T1, TOP, H, fmt, timeAt, tm, yAt } from "./day"
import { DayMap } from "./day-map.client"
import s from "./day-engine.module.css"

const NARROW = "(max-width: 1279px)"
const bare = { variant: "bare", size: "bare" } as const
const HOURS = DAY.ui.scaleLabels.map((l) => tm(l))
const TICKS = Array.from({ length: (T1 - T0) / 30 + 1 }, (_, k) => T0 + k * 30).filter((t) => !HOURS.includes(t))
const DOTS = EVENTS.map((e) => Math.round(yAt(tm(e.t))))

export function DayEngine() {
  const secRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const scaleRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)

  const [narrow, setNarrow] = useState(() => (typeof window === "undefined" ? false : window.matchMedia(NARROW).matches))
  const [idx, setIdx] = useState(0)
  const [time, setTime] = useState(T0)
  const [lit, setLit] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [view, setView] = useState<"text" | "map">("text")
  const [person, setPerson] = useState(false)

  // the freshest state for the listeners registered once
  const live = useRef({ narrow, idx })
  live.current = { narrow, idx }

  const progress = useCallback(() => {
    const sec = secRef.current
    if (!sec) return 0
    const r = sec.getBoundingClientRect()
    const total = sec.offsetHeight - innerHeight
    return Math.min(0.999, Math.max(0, -r.top / total))
  }, [])
  const spot = (i: number) => {
    const sec = secRef.current!
    return sec.offsetTop + (sec.offsetHeight - innerHeight) * ((i + 0.5) / N)
  }

  // the film: the scroll picks the event, the time between the events is interpolated
  const onScroll = useCallback(() => {
    if (live.current.narrow) return
    const p = progress()
    const i = Math.min(N - 1, Math.floor(p * N))
    const near = Math.abs(p - (i + 0.5) / N) < 0.045
    const t = near ? tm(EVENTS[i].t) : timeAt(p)
    setIdx(i)
    setTime(Math.floor(t))
    if (ballRef.current) ballRef.current.style.top = `${yAt(t)}px`
    let c = 0
    for (let k = 0; k < N; k++) if (p >= (k + 0.5) / N - 0.045) c++
    setLit(c)
    setAtStart(p <= 0.5 / N + 0.045)
    setAtEnd(p >= (N - 0.5) / N - 0.045)
  }, [progress])

  // the stacked version: the event is the state, the ball is not drawn
  const setManual = (k: number) => {
    setIdx(k)
    setTime(tm(EVENTS[k].t))
    setLit(k + 1)
    setAtStart(k === 0)
    setAtEnd(k === N - 1)
  }

  const closePerson = () => setPerson(false)
  const go = (k: number) => {
    closePerson()
    if (live.current.narrow) setManual(k)
    else scrollTo({ top: spot(k), behavior: "smooth" })
  }
  const leaveUp = () => {
    closePerson()
    if (!live.current.narrow) scrollTo({ top: Math.max(0, secRef.current!.offsetTop - innerHeight * 0.85), behavior: "smooth" })
  }
  const leaveDown = () => {
    closePerson()
    if (!live.current.narrow) scrollTo({ top: secRef.current!.offsetTop + secRef.current!.offsetHeight - innerHeight * 0.4, behavior: "smooth" })
  }
  const now = () => (live.current.narrow ? tm(EVENTS[live.current.idx].t) : timeAt(progress()))
  const jump = (d: number) => {
    const t = now()
    const k = d > 0 ? KEY_INDEX.find((i) => tm(EVENTS[i].t) > t + 1) : [...KEY_INDEX].reverse().find((i) => tm(EVENTS[i].t) < t - 1)
    if (k === undefined) return d > 0 ? leaveDown() : leaveUp()
    go(k)
  }
  const step = (d: number) => {
    let k: number
    if (live.current.narrow) k = live.current.idx + d
    else {
      const p = progress()
      const i = Math.min(N - 1, Math.floor(p * N))
      const c = (i + 0.5) / N
      k = d < 0 ? (p > c + 0.045 ? i : i - 1) : p < c - 0.045 ? i : i + 1
    }
    if (k < 0) return leaveUp()
    if (k > N - 1) return leaveDown()
    go(k)
  }
  const api = useRef({ jump, step, go, leaveUp, leaveDown, onScroll })
  api.current = { jump, step, go, leaveUp, leaveDown, onScroll }

  // the width: the film at 1280 px and wider, the stacked controls below
  useEffect(() => {
    const mq = window.matchMedia(NARROW)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  useEffect(() => {
    if (narrow) setManual(live.current.idx)
    else onScroll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [narrow])
  useEffect(() => {
    addEventListener("scroll", onScroll, { passive: true })
    return () => removeEventListener("scroll", onScroll)
  }, [onScroll])
  // any move of the event closes the portrait card
  useEffect(() => setPerson(false), [idx])

  // gestures: a wheel or a trackpad, a finger, the arrows
  useEffect(() => {
    if (narrow) return
    const pinned = () => {
      const r = secRef.current?.getBoundingClientRect()
      return !!r && r.top <= 2 && r.bottom >= innerHeight - 2
    }
    let lockUntil = 0
    let acc = 0
    const wheel = (e: WheelEvent) => {
      const t = e.target as Node
      if (!pinned() || bodyRef.current?.contains(t) || mapRef.current?.contains(t)) return
      e.preventDefault()
      const now = performance.now()
      if (now < lockUntil) {
        lockUntil = Math.max(lockUntil, now + 220)
        return
      }
      acc += e.deltaY
      if (Math.abs(acc) < 24) return
      const d = Math.sign(acc)
      acc = 0
      lockUntil = now + 900
      api.current.jump(d)
    }
    const stage = stageRef.current
    let ty: number | null = null
    const ts = (e: TouchEvent) => { ty = e.touches[0].clientY }
    const tmv = (e: TouchEvent) => { if (pinned() && !bodyRef.current?.contains(e.target as Node)) e.preventDefault() }
    const te = (e: TouchEvent) => {
      if (ty === null) return
      const dy = ty - e.changedTouches[0].clientY
      ty = null
      if (Math.abs(dy) > 40 && pinned()) api.current.jump(Math.sign(dy))
    }
    const key = (e: KeyboardEvent) => {
      if (!pinned() || (e.target as HTMLElement).closest("input, textarea, [contenteditable]")) return
      if (e.key === "ArrowDown") { e.preventDefault(); api.current.step(1) }
      else if (e.key === "ArrowUp") { e.preventDefault(); api.current.step(-1) }
    }
    addEventListener("wheel", wheel, { passive: false })
    addEventListener("keydown", key)
    stage?.addEventListener("touchstart", ts, { passive: true })
    stage?.addEventListener("touchmove", tmv, { passive: false })
    stage?.addEventListener("touchend", te)
    return () => {
      removeEventListener("wheel", wheel)
      removeEventListener("keydown", key)
      stage?.removeEventListener("touchstart", ts)
      stage?.removeEventListener("touchmove", tmv)
      stage?.removeEventListener("touchend", te)
    }
  }, [narrow])

  // a click on the scale: the nearest of all the events
  const onScale = (e: React.MouseEvent) => {
    const r = scaleRef.current!.getBoundingClientRect()
    const t = T0 + ((e.clientY - r.top - TOP) / H) * (T1 - T0)
    let best = 0
    EVENTS.forEach((v, i) => { if (Math.abs(tm(v.t) - t) < Math.abs(tm(EVENTS[best].t) - t)) best = i })
    go(best)
  }

  const ev = EVENTS[idx]
  const u = DAY.ui
  return (
    <div data-block="gx001" className={s.root}>
      <section data-block="gx010" className={cn(s.intro, s.stars)}>
        <p data-block="gx011" className={s.kicker}><i aria-hidden>🌆</i>{DAY.intro.kicker}</p>
        <H2 data-block="gx012" className={s.introTitle}>{DAY.intro.title}</H2>
        <p data-block="gx013" className={s.introText}>{DAY.intro.text}</p>
      </section>

      <section data-block="gx020" ref={secRef} className={s.day} style={narrow ? undefined : { height: `${(N + 0.6) * 100}vh` }} aria-label={u.stageLabel}>
        <div data-block="gx021" ref={stageRef} className={cn(s.stage, s.stars)} data-view={view} data-person={person ? "1" : "0"}>
          <div data-block="gx022" className={s.grid}>
            <div data-block="gx030" className={s.scale} onClick={onScale} aria-hidden>
              <div data-block="gx031" ref={scaleRef} className={s.scaleIn}>
                {TICKS.map((t) => <i key={t} className={s.tick} style={{ top: `${yAt(t)}px` }} />)}
                {HOURS.map((t, k) => <div data-block="fgj4m" key={t} className={s.lbl} style={{ top: `${yAt(t)}px` }}><i />{u.scaleLabels[k]}</div>)}
                {DOTS.map((y, i) => <i key={i} className={cn(s.dot, i < lit && s.dotLit)} style={{ top: `${y}px` }} />)}
                <i ref={ballRef} className={s.ball} style={narrow ? { display: "none" } : undefined} />
              </div>
            </div>

            <div data-block="gx040" className={s.center}>
              <div data-block="gx041" className={s.bar}>
                <Button data-block="gx042" type="button" {...bare} aria-pressed={person} aria-label={u.personBtn} className={s.whoBtn} onClick={() => setPerson((v) => !v)} />
                <div data-block="gx043" role="group" aria-label={u.viewGroup} className={s.switch}>
                  <Button data-block="gx044" type="button" {...bare} aria-pressed={view === "text"} className={s.switchBtn} onClick={() => { setPerson(false); setView("text") }}>{u.viewText}</Button>
                  <Button data-block="gx045" type="button" {...bare} aria-pressed={view === "map"} className={s.switchBtn} onClick={() => { setPerson(false); setView("map") }}>{u.viewMap}</Button>
                </div>
                <div data-block="gx046" role="group" aria-label={u.timeGroup} className={s.remote}>
                  <Button data-block="gx047" type="button" {...bare} className={s.jump} aria-label={u.prevKey} disabled={atStart} onClick={() => jump(-1)}><ChevronsLeft aria-hidden /></Button>
                  <Button data-block="gx048" type="button" {...bare} className={s.step} aria-label={u.stepBack} disabled={atStart} onClick={() => step(-1)}><ChevronLeft aria-hidden /></Button>
                  <span data-block="gx049" className={s.clock} aria-live="off">{fmt(time)}</span>
                  <Button data-block="gx050" type="button" {...bare} className={s.step} aria-label={u.stepFwd} disabled={atEnd} onClick={() => step(1)}><ChevronRight aria-hidden /></Button>
                  <Button data-block="gx051" type="button" {...bare} className={s.jump} aria-label={u.nextKey} disabled={atEnd} onClick={() => jump(1)}><ChevronsRight aria-hidden /></Button>
                </div>
              </div>

              <div data-block="gx060" className={s.panel}>
                <div data-block="gx061" className={cn(s.view, s.text)}>
                  <p data-block="gx062" className={s.kicker}><i aria-hidden>🕘</i><span>{ev.t} · {u.dateLabel}</span></p>
                  <H3 data-block="gx063" className={s.h3}>{ev.h}</H3>
                  <p data-block="gx064" className={s.body}>{ev.p}</p>
                  <div data-block="gx065" className={s.sep} />
                  <p data-block="gx066" className={s.setsH}>{u.setsTitle} <span>{u.setsHint}</span></p>
                  <div data-block="gx067" className={s.tags}>
                    {ev.tags.map(([k, a, b], j) => <span key={j} className={cn(s.tag, s[`k_${k}`])}><i /><em>{a}</em>{b}</span>)}
                  </div>
                </div>
                <div data-block="gx070" ref={mapRef} className={cn(s.view, s.mapbox)}>
                  <DayMap event={ev} index={idx} visible={view === "map"} />
                </div>
                <div data-block="gx080" className={cn(s.view, s.person)}>
                  <div data-block="gx081" className={s.pHead}>
                    <span data-block="gx082" role="img" aria-label={u.personName} className={s.pAva} />
                    <div data-block="gx083"><H4 data-block="l6pwe" className={s.pName}>{DAY.person.name}</H4><p data-block="yix5w" className={s.pLine}>{DAY.person.line}</p></div>
                  </div>
                  <div data-block="gx084" ref={bodyRef} className={s.pBody}>
                    {DAY.person.sections.map(([h, t]) => <div data-block="l3k0f" key={h}><h5 data-block="rw9j1">{h}</h5><p data-block="ixbss">{t}</p></div>)}
                    <p data-block="mq7o2" className={s.pNote}>{DAY.person.note}</p>
                  </div>
                </div>
              </div>
            </div>

            <div data-block="gx100" className={s.place3d} aria-hidden>
              <div data-block="gx101" className={s.tilt}>
                <div data-block="gx102" className={s.metal}><div data-block="gx103" className={s.bezel}><div data-block="gx104" className={s.screen}>
                  <div data-block="wbv1h" className={s.island} />
                  <div data-block="gx105" className={s.chatHead}><span className={s.back}>‹</span><span className={s.ava}>🧭</span><span className={s.who}><b>{u.phoneName}</b><span>{u.phoneKind}</span></span></div>
                  <div data-block="gx106" className={s.feed}>
                    <div data-block="b6c1d" className={s.dayChip}>{u.phoneDay}</div>
                    {DAY.phone.map((c, i) => (
                      <div data-block="gd4g0" key={i} className={cn(s.tc, c.cls === "now" ? s.tcNow : s.tcOld)}>
                        <div data-block="n92v7" className={s.msg}><div data-block="vz741" className={s.cap}><div data-block="ro5qg" className={s.capl}>{c.cap}</div><div data-block="o5no0" className={s.quote}>{c.q}</div></div></div>
                        {c.keys.length > 0 && <div data-block="hd2m2" className={s.keys}>{c.keys.map((k) => <span key={k} className={s.key}>{k}</span>)}</div>}
                      </div>
                    ))}
                  </div>
                  <div data-block="hgq1y" className={s.input} />
                </div></div></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div data-block="gx110" className={s.tail} />
    </div>
  )
}
