// @local — the home page of this element: the landing «what Fractera projects are» (step 2), one route's widget; its parts are shadcn primitives and the typography
import "@fontsource-variable/geologica/wght.css"
import "@fontsource-variable/shantell-sans/wght.css"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowDown, CalendarClock, Link2, Map as MapIcon, PenLine, Repeat, Route, Scale, Smartphone, Sparkles, Users, Activity, FileText, GitBranch } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { H1, H2, H3, H4, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import core from "./phone-screen-core.webp"
import project from "./phone-screen-project.webp"
import { Callout } from "./callout.client"
import { HqScreen } from "./hq-screen"
import { StageMotion } from "./stage-motion.client"
import { HeroPhoneFilm, HeroSwarm } from "./hero-film.client"
import { landingWords } from "./words"
import type { Step, Words } from "./landing.i18n"
import s from "./landing.module.css"

// The landing «what Fractera projects are». Roma (Telegram 1656, 2026-12-16): «ровно точно такой же решение … говорить пользователю о том что
// такое проекты Fractera». One long scroll = one Tuesday around ONE example; a real phone stands where a real screen exists, the other
// pictures are drawn schemas and say so. The look follows the pattern sheet `study/2026-12-16-design-fractera-ai/notes.md` — behaviour and
// rhythm only, never its code. The page is finished without JavaScript; `StageMotion` adds the desktop motion over it (hover + wide + no reduced motion).

type Side = "l" | "r"
type PhoneSrc = typeof core

/** A drawn iPhone around a real screenshot: a flat device (no per-slice 3D), tilted by CSS; on a wide screen with a mouse the island turns it with the pointer. */
function Phone({ shot, alt, side, film, screen, children }: { shot?: PhoneSrc; alt?: string; side: Side; film?: ReactNode; screen?: ReactNode; children?: ReactNode }) {
  return (
    <div data-block="fp100" className={`${s.stage} ${side === "l" ? s.stageL : s.stageR}${film ? ` ${s.arrives}` : ""}`}>
      <div data-block="fp101" aria-hidden className={s.plate} />
      <div data-block="fp102" className={s.group}>
        <div data-block="fp103" className={s.phone}>
          <div data-block="fp104" className={s.bezel}>
            <div data-block="fp105" className={s.screenGlass}>
              <span data-block="fp106" aria-hidden className={s.island} />
              {screen ?? (film ? <div data-block="fp108" aria-hidden className={s.filmFit}>{film}</div> : shot && <Image src={shot} alt={alt ?? ""} width={280} height={606} className={s.shot} />)}
              <span data-block="fp107" aria-hidden className={s.glare} />
            </div>
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}

/** The glass plate with a drawn schema inside: the stage of the screens that have no real screenshot. */
function Schema({ side, caption, children }: { side: Side; caption: string; children: ReactNode }) {
  return (
    <div data-block="fp110" className={`${s.stage} ${s.stageSchema} ${side === "l" ? s.stageL : s.stageR}`}>
      <div data-block="fp111" className={s.group}>
        <div data-block="fp112" className={s.card}>{children}</div>
        <p data-block="fp113" className={s.cap}>{caption}</p>
      </div>
    </div>
  )
}

/** Kicker, promise, «how it works», «what you gain», the recipe card — the same seven pieces on every screen (sheet §5). */
function Copy({ w, step, icon }: { w: Words; step: Step; icon: ReactNode }) {
  return (
    <div data-block="fp120" className={s.copy}>
      <p data-block="fp121" className={s.kicker}><span data-block="fp122" aria-hidden className={s.tile}>{icon}</span>{step.kicker}</p>
      <H3 data-block="fp123" className={s.h3}>{step.title}</H3>
      <H4 data-block="fp124" className={s.h4}>{w.ui.how}</H4>
      <P data-block="fp125" className={s.body}>{step.how}</P>
      <H4 data-block="fp126" className={s.h4}>{w.ui.gain}</H4>
      <P data-block="fp127" className={s.body}>{step.gain}</P>
      <Recipe label={w.hero.recipeLabel} text={step.recipe} />
    </div>
  )
}

function Recipe({ label, text }: { label: string; text: string }) {
  return (
    <div data-block="fp130" className={s.recipe}>
      <p data-block="fp131" className={s.recipeLabel}>{label}</p>
      <p data-block="fp132" className={s.recipeText}>{text}</p>
    </div>
  )
}

function Screen({ id, n, side, day, behind, children }: { id: string; n: number; side?: Side; day?: boolean; behind?: ReactNode; children: ReactNode }) {
  return (
    <section data-block={`fp${200 + n}`} id={id} data-screen className={`${s.screen} ${s[`sky${n}`]} ${day ? s.day : ""} ${side === "l" ? s.sl : side === "r" ? s.sr : ""}`}>
      {behind}
      <div data-block={`fp${230 + n}`} data-app-column className={s.inner}>{children}</div>
    </section>
  )
}

const STATUS = { done: 2, doing: 1, planned: 0 } as const

export function FracteraProjects({ lang }: { lang: string }) {
  const w = landingWords(lang)
  const btn = buttonVariants({ variant: "bare", size: "bare" })
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: `${w.brand}: ${w.hero.title}`, description: w.hero.lead, inLanguage: lang })
  return (
    <div data-block="fp001" className={`${s.root} dark`} data-landing>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <StageMotion />

      {/* 1 · hero: night, the film's place is the phone */}
      <Screen id="top" n={1} side="r" behind={<div data-block="fp400" aria-hidden className={s.swarmLayer}><HeroSwarm lang={lang} /></div>}>
        <div data-block="fp140" className={s.copy}>
          <p data-block="fp141" className={s.badges}>
            <span data-block="fp142" className={s.badge}><span data-block="fp143" aria-hidden className={s.tile}><Sparkles /></span>{w.brand}</span>
            <span data-block="fp144" className={s.pill}><GitBranch aria-hidden />{w.pill}</span>
          </p>
          <H1 data-block="fp145" className={s.h1}>{w.hero.title}</H1>
          <p data-block="fp146" className={s.sub}>{w.hero.sub}</p>
          <P data-block="fp147" className={s.lead}>{w.hero.lead}</P>
          <div data-block="fp148" className={s.buttons}>
            <Link data-block="fp149" href="#hub" className={cn(btn, s.btn, s.btnPrimary)}>{w.hero.primary}<ArrowDown aria-hidden /></Link>
            <Link data-block="fp150" href="#compare" className={cn(btn, s.btn, s.btnGhost)}>{w.hero.second}</Link>
            <Link data-block="fp151" href="https://fractera.ai" className={cn(btn, s.btnText)}>{w.hero.site}</Link>
          </div>
          <Recipe label={w.hero.recipeLabel} text={w.hero.recipe} />
        </div>
        <Phone film={<HeroPhoneFilm lang={lang} />} side="r" />
        <p data-block="fp157" className={s.shotCap}>{w.hero.caption}</p>
      </Screen>

      {/* 2 · hub */}
      <Screen id="hub" n={2} side="l">
        <div data-block="fp530" className={s.duo}>
          <Phone shot={core} alt={w.alt.core} side="l" />
          <Phone screen={<HqScreen lang={lang} label={w.alt.hq} />} side="r" />
          <Callout text={w.hub.pult} side="l" delay={0.3} className={s.calloutL} />
          <Callout text={w.hub.hq} side="r" delay={1.5} className={s.calloutR} />
        </div>
        <Copy w={w} step={w.hub} icon={<Smartphone />} />
        <p data-block="fp158" className={s.shotCap}>{w.hub.caption}</p>
      </Screen>

      {/* 3 · the matter is a file (schema) */}
      <Screen id="matter" n={3} side="r">
        <Copy w={w} step={w.matter} icon={<FileText />} />
        <Schema side="r" caption={w.matter.schema}>
          <p data-block="fp160" className={s.cardTitle}>{w.matter.card}</p>
          <ol data-block="fp161" className={s.steps}>
            {w.matter.steps.map(([name, st], i) => (
              <li data-block="fp162" key={name} className={s.stepRow} data-st={st} style={{ ["--i" as string]: i }}>
                <span data-block="fp163" aria-hidden className={s.dot} />
                <span data-block="fp164" className={s.stepName}>{name}</span>
                <span data-block="fp165" className={s.stepState}>{w.matter.statuses[STATUS[st as keyof typeof STATUS]]}</span>
              </li>
            ))}
          </ol>
          <p data-block="fp166" className={s.artifactChip}><Link2 aria-hidden />{w.artifact.cover}</p>
        </Schema>
      </Screen>

      {/* 4 · the calendar (schema) */}
      <Screen id="clock" n={4} side="l">
        <Schema side="l" caption={w.clock.schema}>
          <ol data-block="fp170" className={s.timeline}>
            {w.clock.points.map(([when, what], i) => (
              <li data-block="fp171" key={when} className={s.tick} style={{ ["--i" as string]: i }}>
                <span data-block="fp172" aria-hidden className={s.dot} />
                <b data-block="fp173">{when}</b>
                <span data-block="fp174">{what}</span>
              </li>
            ))}
          </ol>
        </Schema>
        <Copy w={w} step={w.clock} icon={<CalendarClock />} />
      </Screen>

      {/* 5 · the router (schema) */}
      <Screen id="router" n={5} side="r">
        <Copy w={w} step={w.router} icon={<Route />} />
        <Schema side="r" caption={w.router.schema}>
          <p data-block="fp180" className={s.phrase}>{w.router.phrase}</p>
          <ul data-block="fp181" className={s.routes}>
            {w.router.chips.map(([name, model, kind], i) => (
              <li data-block="fp182" key={name} className={s.route} style={{ ["--i" as string]: i }}>
                <span data-block="fp183" className={s.routeName}>{name}<small data-block="fp184">{kind}</small></span>
                <span data-block="fp185" className={s.model}>{model}</span>
              </li>
            ))}
          </ul>
          <p data-block="fp186" className={s.up}>{w.router.up}</p>
        </Schema>
      </Screen>

      {/* 6 · the artifact (schema) */}
      <Screen id="artifact" n={6} side="l">
        <Schema side="l" caption={w.artifact.schema}>
          <p data-block="fp190" className={s.url}><Link2 aria-hidden />{w.artifact.url}</p>
          <div data-block="fp191" className={s.article}>
            <p data-block="fp192" className={s.crumbs}>{w.artifact.crumbs}</p>
            <div data-block="fp193" aria-hidden className={s.cover} />
            <p data-block="fp194" className={s.cardTitle}>{w.artifact.cover}</p>
            <ul data-block="fp195" className={s.toc}>{w.artifact.contents.map((c) => <li data-block="fp196" key={c}>{c}</li>)}</ul>
            <span data-block="fp197" className={s.pdf}>{w.artifact.pdf}</span>
          </div>
        </Schema>
        <Copy w={w} step={w.artifact} icon={<Link2 />} />
      </Screen>

      {/* 7 · the honest comparison: the sun rises, three cards fan out */}
      <Screen id="compare" n={7}>
        <div data-block="fp300" className={s.cmpHead}>
          <div data-block="fp301" className={s.copy}>
            <p data-block="fp302" className={s.kicker}><span data-block="fp303" aria-hidden className={s.tile}><Scale /></span>{w.compare.kicker}</p>
            <H3 data-block="fp304" className={s.h3}>{w.compare.title}</H3>
          </div>
          <div data-block="fp305" className={s.cmpText}>
            <P data-block="fp306" className={s.body}>{w.compare.duetHow}</P>
            <P data-block="fp307" className={s.body}>{w.compare.ourHow}</P>
          </div>
        </div>
        <div data-block="fp308" className={s.fan}>
          {([["duet", w.compare.duet], ["both", w.compare.both], ["ours", w.compare.ours]] as const).map(([k, c]) => (
            <div data-block="fp309" key={k} className={`${s.fanCard} ${s[`fan_${k}`]}`}>
              <p data-block="fp310" className={s.fanTag}>{c.tag}</p>
              <p data-block="fp311" className={s.fanName}>{c.name}</p>
              <ul data-block="fp312">{c.items.map((i) => <li data-block="fp313" key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
        <p data-block="fp314" className={s.source}>{w.compare.source}</p>
      </Screen>

      {/* 8 · quality (schema), the day begins */}
      <Screen id="quality" n={8} side="r" day>
        <Copy w={w} step={w.quality} icon={<Activity />} />
        <Schema side="r" caption={w.quality.schema}>
          <ul data-block="fp320" className={s.routes}>
            {w.quality.signals.map(([act, means], i) => (
              <li data-block="fp321" key={act} className={s.route} style={{ ["--i" as string]: i }}>
                <span data-block="fp322" className={s.routeName}>{act}</span>
                <span data-block="fp323" className={s.model}>{means}</span>
              </li>
            ))}
          </ul>
        </Schema>
      </Screen>

      {/* 9 · scripts (schema) */}
      <Screen id="scripts" n={9} side="l" day>
        <Schema side="l" caption={w.scripts.schema}>
          <ul data-block="fp330" className={s.runs}>{w.scripts.runs.map((r, i) => <li data-block="fp331" key={`${r}${i}`} style={{ ["--i" as string]: i }}>{r}</li>)}</ul>
          <p data-block="fp332" className={s.arrowDown} aria-hidden><ArrowDown /></p>
          <p data-block="fp333" className={s.scriptChip}><Repeat aria-hidden />{w.scripts.script}</p>
        </Schema>
        <Copy w={w} step={w.scripts} icon={<Repeat />} />
      </Screen>

      {/* 10 · two people */}
      <Screen id="two" n={10} day>
        <div data-block="fp340" className={s.centered}>
          <p data-block="fp341" className={s.kicker}><span data-block="fp342" aria-hidden className={s.tile}><Users /></span>{w.two.kicker}</p>
          <H3 data-block="fp343" className={s.h3}>{w.two.title}</H3>
          <P data-block="fp344" className={s.lead}>{w.two.lead}</P>
        </div>
        <div data-block="fp345" className={s.pair}>
          <div data-block="fp346" className={s.pairCard}><H4 data-block="fp347" className={s.h4}>{w.two.easy.name}</H4><P data-block="fp348" className={s.body}>{w.two.easy.text}</P></div>
          <div data-block="fp349" className={`${s.pairCard} ${s.pairOurs}`}><H4 data-block="fp350" className={s.h4}>{w.two.thrifty.name}</H4><P data-block="fp351" className={s.body}>{w.two.thrifty.text}</P></div>
        </div>
        <p data-block="fp352" className={s.friend}>{w.two.friend}</p>
      </Screen>

      {/* 11 · the turn to the visitor */}
      <Screen id="start" n={11} side="r" day>
        <div data-block="fp360" className={s.copy}>
          <H2 data-block="fp361" className={s.h3}>{w.end.title}</H2>
          <P data-block="fp362" className={s.body}>{w.end.text}</P>
          <div data-block="fp363" className={s.buttons}>
            <Link data-block="fp364" href={`/${lang}/admin/agent/subscription`} className={cn(btn, s.btn, s.btnPrimary)}>{w.end.cta}</Link>
          </div>
          <p data-block="fp365" className={s.small}>{w.end.hint}</p>
          <p data-block="fp366" className={s.limit}>{w.end.limit}</p>
        </div>
        <Phone shot={core} alt={w.alt.core} side="r" />
        <p data-block="fp367" className={s.shotCap}>{w.end.note}</p>
      </Screen>

      {/* 12 · the library: sunset into night */}
      <Screen id="map" n={12}>
        <div data-block="fp370" className={s.libHead}>
          <div data-block="fp371" className={s.copy}>
            <p data-block="fp372" className={s.kicker}><span data-block="fp373" aria-hidden className={s.tile}><MapIcon /></span>{w.library.kicker}</p>
            <H2 data-block="fp374" className={s.h2}>{w.library.title}</H2>
          </div>
          <P data-block="fp375" className={s.lead}>{w.library.lead}</P>
        </div>
        <ul data-block="fp376" className={s.grid}>
          <li data-block="fp377" className={`${s.gcard} ${s.tall}`}>
            <Image src={core} alt={w.alt.core} width={280} height={606} className={s.tallShot} />
            <span data-block="fp378" className={s.gname}>{w.library.tallA}</span>
          </li>
          {w.library.cards.slice(0, 4).map((c) => (
            <li data-block="fp379" key={c.title} className={s.gcard}>
              <span data-block="fp380" className={s.gsec}>{c.section}</span>
              <span data-block="fp381" className={s.gname}>{c.title}</span>
              <span data-block="fp382" className={s.gline}>{c.line}</span>
            </li>
          ))}
          <li data-block="fp383" className={`${s.gcard} ${s.tall}`}>
            <Image src={project} alt={w.alt.project} width={280} height={606} className={s.tallShot} />
            <span data-block="fp384" className={s.gname}>{w.library.tallB}</span>
          </li>
          {w.library.cards.slice(4).map((c) => (
            <li data-block="fp385" key={c.title} className={s.gcard}>
              <span data-block="fp386" className={s.gsec}>{c.section}</span>
              <span data-block="fp387" className={s.gname}>{c.title}</span>
              <span data-block="fp388" className={s.gline}>{c.line}</span>
            </li>
          ))}
        </ul>
        <p data-block="fp389" className={`${s.source} ${s.sourceLight}`}>{w.library.foot}</p>
      </Screen>

      {/* 13 · how this page was made: a sheet from a notebook */}
      <section data-block="fp390" id="made" className={s.madeWrap}>
        <article data-block="fp391" className={s.made}>
          <p data-block="fp392" className={s.madeTitle}><PenLine aria-hidden />{w.made.title}</p>
          <ol data-block="fp393" className={s.madeList}>{w.made.steps.map((t) => <li data-block="fp394" key={t}>{t}</li>)}</ol>
          <p data-block="fp395" className={s.madeSign}>{w.made.sign}</p>
        </article>
      </section>
    </div>
  )
}
