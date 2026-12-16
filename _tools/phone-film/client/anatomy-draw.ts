// A file of the tool phone-film: one moment of the scene «what a matter is made of» written into its layers (types/anatomy.ts says what
// the moment is; anatomy.client.tsx draws the layers once). Only transforms and opacities; the callouts follow the parted layers. The card
// turns in depth inside its own flat frame; the tablet, the sheet and the phone lean flat, so in Safari nothing cuts through another and
// the backdrop stays behind them (Roma 1896, 1898).
import { back, clamp, mix, out, run } from "../types/motion"
import { anatomyAt, LAYERS, type AnatomyLayout, type AnatomyScenario, type Pose } from "../types/anatomy"
import { put, type SceneLayer } from "./scene-clock"

type Layer = (name: string) => SceneLayer
// the page on the tablet (anatomy.module.css): what stands before its first group, a group, the window it is read through
const FIRST = 106
const GROUP = 356
const WINDOW = 466
const LENS = "perspective(1250px)"
const FAINT = 0.17 // the backdrop is seen through
const turned = (p: Pose, k = 1) => `rotateX(${p.rx * k}deg) rotateY(${p.ry * k}deg) rotateZ(${p.rz}deg)`
/** the same turn, flat: a turn about the axis away from us becomes a slant, a tilt back becomes a squeeze */
const leaned = (rz: number, ry: number, rx: number) => `rotate(${rz}deg) skewY(${ry * 0.2}deg) scaleY(${1 - rx / 400})`
const stand = (p: Pose, dy: number, size: number) => `translate(${p.x}px, ${p.y + dy}px) scale(${p.s * size})`

export function drawAnatomy(root: HTMLElement, layer: Layer, s: AnatomyScenario, L: AnatomyLayout, t: number) {
  const st = anatomyAt(s, t, L)
  const stay = 1 - st.gone
  const box = root.firstElementChild as HTMLElement
  put(layer("backdrop"), `translateY(${mix(26, 0, st.rise)}px) scale(${mix(1.05, 1, st.rise)})`, FAINT * st.rise * stay)

  // the card and its layers
  put(layer("card"), stand(st.pose, (1 - st.rise) * 70, mix(0.92, 1, st.rise)), st.rise * stay)
  put(layer("turn"), `${LENS} ${turned(st.pose)}`)
  const open = Math.max(...st.layers.map((l) => l.e))
  put(layer("base"), null, 1 - open * 0.3)
  st.layers.forEach((l, k) => {
    put(layer(`layer${k}`), `translate3d(0, ${l.along}px, ${l.out}px)`)
    put(layer(`plate${k}`), null, clamp(l.e * 1.3))
  })
  st.keys.forEach((k, j) => {
    put(layer(`lit${j}`), null, k.lit)
    put(layer(`key${j}`), `scale(${1 - 0.07 * k.dip})`)
  })

  // the names: a line from the layer's edge to its shelf
  const frame = box.getBoundingClientRect()
  const size = frame.width / L.w || 1
  LAYERS.forEach((_, k) => {
    const p = st.calls[k]
    const g = layer(`call${k}`)
    put(layer(`name${k}`), `translateY(${mix(7, 0, out(run(p, 0.6, 0.4)))}px)`, run(p, 0.6, 0.34))
    if (g) g.style.opacity = p > 0 ? "1" : "0"
    if (p <= 0 || !g) return
    const at = layer(`pin${k}`)?.getBoundingClientRect()
    if (!at) return
    const [x, y] = [(at.left - frame.left) / size, (at.top - frame.top) / size]
    const shelf = L.calls.top + k * L.calls.step
    const [line, dot] = [g.children[0] as SVGPathElement, g.children[1] as SVGCircleElement]
    line.setAttribute("d", `M${x} ${y} L${L.calls.knee} ${shelf} H${L.calls.end}`)
    line.style.strokeDashoffset = String(1 - out(run(p, 0.14, 0.52)))
    dot.setAttribute("cx", String(x))
    dot.setAttribute("cy", String(y))
    dot.setAttribute("r", String(4.2 * back(run(p, 0, 0.24))))
  })

  // the artifacts: the pressed button opens the page on the tablet
  const T = L.tablet
  put(layer("tablet"), `${stand(T, (1 - st.tablet.p) * 120, mix(0.86, 1, st.tablet.p))} ${leaned(T.rz, T.ry, T.rx)}`, st.tablet.o * stay)
  // it scrolls group by group and, like any page, stops at its own end
  const stop = (i: number) => (i ? Math.min(FIRST + i * GROUP - 4, FIRST + st.groups.length * GROUP + 10 - WINDOW) : 0)
  const at = Math.min(Math.floor(st.view), st.groups.length - 1)
  put(layer("page"), `translateY(${-mix(stop(at), stop(Math.min(at + 1, st.groups.length - 1)), st.view - at)}px)`)
  st.groups.forEach((b, i) => {
    put(layer(`frame${i}`), null, b.lit)
    put(layer(`disc${i}`), `scale(${Math.max(0, b.check)})`)
    b.fill.forEach((f, j) => put(layer(`fill${i}-${j}`), `scaleX(${f})`))
  })

  // the printed sheet falls from above and lies down on the tablet with a little swing, on top of it in every browser
  const air = 1 - st.paper.p
  const P = L.paper
  put(layer("paper"), `${stand({ ...P, rz: 0 }, -air * 560, mix(1.22, 1, st.paper.p))} ${leaned(mix(15, P.rz, st.paper.p) + st.paper.settle * 1.6, mix(-26, P.ry, st.paper.p), mix(190, P.rx, st.paper.p) + st.paper.settle * 7)}`, st.paper.o * stay)

  // the matter's own chat
  const F = L.phone
  put(layer("phone"), `${stand(F, (1 - st.phone.p) * 380, 1)} ${leaned(F.rz, F.ry, F.rx)}`, st.phone.o * stay)
  st.chat.forEach((p, j) => put(layer(`say${j}`), `translateY(${(1 - p) * 16}px) scale(${mix(0.94, 1, p)})`, p))
}
