// A file of the tool phone-film: the clock and the room of a scene (types/routing.ts, types/fork.ts). A scene starts from the beginning
// when it comes before the eyes, stands still while nobody looks, and writes styles straight into the DOM — React draws it once; in a
// phone's room it takes its narrow layout (node step 980). A person may stop it and play it on from the same moment (Roma, Telegram 1908, 1911).
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react"

type Box = RefObject<HTMLElement | null>
type Room = { w: number; h: number; grow: number }
const NARROW_UNDER = 480

/**
 * @param draw puts the scene into its state at `t`
 * @param at a frozen moment — a still; without it the scene runs and loops
 * @param still the moment shown to a person who asked for no motion
 * @returns whether a person stopped it, and the press that stops it or plays it on
 */
export function useSceneClock({ box, total, still, at, draw }: { box: Box; total: number; still: number; at?: number; draw: (t: number) => void }) {
  const now = useRef(at ?? 0)
  const latest = useRef(draw)
  const held = useRef(false)
  const [paused, setPaused] = useState(false)
  const wake = useRef<() => void>(() => {})
  // another layout or scenario is drawn at once, at the moment the scene stands at
  useLayoutEffect(() => { latest.current = draw; draw(now.current); box.current?.setAttribute("data-ready", "") }, [draw, box])
  useLayoutEffect(() => {
    const show = (t: number) => { now.current = t; latest.current(t) }
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (at !== undefined || quiet) { show(at ?? still); return }
    let seen = false
    let last = performance.now()
    let raf = 0
    const frame = (time: number) => {
      const dt = Math.min(time - last, 1000)
      last = time
      if (!document.hidden) show((now.current + dt) % total)
      if (seen && !held.current) raf = requestAnimationFrame(frame)
    }
    // runs while it is seen and nobody stopped it; a stopped scene keeps its moment, also when it leaves the eyes and comes back
    const go = () => {
      cancelAnimationFrame(raf)
      if (seen && !held.current) { last = performance.now(); raf = requestAnimationFrame(frame) }
    }
    wake.current = go
    show(0)
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.35 && !seen) { seen = true; go() }
      if (e.intersectionRatio < 0.05 && seen) { seen = false; cancelAnimationFrame(raf); if (!held.current) now.current = 0 }
    }, { threshold: [0, 0.05, 0.35] })
    if (box.current) io.observe(box.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf); wake.current = () => {} }
  }, [box, total, still, at])
  const toggle = useCallback(() => { held.current = !held.current; setPaused(held.current); wake.current() }, [])
  return { paused, toggle }
}

/** The layout for the room the scene is given: the narrow one on a phone's page; an explicit `layout` wins. */
export function useSceneLayout<L>(box: Box, wide: L, narrow: L, fixed?: L): L {
  const [small, setSmall] = useState(false)
  useLayoutEffect(() => {
    const room = box.current?.parentElement
    if (!room || fixed) return
    const read = () => setSmall(room.clientWidth > 0 && room.clientWidth < NARROW_UNDER)
    read()
    const ro = new ResizeObserver(read)
    ro.observe(room)
    return () => ro.disconnect()
  }, [box, fixed])
  return fixed ?? (small ? narrow : wide)
}

/** The scene is drawn in its own measure and takes the width it is given: it shrinks with it, and grows as far as its layout allows.
 *  `content` — the height is the box's own content, not the layout's: a scene whose words flow (types/review.ts) keeps all of them. */
export function useSceneScale(box: Box, { w, h, grow }: Room, content = false) {
  useLayoutEffect(() => {
    const el = box.current
    const inner = el?.firstElementChild as HTMLElement | null
    if (!el || !inner) return
    const fit = () => {
      const k = Math.min(grow, el.clientWidth / w)
      inner.style.transform = `scale(${k})`
      el.style.height = `${Math.round((content ? inner.offsetHeight : h) * k)}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    if (content) ro.observe(inner)
    return () => ro.disconnect()
  }, [box, w, h, grow, content])
}

/** The room a scene keeps before its first draw (no jump of the page under it): its two measures for the CSS of `.scene`. */
export const roomOf = (wide: Room, narrow: Room, now: Room) => ({ "--scene-wide": `${wide.w} / ${wide.h}`, "--scene-narrow": `${narrow.w} / ${narrow.h}`, maxWidth: now.w * now.grow })

export type SceneLayer = (HTMLElement & SVGElement) | null
/** One layer moved and lit: only its transform and opacity, nothing that re-lays the page. */
export const put = (el: SceneLayer, transform: string | null, opacity?: number) => {
  if (!el) return
  if (transform !== null) el.style.transform = transform
  if (opacity !== undefined) el.style.opacity = String(Math.round(opacity * 1000) / 1000)
}

/** The scene's layers by their names (`data-p`), looked up once. */
export function layersOf(root: HTMLElement | null) {
  const map = new Map<string, HTMLElement & SVGElement>()
  root?.querySelectorAll<HTMLElement & SVGElement>("[data-p]").forEach((e) => map.set(e.dataset.p ?? "", e))
  return (name: string) => map.get(name) ?? null
}
