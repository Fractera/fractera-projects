import { REPO, geochronWords } from "./words"

// The same page for machines: the words in reading order, no pictures.
export function markdown(lang: string): string {
  const w = geochronWords(lang)
  return [`# ${w.title}`, "", `*${w.brand} · [${w.pill}](${REPO})*`, "", w.lead1, "", w.lead2, "", `> ${w.exampleLabel} ${w.example}`, "", w.honest, "", w.peek, ""].join("\n")
}
