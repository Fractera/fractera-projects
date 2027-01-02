// @local — «Разрешения по сайтам» (core step 1043, part W2; the agreed drawing sites-1): the list of the sites, and one site with its three switches (`page`). The head from the server, how the switches stand asks the door.
import { TgBranchHead } from "@/components/tg/tg-branch-head"
import { nameOf, type Page } from "@/lib/chrome/site.mjs"
import { OneSite, SiteList } from "./sites.client"
import { sitesUi } from "./sites.i18n"

export function Widget({ lang, page = null }: { lang: string; page?: Page | null }) {
  const ui = sitesUi(lang), base = `/${lang}/browser`
  return (
    <div className="flex flex-col pb-10" data-app-column="" data-block="browser-sites">
      <TgBranchHead back={{ href: page ? `${base}/sites` : base, label: ui.back }} line={page ? nameOf(page) : ui.line} title={page ? ui.names[page] : ui.title} />
      {page ? <OneSite lang={lang} page={page} ui={ui} /> : <SiteList lang={lang} ui={ui} />}
    </div>
  )
}
