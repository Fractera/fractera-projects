import type { Metadata } from 'next'
import { childRoute } from '@/lib/branch-page'
import { tabOf } from '../_libs/tab'
import { WIDGETS } from '../_widgets'

// A page of the branch beside its root: `/<lang>/chrome-page/hq` — «Ваш Личный Штаб будет работать с этим браузером», opened by «Открыть браузер» of «Работа в браузере» (core step 1043, T3). Static and open to everybody, as the root: no mail, no name, no code on it.
const route = childRoute({ segments: ['(guestLayer)', 'chrome-page'], subPath: '/chrome-page', widgets: WIDGETS })

export const revalidate = 300
export const dynamicParams = true
export const generateStaticParams = route.generateStaticParams
export const generateMetadata = (props: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> => tabOf(route.generateMetadata(props))
export default route.Page
