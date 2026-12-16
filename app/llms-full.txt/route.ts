import { artifactSurfaces } from "@/lib/artifacts/public";
import { buildLlmsFullTxt } from "@/lib/aio/llms";

// `/llms-full.txt` — полные тексты страниц одним документом, по-английски.
//
// 🔒 ЭТОГО ФАЙЛА В СПЕЦИФИКАЦИИ llmstxt.org НЕТ. Он — сложившаяся практика
// сообщества, и внутри самого файла это сказано прямо. Выдавать практику за
// стандарт нельзя даже умолчанием.
export const dynamic = "force-static";
export const revalidate = 86_400;

export async function GET() {
  return new Response(buildLlmsFullTxt("en", await artifactSurfaces("en", true)), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
