import type { Metadata } from 'next'
import { rootPage } from '@/lib/branch-page'
import { WIDGETS } from './_widgets'

// `/<lang>/chrome-name` — «Чей это Chrome?» (core step 1042, part 2, plan 11, part C; the agreed drawing 2): the agent opens it in a Chrome of the person by their press, the person
// types its Google mail, and the HQ knows this Chrome in its list. A branch of its own, because `/browser` is locked and this Chrome is signed in to nothing here.
// 🔒 Its lock is the one-time code in the address (`lib/chrome/store.mjs`), asked by the door `api/name`; the page itself is the same static one for everybody and shows nothing of the HQ.
// 🔒 In no search and no map: `robots` here; the site map and `llms.txt` list the public layer alone, and this branch stands in the guest one.
const page = rootPage({ segments: ['(guestLayer)', 'chrome-name'], subPath: '/chrome-name', widgets: WIDGETS })

export const revalidate = 300
export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { title, description } = await page.generateMetadata(props)
  // the address carries a code: it goes to nobody as a referrer, and nothing invites to share it
  return { title, description, robots: { index: false, follow: false }, referrer: 'no-referrer', alternates: null, openGraph: null, twitter: null }
}
export default page.Page
