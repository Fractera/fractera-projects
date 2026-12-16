// A file of the tool phone-film: one moment of the scene «every matter has its own time» written into its layers (types/plan.ts says what
// the moment is; plan.client.tsx draws the layers once). The tape slides under a line that stands; the names stay beside the line.
import { back, clamp, mix, out, run } from "../types/motion"
import { planAt, tapeOf, type PlanLayout, type PlanScenario } from "../types/plan"
import { put, type SceneLayer } from "./scene-clock"

type Layer = (name: string) => SceneLayer
const MIDDLE = 39 // a strip's middle in its row

const widths = new WeakMap<Element, number>()
/** A name's width, measured once its font has come — never again in a frame. */
function widthOf(el: HTMLElement): number {
  const known = widths.get(el)
  if (known) return known
  const width = el.offsetWidth
  if (document.fonts.status === "loaded") widths.set(el, width)
  return width
}

/** A day's name stands over its first hour, waits at the line while its day goes by, and is pushed out by the next one. */
function drawDays(layer: Layer, s: PlanScenario, L: PlanLayout, tape: number) {
  s.days.forEach((_, d) => {
    const el = layer(`day${d}`)
    if (!el) return
    const at = (day: number) => tapeOf(s, L, [day, s.hours[0]]) - tape + L.line + 9
    const wait = L.line + 13
    const x = Math.min(Math.max(at(d), wait), at(d + 1) - widthOf(el) - 14)
    put(el, `translateX(${x}px)`, clamp(1 - (wait - x) / 46))
  })
}

export function drawPlan(layer: Layer, s: PlanScenario, L: PlanLayout, t: number) {
  const st = planAt(s, t, L)
  const slide = `translateX(${L.line - st.tape}px)`
  const onScreen = (x: number) => x - st.tape + L.line
  const done = (el: SceneLayer, pop: number) => {
    if (!el) return
    const passed = onScreen(Number(el.dataset.x)) < L.line - 4 ? "1" : "0"
    if (el.dataset.done !== passed) el.dataset.done = passed
    put(el, `scale(${Math.max(0, pop)})`)
  }
  put(layer("box"), null, st.open)
  for (const name of ["tape0", "tape1", "tape-fresh"]) put(layer(name), slide)
  drawDays(layer, s, L, st.tape)
  for (let d = -1; d < s.days.length; d++) {
    for (let h = s.hours[0] + 1; h < s.hours[1]; h++) {
      const el = layer(`hour${d}-${h}`)
      if (el) put(el, null, 0.85 * clamp((Math.abs(onScreen(Number(el.dataset.x)) - L.line) - 19) / 7))
    }
  }

  // the line and its clock
  put(layer("line"), `scaleY(${st.line})`)
  const clock = layer("clock")
  const [, hour] = st.time
  const text = `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.floor((hour % 1) * 60)).padStart(2, "0")}`
  if (clock && clock.textContent !== text) clock.textContent = text

  // the canvas: it flies down, then goes one row lower
  const top = L.canvas.pad + st.scroll + st.shift
  put(layer("rows"), `translateY(${top}px)`)
  s.lanes.forEach((l, i) => {
    const v = st.lanes[i]
    const lane = layer(`lane${i}`)
    put(lane, null, v.o)
    put(layer(`tape-${i}`), slide)
    v.dots.forEach((p, j) => done(layer(`dot${i}-${j}`), p))
    const name = layer(`name${i}`)
    // a matter whose strip has gone by the line is over: its name goes quiet
    const over = clamp((st.tape - tapeOf(s, L, l.to)) / 26)
    if (!l.hero) { put(name, null, 1 - over * 0.62); return }
    if (lane) lane.style.zIndex = v.big > 0.02 ? "5" : ""
    put(name, `scale(${1 + (L.flash - 1) * v.big})`)
    if (name) name.style.textShadow = v.big > 0.02 ? `0 0 ${Math.round(16 * v.big)}px ${l.color}` : ""
    put(layer(`light${i}`), null, v.light * 0.75)
    put(layer(`since${i}`), `translateX(${mix(-10, 0, v.since)}px)`, v.since)
  })

  // the new matter: its kept place, then its strip through the night
  put(layer("hold"), null, st.holder.o)
  for (const k of [0, 1]) put(layer(`shine${k}`), `translateX(${mix(-110, 260, st.holder.shine)}%)`)
  const strip = layer("fresh")
  if (strip) strip.style.clipPath = st.fresh.grow >= 1 ? "none" : `inset(0 ${(1 - st.fresh.grow) * 100}% 0 0 round 15px)`
  put(layer("freshName"), `translateX(${mix(-12, 0, st.fresh.name)}px)`, st.fresh.name)
  st.fresh.dots.forEach((p, j) => done(layer(`new${j}`), p))
  put(layer("ring"), `scale(${mix(0.8, 1.25, st.fresh.hit)})`, Math.max(st.fresh.hit, st.fresh.lit * 0.7) * (1 - st.gone))

  // the callouts: a dot of the tape, a line to a shelf, the task's words on it
  const heroes = s.lanes.flatMap((l, i) => (l.hero ? [{ row: i, x: tapeOf(s, L, l.dots[l.hero.dot]), p: st.calls }] : []))
  const all = [...heroes, ...s.fresh.dots.map((d) => ({ row: -1, x: tapeOf(s, L, d.at), p: st.fresh.calls }))]
  all.forEach((c, k) => {
    const p = c.p[k < heroes.length ? k : k - heroes.length]
    const { dx, dy, length, under } = L.calls[k] ?? L.calls[0]
    const g = layer(`call${k}`)
    const label = layer(`label${k}`)
    if (g) g.style.opacity = p > 0 ? "1" : "0"
    put(label, `translateY(${mix(7, 0, out(run(p, 0.62, 0.38)))}px)`, run(p, 0.62, 0.34))
    if (p <= 0 || !g || !label) return
    const ax = onScreen(c.x)
    const ay = L.canvas.y + top + c.row * L.row + MIDDLE
    const [line, dot] = [g.children[0] as SVGPathElement, g.children[1] as SVGCircleElement]
    line.setAttribute("d", under ? `M${ax} ${ay} V${ay + dy} H${ax + dx} H${ax + dx + length}` : `M${ax} ${ay} L${ax + dx} ${ay + dy} H${ax + dx + length}`)
    line.style.strokeDashoffset = String(1 - out(run(p, 0.14, 0.52)))
    dot.setAttribute("cx", String(ax))
    dot.setAttribute("cy", String(ay))
    dot.setAttribute("r", String(5 * back(run(p, 0, 0.24))))
    label.style.left = `${Math.min(ax + dx, ax + dx + length)}px`
    label.style.top = `${ay + dy}px`
  })

  // the hour has come: a spark runs down the line and the agent's words fall out of it
  const from = L.canvas.y + top - L.row + MIDDLE
  put(layer("spark"), `translate(${L.line}px, ${mix(from, L.message.y, st.spark)}px)`, st.spark > 0 && st.spark < 1 ? 1 : 0)
  put(layer("message"), `translateY(${mix(-36, 0, st.message)}px) scale(${mix(0.9, 1, st.message)})`, clamp(st.message * 1.6))
}
