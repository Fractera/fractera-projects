// @local — ASIDE, UNMOUNTED (Roma, 2026-12-18: «не скоро»): the first screen of Geochron with the live timeline of the tool `phone-film`,
// as it stood in commit 649dd1d. Nothing imports it now; to bring it back, import HeroFilm in index.tsx instead of the README hero.
import "@fontsource-variable/geologica/wght.css"
import "@fontsource-variable/shantell-sans/wght.css"
import Link from "next/link"
import { ArrowDown, Github, Sparkles } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { H1, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { GeochronPlan } from "./plan-scene.client"
import { REPO, filmWords } from "./words-film"
import s from "./hero-film.module.css"

export function HeroFilm({ lang }: { lang: string }) {
  const w = filmWords(lang)
  const btn = buttonVariants({ variant: "bare", size: "bare" })
  return (
    <div data-block="gf001" className={`${s.root} dark`} data-landing>
      <section data-block="gf010" id="top" className={s.hero}>
        <div data-block="gf011" data-app-column className={s.inner}>
          <div data-block="gf020" className={s.copy}>
            <p data-block="gf021" className={s.badges}>
              <span data-block="gf022" className={s.badge}><span data-block="gf023" aria-hidden className={s.tile}><Sparkles /></span>{w.brand}</span>
              <a data-block="gf024" href={REPO} className={s.pill}><Github aria-hidden />{w.pill}</a>
            </p>
            <H1 data-block="gf025" className={s.h1}>{w.title}</H1>
            <P data-block="gf026" className={s.lead}>{w.lead1}</P>
            <P data-block="gf027" className={cn(s.lead, s.lead2)}>{w.lead2}</P>
            <div data-block="gf028" className={s.buttons}>
              <Link data-block="gf029" href="#peek" className={cn(btn, s.btn, s.btnPrimary)}>{w.primary}<ArrowDown aria-hidden /></Link>
              <a data-block="gf030" href={REPO} aria-label={w.source} className={cn(btn, s.btn, s.btnGhost, s.btnGit)}><Github aria-hidden /></a>
            </div>
            <div data-block="gf031" className={s.recipe}>
              <p data-block="gf032" className={s.recipeLabel}>{w.exampleLabel}</p>
              <p data-block="gf033" className={s.recipeText}>{w.example}</p>
            </div>
          </div>
          <div data-block="gf040" className={s.stage}>
            <GeochronPlan />
          </div>
        </div>
      </section>
    </div>
  )
}
