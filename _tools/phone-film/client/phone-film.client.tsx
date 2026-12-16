"use client"
// @part tool-phone-film — an animated phone that plays a scenario of a person's work with their agent in Telegram, in a loop (node step
// 980; Roma, Telegram 1707–1735). The tool knows nothing of where it stands: the scenario — steps, words, pictures — comes in. The clock
// lives here; what the screen shows at a moment is the pure stateAt (types/phone-film.ts), so `at` gives the same frame the film plays.
import { useEffect, useMemo, useState } from "react"
import { checkScenario, stateAt, timelineOf, type FilmCard as FilmCardData, type FilmScenario } from "../types/phone-film"
import { FilmCardView } from "./film-cards"
import { FilmScreen } from "./film-screen"
import css from "./phone-film.module.css"

export type { FilmCard as FilmCardData, FilmScenario, FilmStep } from "../types/phone-film"
export { FilmSwarm, type SwarmService, type SwarmSlot } from "./film-swarm.client"

const TICK_MS = 50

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

  useEffect(() => {
    if (broken) console.warn(`[phone-film] ${broken}`)
  }, [broken])

  useEffect(() => {
    if (at !== undefined || broken) return
    let start = performance.now()
    let round = loop
    let total = timelineOf(scenario, round).total
    const id = window.setInterval(() => {
      let t = performance.now() - start
      if (t >= total) {
        round += 1
        start = performance.now()
        total = timelineOf(scenario, round).total
        t = 0
      }
      setClock({ t, loop: round })
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [scenario, at, loop, broken])

  if (broken) return null
  const state = stateAt(scenario, at ?? clock.t, at !== undefined ? loop : clock.loop)
  const screen = <FilmScreen state={state} zoom={scenario.zoom} words={scenario.words} bare={!frame} />
  return (
    <div data-block="phone-film" className={[css.root, className].filter(Boolean).join(" ")} aria-hidden>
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
