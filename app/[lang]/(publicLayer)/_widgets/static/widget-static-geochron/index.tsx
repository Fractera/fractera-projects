// @local — the landing of Geochron, part 1 (Roma, Telegram 2219–2246): the first screen with the live timeline of this element's own tool `phone-film`,
// then the honest paragraph and the button that opens a still empty area. A look of its own over shadcn behaviour; never a picture of what the tool draws.
import "@fontsource-variable/geologica/wght.css"
import "@fontsource-variable/shantell-sans/wght.css"
import Link from "next/link"
import { ArrowDown, Github, Sparkles } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { H1, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { EyePeek } from "./eye-peek.client"
import { GeochronPlan } from "./plan-scene.client"
import { REPO, geochronWords } from "./words"
import s from "./geochron.module.css"

export function Geochron({ lang }: { lang: string }) {
  const w = geochronWords(lang)
  const btn = buttonVariants({ variant: "bare", size: "bare" })
  return (
    <div data-block="gc001" className={`${s.root} dark`} data-landing>
      <section data-block="gc010" id="top" className={s.hero}>
        <div data-block="gc011" data-app-column className={s.inner}>
          <div data-block="gc020" className={s.copy}>
            <p data-block="gc021" className={s.badges}>
              <span data-block="gc022" className={s.badge}><span data-block="gc023" aria-hidden className={s.tile}><Sparkles /></span>{w.brand}</span>
              <a data-block="gc024" href={REPO} className={s.pill}><Github aria-hidden />{w.pill}</a>
            </p>
            <H1 data-block="gc025" className={s.h1}>{w.title}</H1>
            <P data-block="gc026" className={s.lead}>{w.lead1}</P>
            <P data-block="gc027" className={cn(s.lead, s.lead2)}>{w.lead2}</P>
            <div data-block="gc028" className={s.buttons}>
              <Link data-block="gc029" href="#peek" className={cn(btn, s.btn, s.btnPrimary)}>{w.primary}<ArrowDown aria-hidden /></Link>
              <a data-block="gc030" href={REPO} aria-label={w.source} className={cn(btn, s.btn, s.btnGhost, s.btnGit)}><Github aria-hidden /></a>
            </div>
            <div data-block="gc031" className={s.recipe}>
              <p data-block="gc032" className={s.recipeLabel}>{w.exampleLabel}</p>
              <p data-block="gc033" className={s.recipeText}>{w.example}</p>
            </div>
          </div>
          <div data-block="gc040" className={s.stage}>
            <GeochronPlan />
          </div>
        </div>
      </section>

      <section data-block="gc050" id="peek" className={s.peek}>
        <div data-block="gc051" className={s.peekInner}>
          <P data-block="gc052" className={s.honest}>{w.honest}</P>
          <P data-block="gc053" className={s.peekLine}>{w.peek}</P>
          <EyePeek open={w.open} close={w.close} area={w.area} />
        </div>
      </section>
    </div>
  )
}
