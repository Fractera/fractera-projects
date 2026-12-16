"use client"
// A scene of the tool phone-film — every matter has its own time (node step 980; Roma, Telegram 1836, 1840): a scale of days and hours over
// a canvas of matters, a line «now» that stands still while the tape slides under it. The layers are drawn once here and moved straight in
// the DOM by plan-draw.ts; types/plan.ts says where they are at a moment, so `at` is the same frame the scene plays.
import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from "react"
import { checkPlan, planBeats, PLAN_NARROW, PLAN_WIDE, tapeOf, type At, type PlanLayout, type PlanScenario } from "../types/plan"
import { FilmCardView } from "./film-cards"
import { drawPlan } from "./plan-draw"
import { FilmPause } from "./film-pause"
import { layersOf, roomOf, useSceneClock, useSceneLayout, useSceneScale } from "./scene-clock"
import film from "./phone-film.module.css"
import scene from "./scene.module.css"
import css from "./plan.module.css"

export type { PlanScenario } from "../types/plan"

const own = (color: string) => ({ "--mark": color }) as CSSProperties
const Tick = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4.5 12.5l5 5L19.5 7" />
  </svg>
)

/** The days a tape of this scenario can show: from the first strip's start to the last one's end, no further than it runs. */
const daysOf = (s: PlanScenario) => Array.from({ length: s.days.length + 1 }, (_, d) => d - 1)

/** The scale: the days' names stand at their place and wait at the line, hours by their figures, a tick every half an hour. */
function Scale({ s, L }: { s: PlanScenario; L: PlanLayout }) {
  const [a, b] = s.hours
  const half = L.hour > 24 ? 0.5 : 1
  const steps = Array.from({ length: Math.round((b - a) / half) + 1 }, (_, i) => a + i * half)
  return (
    <div data-block="phone-film-plan-scale" className={css.glass} style={{ top: L.scale.y, height: L.scale.h }}>
      <div data-block="phone-film-plan-scale-mask" className={css.mask}>
        <div data-block="phone-film-plan-scale-tape" data-p="tape0" className={css.tape}>
          {daysOf(s).map((d) => (
            <span key={d}>
              <i className={css.night} style={{ left: tapeOf(s, L, [d, b]), width: L.night }}>🌙</i>
              {steps.map((h) => <i key={h} className={css.tick} style={{ left: tapeOf(s, L, [d, h]), height: Number.isInteger(h) ? 10 : 5 }} />)}
              {steps.filter((h) => h % L.every === 0 && h > a && h < b).map((h) => <span key={h} data-p={`hour${d}-${h}`} data-x={tapeOf(s, L, [d, h])} className={css.hour} style={{ left: tapeOf(s, L, [d, h]) }}>{s.twelve ? `${((h + 11) % 12) + 1} ${h < 12 ? "am" : "pm"}` : `${h}:00`}</span>)}
            </span>
          ))}
        </div>
        {s.days.map((name, d) => <span key={name} data-p={`day${d}`} className={css.day}>{name}</span>)}
      </div>
    </div>
  )
}

/** A strip between two moments, whole even when it begins long ago or ends far ahead. */
function Strip({ s, L, from, to, name, calm, children }: { s: PlanScenario; L: PlanLayout; from: At; to: At; name: string; calm?: boolean; children?: React.ReactNode }) {
  const x = tapeOf(s, L, from)
  return <i data-p={name} className={[css.strip, calm && css.calm].filter(Boolean).join(" ")} style={{ left: x, width: tapeOf(s, L, to) - x }}>{children}</i>
}

function Canvas({ s, L }: { s: PlanScenario; L: PlanLayout }) {
  const x = L.line + 13
  return (
    <div data-block="phone-film-plan-canvas" className={css.glass} style={{ top: L.canvas.y, bottom: 0 }}>
      <div data-block="phone-film-plan-canvas-mask" className={css.mask}>
        <div data-block="phone-film-plan-nights" data-p="tape1" className={css.tape}>
          {daysOf(s).map((d) => <i key={d} className={css.night} style={{ left: tapeOf(s, L, [d, s.hours[1]]), width: L.night }} />)}
        </div>
        <div data-block="phone-film-plan-rows" data-p="rows" className={css.rows}>
          {s.lanes.map((l, i) => (
            <div key={l.name} data-block="phone-film-plan-lane" data-p={`lane${i}`} className={css.lane} style={{ top: i * L.row, height: L.row, ...own(l.color) }}>
              <div data-block="phone-film-plan-lane-tape" data-p={`tape-${i}`} className={css.tape}>
                <Strip s={s} L={L} from={l.from} to={l.to} name={`strip${i}`} calm={!l.hero}>{l.hero && <span data-p={`light${i}`} className={css.light} />}</Strip>
                {l.dots.map((d, j) => <i key={j} data-p={`dot${i}-${j}`} data-x={tapeOf(s, L, d)} className={l.hero ? css.dot : `${css.dot} ${css.small}`} style={{ left: tapeOf(s, L, d) }}>{l.hero && <Tick />}</i>)}
              </div>
              {l.hero && <span data-p={`since${i}`} className={css.since} style={{ left: x }}>{l.hero.since}</span>}
              <b data-p={`name${i}`} className={l.hero ? `${css.name} ${css.own}` : css.name} style={{ left: x }}>{l.name}</b>
            </div>
          ))}
          {/* the new matter waits one row above the list */}
          <div data-block="phone-film-plan-fresh" className={css.lane} style={{ top: -L.row, height: L.row, ...own(s.fresh.color) }}>
            <div data-block="phone-film-plan-hold" data-p="hold" className={css.hold}>
              <i style={{ left: x, top: 5, width: 128, height: 11, borderRadius: 6 }}><b data-p="shine0" /></i>
              <i style={{ left: x, top: 24, right: 46, height: 30, borderRadius: 15 }}><b data-p="shine1" /></i>
            </div>
            <div data-block="phone-film-plan-fresh-tape" data-p="tape-fresh" className={css.tape}>
              <i data-p="fresh" className={css.strip} style={{ left: tapeOf(s, L, s.fresh.dots[0].at) - 15, width: tapeOf(s, L, s.fresh.dots[1].at) - tapeOf(s, L, s.fresh.dots[0].at) + 30 }} />
              {s.fresh.dots.map((d, j) => (
                <span key={j}>
                  {j === 1 && <i data-p="ring" className={css.ring} style={{ left: tapeOf(s, L, d.at) }} />}
                  <i data-p={`new${j}`} data-x={tapeOf(s, L, d.at)} className={css.dot} style={{ left: tapeOf(s, L, d.at) }}><Tick /></i>
                </span>
              ))}
            </div>
            <b data-p="freshName" className={`${css.name} ${css.own}`} style={{ left: x }}>{s.fresh.name}</b>
          </div>
        </div>
        <span className={css.past} style={{ width: L.line }} />
      </div>
    </div>
  )
}

