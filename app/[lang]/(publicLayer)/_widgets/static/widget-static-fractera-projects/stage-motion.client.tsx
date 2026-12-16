"use client"
// @local — the desktop motion of the landing (step 2): an island over a page that is already finished. Nothing here runs on a phone,
// without a mouse, or when the visitor asked for less motion (the sheet's gate: hover + wide + no reduced motion).
import { useEffect } from "react"

const GATE = "(hover: hover) and (min-width: 68.01rem) and (prefers-reduced-motion: no-preference)"

export function StageMotion() {
  useEffect(() => {
    const gate = window.matchMedia(GATE)
    const root = document.querySelector<HTMLElement>("[data-landing]")
    if (!gate.matches || !root) return
    const html = document.documentElement
    const screens = Array.from(root.querySelectorAll<HTMLElement>("[data-screen]"))
    const before = { snap: html.style.scrollSnapType, pad: html.style.scrollPaddingTop }
    root.dataset.motion = "on"
    html.style.scrollSnapType = "y proximity"
    html.style.scrollPaddingTop = "4rem"

    // the screen that holds the middle of the window plays; while the page is rolling nothing plays (sheet §3.2)
    const settle = () => {
      delete root.dataset.roll
      const mid = window.innerHeight / 2
      let best: HTMLElement | null = null
      for (const el of screens) {
        const r = el.getBoundingClientRect()
        if (r.top <= mid && r.bottom >= mid) best = el
      }
      if (best) best.dataset.live = "1" // a screen that has played stays played: nothing hides again behind the reader
    }
    let timer = 0
    const onScroll = () => {
      root.dataset.roll = "1"
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, 160)
    }
    let frame = 0
    const onMove = (e: PointerEvent) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        root.style.setProperty("--mx", String(((e.clientX / window.innerWidth) * 2 - 1).toFixed(3)))
        root.style.setProperty("--my", String(((e.clientY / window.innerHeight) * 2 - 1).toFixed(3)))
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pointermove", onMove, { passive: true })
    settle()
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointermove", onMove)
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      html.style.scrollSnapType = before.snap
      html.style.scrollPaddingTop = before.pad
      delete root.dataset.motion
      for (const el of screens) delete el.dataset.live
    }
  }, [])
  return null
}
