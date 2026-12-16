// A file of the tool phone-film: one moment of the scene «what a matter is made of» written into its layers (types/anatomy.ts says what
// the moment is; anatomy.client.tsx draws the layers once). Only transforms and opacities; the callouts follow the parted layers.
import { back, clamp, mix, out, run, wave } from "../types/motion"
import { anatomyAt, CARD, LAYERS, PHONE, type AnatomyLayout, type AnatomyScenario, type Pose } from "../types/anatomy"
import { put, type SceneLayer } from "./scene-clock"

type Layer = (name: string) => SceneLayer
// the page on the tablet (anatomy.module.css): what stands before its first group, a group, the window it is read through
const FIRST = 106
const GROUP = 356
const WINDOW = 466
const LENS = "perspective(1250px)"
const FAINT = 0.17 // the backdrop is seen through
const turned = (p: Pose, k = 1) => `rotateX(${p.rx * k}deg) rotateY(${p.ry * k}deg) rotateZ(${p.rz}deg)`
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

  // the artifacts: sheets fly out of the pressed button and become the page on the tablet
  const from = { x: st.pose.x + (LAYERS[7].x + LAYERS[7].w / 2 - CARD.w / 2) * st.pose.s, y: st.pose.y + (LAYERS[7].y + 16 - CARD.h / 2) * st.pose.s }
  st.sheets.forEach((v, j) => {
    const to = { x: L.tablet.x + (j - 1) * 74 * L.tablet.s, y: L.tablet.y - 30 + Math.abs(j - 1) * 16 }
    put(layer(`leaf${j}`), `translate(${mix(from.x, to.x, v.p)}px, ${mix(from.y, to.y, v.p) - wave(v.p) * 46}px) rotate(${mix(-30, (j - 1) * 13, v.p)}deg) scale(${mix(0.12, L.tablet.s, v.p)})`, v.o * stay)
  })
  put(layer("tablet"), `${stand(L.tablet, (1 - st.tablet.p) * 120, mix(0.86, 1, st.tablet.p))} ${LENS} ${turned(L.tablet)}`, st.tablet.o * stay)
  // it scrolls group by group and, like any page, stops at its own end
  const stop = (i: number) => (i ? Math.min(FIRST + i * GROUP - 4, FIRST + st.groups.length * GROUP + 10 - WINDOW) : 0)
  const at = Math.min(Math.floor(st.view), st.groups.length - 1)
  put(layer("page"), `translateY(${-mix(stop(at), stop(Math.min(at + 1, st.groups.length - 1)), st.view - at)}px)`)
  st.groups.forEach((b, i) => {
    put(layer(`frame${i}`), null, b.lit)
    put(layer(`disc${i}`), `scale(${Math.max(0, b.check)})`)
    b.fill.forEach((f, j) => put(layer(`fill${i}-${j}`), `scaleX(${f})`))
  })

  // the printed sheet falls from above and lies down with a little swing
  const air = 1 - st.paper.p
  put(layer("paper"), `${stand({ ...L.paper, rz: 0 }, -air * 560, mix(1.22, 1, st.paper.p))} ${LENS} rotateX(${mix(58, L.paper.rx, st.paper.p) - st.paper.settle * 7}deg) rotateY(${mix(-26, L.paper.ry, st.paper.p)}deg) rotateZ(${mix(15, L.paper.rz, st.paper.p) + st.paper.settle * 1.6}deg)`, st.paper.o * stay)

  // the matter's own chat, and a message of the common chat that falls apart into the chats it belongs to
  put(layer("phone"), `${stand(L.phone, (1 - st.phone.p) * 380, 1)} ${LENS} ${turned(L.phone)}`, st.phone.o * stay)
  st.chat.forEach((p, j) => put(layer(`say${j}`), `translateY(${(1 - p) * 16}px) scale(${mix(0.94, 1, p)})`, p))
  put(layer("talk"), `translateY(${48 * (1 - clamp(st.landed))}px)`)
  put(layer("sayNew"), `scale(${mix(0.7, 1, st.landed)})`, clamp(st.landed * 1.5))
  const c = L.common
  put(layer("common"), `translate(${c.x}px, ${c.y + (1 - st.common.p) * 22}px) scale(${c.s * mix(0.86, 1, st.common.p)})`, st.common.o * stay)
  st.common.words.forEach((w, j) => put(layer(`word${j}`), `scaleX(${w})`, st.fly.p > 0 ? 0 : 1)) // a word that has flown is no longer here
  const chat = { x: L.phone.x + (212 - PHONE.w / 2) * L.phone.s, y: L.phone.y + (556 - PHONE.h / 2) * L.phone.s }
  const starts = [{ x: -52, y: 1.5 }, { x: 58, y: 1.5 }, { x: -30, y: 23.5 }] // where the words lie in the message (anatomy.module.css)
  const goals = [L.homes[0], chat, L.homes[1]]
  starts.forEach((a, j) => {
    const g = goals[j]
    const p = st.fly.p
    put(layer(`fly${j}`), `translate(${mix(c.x + a.x * c.s, g.x, p)}px, ${mix(c.y + a.y * c.s, g.y, p) - wave(p) * 34}px) scale(${mix(c.s, j === 1 ? L.phone.s : 0.42, p)})`, st.fly.o * stay)
  })
  L.homes.forEach((h, j) => {
    put(layer(`home${j}`), `translate(${h.x}px, ${h.y + (1 - st.homes) * 18}px) scale(${c.s * mix(0.8, 1, st.homes)})`, st.homes * stay)
    put(layer(`homeNew${j}`), `scale(${mix(0.6, 1, st.landed)})`, clamp(st.landed * 1.5))
  })
}
