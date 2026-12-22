// @local — the second phone of the landing's screen 2: the Mini App's «Projects» home as it is today, drawn by the Mini App's own
// components with sample numbers (Roma, 2026-12-16: nothing invented). The head is the markup of `TgHead` without its `h1` — the page
// has one already. A picture of a screen, not a control: `inert`, described by `label`.
import { Menu } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Eyebrow } from "@/components/ui/typography"
import { TgGroup, TgRow } from "@/components/tg/tg-list"
import raw from "@/app/[lang]/(protectedLayer)/tg/_data/projects.json"
import { TgNumberCells } from "@/app/[lang]/(protectedLayer)/tg/_components/tg-numbers"
import { plural } from "@/app/[lang]/(protectedLayer)/tg/_libs/words"
import { TgMarks } from "@/app/[lang]/(protectedLayer)/tg/_widgets/dynamic/widget-dynamic-tg-projects/marks.client"
import { projectsUi } from "@/app/[lang]/(protectedLayer)/tg/_widgets/dynamic/widget-dynamic-tg-projects/ui.i18n"
import { HqTabs } from "./hq-tabs.client"
import s from "./landing.module.css"

type Words = { en: string; [lang: string]: string | undefined }
type Section = { slug: string; title: Words; groups: { slug: string; icon?: string; title: Words; line?: Words }[] }

// Sample marks of four directions: how many matters are late, in progress, done.
const SAMPLE = [{ overdue: 0, active: 2, done: 5 }, { overdue: 1, active: 1, done: 0 }, { overdue: 0, active: 3, done: 2 }, { overdue: 0, active: 0, done: 4 }]

export function HqScreen({ lang, label }: { lang: string; label: string }) {
  const ui = projectsUi(lang)
  const sections = (raw as unknown as { sections: Section[] }).sections
  const groups = sections.flatMap((x) => x.groups)
  const pick = (w?: Words) => (w ? w[lang] || w.en : null)
  const rows = sections.slice(0, SAMPLE.length).map((x) => x.groups[0])
  return (
    <div data-block="fp500" role="img" aria-label={label} className={s.appFit}>
      <div data-block="fp501" inert className={s.app}>
        <div data-block="fp502" className="flex flex-col gap-1 px-4 pt-3 pb-1">
          <div data-block="fp503" className="flex items-center gap-3">
            <span data-block="fp504" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tg-card)]"><Menu aria-hidden className="size-5" /></span>
            <p data-block="fp505" className={s.appTitle}>{ui.title}</p>
          </div>
          <p data-block="fp506" className="pl-[52px] text-[length:var(--fs-small)] text-muted-foreground">{plural(ui.line, groups.length, lang)}</p>
        </div>
        <div data-block="fp507" className="flex flex-col gap-5 px-3">
          <TgNumberCells cells={[{ value: 128, label: plural(ui.tree.numbers.records, 128, lang) }, { value: 14, label: ui.tree.numbers.withTasks }, { value: 3, label: plural(ui.tree.numbers.today, 3, lang) }]} loading={ui.tree.numbers.loading} />
          <HqTabs ui={ui.tree} />
          <TgGroup>
            {rows.map((g, i) => <TgRow key={g.slug} icon={g.icon} title={pick(g.title) ?? g.slug} hint={pick(g.line)} href="#hub" divided={i > 0} marks={<TgMarks marks={SAMPLE[i]} ui={ui.tree.marks} />} />)}
          </TgGroup>
          <div data-block="fp508" className="flex flex-col gap-2">
            <Eyebrow data-block="fp509" className="px-1 text-muted-foreground tracking-wider">{ui.allDirections}</Eyebrow>
            <div data-block="fp510" className="flex flex-wrap gap-2">
              {sections.map((x) => <span data-block="fp511" className={buttonVariants({ variant: "secondary", size: "sm", className: "rounded-full bg-[var(--tg-card)]" })} key={x.slug}>{pick(x.title)}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
