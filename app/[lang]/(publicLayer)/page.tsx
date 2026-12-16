import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { rootPage } from '@/lib/branch-page'
import { WIDGETS } from './_widgets'

// Корень публичной ветки — главная. Слова — ./_data/{meta,en,ru}.json; дети ветки — ./_pages/<slug>/, их рисует ./[slug].
const page = rootPage({ segments: ['(publicLayer)'], subPath: '', titleInBody: true, crumbs: false, widgets: WIDGETS })

export const revalidate = 300
// The home page's title already carries the brand, so the shared «title | site» suffix is left off (Roma, Telegram 1884).
export async function generateMetadata(props: Parameters<typeof page.generateMetadata>[0]) {
  const meta = await page.generateMetadata(props)
  const title = meta.openGraph?.title
  const { lang } = await props.params
  const v = await pictureVersion(lang)
  // Telegram keeps a preview per picture address, so the address carries the picture's own hash: a new picture is a new URL.
  const versioned = (image: unknown) => {
    const url = typeof image === "string" ? image : (image as { url: string }).url
    const next = `${url}?v=${v}`
    return typeof image === "string" ? next : { ...(image as object), url: next }
  }
  const list = (images: unknown) => (Array.isArray(images) ? images : images ? [images] : []).map(versioned) as string[]
  return {
    ...meta,
    ...(typeof title === "string" && title ? { title: { absolute: title } } : {}),
    openGraph: { ...meta.openGraph, images: list(meta.openGraph?.images) },
    twitter: { ...meta.twitter, images: list(meta.twitter?.images) },
  }
}

/** The first 8 hex of the sha256 of the picture that `snippet.png/route.ts` serves for this language. */
async function pictureVersion(lang: string) {
  const file = path.join(process.cwd(), "public", "repo", lang === "ru" ? "snippet-ru.png" : "snippet.png")
  return createHash("sha256").update(await readFile(file)).digest("hex").slice(0, 8)
}
export default page.Page
