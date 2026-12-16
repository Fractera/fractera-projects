"use client"
// @local — the Mini App's four order tabs standing still on «Актуальные» inside the landing's picture of the screen.
import { TgSortTabs } from "@/app/[lang]/(protectedLayer)/tg/_widgets/dynamic/widget-dynamic-tg-projects/sorts.client"
import type { TreeUi } from "@/app/[lang]/(protectedLayer)/tg/_widgets/dynamic/widget-dynamic-tg-projects/ui.i18n"

export function HqTabs({ ui }: { ui: TreeUi }) {
  return <TgSortTabs value="actual" onChange={() => {}} ui={ui} />
}
