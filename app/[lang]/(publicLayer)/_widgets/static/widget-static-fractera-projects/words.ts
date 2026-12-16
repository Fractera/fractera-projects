import { en, ru, type Words } from "./landing.i18n"

// The words of the landing live in `landing.i18n.ts` (en and ru); a language without its own set answers in English.
const SETS: Record<string, Words> = { en, ru }

export function landingWords(lang: string): Words {
  return SETS[lang] ?? en
}