/**
 * @param at a frozen moment in ms — a still; without it the scene plays from the beginning when it comes before the eyes, and loops
 * @param layout fixes one; without it the scene takes the narrow one in a phone's room
 */
export default function FilmPlan({ scenario: s, at, layout: fixed, className }: { scenario: PlanScenario; at?: number; layout?: PlanLayout; className?: string }) {
  const broken = useMemo(() => checkPlan(s), [s])
  const beats = useMemo(() => (broken ? null : planBeats(s)), [s, broken])
  const root = useRef<HTMLDivElement>(null)
  const layers = useRef<{ of: HTMLElement; get: ReturnType<typeof layersOf> } | null>(null)
  const L = useSceneLayout(root, PLAN_WIDE, PLAN_NARROW, fixed)
  useEffect(() => { if (broken) console.warn(`[phone-film] ${broken}`) }, [broken])

  const draw = useCallback((t: number) => {
    const el = root.current
    if (!el || broken) return
    if (layers.current?.of !== el) layers.current = { of: el, get: layersOf(el) }
    drawPlan(layers.current.get, s, L, t)
  }, [s, L, broken])
  useSceneScale(root, L)
  const clock = useSceneClock({ box: root, total: beats?.total ?? 1000, still: beats?.still ?? 0, at, draw })

  if (broken || !beats) return null
  const calls = [...beats.heroes.map((i) => ({ color: s.lanes[i].color, title: s.lanes[i].hero?.title, sub: s.lanes[i].hero?.sub })), ...s.fresh.dots.map((d) => ({ color: s.fresh.color, title: d.title, sub: d.sub }))]
  return (
    <div ref={root} data-block="phone-film-plan" className={[scene.scene, className].filter(Boolean).join(" ")} style={roomOf(PLAN_WIDE, PLAN_NARROW, L) as CSSProperties}>
      <div data-block="phone-film-plan-box" data-p="box" className={scene.box} style={{ width: L.w, height: L.h }} aria-hidden>
        <Scale s={s} L={L} />
        <Canvas s={s} L={L} />
        <i data-p="line" className={css.line} style={{ left: L.line, top: 22, height: L.h - 22 }} />
        <b data-p="clock" className={css.clock} style={{ left: L.line }} />
        <svg className={scene.lines} width={L.w} height={L.h} aria-hidden>
          {calls.map((c, k) => (
            <g key={k} data-p={`call${k}`} stroke={c.color} fill="none">
              <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} />
              <circle fill={c.color} stroke="none" />
            </g>
          ))}
        </svg>
        {calls.map((c, k) => (
          <p key={k} data-p={`label${k}`} data-under={L.calls[k]?.under ? "1" : undefined} className={css.call} style={{ ...own(c.color), width: Math.abs(L.calls[k]?.length ?? 0), textAlign: (L.calls[k]?.length ?? 0) < 0 ? "right" : "left" }}>
            <b style={{ fontSize: L.type[0] }}>{c.title}</b>
            <span style={{ fontSize: L.type[1] }}>{c.sub}</span>
          </p>
        ))}
        <i data-p="spark" className={css.spark} style={own(s.fresh.color)} />
        <div data-block="phone-film-plan-message" data-p="message" className={`${film.root} ${css.message}`} style={{ left: L.message.x, top: L.message.y, width: L.message.w, ...own(s.fresh.color) }}>
          <div data-block="phone-film-plan-message-card"><FilmCardView card={s.message} /></div>
        </div>
      </div>
      {s.controls && at === undefined && <FilmPause paused={clock.paused} onToggle={clock.toggle} words={s.controls} />}
    </div>
  )
}
