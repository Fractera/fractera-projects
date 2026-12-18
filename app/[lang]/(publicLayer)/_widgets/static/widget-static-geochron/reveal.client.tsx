"use client"
// @local — the interlude's button «Взглянуть одним глазком»: until it is pressed nothing of screen two exists on the page; the press mounts the
// engine (loaded only now: MapLibre is heavy) and scrolls to it smoothly. Pressed again, the engine is folded back.
import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import s from "./geochron.module.css"

const DayEngine = dynamic(() => import("./day-engine.client").then((m) => m.DayEngine), {
  ssr: false,
  loading: () => <div data-block="gc241" className={s.dayWait} aria-hidden />,
})

export function Reveal({ open, close, area, children }: { open: string; close: string; area: string; children: ReactNode }) {
  const [on, setOn] = useState(false)
  const id = useId()
  const peek = useRef<HTMLElement>(null)
  const day = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (on) day.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [on])
  return (
    <>
      <section data-block="gc050" ref={peek} id="peek" className={s.peek}>
        <div data-block="gc051" className={s.peekInner}>
          {children}
          <Button data-block="gc230" type="button" variant="bare" size="bare" aria-expanded={on} aria-controls={id} className={cn(s.btn, s.btnPrimary)}
            onClick={() => { if (on) { setOn(false); peek.current?.scrollIntoView({ block: "start" }) } else setOn(true) }}>
            {on ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
            {on ? close : open}
          </Button>
        </div>
      </section>
      {on && (
        <div data-block="gc240" id={id} ref={day} role="region" aria-label={area} className={s.dayAnchor}>
          <DayEngine />
        </div>
      )}
    </>
  )
}
