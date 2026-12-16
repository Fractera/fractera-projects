"use client"
// A file of the tool phone-film: the round see-through button that stops a film and plays it on from the same moment (node step 980; Roma,
// Telegram 1908, 1911: «Для каждой анимации справа сделай полупрозрачную кнопку play и пауза»). Its look is the film button of
// design.fractera.ai (scene.module.css, .pause). A scene draws its own; the hero's phone stands in the page's own frame, so the page puts
// FilmHeroPause where it wants, and the hero's film and swarm both hear it.
import { useEffect, useState } from "react"
import { Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { FilmControls } from "../types/phone-film"
import scene from "./scene.module.css"

export type { FilmControls }
/** what the hero's button says to the hero's film and swarm: `detail` is true while a person holds them */
export const HERO_PAUSE = "phone-film:hero-pause"

export function FilmPause({ paused, onToggle, words, className }: { paused: boolean; onToggle: () => void; words: FilmControls; className?: string }) {
  const say = paused ? words.play : words.pause
  return (
    <Button type="button" variant="bare" size="bare" data-block="phone-film-pause" className={[scene.pause, className].filter(Boolean).join(" ")} aria-label={say} onClick={onToggle}>
      {paused ? <Play size={18} strokeWidth={2.4} aria-hidden style={{ marginLeft: 2 }} /> : <Pause size={18} strokeWidth={2.4} aria-hidden />}
    </Button>
  )
}

/** The hero's button: it stops the hero's film and its swarm together and plays them on. */
export function FilmHeroPause({ words, className }: { words: FilmControls; className?: string }) {
  const [paused, setPaused] = useState(false)
  useEffect(() => { window.dispatchEvent(new CustomEvent(HERO_PAUSE, { detail: paused })) }, [paused])
  return <FilmPause paused={paused} onToggle={() => setPaused((p) => !p)} words={words} className={className} />
}

/** For the hero's film and swarm: true while the hero's button holds them. */
export function useHeroHeld() {
  const [held, setHeld] = useState(false)
  useEffect(() => {
    const hear = (e: Event) => setHeld(Boolean((e as CustomEvent<boolean>).detail))
    window.addEventListener(HERO_PAUSE, hear)
    return () => window.removeEventListener(HERO_PAUSE, hear)
  }, [])
  return held
}
