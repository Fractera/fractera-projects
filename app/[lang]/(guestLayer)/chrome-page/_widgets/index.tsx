import type { ReactNode } from 'react'
import { Widget as House } from './static/widget-static-chrome-page'

// THE WIDGET OF THE BRANCH «chrome-page» (core step 1042, plan 12): the picture the person looks for.
export const WIDGETS: Record<string, (lang: string) => ReactNode> = {
  'widget-static-chrome-page': (lang) => <House lang={lang} />,
}
