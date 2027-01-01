// @local — the tab of «Открыть браузер» (core step 1043, T3; the drawing t-open-browser, agreed in Telegram 6718): which of their browsers the HQ works with. 🔒 Its address is open to everybody: no mail and no name on it. Words from the server, no script.
import { MousePointer2 } from "lucide-react"
import { H2 } from "@/components/ui/typography"

const WORDS: Record<string, { title: string; text: string }> = {
  ru: { title: "Ваш Личный Штаб будет работать с этим браузером", text: "Вкладку можно закрыть." },
  en: { title: "Your Personal HQ will work with this browser", text: "You can close this tab." },
}

export function Widget({ lang }: { lang: string }) {
  const w = WORDS[lang] ?? WORDS.en
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[color-mix(in_oklab,var(--tg-tile-blue)_5%,var(--tg-card))] px-5 text-foreground" data-block="chrome-hq" data-tg-app="">
      <div className="flex flex-col items-center gap-7 text-center" data-app-column="" data-block="chrome-hq-words">
        <span aria-hidden className="grid size-32 place-items-center rounded-[32px] bg-(--tg-tile-green) text-(--tg-tile-fg)"><MousePointer2 className="size-14 fill-current" strokeWidth={1.5} /></span>
        <H2 aria-level={1} className="max-w-3xl text-balance font-bold text-[32px] normal-case leading-tight tracking-normal md:text-[46px]" data-block="chq01" variant="ui">{w.title}</H2>
        <p className="text-(--tg-quiet) text-[19px] md:text-[24px]" data-block="chq02">{w.text}</p>
      </div>
    </div>
  )
}
