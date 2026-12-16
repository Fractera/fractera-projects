"use client"
// A scene of the tool phone-film — a model for every matter (node step 980; Roma, Telegram 1822): the matters stand at the top, go down a
// track one by one, the points turn each to its own way, it opens into its card over the one before it, and the models light up under the
// cards like the hero's neon, the stronger the brighter. types/fork.ts says what a moment is; here its layers are drawn once and moved.
import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from "react"
import { FORK_NARROW, FORK_WIDE, forkAt, forkBeats, wayOf, type ForkLayout } from "../types/fork"
import { mix } from "../types/motion"
import { checkRouting, type Matter, type RoutingScenario } from "../types/routing"
import { FilmCardView } from "./film-cards"
import { FilmPause } from "./film-pause"
import { layersOf, roomOf, useSceneClock, useSceneLayout, useSceneScale } from "./scene-clock"
import film from "./phone-film.module.css"
import css from "./scene.module.css"

const SIZES = [0, 21, 23, 25, 28, 32] // the stronger the model, the bigger its name
const withModel = (m: Matter, line: string) => (m.card.kind === "matter" ? { ...m.card, model: line } : m.card)

function ForkCard({ m, i, L }: { m: Matter; i: number; L: ForkLayout }) {
  return (
    <div data-block="phone-film-fork-card" data-p={`card${i}`} className={`${film.root} ${css.pill}`} style={{ width: L.card, zIndex: 3 + i, "--mark": m.color } as CSSProperties}>
      <span data-p={`shade${i}`} className={css.shade} />
      <div data-block="phone-film-fork-face" data-p={`face${i}`} className={css.unroll}>
        <div data-block="phone-film-table-face" className={css.face}>
          <span className={css.tab} />
          <div data-block="phone-film-table-turn" className={css.turn}>
            <FilmCardView card={withModel(m, "\u00a0")} />
            <div data-block="phone-film-table-now" data-p={`now${i}`} className={css.now}><FilmCardView card={withModel(m, m.model?.line ?? "\u00a0")} /></div>
          </div>
          {m.grows && (
            <span className={css.cover}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a film frame: the caller's picture as it is, no optimiser */}
              <img src={m.grows.picture} alt="" />
            </span>
          )}
        </div>
        <span data-p={`veil${i}`} className={css.veil} />
        <b data-p={`name${i}`} className={css.name}>{m.title}</b>
      </div>
    </div>
  )
}

/**
 * @param scenario the same scenario as the routing scene; its matters carry their `model`
 * @param at a frozen moment in ms — a still; without it the scene plays from the beginning when it comes before the eyes, and loops
 * @param layout fixes one; without it the scene takes the narrow one in a phone's room
 */
