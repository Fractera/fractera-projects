// @local — the home page of this element: the landing «what Fractera projects are» (step 2), one route's widget; its parts are shadcn primitives and the typography
import "@fontsource-variable/geologica/wght.css"
import "@fontsource-variable/shantell-sans/wght.css"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowDown, CalendarClock, Equal, FileText, Github, Map as MapIcon, MessageCircle, Minus, Plus, Route, Scale, Smartphone, Sparkles, Sunrise, Users } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { H1, H2, H3, P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import homeEn from "@/app/[lang]/(publicLayer)/_data/en.json"
import homeRu from "@/app/[lang]/(publicLayer)/_data/ru.json"
import core from "./phone-screen-core.webp"
import project from "./phone-screen-project.webp"
import { FilmHeroPause } from "@/_tools/phone-film/client/phone-film.client"
import heroEn from "@/_tools/phone-film/scenarios/fractera-hero/hero.en.json"
import heroRu from "@/_tools/phone-film/scenarios/fractera-hero/hero.json"
import { CookieBanner } from "@/app/[lang]/_components/cookie-banner/cookie-banner.client"
import { getAppConfig } from "@/config/app-config"
import { featureOn } from "@/config/platform-config"
import { needsCookieBanner } from "@/lib/policy-tools"
import { QrCode } from "./qr-code"
import ChatCard from "@/_tools/phone-film/client/chat-card"
import { Callout } from "./callout.client"
import { HqScreen } from "./hq-screen"
import { StageMotion } from "./stage-motion.client"
import { HeroPhoneFilm, HeroSwarm } from "./hero-film.client"
import { landingWords } from "./words"
import { AnatomyScene, ForkScene, PlanScene, ReviewScene, RoutingScene } from "./scenes.client"
import { Copy, Recipe, Screen, type Side } from "./screen-parts"
import s from "./landing.module.css"

// The landing «what Fractera projects are». Roma (Telegram 1656, 2026-12-16): «ровно точно такой же решение … говорить пользователю о том что
// такое проекты Fractera». One long scroll = one Tuesday around ONE example; a real phone stands where a real screen exists, the other
// pictures are drawn schemas and say so. The look follows the pattern sheet `study/2026-12-16-design-fractera-ai/notes.md` — behaviour and
// rhythm only, never its code. The page is finished without JavaScript; `StageMotion` adds the desktop motion over it (hover + wide + no reduced motion).

type PhoneSrc = typeof core

/** A drawn iPhone around a real screenshot: a flat device (no per-slice 3D), tilted by CSS; on a wide screen with a mouse the island turns it with the pointer. */
function Phone({ shot, alt, side, film, screen, after, children }: { shot?: PhoneSrc; alt?: string; side: Side; film?: ReactNode; screen?: ReactNode; after?: ReactNode; children?: ReactNode }) {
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
      {after}
    </div>
  )
}

/** A scene alone at the width of its column — no tilt, no card around it — with one small caption under it. */
function SceneStage({ caption, children }: { caption?: string; children: ReactNode }) {
  return (
    <div data-block="fp540" className={s.sceneStage}>
      <div data-block="fp541" className={s.sceneRoom}>{children}</div>
      <p data-block="fp542" className={s.cap}>{caption}</p>
    </div>
  )
}

const REPO = "https://github.com/Fractera/web4-node-starter-kit"

