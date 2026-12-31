// @local — the orange house (core step 1042, plan 12; the tab of the agreed drawing 71): the person finds it by eye among their tabs. Words from the server, no script.
import { House } from "lucide-react"
import { H2 } from "@/components/ui/typography"

const WORDS: Record<string, string> = { ru: "Это ваш компьютер", en: "This is your computer" } // @person — their own computer, where the agent has opened this very tab

export function Widget({ lang }: { lang: string }) {
  // `data-tg-app` — no header, footer or banner of the site: there is one picture to see
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[color-mix(in_oklab,var(--tg-tile-orange)_9%,var(--tg-card))] px-4 text-foreground" data-block="chrome-page" data-tg-app="">
      <div className="flex flex-col items-center gap-6 text-center" data-app-column="" data-block="chrome-page-house">
        <span aria-hidden className="grid size-48 place-items-center rounded-[54px] bg-[color-mix(in_oklab,var(--tg-tile-red)_45%,var(--tg-tile-orange))] text-(--tg-tile-fg)"><House className="size-28" strokeWidth={1.9} /></span>
        <H2 data-block="iscbg" aria-level={1} className="text-balance font-semibold text-[34px] normal-case leading-tight tracking-normal md:text-[34px]" variant="ui">{WORDS[lang] ?? WORDS.en}</H2>
      </div>
    </div>
  )
}