export default function FilmFork({ scenario, at, layout: fixed, className }: { scenario: RoutingScenario; at?: number; layout?: ForkLayout; className?: string }) {
  const broken = useMemo(() => checkRouting(scenario) ?? (scenario.matters.every((m) => m.model) ? null : "the fork needs a model for every matter"), [scenario])
  const beats = useMemo(() => (broken ? null : forkBeats(scenario)), [scenario, broken])
  const root = useRef<HTMLDivElement>(null)
  const layers = useRef<{ of: HTMLElement; get: ReturnType<typeof layersOf> } | null>(null)
  const L = useSceneLayout(root, FORK_WIDE, FORK_NARROW, fixed)
  useEffect(() => { if (broken) console.warn(`[phone-film] ${broken}`) }, [broken])

  const draw = useCallback((t: number) => {
    const el = root.current
    if (!el || broken) return
    if (layers.current?.of !== el) layers.current = { of: el, get: layersOf(el) }
    const at = layers.current.get
    const st = forkAt(scenario, t, L)
    const style = (name: string, s: Partial<CSSStyleDeclaration>) => { const e = at(name); if (e) Object.assign(e.style, s) }
    style("lever", { transform: `rotate(${st.lever}deg)`, opacity: String(Math.max(0, st.track * 2 - 1) * (1 - st.trackOff)) })
    style("start", { opacity: String(Math.min(1, st.track * 4) * (1 - st.trackOff)) })
    scenario.matters.forEach((m, i) => {
      const c = st.cards[i]
      const q = 1 - c.open
      const n = st.names[i]
      const power = m.model?.power ?? 1
      style(`bed${i}`, { strokeDashoffset: String(1 - st.track), opacity: String((st.track > 0 ? 1 : 0) * (1 - st.trackOff)) })
      style(`rail${i}`, { strokeDashoffset: String(1 - st.track), opacity: String((st.track > 0 ? 0.75 : 0) * (1 - st.trackOff)) })
      style(`way${i}`, { strokeDashoffset: String(1 - st.ways[i]), opacity: String((st.ways[i] > 0 ? 1 : 0) * (1 - st.trackOff)) })
      style(`card${i}`, { transform: `translate(${c.x - L.card / 2}px, ${c.y - L.pill.h / 2}px) scale(${mix(st.pills[i].s, 1, c.open)})`, transformOrigin: `50% ${L.pill.h / 2}px`, opacity: String(c.o) })
      const side = `calc((100% - ${L.pill.w}px) * ${0.5 * q})`
      style(`face${i}`, { clipPath: c.open >= 1 ? "none" : `inset(0 ${side} calc((100% - ${L.pill.h}px) * ${q}) ${side} round ${mix(22, 19, q)}px)` })
      style(`shade${i}`, { opacity: String(0.6 * Math.max(0, c.open * 2 - 1)) })
      style(`veil${i}`, { opacity: String(c.veil) })
      style(`name${i}`, { opacity: String(c.veil) })
      style(`now${i}`, { opacity: String(n.line) })
      style(`model${i}`, { opacity: String(n.o), textShadow: `0 0 ${8 + power * 5}px color-mix(in srgb, ${m.color} ${Math.round(18 + power * 14)}%, transparent), 0 0 ${power * 14}px color-mix(in srgb, ${m.color} ${power * 11}%, transparent)` })
      for (let j = 0; j < 5; j++) style(`bar${i}-${j}`, { transform: `scaleX(${Math.min(1, Math.max(0, n.bars - j))})` })
    })
  }, [scenario, L, broken])
  useSceneScale(root, L)
  const clock = useSceneClock({ box: root, total: beats?.total ?? 1000, still: beats?.still ?? 0, at, draw })

  if (broken) return null
  return (
    <div ref={root} data-block="phone-film-fork" className={[css.scene, className].filter(Boolean).join(" ")} style={roomOf(FORK_WIDE, FORK_NARROW, L) as CSSProperties}>
      <div data-block="phone-film-fork-box" className={css.box} style={{ width: L.w, height: L.h }} aria-hidden>
        <svg className={css.track} width={L.w} height={L.h} fill="none" strokeLinecap="round" aria-hidden>
          {/* the track: a wide faint bed, a thin gold line, and the light a matter leaves behind */}
          {scenario.matters.map((m, i) => <path key={m.title} data-p={`bed${i}`} d={wayOf(L, i)} stroke="rgba(255, 255, 255, 0.1)" strokeWidth="13" pathLength={1} strokeDasharray={1} />)}
          {scenario.matters.map((m, i) => <path key={m.title} data-p={`rail${i}`} d={wayOf(L, i)} stroke="var(--scene-gold)" strokeWidth="1.8" pathLength={1} strokeDasharray={1} />)}
          {scenario.matters.map((m, i) => <path key={m.title} data-p={`way${i}`} d={wayOf(L, i)} stroke={m.color} strokeWidth="5" pathLength={1} strokeDasharray={1} />)}
          <circle data-p="start" cx={L.start.x} cy={L.start.y} r="6" stroke="var(--scene-gold)" strokeWidth="2.4" fill="#120f38" />
          <g transform={`translate(${L.start.x} ${L.points})`}>
            <g data-p="lever">
              <path d="M0 0V27" stroke="#fff" strokeWidth="6" />
              <circle r="8" fill="#fff" />
              <circle r="3" fill="#120f38" />
            </g>
          </g>
        </svg>
        {scenario.matters.map((m, i) => <ForkCard key={m.title} m={m} i={i} L={L} />)}
        {scenario.matters.map((m, i) => (
          <p key={m.title} data-p={`model${i}`} className={css.model} style={{ left: L.names.x[i], top: L.names.y, "--mark": m.color } as CSSProperties}>
            <b style={{ fontSize: SIZES[m.model?.power ?? 1] }}>{m.model?.name}</b>
            <span>{m.model?.effort}</span>
            <span className={css.bars}>{[0, 1, 2, 3, 4].map((j) => <i key={j}><u data-p={`bar${i}-${j}`} /></i>)}</span>
          </p>
        ))}
      </div>
      {scenario.controls && at === undefined && <FilmPause paused={clock.paused} onToggle={clock.toggle} words={scenario.controls} />}
    </div>
  )
}
