"use client"
// A file of the tool phone-film: the swarm of notification cards behind a hero (node step 980; Roma, Telegram 1690, 1700, 1703, 1707).
// The cards and their places come in; which card a slot shows at a moment is the pure swarmAt (types/swarm.ts), so `at` is a still of the
// same film. Purely decorative: aria-hidden, no pointer events, the page's words stay on top of it.
import { useEffect, useState } from "react"
import { HERO_SLOTS, swarmAt, type SwarmService, type SwarmSlot } from "../types/swarm"
import css from "./phone-film.module.css"

export type { SwarmService, SwarmSlot } from "../types/swarm"
const TICK_MS = 100

export function FilmSwarm({ services, slots = HERO_SLOTS, at, className }: {
  services: SwarmService[]
  slots?: SwarmSlot[]
  at?: number
  className?: string
}) {
  const [t, setT] = useState(at ?? 0)
  useEffect(() => {
    if (at !== undefined) return
    const start = performance.now()
    const id = window.setInterval(() => setT(performance.now() - start), TICK_MS)
    return () => window.clearInterval(id)
  }, [at])
  return (
    <div data-block="phone-film-swarm" className={[css.root, css.swarm, className].filter(Boolean).join(" ")} aria-hidden>
      {swarmAt(slots, services, at ?? t).map((c) => (
        <div
          key={c.slot}
          data-block="phone-film-note"
          className={css.note}
          style={{
            left: `${c.x}%`,
            top: `${c.y}%`,
            opacity: c.opacity,
            filter: c.blur ? `blur(${c.blur}px)` : undefined,
            transform: `translateX(${c.dx}px) rotate(${c.rotate}deg) scale(${c.scale})`,
          }}
        >
          <span className={[css.noteIcon, c.service.mark.length > 2 && css.small].filter(Boolean).join(" ")} style={{ background: c.service.color }}>
            {c.service.mark}
          </span>
          <span className={css.noteBody}>
            <span className={css.noteHead}>
              <span className={css.noteTitle}>{c.card[0]}</span>
              <span className={css.noteTime}>{c.card[3]}</span>
            </span>
            <span className={css.noteCtx} >{c.service.name} · {c.card[1]}</span>
            <span className={css.noteText}>{c.card[2]}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
