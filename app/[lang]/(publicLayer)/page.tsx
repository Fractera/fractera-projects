import { rootPage } from '@/lib/branch-page'
import { WIDGETS } from './_widgets'

// Корень публичной ветки — главная. Слова — ./_data/{meta,en,ru}.json; дети ветки — ./_pages/<slug>/, их рисует ./[slug].
const page = rootPage({ segments: ['(publicLayer)'], subPath: '', titleInBody: true, crumbs: false, widgets: WIDGETS })

export const revalidate = 300
// The home page's title already carries the brand, so the shared «title | site» suffix is left off (Roma, Telegram 1884).
export async function generateMetadata(props: Parameters<typeof page.generateMetadata>[0]) {
  const meta = await page.generateMetadata(props)
  const title = meta.openGraph?.title
  return typeof title === "string" && title ? { ...meta, title: { absolute: title } } : meta
}
export default page.Page
