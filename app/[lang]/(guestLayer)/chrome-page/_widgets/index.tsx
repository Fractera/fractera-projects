import type { ReactNode } from 'react'
import { Widget as Hq } from './static/widget-static-chrome-hq'
import { Widget as House } from './static/widget-static-chrome-page'

// THE WIDGETS OF THE BRANCH «chrome-page»: the picture the person looks for (core step 1042, plan 12) and the words of «Открыть браузер» (1043, T3).
export const WIDGETS: Record<string, (lang: string) => ReactNode> = {
  'widget-static-chrome-page': (lang) => <House lang={lang} />,
  'widget-static-chrome-hq': (lang) => <Hq lang={lang} />,
}
