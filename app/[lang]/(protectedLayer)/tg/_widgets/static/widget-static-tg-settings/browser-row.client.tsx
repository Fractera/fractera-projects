"use client"
// @local — the row «Браузер» of «Настройки» (core step 1012; Roma, 2026-12-26, Telegram 4793: «где вообще управление браузером», 4795: «настройки браузера должны жить внутри кнопки настройки»): the one door to its screens that never
// goes away. The orange plate of the home stands only while something is to be pressed. No such element on this node — no row. Bound to this widget.
// 1043, part W: where the node gives `chrome-open`, the row says the state of `lib/chrome/home.mjs`, the same the home and «Работа в браузере» show; elsewhere the words of the older element.
import { MousePointer2 } from "lucide-react"
import { TgRowView } from "@/components/tg/tg-row"
import { agoOf } from "@/lib/browser/ago.mjs"
import { type Reason, reasonOf } from "@/lib/browser/face"
import { useBrowserIs } from "@/lib/chrome/state.client"
import { checkWords, othersWords, wasLine } from "@/lib/chrome/words.mjs"
import { fill } from "../../../_libs/words"

export type BrowserRowUi = { title: string; hint: string; works: string; checking: string; off: string; on: string; none: string; why: Record<Reason, string> }

export function TgBrowserRow({ lang, ui }: { lang: string; ui: BrowserRowUi }) {
  const { is, last, gate: state } = useBrowserIs(lang)
  if (is === "former" && state?.here === false) return null
  // silent, or being looked at this minute: the row still opens its screens
  const why = state ? reasonOf(state) : null
  const hint = is && is !== "former" ? { checking: ui.checking, on: ui.on, others: othersWords(lang, 2).text, none: ui.none, out: ui.none, off: ui.off, unknown: checkWords(lang).unknown, busy: wasLine(last, lang), plan: wasLine(last, lang) }[is]
    : !is || !state ? ui.hint : why ? (state.allowed || why !== "forbidden" ? ui.why[why] : ui.off) : state.ready === "yes" && !state.stale && state.checkedAt ? fill(ui.works, { ago: agoOf(state.checkedAt, { lang }) }) : ui.hint
  return <TgRowView divided hint={hint} href={`/${lang}/browser`} media={<MousePointer2 aria-hidden className="size-[18px] fill-current" />} title={ui.title} tone="orange" />
}
