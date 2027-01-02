import type { ReactNode } from 'react'
import { isPage } from '@/lib/chrome/site.mjs'
import { Widget as Connect } from './dynamic/widget-dynamic-browser-connect'
import { Widget as Journal } from './dynamic/widget-dynamic-browser-journal'
import { Widget as Sites } from './dynamic/widget-dynamic-browser-sites'
import { sitesUi } from './dynamic/widget-dynamic-browser-sites/sites.i18n'
import { Widget as Why } from './dynamic/widget-dynamic-browser-why'
import { Widget as Work } from './dynamic/widget-dynamic-browser-work'

// THE WIDGETS OF THE BRANCH «browser» (core step 1012-2; the agreed screens). Each asks the branch's door `api/browser` after its first frame.
export const WIDGETS: Record<string, (lang: string) => ReactNode> = {
  // 4 and 6: the switches, the live state, the sheet «Сначала подключим браузер»
  'widget-dynamic-browser-work': (lang) => <Work lang={lang} />,
  // 5: the exact reason, among all there are
  'widget-dynamic-browser-why': (lang) => <Why lang={lang} />,
  'widget-dynamic-browser-journal': (lang) => <Journal lang={lang} />,
  // 7–9: the helper that connects, step by step
  'widget-dynamic-browser-connect': (lang) => <Connect lang={lang} />,
  // core step 1043, part W2: the permissions by site, the list
  'widget-dynamic-browser-sites': (lang) => <Sites lang={lang} />,
}

/** The addresses with no folder of their own (`[...slug]/page.tsx`): one site with its three switches — /browser/sites/restaurant, /browser/sites/barbershop. */
export function virtualScreen(slug: string, lang: string): { title: string; draw: () => ReactNode } | null {
  const page = /^sites\/([a-z]+)$/.exec(slug)?.[1]
  return isPage(page) ? { title: sitesUi(lang).names[page], draw: () => <Sites lang={lang} page={page} /> } : null
}
