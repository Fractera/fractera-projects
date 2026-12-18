import { REPO, geochronWords } from "./words"
import { DAY } from "./day"
import type { Scenes } from "./feed"
import raw from "./scenes-ru.json"

const SCENES = (raw as unknown as Scenes).scenes

// What the phone shows for one event (round 3): its reminders, its cards with the artifact's title, the lines of its sessions.
function phone(i: number): string {
  const u = DAY.ui
  const lines = (SCENES[i]?.steps ?? []).flatMap((st) => {
    if (st.kind === "reminder") return [`- ${st.at} ${DAY.phone[1].cap}: ${st.text}`]
    if (st.kind === "card") return [`- ${st.at} ${st.card.emoji} ${st.card.path.join(" › ")}: ${st.card.quote}${st.artifact ? ` (${u.mdArtifact} «${st.artifact.title}»)` : ""}`]
    return [
      ...st.lines.map((l) => `- ${st.at} ${l.who === "claire" ? u.mdClaire : u.mdAgent}: «${l.text}»`),
      ...(st.card ? [`- ${st.at} ${st.card.emoji} ${st.card.path.join(" › ")}: ${st.card.quote}`] : []),
    ]
  })
  return lines.length ? `\n\n${u.mdPhone}\n\n${lines.join("\n")}` : ""
}

// The same page for machines: the words in reading order, no pictures. Screen two is the day of Claire, event by event (an example, invented),
// each with what her phone shows at that time.
export function markdown(lang: string): string {
  const w = geochronWords(lang)
  const day = DAY.events.map((e, i) => `### ${e.t} · ${e.h}\n\n${e.p}${phone(i)}`).join("\n\n")
  return [
    `# ${w.title}`, "", `*${w.brand} · [${w.pill}](${REPO})*`, "", w.lead1, "", w.lead2, "", `> ${w.exampleLabel} ${w.example}`, "",
    `## ${DAY.intro.title}`, "", DAY.intro.text, "", day, "",
    w.honest, "", w.peek, "",
  ].join("\n")
}