export function FracteraProjects({ lang }: { lang: string }) {
  const w = landingWords(lang)
  const btn = buttonVariants({ variant: "bare", size: "bare" })
  const meta = lang === "ru" ? homeRu : homeEn
  const cfg = getAppConfig()
  const ld = JSON.stringify({
    "@context": "https://schema.org", "@type": "WebPage", name: meta.title, description: meta.description, inLanguage: lang,
    about: { "@type": "Thing", name: "Fractera", sameAs: "https://github.com/Fractera/web4-node-starter-kit" },
    mentions: { "@type": "Thing", name: "Claude Duet", sameAs: "https://claude.com/product/claude-duet" },
  })
  return (
    <div data-block="fp001" className={`${s.root} dark`} data-landing>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: lang, mainEntity: w.faq.items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a.join("") } })) }) }} />
      {/* the template's banner, on this page whether or not the site's switch is on (the layout draws it when it is) */}
      {!(featureOn("cookieBanner") || needsCookieBanner(cfg)) && <CookieBanner lang={lang} strings={w.cookie} href={`https://fractera.ai/${lang === "ru" ? "ru" : "en"}/cookies`} />}
      <StageMotion />

      {/* 1 · hero: night, the film's place is the phone */}
      <Screen id="top" n={1} side="r" behind={<div data-block="fp400" aria-hidden className={s.swarmLayer}><HeroSwarm lang={lang} /></div>}>
        <div data-block="fp140" className={s.copy}>
          <p data-block="fp141" className={s.badges}>
            <span data-block="fp142" className={s.badge}><span data-block="fp143" aria-hidden className={s.tile}><Sparkles /></span>{w.brand}</span>
            <a data-block="fp144" href={REPO} className={s.pill}><Github aria-hidden />{w.pill}</a>
          </p>
          <H1 data-block="fp145" className={s.h1}>{w.hero.title}</H1>
          <p data-block="fp146" className={s.sub}>{w.hero.sub}</p>
          <P data-block="fp147" className={s.lead}>{w.hero.lead}</P>
          <div data-block="fp148" className={s.buttons}>
            <Link data-block="fp149" href="#hub" className={cn(btn, s.heroBtn, s.heroPrimary)}>{w.hero.primary}<svg aria-hidden viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></svg></Link>
            <Link data-block="fp150" href="#compare" className={cn(btn, s.heroBtn, s.heroGhost)}>{w.hero.second}</Link>
            <a data-block="fp151" href={REPO} aria-label={w.hero.source} title={w.hero.source} className={cn(btn, s.heroBtn, s.heroGhost, s.heroGit)}><Github aria-hidden /><span data-block="fp152" className={s.heroGitText}>{w.hero.source}</span></a>
          </div>
          <Recipe label={w.hero.recipeLabel} text={w.hero.recipe} />
        </div>
        <Phone film={<HeroPhoneFilm lang={lang} />} side="r" after={<FilmHeroPause words={(lang === "en" ? heroEn : heroRu).controls} className={s.heroPause} />} />
        <p data-block="fp157" className={s.shotCap}>{w.hero.caption}</p>
      </Screen>

      {/* 2 · hub */}
      <Screen id="hub" n={2} side="l">
        <div data-block="fp548" className={s.duoBox}>
          <div data-block="fp530" className={s.duo}>
            <Phone shot={core} alt={w.alt.core} side="l" />
            <Phone screen={<HqScreen lang={lang} label={w.alt.hq} />} side="r" />
            <Callout text={w.hub.pult} side="l" delay={0.3} className={s.calloutL} />
            <Callout text={w.hub.hq} side="r" delay={1.5} className={s.calloutR} />
          </div>
          <p data-block="fp158" className={s.duoCap}>{w.hub.caption}</p>
        </div>
        <Copy w={w} step={w.hub} icon={<Smartphone />} />
      </Screen>

      {/* 3–6 · the four steps, each with its scene */}
      <Screen id="routing" n={3} side="r">
        <Copy w={w} step={w.route} icon={<MessageCircle />} />
        <SceneStage caption={w.route.caption}><RoutingScene lang={lang} /></SceneStage>
      </Screen>

      <Screen id="models" n={4} side="l">
        <SceneStage caption={w.fork.caption}><ForkScene lang={lang} /></SceneStage>
        <Copy w={w} step={w.fork} icon={<Route />} />
      </Screen>

      <Screen id="plan" n={5} side="r">
        <Copy w={w} step={w.plan} icon={<CalendarClock />} />
        <SceneStage caption={w.plan.caption}><PlanScene lang={lang} /></SceneStage>
      </Screen>

      <Screen id="anatomy" n={6} side="l">
        <SceneStage caption={w.anatomy.caption}><AnatomyScene lang={lang} /></SceneStage>
        <Copy w={w} step={w.anatomy} icon={<FileText />} />
      </Screen>

      {/* the map of where matters lie, after step 4 */}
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
            <div data-block="fp550" className={s.tallChat}><ChatCard title={w.library.chat.title} sub={w.library.chat.sub} mark={w.library.chat.mark} /></div>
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

      {/* the morning review: the Secretary sorts out old matters (Roma, Telegram 3030–3045), between the map and the comparison */}
      <Screen id="review" n={13} side="r">
        <Copy w={w} step={w.review} icon={<Sunrise />} />
        <SceneStage caption={w.review.caption}><ReviewScene lang={lang} /></SceneStage>
      </Screen>

      {/* 7 · the honest comparison: the sun rises, three cards fan out */}
      <Screen id="compare" n={7}>
        <div data-block="fp300" className={s.cmpHead}>
          <div data-block="fp301" className={s.copy}>
            <p data-block="fp302" className={s.kicker}><span data-block="fp303" aria-hidden className={s.tile}><Scale /></span>{w.compare.kicker}</p>
            <H2 data-block="fp304" className={cn("font-sans", s.h3)}>{w.compare.title}</H2>
          </div>
          <div data-block="fp305" className={s.cmpText}>
            {w.compare.text.map((p) => <P data-block="fp306" key={p} className={s.body}>{p}</P>)}
          </div>
        </div>
        <div data-block="fp308" className={s.fan}>
          {([["duet", w.compare.duet], ["both", w.compare.both], ["ours", w.compare.ours]] as const).map(([k, c]) => (
            <div data-block="fp309" key={k} className={`${s.fanCard} ${s[`fan_${k}`]}`}>
              <p data-block="fp310" className={s.fanTag}>{c.tag}</p>
              <p data-block="fp311" className={s.fanName}>{c.name}</p>
              <ul data-block="fp312">
                {c.items.map(([sign, point, line]) => {
                  const Mark = sign === "+" ? Plus : sign === "-" ? Minus : Equal
                  return (
                    <li data-block="fp313" key={point}>
                      <span data-block="fp551" role="img" aria-label={sign === "-" ? "−" : sign} className={s.mark} data-sign={sign}><Mark aria-hidden /></span>
                      <span data-block="fp552" className={s.point}><b data-block="fp553">{point}</b><span data-block="fp554">{line}</span></span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
        <p data-block="fp314" className={s.source}>{w.compare.source}</p>
      </Screen>

      {/* 10 · two people */}
      <Screen id="two" n={10} day>
        <div data-block="fp340" className={s.centered}>
          <p data-block="fp341" className={s.kicker}><span data-block="fp342" aria-hidden className={s.tile}><Users /></span>{w.two.kicker}</p>
          <H2 data-block="fp343" className={cn("font-sans", s.h3)}>{w.two.title}</H2>
          <P data-block="fp344" className={s.lead}>{w.two.lead}</P>
        </div>
        <div data-block="fp345" className={s.pair}>
          <div data-block="fp346" className={s.pairCard}><H3 data-block="fp347" className={s.h4}>{w.two.easy.name}</H3><P data-block="fp348" className={s.body}>{w.two.easy.text}</P></div>
          <div data-block="fp349" className={`${s.pairCard} ${s.pairOurs}`}><H3 data-block="fp350" className={s.h4}>{w.two.thrifty.name}</H3><P data-block="fp351" className={s.body}>{w.two.thrifty.text}</P></div>
        </div>
        <p data-block="fp352" className={s.friend}>{w.two.friend}</p>
      </Screen>

      {/* 11 · the turn to the visitor */}
      <Screen id="start" n={11} side="r" day after={<p data-block="fp367" className={s.nightCap}>{w.end.note}</p>}>
        <div data-block="fp360" className={s.copy}>
          <H2 data-block="fp361" className={s.h3}>{w.end.title}</H2>
          <P data-block="fp362" className={s.body}>{w.end.text}</P>
          <div data-block="fp363" className={s.buttons}>
            <Link data-block="fp364" prefetch={false} href={`/${lang}/admin/agent/subscription`} className={cn(btn, s.btn, s.btnPrimary)}>{w.end.cta}</Link>
          </div>
          <p data-block="fp365" className={s.small}>{w.end.hint}</p>
          <p data-block="fp366" className={s.waysLead}>{w.end.lead}</p>
          <div data-block="fp368" className={s.ways}>
            {w.end.ways.map((c) => (
              <div data-block="fp369" key={c.name} className={s.way}>
                <p data-block="fp545" className={s.wayTag}>{c.tag}</p>
                <H3 data-block="fp546" className={s.wayName}>{c.name}</H3>
                <P data-block="fp547" className={s.wayText}>{c.text}</P>
              </div>
            ))}
          </div>
          <p data-block="fp561" className={s.qrLine}>{w.end.qr.line}</p>
          <div data-block="fp562" className={s.qrs}>
            {w.end.qr.stores.map((st) => (
              <div data-block="fp563" key={st.href} className={s.qr}>
                <QrCode text={st.href} label={st.aria} />
                <a data-block="fp564" href={st.href} className={s.qrLink}>{st.label}</a>
              </div>
            ))}
          </div>
        </div>
        <Phone shot={core} alt={w.alt.core} side="r" />
      </Screen>

      {/* 13 */}
      <section data-block="fp390" id="made" className={s.madeWrap}>
        <picture>
          <source media="(max-width: 68rem)" srcSet="/film/fractera-beach/beach-phone.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element -- decoration with its own phone crop */}
          <img className={s.beach} src="/film/fractera-beach/beach.webp" alt="" loading="lazy" />
        </picture>
        <article data-block="fp391" className={s.made}>
          <H2 data-block="fp392" className={s.madeTitle}>{w.made.title}</H2>
          <div data-block="fp393" className={s.madeList}>{w.made.steps.map((t) => <p data-block="fp394" key={t}>{t}</p>)}</div>
          <p data-block="fp395" className={s.madeSign}>{w.made.sign}</p>
        </article>
      </section>

      {/* 13 · how this page was made: a sheet from a notebook */}
      {/* the questions, drawn as on design.fractera.ai; the questions now close the page, just above the footer */}
      <section data-block="fp580" id="faq" aria-labelledby="faq-heading" className={s.faqWrap}>
        <div data-block="fp581" className={s.faq}>
          <H2 data-block="fp582" id="faq-heading">{w.faq.title}</H2>
          <dl data-block="fp583" className="mt-6 flex flex-col gap-4">
            {w.faq.items.map((it) => (
              <div data-block="fp584" key={it.q} className="rounded-2xl border border-border bg-muted/40 p-5">
                <dt data-block="fp585" className="text-base font-semibold text-foreground">{it.q}</dt>
                <dd data-block="fp586" className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                  {it.a.length === 3
                    ? <>{it.a[0]}<a data-block="fp587" href={`https://fractera.ai/${lang === "ru" ? "ru" : "en"}`} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-2">{it.a[1]}</a>{it.a[2]}</>
                    : it.a[0]}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  )
}
