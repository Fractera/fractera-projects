// @local — the helper that connects the browser (core steps 1012-2, 1042): the words from the server, the talk is an island.
import { computerPickWords } from "@/_tools/tool-computer-pick/types/computer-pick.i18n"
import { pictureWords } from "../../../_libs/pictures.i18n"
import { browserWords } from "../../../_libs/words.i18n"
import { Connect } from "./connect.client"
import { roadUi } from "./road.i18n"
import { showUi } from "./show.i18n"
import { connectUi } from "./ui.i18n"

export function Widget({ lang }: { lang: string }) {
  return <Connect lang={lang} pick={computerPickWords(lang)} pictures={pictureWords(lang)} road={roadUi(lang)} show={showUi(lang)} ui={connectUi(lang)} workWord={browserWords(lang).title} />
}
