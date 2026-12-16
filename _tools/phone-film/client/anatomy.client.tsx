"use client"
// A scene of the tool phone-film — what a matter is made of (node step 980; Roma, Telegram 1854, 1856): the matter's card turns and opens
// into its layers, each gets its name; one button opens its artifact on a tablet and prints it, the other its own chat, where its part of
// a mixed message lands. types/anatomy.ts says where everything is at a moment, anatomy-draw.ts moves it, so `at` is the frame it plays.
import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from "react"
import { ANATOMY_NARROW, ANATOMY_WIDE, anatomyBeats, checkAnatomy, LAYERS, type AnatomyLayout, type AnatomyScenario } from "../types/anatomy"
import { drawAnatomy } from "./anatomy-draw"
import { Common, LayeredCard, Paper, ProjectPhone, Tablet } from "./anatomy-parts"
import { layersOf, roomOf, useSceneClock, useSceneLayout, useSceneScale } from "./scene-clock"
import scene from "./scene.module.css"
import css from "./anatomy.module.css"

export type { AnatomyScenario } from "../types/anatomy"

/**
 * @param at a frozen moment in ms — a still; without it the scene plays from the beginning when it comes before the eyes, and loops
 * @param layout fixes one; without it the scene takes the narrow one in a phone's room
 */
export default function FilmAnatomy({ scenario: s, at, layout: fixed, className }: { scenario: AnatomyScenario; at?: number; layout?: AnatomyLayout; className?: string }) {
  const broken = useMemo(() => checkAnatomy(s), [s])
  const beats = useMemo(() => (broken ? null : anatomyBeats(s)), [s, broken])
  const root = useRef<HTMLDivElement>(null)
  const layers = useRef<{ of: HTMLElement; get: ReturnType<typeof layersOf> } | null>(null)
  const L = useSceneLayout(root, ANATOMY_WIDE, ANATOMY_NARROW, fixed)
  useEffect(() => { if (broken) console.warn(`[phone-film] ${broken}`) }, [broken])

  const draw = useCallback((t: number) => {
    const el = root.current
    if (!el || broken) return
    if (layers.current?.of !== el) layers.current = { of: el, get: layersOf(el) }
    drawAnatomy(el, layers.current.get, s, L, t)
  }, [s, L, broken])
  useSceneScale(root, L)
  useSceneClock({ box: root, total: beats?.total ?? 1000, still: beats?.still ?? 0, at, draw })

  if (broken) return null
  return (
    <div ref={root} data-block="phone-film-anatomy" className={[scene.scene, className].filter(Boolean).join(" ")} style={roomOf(ANATOMY_WIDE, ANATOMY_NARROW, L) as CSSProperties} aria-hidden>
      <div data-block="phone-film-anatomy-box" className={scene.box} style={{ width: L.w, height: L.h }}>
        {s.backdrop && (
          // eslint-disable-next-line @next/next/no-img-element -- a film frame: the caller's picture as it is, no optimiser
          <img data-p="backdrop" className={css.backdrop} src={s.backdrop} alt="" />
        )}
        <Tablet s={s} />
        {[0, 1, 2].map((j) => <span key={j} data-p={`leaf${j}`} className={css.leaf}>{[70, 92, 84, 60, 88, 40].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</span>)}
        <LayeredCard s={s} />
        <Paper s={s} />
        <ProjectPhone s={s} />
        <Common s={s} />
        <svg className={scene.lines} width={L.w} height={L.h} aria-hidden>
          {LAYERS.map((_, k) => (
            <g key={k} data-p={`call${k}`} stroke="var(--scene-gold)" fill="none">
              <path strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} />
              <circle fill="var(--scene-gold)" stroke="none" />
            </g>
          ))}
        </svg>
        {s.parts.map((p, k) => (
          <p key={p.title} data-p={`name${k}`} className={css.name} style={{ left: L.calls.knee + 4, width: L.calls.end - L.calls.knee - 4, top: L.calls.top + k * L.calls.step }}>
            <b style={{ fontSize: L.calls.type[0] }}>{p.title}</b>
            <span style={{ fontSize: L.calls.type[1] }}>{p.sub}</span>
          </p>
        ))}
      </div>
    </div>
  )
}
