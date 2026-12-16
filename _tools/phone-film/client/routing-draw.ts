// A file of the tool phone-film: one moment of the scene «one message, several matters» written into its layers (types/routing.ts says
// what the moment is; routing.client.tsx draws the layers once). Only transforms, opacities and a marker's width — nothing re-lays the page.
import { back, clamp, mix, out, run } from "../types/motion"
import { routingAt, type Piece, type RoutingLayout, type RoutingScenario } from "../types/routing"
import { keyOf } from "./chat-phone"
import { put, type SceneLayer } from "./scene-clock"

type Layer = (name: string) => SceneLayer
const INK = "#1a1230"
const KEYBOARD = 214

/** Where a callout takes hold of a matter's words: the end of the line nearest to their middle, among the lines that reach out far enough. */
function edgeOf(words: NodeListOf<HTMLElement>, side: "left" | "right", frame: DOMRect, k: number) {
  const lines: { x: number; y: number }[] = []
  for (const el of words) {
    for (const r of el.getClientRects()) {
      if (r.width <= 2) continue
      const x = ((side === "left" ? r.left : r.right) - frame.left) / k
      const y = (r.top + r.height / 2 - frame.top) / k
      const line = lines.find((l) => Math.abs(l.y - y) < 9)
      if (!line) lines.push({ x, y })
      else if (side === "left" ? x < line.x : x > line.x) { line.x = x; line.y = y }
    }
  }
  const far = side === "left" ? Math.min(...lines.map((l) => l.x)) : Math.max(...lines.map((l) => l.x))
  const middle = lines.reduce((a, l) => a + l.y, 0) / (lines.length || 1)
  const best = lines.filter((l) => Math.abs(l.x - far) < 26).sort((a, b) => Math.abs(a.y - middle) - Math.abs(b.y - middle))[0] ?? { x: 0, y: 0 }
  return { x: best.x + (side === "left" ? -7 : 7), y: best.y }
}

