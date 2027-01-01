import type { Metadata } from 'next'
import { rootPage } from '@/lib/branch-page'
import { tabOf } from './_libs/tab'
import { WIDGETS } from './_widgets'

// `/<lang>/chrome-page` — the page with the orange house (core step 1042, plan 12; the tab of the agreed drawing 71): the agent opens it in the person's Chrome by their press, and they say in the HQ whether they see it.
// A branch of its own, because `/browser` is locked and that Chrome is signed in to nothing here. 🔒 Static, the same for everybody, with no data and no code in its address.
// 🔒 In no search and no map: `robots` here; the site map and `llms.txt` list the public layer alone, and this branch stands in the guest one.
const page = rootPage({ segments: ['(guestLayer)', 'chrome-page'], subPath: '/chrome-page', widgets: WIDGETS })

export const revalidate = 300
export const generateMetadata = (props: { params: Promise<{ lang: string }> }): Promise<Metadata> => tabOf(page.generateMetadata(props))
export default page.Page
