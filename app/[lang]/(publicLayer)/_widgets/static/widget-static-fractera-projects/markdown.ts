import { landingWords } from "./words"

// The same landing for machines (the page's Markdown copy and llms-full.txt): the words in reading order, no pictures.
export function markdown(lang: string): string {
  const w = landingWords(lang)
  const step = (x: { kicker: string; title: string; how: string; gain: string; recipe: string }) => [`## ${x.title}`, "", `*${x.kicker}*`, "", `**${w.ui.how}.** ${x.how}`, "", `**${w.ui.gain}.** ${x.gain}`, "", `> ${w.hero.recipeLabel} ${x.recipe}`, ""]
  const list = (c: { name: string; tag: string; items: string[] }) => [`### ${c.name} — ${c.tag}`, "", ...c.items.map((i) => `- ${i}`), ""]
  return [
    `# ${w.hero.title}`, "", `*${w.brand} · ${w.pill}*`, "", `**${w.hero.sub}.**`, "", w.hero.lead, "", `> ${w.hero.recipeLabel} ${w.hero.recipe}`, "",
    ...step(w.hub), ...step(w.matter), ...step(w.clock), ...step(w.router), ...step(w.artifact),
    `## ${w.compare.title}`, "", `*${w.compare.kicker}*`, "", w.compare.duetHow, "", w.compare.ourHow, "", ...list(w.compare.duet), ...list(w.compare.both), ...list(w.compare.ours), w.compare.source, "",
    ...step(w.quality), ...step(w.scripts),
    `## ${w.two.title}`, "", w.two.lead, "", `**${w.two.easy.name}.** ${w.two.easy.text}`, "", `**${w.two.thrifty.name}.** ${w.two.thrifty.text}`, "", w.two.friend, "",
    `## ${w.end.title}`, "", w.end.text, "", w.end.limit, "",
    `## ${w.library.title}`, "", w.library.lead, "", ...w.library.cards.map((c) => `- **${c.title}** (${c.section}): ${c.line}`), "",
    `## ${w.made.title}`, "", ...w.made.steps.map((t, i) => `${i + 1}. ${t}`), "",
  ].join("\n")
}
