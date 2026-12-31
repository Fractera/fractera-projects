import type { ReactNode } from 'react'
import { Widget as ChromeName } from './dynamic/widget-dynamic-chrome-name'

// THE WIDGET OF THE BRANCH «chrome-name» (core step 1042, plan 11, part C): the one question of the page.
export const WIDGETS: Record<string, (lang: string) => ReactNode> = {
  'widget-dynamic-chrome-name': (lang) => <ChromeName lang={lang} />,
}
