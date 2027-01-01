import type { Metadata } from 'next'

// 1043 (the architect, 31 December, 6623: «ты открыл вкладку, но не перешёл на неё»): a tab may open behind another one, so it names itself in the strip — its title calls, its icon is the house, not the icon of the app.
// 🔒 The icon is written into the markup itself: that Chrome asks nobody for it, and no lock and no cache of `/icons` stands between.
const HOUSE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#f97316"/><g transform="translate(4 4)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6"/></g></svg>')}`

/** What the tab of a page of this branch says: its very title, with no name of the site after it, and the house; in no search and no map. */
export async function tabOf(made: Promise<Metadata>): Promise<Metadata> {
  const { title, description } = await made
  const words = title && typeof title === 'object' && 'absolute' in title ? title.absolute.split(' | ')[0] : String(title ?? '')
  return { title: { absolute: words }, description, robots: { index: false, follow: false }, icons: { icon: [{ url: HOUSE, type: 'image/svg+xml', sizes: 'any' }] }, alternates: null, openGraph: null, twitter: null }
}
