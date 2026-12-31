import type { Metadata } from 'next'
import { rootPage } from '@/lib/branch-page'
import { WIDGETS } from './_widgets'

// `/<lang>/chrome-page` — the page with the orange house (core step 1042, plan 12; the tab of the agreed drawing 71): the agent opens it in the person's Chrome by their press, and they say in the HQ whether they see it.
// A branch of its own, because `/browser` is locked and that Chrome is signed in to nothing here. 🔒 Static, the same for everybody, with no data and no code in its address.
// 🔒 In no search and no map: `robots` here; the site map and `llms.txt` list the public layer alone, and this branch stands in the guest one.
const page = rootPage({ segments: ['(guestLayer)', 'chrome-page'], subPath: '/chrome-page', widgets: WIDGETS })

// 1043 (the architect, 31 December, 6623: «ты открыл вкладку, но не перешёл на неё»): a tab may open behind another one, so it names itself in the strip — its title calls, its icon is the house, not the icon of the app.
// 🔒 The icon is written into the markup itself: that Chrome asks nobody for it, and no lock and no cache of `/icons` stands between.
const HOUSE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#f97316"/><g transform="translate(4 4)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6"/></g></svg>')}`

export const revalidate = 300
export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { title, description } = await page.generateMetadata(props)
  // the tab says the very words of the picture in the window (`clickHere`), with no name of the site after them
  const words = title && typeof title === 'object' && 'absolute' in title ? title.absolute.split(' | ')[0] : String(title ?? '')
  return { title: { absolute: words }, description, robots: { index: false, follow: false }, icons: { icon: [{ url: HOUSE, type: 'image/svg+xml', sizes: 'any' }] }, alternates: null, openGraph: null, twitter: null }
}
export default page.Page
