// @local — the landing of Geochron (Roma, Telegram 2300, 2324): screen one = the README hero (first-screen.md), the interlude with the peek button,
// screen two = the day engine (a client island, always on the page, right under screen one), then the interlude without its button. A look of its own over shadcn behaviour. The old live-film hero is aside: hero-film.tsx.
import "@fontsource-variable/geologica/wght.css"
import "@fontsource-variable/shantell-sans/wght.css"
import Image from "next/image"
import Link from "next/link"
import { ArrowDown, Compass, Github } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { H1, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { DayEngine } from "./day-engine.client"
import { REPO, WHY, geochronWords } from "./words"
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
              <span data-block="gc022" className={s.badge}><span data-block="gc023" aria-hidden className={s.tile}><Compass /></span>{w.brand}</span>
              <a data-block="gc024" href={REPO} className={s.pill}><Github aria-hidden />{w.pill}</a>
            </p>
            <H1 data-block="gc025" className={s.h1}>{w.title}</H1>
            <P data-block="gc026" className={s.lead1}>{w.lead1}</P>
            <P data-block="gc027" className={s.lead2}>{w.lead2}</P>
            <div data-block="gc028" className={s.buttons}>
              <Link data-block="gc029" href="#day" className={cn(btn, s.btn, s.btnPrimary)}>{w.primary}<ArrowDown aria-hidden /></Link>
              <a data-block="gc032" href={WHY} className={cn(btn, s.btn, s.btnGhost)}>{w.why}</a>
              <a data-block="gc030" href={REPO} aria-label={w.source} className={cn(btn, s.btn, s.btnGhost, s.btnGit)}><Github aria-hidden /></a>
            </div>
            <div data-block="gc031" className={s.recipe}>
              <p data-block="gc033" className={s.recipeLabel}>{w.exampleLabel}</p>
              <p data-block="gc034" className={s.recipeText}>{w.example}</p>
            </div>
          </div>
          <div data-block="gc040" className={s.art}>
            <Image data-block="gc041" src="/geochron/geochron-hero.png" alt="" width={959} height={1200} priority sizes="(max-width: 1023px) 90vw, 640px" className={s.artImg} />
          </div>
        </div>
      </section>

      <DayEngine />

      {/* Roma's interlude lives under the engine now. His button «Взглянуть одним глазком» is not shown until there is something to open
          (the big Geochron display): a button that opens nothing is never on the page. Its words wait in words.ts (open). */}
      <section data-block="gc050" id="peek" className={s.peek}>
        <div data-block="gc051" className={s.peekInner}>
          <P data-block="gc052" className={s.honest}>{w.honest}</P>
          <P data-block="gc053" className={s.peekLine}>{w.peek}</P>
        </div>
      </section>
    </div>
  )
}
