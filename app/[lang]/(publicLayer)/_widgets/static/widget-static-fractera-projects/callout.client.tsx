"use client"
// @local — a drawing callout (Roma, 2026-12-16): a dot on the thing, a line up to a shelf, the words on the shelf. It draws itself once
// when it comes into view; without JavaScript or with «reduce motion» it simply stands finished. The next screens use it too.
import { useEffect, useRef, useState } from "react"
import c from "./callout.module.css"

/** `side` — where the shelf goes from the dot; `delay` — seconds before the dot; `className` places the box: its far bottom corner is the dot. */
export function Callout({ text, side, delay = 0.3, className = "" }: { text: string; side: "l" | "r"; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<"wait" | "play" | undefined>(undefined)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setState("wait")
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      setState("play")
      seen.disconnect()
    }, { threshold: 0.6 })
    seen.observe(el)
    return () => seen.disconnect()
  }, [])
  const dot = side === "l" ? "100%" : "0%"
  return (
    <div data-block="fp520" ref={ref} className={`${c.box} ${side === "l" ? c.left : c.right} ${className}`} data-state={state} style={{ ["--d" as string]: `${delay}s` }}>
      <svg aria-hidden className={c.svg}>
        <line className={c.up} x1={dot} y1="100%" x2={dot} y2="0" pathLength={1} />
        <line className={c.shelf} x1={dot} y1="0" x2={side === "l" ? "0%" : "100%"} y2="0" pathLength={1} />
        <circle className={c.dot} cx={dot} cy="100%" r="4.5" />
      </svg>
      <p data-block="fp521" className={c.text}>{text}</p>
    </div>
  )
}
