// @local — «Чей это Chrome?» (core step 1042, plan 11, part C, the agreed drawing 2): the words from the server, the question is an island.
import { nameUi } from "./ui.i18n"
import { ChromeName } from "./name.client"

export function Widget({ lang }: { lang: string }) {
  // `data-tg-app` — no header, footer or banner of the site: the person came here for one answer
  return (
    <div className="flex min-h-dvh bg-[color-mix(in_oklab,var(--tg-page)_35%,var(--tg-card))] text-foreground" data-block="chrome-name" data-tg-app="">
      <div className="grid place-items-center px-4 py-8" data-app-column="" data-block="chrome-name-column"><ChromeName lang={lang} ui={nameUi(lang)} /></div>
    </div>
  )
}
