"use client"
// A file of the tool phone-film: the swarm of notification cards behind a hero (node step 980; Roma, Telegram 1690, 1700, 1703, 1707,
// 1758 — «город неоновых огней»: each card lights by its own script like a fluorescent tube and goes dark with a short stutter). The
// browser plays the flicker as CSS keyframes written from the scripts in types/swarm.ts; React only steps a slot to its next phase —
// no ticking of the whole layer (the slow fades made the site look frozen). `at` is a still: the same moment, the animations paused there.
// Purely decorative: aria-hidden, no pointer events, the page's words stay on top of it.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { HERO_SLOTS, swarmAt, swarmKeyframes, type SwarmCardAt, type SwarmService, type SwarmSlot } from "../types/swarm"
import { useHeroHeld } from "./film-pause"
import css from "./phone-film.module.css"

export type { SwarmService, SwarmSlot } from "../types/swarm"
const KEYFRAMES = swarmKeyframes()

function styleOf(c: SwarmCardAt, still: boolean): CSSProperties {
  const base: CSSProperties & Record<"--o", number> = {
    "--o": c.max,
    left: `${c.x}%`,
    top: `${c.y}%`,
    filter: c.blur ? `blur(${c.blur}px)` : undefined,
    transform: `translateX(${c.dx}px) rotate(${c.rotate}deg) scale(${c.scale})`,
    opacity: c.opacity,
  }
  if (c.phase === "ignite" || c.phase === "off") {
    base.animation = `pf-${c.phase === "off" ? "off" : c.ignition} ${c.length}ms linear ${-Math.round(c.elapsed)}ms both`
    if (still) base.animationPlayState = "paused"
  }
  return base
}

function Note({ c, still }: { c: SwarmCardAt; still: boolean }) {
  return (
    <div data-block="phone-film-note" className={css.note} style={styleOf(c, still)}>
      <span className={[css.noteIcon, c.service.mark.length > 2 && css.small].filter(Boolean).join(" ")} style={{ background: c.service.color }}>
        {c.service.mark}
      </span>
      <span className={css.noteBody}>
        <span className={css.noteHead}>
          <span className={css.noteTitle}>{c.card[0]}</span>
          <span className={css.noteTime}>{c.card[3]}</span>
        </span>
        <span className={css.noteCtx}>{c.service.name} · {c.card[1]}</span>
        <span className={css.noteText}>{c.card[2]}</span>
      </span>
    </div>
  )
}

/** The swarm's own clock: it stands still while the hero is off screen or the tab is hidden (Roma 1761). */
type Clock = { now: () => number; paused: () => boolean; subscribe: (fn: () => void) => () => void }

/** One slot lives by itself: it waits out its phase and steps to the next — the flicker inside a phase is the browser's. */
function Slot({ i, first, slots, services, clock }: { i: number; first: SwarmCardAt; slots: SwarmSlot[]; services: SwarmService[]; clock: Clock }) {
  const [c, setC] = useState(first)
  const [tick, setTick] = useState(0)
  useEffect(() => clock.subscribe(() => setTick((n) => n + 1)), [clock])
  useEffect(() => {
    if (clock.paused() || !Number.isFinite(c.length)) return // calm for good (Roma 1766): nothing more to step
    // on a resume the slot asks again where it is: the moment it stood still is where it goes on
    const now = swarmAt(slots, services, clock.now())[i]
    if (now.k !== c.k || now.phase !== c.phase) { setC(now); return }
    const id = window.setTimeout(() => setC(swarmAt(slots, services, clock.now())[i]), Math.max(16, now.length - now.elapsed))
    return () => window.clearTimeout(id)
  }, [c, i, slots, services, clock, tick])
  return <Note key={`${c.k}-${c.phase}`} c={c} still={false} />
}

export function FilmSwarm({ services, slots = HERO_SLOTS, at, className }: {
  services: SwarmService[]
  slots?: SwarmSlot[]
  at?: number
  className?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const [clock, setClock] = useState<Clock | null>(null)
  const [paused, setPaused] = useState(false)
  // the hero's round button holds the swarm together with the film (Roma 1908, 1911)
  const held = useHeroHeld()
  const holding = useRef(false)
  const resync = useRef<() => void>(() => {})
  useEffect(() => { holding.current = held; resync.current() }, [held])
  useEffect(() => {
    if (at !== undefined) return
    const t0 = performance.now()
    let stoppedAt: number | null = null
    let lost = 0
    const subs = new Set<() => void>()
    const c: Clock = {
      now: () => (stoppedAt ?? performance.now()) - t0 - lost,
      paused: () => stoppedAt !== null,
      subscribe: (fn) => { subs.add(fn); return () => { subs.delete(fn) } },
    }
    let seen = true
    const sync = () => {
      const stop = !seen || document.hidden || holding.current
      if (stop && stoppedAt === null) stoppedAt = performance.now()
      if (!stop && stoppedAt !== null) { lost += performance.now() - stoppedAt; stoppedAt = null }
      setPaused(stop)
      subs.forEach((fn) => fn())
    }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync() })
    if (box.current) io.observe(box.current)
    document.addEventListener("visibilitychange", sync)
    resync.current = sync
    setClock(c)
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); resync.current = () => {} }
  }, [at])
  const start = useMemo(() => swarmAt(slots, services, at ?? 0), [slots, services, at])
  return (
    <div ref={box} data-block="phone-film-swarm" data-paused={paused || undefined} className={[css.root, css.swarm, className].filter(Boolean).join(" ")} aria-hidden>
      <style>{KEYFRAMES}</style>
      {at !== undefined || clock === null
        ? start.map((c) => <Note key={c.slot} c={c} still={at !== undefined} />)
        : start.map((c) => <Slot key={c.slot} i={c.slot} first={c} slots={slots} services={services} clock={clock} />)}
    </div>
  )
}
