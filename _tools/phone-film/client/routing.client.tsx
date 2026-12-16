"use client"
// A scene of the tool phone-film — one message, several matters (node step 980; Roma, Telegram 1817): a person types one message, a marker
// finds the words of every matter, its card falls on the table like a card of a deck, flies up and shows what became of it. The layers are
// drawn once here; routing-draw.ts moves them, types/routing.ts says where they are at a moment, so `at` is the same frame the scene plays.
import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from "react"
import { beatsOf, checkRouting, NARROW, piecesOf, WIDE, type Matter, type RoutingLayout, type RoutingScenario } from "../types/routing"
import { ChatPhone } from "./chat-phone"
import { FilmCardView } from "./film-cards"
import { drawRouting } from "./routing-draw"
import { FilmPause } from "./film-pause"
import { layersOf, roomOf, useSceneClock, useSceneLayout, useSceneScale } from "./scene-clock"
import film from "./phone-film.module.css"
import css from "./scene.module.css"

export type { Matter, RoutingScenario } from "../types/routing"

/** A matter's card as a thing on the table: its colour on the edge, the card before the phrase under the card after it, the check on it. */
function TableCard({ m, i }: { m: Matter; i: number }) {
  return (
    <div data-block="phone-film-table-card" data-p={`card${i}`} className={`${film.root} ${css.card}`} style={{ "--mark": m.color } as CSSProperties}>
      <span data-p={`shade${i}`} className={css.shade} />
      <div data-block="phone-film-table-face" className={css.face}>
        <span className={css.tab} />
        {m.was ? (
          <div data-block="phone-film-table-turn" className={css.turn}>
            <FilmCardView card={m.was} />
            <div data-block="phone-film-table-now" data-p={`now${i}`} className={css.now}><FilmCardView card={m.card} /></div>
          </div>
        ) : (
          <FilmCardView card={m.card} />
        )}
        {m.grows && (
          <span className={css.cover}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a film frame: the caller's picture as it is, no optimiser */}
            <img data-p={`grow${i}`} src={m.grows.picture} alt="" style={{ transformOrigin: `${m.grows.x * 100}% ${m.grows.y * 100}%` }} />
          </span>
        )}
      </div>
      <span data-p={`badge${i}`} className={css.badge}><Tick /></span>
    </div>
  )
}

const Tick = () => (
  <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

/** What became of a matter, beside its card: the name, the step with its notches, the green check. */
function Story({ m, i, L }: { m: Matter; i: number; L: RoutingLayout }) {
  const { x, title, stage, check } = L.text
  return (
    <div data-block="phone-film-story" style={{ "--mark": m.color } as CSSProperties}>
      <p data-p={`title${i}`} className={css.title} style={{ left: x, top: title, fontSize: L.type[0] }}>{[...m.title].map((c, j) => <span key={j}>{c === " " ? "\u00a0" : c}</span>)}</p>
      <p data-p={`stage${i}`} className={css.stage} style={{ left: x, top: stage, fontSize: L.type[1] }}>
        {m.stage}
        {m.steps ? (
          <span className={css.notches}>{Array.from({ length: m.steps[1] }, (_, j) => <i key={j}><b data-p={`notch${i}-${j}`} /></i>)}</span>
        ) : (
          <span className={css.stripes}><b data-p={`stripe${i}`} /></span>
        )}
      </p>
      <p data-p={`check${i}`} className={css.check} style={{ left: x, top: check, fontSize: L.type[2] }}>
        <span className={css.ring}>
          <i data-p={`glow${i}`} />
          <svg width="100%" height="100%" viewBox="0 0 38 38" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle data-p={`ring${i}`} cx="19" cy="19" r="16" pathLength={1} strokeDasharray={1} transform="rotate(-90 19 19)" />
            <path data-p={`tick${i}`} d="M11.5 19.6l5.2 5.2L27 14.2" pathLength={1} strokeDasharray={1} />
          </svg>
        </span>
        <span data-p={`done${i}`}>{m.done}</span>
      </p>
    </div>
  )
}

/**
 * @param scenario the phrase and its matters; a broken one draws nothing and says why on the console once
 * @param at a frozen moment in ms — a still; without it the scene plays from the beginning when it comes before the eyes, and loops
 * @param layout fixes one; without it the scene takes the narrow one in a phone's room
 */
export default function FilmRouting({ scenario, at, layout: fixed, className }: { scenario: RoutingScenario; at?: number; layout?: RoutingLayout; className?: string }) {
  const broken = useMemo(() => checkRouting(scenario), [scenario])
  const pieces = useMemo(() => (broken ? [] : piecesOf(scenario)), [scenario, broken])
  const beats = useMemo(() => (broken ? null : beatsOf(scenario)), [scenario, broken])
  const root = useRef<HTMLDivElement>(null)
  const layers = useRef<{ of: HTMLElement; get: ReturnType<typeof layersOf> } | null>(null)
  const layout = useSceneLayout(root, WIDE, NARROW, fixed)
  useEffect(() => { if (broken) console.warn(`[phone-film] ${broken}`) }, [broken])

  const draw = useCallback((t: number) => {
    const el = root.current
    if (!el || broken) return
    if (layers.current?.of !== el) layers.current = { of: el, get: layersOf(el) }
    drawRouting(el, layers.current.get, scenario, pieces, layout, t)
  }, [scenario, pieces, layout, broken])
  useSceneScale(root, layout)
  const clock = useSceneClock({ box: root, total: beats?.total ?? 1000, still: beats?.still ?? 0, at, draw })

  if (broken) return null
  return (
    <div ref={root} data-block="phone-film-routing" className={[css.scene, className].filter(Boolean).join(" ")} style={roomOf(WIDE, NARROW, layout) as CSSProperties}>
      <div data-block="phone-film-routing-box" className={css.box} style={{ width: layout.w, height: layout.h }} aria-hidden>
        <ChatPhone scenario={scenario} pieces={pieces} />
        {scenario.matters.map((m, i) => <TableCard key={m.title} m={m} i={i} />)}
        {scenario.matters.map((m, i) => <Story key={m.title} m={m} i={i} L={layout} />)}
        <svg className={css.lines} width={layout.w} height={layout.h} aria-hidden>
          {scenario.matters.map((m, i) => (
            <g key={m.title} data-p={`call${i}`} stroke={m.color} fill="none">
              <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} />
              <circle fill={m.color} stroke="none" />
            </g>
          ))}
        </svg>
        {scenario.matters.map((m, i) => {
          const c = layout.calls[i]
          const [a, b] = [Math.min(c.knee, c.end), Math.max(c.knee, c.end)]
          return (
            <p key={m.title} data-p={`label${i}`} className={css.label} style={{ left: a, width: b - a, textAlign: c.side, color: m.color }}>
              <b style={{ fontSize: layout.type[3] }}>{m.title}</b>
              <span style={{ fontSize: layout.type[4] }}>{m.topic}</span>
            </p>
          )
        })}
      </div>
      {scenario.controls && at === undefined && <FilmPause paused={clock.paused} onToggle={clock.toggle} words={scenario.controls} />}
    </div>
  )
}
