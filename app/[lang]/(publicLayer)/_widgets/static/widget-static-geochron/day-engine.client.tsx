"use client"
// @local — screen two of the Geochron landing: the engine of one day, a client island (engine.ru.html is the spec; its texts are in day-ru.json only).
// A section of (N + 0.6) × 100vh with a sticky 100vh stage: the scroll progress picks the event ((i + 0.5) / N is the centre of event i).
// One wheel or trackpad gesture = one jump between the six key moments (a burst counts once, a lock of ~900 ms); ↓ / ↑ = one event; a click on the scale =
// the nearest event; past the first or the last event the page is released. The phone is drawn once and never changes.
import "@fontsource-variable/geologica/wght.css"
import "@fontsource-variable/geist/wght.css"
import "@fontsource/share-tech-mono/400.css"
import { useCallback, useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { H2, H3, H4 } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { DAY, EVENTS, KEY_INDEX, N, T0, T1, TOP, H, fmt, timeAt, tm, yAt } from "./day"
import s from "./day-engine.module.css"

// the map (MapLibre is heavy) loads when the scene nears the viewport; the page is whole without it
const DayMap = dynamic(() => import("./day-map.client").then((m) => m.DayMap), { ssr: false })
const NARROW = "(max-width: 1279px)"
const MOTION = "(hover: hover) and (min-width: 1280px) and (prefers-reduced-motion: no-preference)"
const bare = { variant: "bare", size: "bare" } as const
const HOURS = DAY.ui.scaleLabels.map((l) => tm(l))
const TICKS = Array.from({ length: (T1 - T0) / 30 + 1 }, (_, k) => T0 + k * 30).filter((t) => !HOURS.includes(t))
const DOTS = EVENTS.map((e) => Math.round(yAt(tm(e.t))))

export function DayEngine() {
  const rootRef = useRef<HTMLDivElement>(null)
  const secRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const scaleRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)

  const [narrow, setNarrow] = useState(false) // read in an effect: the island is rendered on the server too, the page is whole without JavaScript
  const [mapOn, setMapOn] = useState(false)
  const [idx, setIdx] = useState(0)
  const [time, setTime] = useState(T0)
  const [lit, setLit] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  // «« and »» go dark only when no key moment is left behind / ahead (»» at 20:00 is right: 21:55 is not a key moment)
  const [keyBack, setKeyBack] = useState(false)
  const [keyAhead, setKeyAhead] = useState(true)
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
    // the edges are measured by ONE event's span (Roma 2365): a fixed margin larger than a span took 20:00 for the end of the day
    const edge = 0.2 / N
    setAtStart(p <= 0.5 / N + edge)
    setAtEnd(p >= (N - 0.5) / N - edge)
    const nowT = timeAt(p)
    setKeyBack(KEY_INDEX.some((k) => tm(EVENTS[k].t) < nowT - 1))
    setKeyAhead(KEY_INDEX.some((k) => tm(EVENTS[k].t) > nowT + 1))
  }, [progress])

  // the stacked version: the event is the state, the ball is not drawn
  const setManual = (k: number) => {
    setIdx(k)
    setTime(tm(EVENTS[k].t))
    setLit(k + 1)
    setAtStart(k === 0)
    setAtEnd(k === N - 1)
    const t = tm(EVENTS[k].t)
    setKeyBack(KEY_INDEX.some((q) => tm(EVENTS[q].t) < t - 1))
    setKeyAhead(KEY_INDEX.some((q) => tm(EVENTS[q].t) > t + 1))
  }

  // a jump takes about a second: while it flies, the next gesture starts from where it is going, not from where the page happens to be
  const aim = useRef<{ k: number; until: number } | null>(null)
  const aimed = () => (aim.current && performance.now() < aim.current.until ? aim.current.k : null)
  const closePerson = () => setPerson(false)
  const go = (k: number) => {
    closePerson()
    if (live.current.narrow) setManual(k)
    else {
      aim.current = { k, until: performance.now() + 1100 }
      scrollTo({ top: spot(k), behavior: "smooth" })
    }
  }
  const leaveUp = () => {
    closePerson()
    aim.current = null
    if (!live.current.narrow) scrollTo({ top: Math.max(0, secRef.current!.offsetTop - innerHeight * 0.85), behavior: "smooth" })
  }
  const leaveDown = () => {
    closePerson()
    aim.current = null
    if (!live.current.narrow) scrollTo({ top: secRef.current!.offsetTop + secRef.current!.offsetHeight - innerHeight * 0.4, behavior: "smooth" })
  }
  const now = () => {
    if (live.current.narrow) return tm(EVENTS[live.current.idx].t)
    const a = aimed()
    return a !== null ? tm(EVENTS[a].t) : timeAt(progress())
  }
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
      const a = aimed()
      const p = a !== null ? (a + 0.5) / N : progress()
      const i = Math.min(N - 1, Math.floor(p * N))
      const c = (i + 0.5) / N
      k = d < 0 ? (p > c + 0.045 ? i : i - 1) : p < c - 0.045 ? i : i + 1
    }
    if (k < 0) return leaveUp()
    if (k > N - 1) return leaveDown()
    go(k)
  }
  // a dot of the map: the next event at that place after this moment (none left: its first of the day)
  const pick = (place: string) => {
    const t = now()
    const k = EVENTS.findIndex((e) => e.at === place && tm(e.t) > t + 1)
    const first = EVENTS.findIndex((e) => e.at === place)
    go(k >= 0 ? k : first)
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
    // a burst of wheel events (a trackpad's whole inertia, a flick of notches) is ONE gesture: act on its first events, swallow the rest
    // until about 900 ms after the LAST one. While the stage is pinned the page never scrolls by itself.
    let lockUntil = 0
    let acc = 0
    let last = 0
    const wheel = (e: WheelEvent) => {
      const t = e.target as Node
      if (e.ctrlKey || e.metaKey) return // a pinch, ⌘/Ctrl + wheel: the map zooms (or the browser), the scene never jumps
      if (!pinned() || bodyRef.current?.contains(t)) return
      e.preventDefault()
      const now = performance.now()
      if (now < lockUntil) {
        lockUntil = now + 900
        last = now
        return
      }
      if (now - last > 200) acc = 0
      last = now
      acc += e.deltaY
      if (Math.abs(acc) < 24) return
      const d = Math.sign(acc)
      acc = 0
      lockUntil = now + 900
      api.current.jump(d)
    }
    const stage = stageRef.current
    let ty: number | null = null
    // a finger on the map pans and pinches it: only a swipe that starts elsewhere on the stage is a jump
    const ts = (e: TouchEvent) => { ty = e.touches.length === 1 && !mapRef.current?.contains(e.target as Node) ? e.touches[0].clientY : null }
    const tmv = (e: TouchEvent) => { if (pinned() && !bodyRef.current?.contains(e.target as Node) && !mapRef.current?.contains(e.target as Node)) e.preventDefault() }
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

  // the phone follows the pointer a little (the part of the Projects landing: --mx / --my from the pointer, a glare moves over the glass);
  // not on a phone, without a mouse or when the visitor asked for less motion
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !window.matchMedia(MOTION).matches) return
    let frame = 0
    const move = (e: PointerEvent) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        stage.style.setProperty("--mx", ((e.clientX / innerWidth) * 2 - 1).toFixed(3))
        stage.style.setProperty("--my", ((e.clientY / innerHeight) * 2 - 1).toFixed(3))
      })
    }
    const leave = () => {
      stage.style.setProperty("--mx", "0")
      stage.style.setProperty("--my", "0")
    }
    addEventListener("pointermove", move, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    return () => {
      removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("pointerleave", leave)
      cancelAnimationFrame(frame)
    }
  }, [])
  // the map is loaded when the scene comes near the viewport
  useEffect(() => {
    const root = rootRef.current
    if (!root || mapOn) return
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { setMapOn(true); io.disconnect() } }, { rootMargin: "800px 0px" })
    io.observe(root)
    return () => io.disconnect()
  }, [mapOn])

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
    <div data-block="gx001" ref={rootRef} id="day" className={s.root} style={{ "--n": N + 0.6 } as React.CSSProperties}>
      <section data-block="gx010" className={cn(s.intro, s.stars)}>
        <p data-block="gx011" className={s.kicker}><i aria-hidden>🌆</i>{DAY.intro.kicker}</p>
        <H2 data-block="gx012" className={s.introTitle}>{DAY.intro.title}</H2>
        <p data-block="gx013" className={s.introText}>{DAY.intro.text}</p>
      </section>

      <section data-block="gx020" ref={secRef} className={s.day} aria-label={u.stageLabel}>
        <div data-block="gx021" ref={stageRef} className={cn(s.stage, s.stars)} data-view={view} data-person={person ? "1" : "0"}>
          <div data-block="gx022" className={s.grid}>
            <div data-block="gx030" className={s.scale} onClick={onScale} aria-hidden>
              <div data-block="gx031" ref={scaleRef} className={s.scaleIn}>
                {TICKS.map((t) => <i key={t} className={s.tick} style={{ top: `${yAt(t)}px` }} />)}
                {HOURS.map((t, k) => <div data-block="fgj4m" key={t} className={s.lbl} style={{ top: `${yAt(t)}px` }}><i />{u.scaleLabels[k]}</div>)}
                {DOTS.map((y, i) => <i key={i} className={cn(s.dot, i < lit && s.dotLit)} style={{ top: `${y}px` }} />)}
                <i ref={ballRef} className={s.ball} />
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
                  <Button data-block="gx047" type="button" {...bare} className={s.jump} aria-label={u.prevKey} disabled={!keyBack} onClick={() => jump(-1)}><ChevronsLeft aria-hidden /></Button>
                  <Button data-block="gx048" type="button" {...bare} className={s.step} aria-label={u.stepBack} disabled={atStart} onClick={() => step(-1)}><ChevronLeft aria-hidden /></Button>
                  <span data-block="gx049" className={s.clock} aria-live="off">{fmt(time)}</span>
                  <Button data-block="gx050" type="button" {...bare} className={s.step} aria-label={u.stepFwd} disabled={atEnd} onClick={() => step(1)}><ChevronRight aria-hidden /></Button>
                  <Button data-block="gx051" type="button" {...bare} className={s.jump} aria-label={u.nextKey} disabled={!keyAhead} onClick={() => jump(1)}><ChevronsRight aria-hidden /></Button>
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
                  {mapOn && <DayMap event={ev} index={idx} visible={view === "map"} onPick={pick} />}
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
                  <span aria-hidden className={s.glare} />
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
