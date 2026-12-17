"use client"
import { useId, useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import s from "./geochron.module.css"

// The button «Взглянуть одним глазком» and the collapsed area it opens. The area is empty in this task: screen two and the big display come next.
export function EyePeek({ open, close, area }: { open: string; close: string; area: string }) {
  const [on, setOn] = useState(false)
  const id = useId()
  return (
    <>
      <Button data-block="gc230" type="button" variant="bare" size="bare" aria-expanded={on} aria-controls={id} onClick={() => setOn(!on)} className={cn(s.btn, s.btnPrimary)}>
        {on ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        {on ? close : open}
      </Button>
      <div data-block="gc231" id={id} role="region" aria-label={area} hidden={!on} className={s.peekArea} />
    </>
  )
}
