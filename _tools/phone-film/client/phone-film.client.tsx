"use client"
// @part tool-phone-film — an animated phone that plays a scenario of a person's work with their agent in Telegram, in a loop (node step
// 980; Roma, Telegram 1707–1735). The tool knows nothing of where it stands: the scenario — steps, words, pictures — comes in. The clock
// lives here; what the screen shows at a moment is the pure stateAt (types/phone-film.ts), so `at` gives the same frame the film plays.
import { useEffect, useMemo, useRef, useState } from "react"
import { useHeroHeld } from "./film-pause"
import { checkScenario, stateAt, timelineOf, type FilmCard as FilmCardData, type FilmScenario } from "../types/phone-film"
import { FilmCardView } from "./film-cards"
import { FilmScreen } from "./film-screen"
import css from "./phone-film.module.css"

export type { FilmCard as FilmCardData, FilmScenario, FilmStep } from "../types/phone-film"
export { FilmSwarm, type SwarmService, type SwarmSlot } from "./film-swarm.client"
export { FilmHeroPause, FilmPause, type FilmControls } from "./film-pause"


/**
 * @param scenario the film (types/phone-film.ts); a broken one draws nothing and says why on the console once
 * @param at a frozen moment in ms of `loop` — a still; without it the film runs and loops by itself
 * @param frame false — only the screen, for a page that puts it into its own phone
 */
export default function PhoneFilm({ scenario, at, loop = 0, frame = true, className }: {
  scenario: FilmScenario
  at?: number
  loop?: number
  frame?: boolean
  className?: string
}) {
  const broken = useMemo(() => checkScenario(scenario), [scenario])
  const [clock, setClock] = useState({ t: at ?? 0, loop })
  // Roma 1908, 1911: the page's round button stops the film where it is and plays it on from there
  const held = useHeroHeld()
  const holding = useRef(false)
  useEffect(() => { holding.current = held }, [held])

  useEffect(() => {
    if (broken) console.warn(`[phone-film] ${broken}`)
  }, [broken])

  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (at !== undefined || broken) return
    // 1759/1761: a frame per screen frame (the Mini App's 0.7 s slide stays smooth), and the clock stands still while the film is off
    // screen or the tab is hidden — nothing runs where nobody looks
    let seen = true
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
    if (box.current) io.observe(box.current)
    let t = 0
    let round = loop
    let total = timelineOf(scenario, round).total
    let last = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const dt = now - last
      last = now
      if (seen && !document.hidden && !holding.current) {
        t += Math.min(dt, 1000) // a slow machine keeps real time (✗ live 980: 100 ms played the film at 0.75× at 7 frames a second)
        if (t >= total) {
          round += 1
          t = 0
          total = timelineOf(scenario, round).total
        }
        setClock({ t, loop: round })
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [scenario, at, loop, broken])

  if (broken) return null
  const state = stateAt(scenario, at ?? clock.t, at !== undefined ? loop : clock.loop)
  const screen = <FilmScreen state={state} zoom={scenario.zoom} words={scenario.words} bare={!frame} stepMs={scenario.step} />
  return (
    <div ref={box} data-block="phone-film" className={[css.root, className].filter(Boolean).join(" ")} aria-hidden>
      {frame ? (
        <div data-block="phone-film-phone" className={css.phone}>
          <span className={css.island} />
          {screen}
        </div>
      ) : (
        screen
      )}
    </div>
  )
}

/** One card alone, without the phone (Roma 1733) — in the film's look, at a phone's feed width. */
export function FilmCard({ card, pressed, className }: { card: FilmCardData; pressed?: string | null; className?: string }) {
  return (
    <div data-block="phone-film-card" className={[css.root, css.alone, className].filter(Boolean).join(" ")} aria-hidden>
      <FilmCardView card={card} pressed={pressed} />
    </div>
  )
}
