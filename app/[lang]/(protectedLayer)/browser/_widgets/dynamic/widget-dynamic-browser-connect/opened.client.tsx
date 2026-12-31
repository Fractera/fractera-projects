"use client"
// @local — the page is open (core step 1042, part 2, the agreed drawing 3): the site, whose Chrome it is, what stands on the page and its picture. The end of the connect window.
import { TgNotice } from "@/components/tg/tg-notice"
import { Button } from "@/components/ui/button"
import type { ConnectUi } from "./ui.i18n"

export type Page = { site: string; mail: string; picture: string | null; sentence: string | null }

export function OpenedPage({ page, ui, onBack, onManage }: { page: Page; ui: ConnectUi["done"]; onBack: () => void; onManage: () => void }) {
  const key = "h-11 rounded-[11px] text-[length:var(--fs-body)]"
  const body = (
    <div className="mt-3 mb-1.5 flex flex-col gap-3" data-block="browser-opened">
      {/* eslint-disable-next-line @next/next/no-img-element -- it comes through this element's own locked door and lives a day */}
      {page.picture ? <img alt={ui.picture.replace("{site}", page.site)} className="aspect-[1440/778] w-full rounded-xl bg-muted object-cover object-top ring-1 ring-border" data-block="brope3" src={page.picture} /> : null}
      {page.sentence ? <p className="text-pretty text-[length:var(--fs-body)] leading-snug" data-block="brope4">{ui.stands.replace("{what}", () => page.sentence ?? "")}</p> : null}
    </div>
  )
  return (
    <TgNotice about={page.site} body={body} text={ui.text} title={ui.title} tone="done" whose={page.mail}>
      <Button className={key} onClick={onBack} type="button">{ui.back}</Button>
      <Button className={key} onClick={onManage} type="button" variant="secondary">{ui.manage}</Button>
    </TgNotice>
  )
}
