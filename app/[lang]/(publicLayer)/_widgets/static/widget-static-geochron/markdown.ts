import { REPO, geochronWords } from "./words"
import { DAY } from "./day"

// The same page for machines: the words in reading order, no pictures. Screen two is the day of Claire, event by event (an example, invented).
export function markdown(lang: string): string {
  const w = geochronWords(lang)
  const day = DAY.events.map((e) => `### ${e.t} · ${e.h}\n\n${e.p}`).join("\n\n")
  return [
    `# ${w.title}`, "", `*${w.brand} · [${w.pill}](${REPO})*`, "", w.lead1, "", w.lead2, "", `> ${w.exampleLabel} ${w.example}`, "",
    w.honest, "", w.peek, "",
    `## ${DAY.intro.title}`, "", DAY.intro.text, "", day, "",
  ].join("\n")
}
