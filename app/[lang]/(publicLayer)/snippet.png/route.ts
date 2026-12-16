import { readFile } from 'node:fs/promises'
import path from 'node:path'

// The home page's social picture is a real screenshot of its first screen (headline and the phone with the film's first matters),
// one per language: public/repo/snippet-ru.png and, for every other language, public/repo/snippet.png (the README shows it too).
export const revalidate = 300
export const dynamicParams = true
export function generateStaticParams() {
  return []
}
export async function GET(_req: Request, ctx: { params: Promise<{ lang: string }> }) {
  const { lang } = await ctx.params
  const png = await readFile(path.join(process.cwd(), 'public', 'repo', lang === 'ru' ? 'snippet-ru.png' : 'snippet.png'))
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } })
}