export function drawRouting(root: HTMLElement, layer: Layer, s: RoutingScenario, pieces: Piece[], L: RoutingLayout, t: number) {
  const st = routingAt(s, t, L)
  const { phone, aside, bubble } = st
  const box = root.firstElementChild as HTMLElement

  // the phone: where it stands and how it is turned
  put(layer("phone"), `translate(${phone.x}px, ${phone.y + st.jolt * 0.6}px) scale(${phone.s})`)
  put(layer("tilt"), `rotateX(${mix(5, 8, aside)}deg) rotateY(${phone.r}deg) rotateZ(${mix(2.5, 4, aside)}deg)`)

  // the typing: letters, keys, the field
  const typed = st.sent ? "" : s.phrase.slice(0, st.typed)
  const field = layer("typed")
  if (field && field.textContent !== typed) field.textContent = typed
  put(layer("hint"), null, typed ? 0 : 1)
  put(layer("caret"), null, st.sent || st.keys < 0.5 ? 0 : typed.length === s.phrase.length || !typed ? (t % 900 < 500 ? 1 : 0) : 1)
  put(layer("low"), `translateY(${KEYBOARD * (1 - st.keys)}px)`)
  const hot = !st.sent && typed && st.typed < s.phrase.length ? `key-${keyOf(s.phrase[st.typed - 1])}` : ""
  if (root.dataset.hot !== hot) {
    if (root.dataset.hot) layer(root.dataset.hot)?.removeAttribute("data-hot")
    if (hot) layer(hot)?.setAttribute("data-hot", "1")
    root.dataset.hot = hot
  }
  const send = layer("send")
  put(send, `scale(${1 - st.press * 0.16})`)
  if (send) send.dataset.on = typed || st.press > 0 ? "1" : "0"

  // the message: from the field into the chat, then out of the glass under the marker
  const up = mix(mix(-64, -112, bubble.rise), 0, bubble.fall) - 50 * bubble.lift
  put(layer("bubble"), `translate(${mix(-10, 0, bubble.rise)}px, ${up}px) scale(${mix(0.94, 1, bubble.rise) + L.lift * bubble.lift})`, bubble.o)
  const b = layer("bubble")
  if (b) b.dataset.up = bubble.lift > 0.02 ? "1" : "0"
  put(layer("dots"), null, st.dots)
  for (let i = 0; i < 3; i++) put(layer(`dot${i}`), `translateY(${-5 * Math.max(0, Math.sin((t / 1100) * Math.PI * 2 - i * 0.8))}px)`)

  // the marker over the words; a matter's words flash when its card lands
  const words = root.querySelectorAll<HTMLElement>("[data-w]")
  pieces.forEach((w, i) => {
    if (w.matter < 0) return
    const el = words[i]
    const p = clamp((st.marks[w.matter] - w.from) / (w.to - w.from))
    const size = `${Math.round(p * 100)}% 88%`
    if (el.style.backgroundSize !== size) { el.style.backgroundSize = size; el.style.color = p > 0.5 ? INK : "" }
    const f = st.flash[w.matter]
    el.style.boxShadow = f > 0.01 ? `0 0 ${f * 14}px ${f * 5}px ${s.matters[w.matter].color}` : ""
  })

  // the callouts: a point at the words, a line to a shelf, the matter's name on it
  const frame = box.getBoundingClientRect()
  const k = frame.width / L.w || 1
  s.matters.forEach((m, i) => {
    const p = st.calls[i]
    const g = layer(`call${i}`)
    const label = layer(`label${i}`)
    if (g) g.style.opacity = p > 0 ? "1" : "0"
    put(label, `translateY(${mix(7, 0, out(run(p, 0.62, 0.38)))}px)`, run(p, 0.62, 0.34))
    if (p <= 0 || !g || !label) return
    const c = L.calls[i]
    const { x: ax, y: ay } = edgeOf(root.querySelectorAll<HTMLElement>(`[data-m="${i}"]`), c.side, frame, k)
    const y = ay + c.dy
    const [line, dot] = [g.children[0] as SVGPathElement, g.children[1] as SVGCircleElement]
    line.setAttribute("d", `M${ax} ${ay} L${c.knee} ${y} H${c.end}`)
    line.style.strokeDashoffset = String(1 - out(run(p, 0.14, 0.52)))
    dot.setAttribute("cx", String(ax))
    dot.setAttribute("cy", String(ay))
    dot.setAttribute("r", String(4.5 * back(run(p, 0, 0.24))))
    label.style.top = `${y}px`
  })

  // the cards: the fall, the pile, the show
  st.cards.forEach((c, i) => {
    const m = s.matters[i]
    const card = layer(`card${i}`)
    put(card, `translate(${c.x}px, ${c.y + st.jolt * 0.4}px) translate(-50%, -50%) rotate(${c.r}deg) scale(${c.s})`, c.o)
    if (card && card.style.zIndex !== String(c.z)) card.style.zIndex = String(c.z)
    put(layer(`shade${i}`), `translateY(${10 + c.air * 46}px) scale(${1 - c.air * 0.05})`, 0.75 - c.air * 0.3)
    put(layer(`badge${i}`), `scale(${c.badge})`, c.badge > 0.02 ? 1 : 0)
    if (m.was) put(layer(`now${i}`), null, c.turn)
    if (m.grows) put(layer(`grow${i}`), `scale(${mix(m.grows.from, 1, c.grow)})`)

    // what became of it: its name, its step, the green check
    const h = st.shows[i]
    const off = 1 - h.off
    const title = layer(`title${i}`)
    if (title) {
      title.style.opacity = String(off)
      ;[...title.children].forEach((ch, j) => { (ch as HTMLElement).style.transform = `translateY(${110 * (1 - out(run(h.title, j * 0.07, 0.55)))}%)` })
    }
    put(layer(`stage${i}`), `translateX(${mix(-14, 0, out(h.stage))}px)`, h.stage * off)
    for (let j = 0; j < (m.steps?.[1] ?? 0); j++) {
      const lit = j < (m.steps?.[0] ?? 0) ? 1 : h.notch
      put(layer(`notch${i}-${j}`), `scale(${j < (m.steps?.[0] ?? 0) ? 1 : mix(0.2, 1, back(lit, 3))})`, lit)
    }
    if (!m.steps) put(layer(`stripe${i}`), `translateX(${((t / 26) % 22) - 22}px)`)
    put(layer(`check${i}`), null, (h.check > 0 ? 1 : 0) * off)
    const ring = layer(`ring${i}`)
    if (ring) ring.style.strokeDashoffset = String(1 - out(run(h.check, 0, 0.62)))
    const tick = layer(`tick${i}`)
    if (tick) tick.style.strokeDashoffset = String(1 - out(run(h.check, 0.55, 0.45)))
    put(layer(`glow${i}`), `scale(${mix(0.7, 1.9, out(run(h.check, 0.5, 0.5)))})`, run(h.check, 0.5, 0.1) * (1 - h.word) * 0.5)
    put(layer(`done${i}`), `translateX(${mix(-12, 0, out(h.word))}px)`, h.word)
  })
}
