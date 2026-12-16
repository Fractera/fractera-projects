// @local — the pieces every screen of the landing is made of: the screen itself, its words and the recipe card.
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { H2, H3, P } from "@/components/ui/typography"
import type { Step, Words } from "./landing.i18n"
import s from "./landing.module.css"

export type Side = "l" | "r"

/** Kicker, promise, «how it works», «what you gain», the recipe card — the same seven pieces on every screen (sheet §5). */
export function Copy({ w, step, icon }: { w: Words; step: Step; icon: ReactNode }) {
  return (
    <div data-block="fp120" className={s.copy}>
      <p data-block="fp121" className={s.kicker}><span data-block="fp122" aria-hidden className={s.tile}>{icon}</span>{step.kicker}</p>
      <H2 data-block="fp123" className={cn("font-sans", s.h3)}>{step.title}</H2>
      <H3 data-block="fp124" className={s.h4}>{w.ui.how}</H3>
      <P data-block="fp125" className={s.body}>{step.how}</P>
      <H3 data-block="fp126" className={s.h4}>{w.ui.gain}</H3>
      <P data-block="fp127" className={s.body}>{step.gain}</P>
      <Recipe label={w.hero.recipeLabel} text={step.recipe} />
    </div>
  )
}

export function Recipe({ label, text }: { label: string; text: string }) {
  return (
    <div data-block="fp130" className={s.recipe}>
      <p data-block="fp131" className={s.recipeLabel}>{label}</p>
      <p data-block="fp132" className={s.recipeText}>{text}</p>
    </div>
  )
}

export function Screen({ id, n, side, day, behind, after, children }: { id: string; n: number; side?: Side; day?: boolean; behind?: ReactNode; after?: ReactNode; children: ReactNode }) {
  return (
    <section data-block={`fp${200 + n}`} id={id} data-screen className={`${s.screen} ${s[`sky${n}`]} ${day ? s.day : ""} ${side === "l" ? s.sl : side === "r" ? s.sr : ""}`}>
      {behind}
      <div data-block={`fp${230 + n}`} data-app-column className={s.inner}>{children}</div>
      {after}
    </section>
  )
}
