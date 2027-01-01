// @local — «Работа в браузере» (core step 1012-2, the agreed screens 4 and 6): the head from the server, the rest asks the door.
import { TgBranchHead } from "@/components/tg/tg-branch-head"
import { computerPickWords } from "@/_tools/tool-computer-pick/types/computer-pick.i18n"
import { browserWords } from "../../../_libs/words.i18n"
import { Work } from "./work.client"

export function Widget({ lang }: { lang: string }) {
  const w = browserWords(lang)
  return (
    <div className="flex flex-col pb-10" data-app-column="" data-block="browser-work">
      <TgBranchHead back={{ href: `/${lang}/tg`, label: w.back }} line={w.line} title={w.title} />
      <Work lang={lang} pick={computerPickWords(lang)} words={w} />
    </div>
  )
}
