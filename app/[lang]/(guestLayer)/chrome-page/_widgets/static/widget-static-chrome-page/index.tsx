// @local — the orange house (core step 1042, plan 12; the agreed drawing signs-1, part V of 1043): the person finds it by eye among their tabs, reads which computer it is and presses the button there. The house and the words from the server; the signs and the button — `computer.client.tsx`.
import { House } from "lucide-react"
import { H2 } from "@/components/ui/typography"
import { Computer, type ComputerWords } from "./computer.client"

const WORDS: Record<string, { title: string } & ComputerWords> = {
  ru: { title: "Это ваш компьютер", key: "Управлять этим компьютером", done: "Готово. Вернитесь к телефону.", other: "Вы уже выбрали другой компьютер.", used: "Кнопка уже нажата. Вернитесь к телефону.", late: "Время вышло. Откройте домик с телефона ещё раз.", lost: "Нет связи. Нажмите ещё раз." }, // @person — their own computer, where the agent has opened this very tab
  en: { title: "This is your computer", key: "Control this computer", done: "Done. Go back to your phone.", other: "You have already chosen another computer.", used: "The button was pressed already. Go back to your phone.", late: "The time is over. Open the house from your phone again.", lost: "No connection. Press it once more." }, // @person — their own computer, where the agent has opened this very tab
}

export function Widget({ lang }: { lang: string }) {
  const { title, ...words } = WORDS[lang] ?? WORDS.en
  // `data-tg-app` — no header, footer or banner of the site: there is one picture to see
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[color-mix(in_oklab,var(--tg-tile-orange)_9%,var(--tg-card))] px-4 text-foreground" data-block="chrome-page" data-tg-app="">
      <div className="flex flex-col items-center gap-6 text-center md:gap-10" data-app-column="" data-block="chrome-page-house">
        <span aria-hidden className="grid size-48 place-items-center rounded-[54px] md:size-[230px] md:rounded-[64px] bg-[color-mix(in_oklab,var(--tg-tile-red)_45%,var(--tg-tile-orange))] text-(--tg-tile-fg)"><House className="size-28 md:size-[134px]" strokeWidth={1.9} /></span>
        <H2 data-block="iscbg" aria-level={1} className="text-balance font-semibold text-[34px] normal-case leading-tight tracking-normal md:text-[42px]" variant="ui">{title}</H2>
        <Computer lang={lang} words={words} />
      </div>
    </div>
  )
}
