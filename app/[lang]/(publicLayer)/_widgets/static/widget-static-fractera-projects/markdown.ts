import type { Column } from "./landing.i18n"
import { landingWords } from "./words"

// The same landing for machines (the page's Markdown copy and llms-full.txt): the words in reading order, no pictures.
export function markdown(lang: string): string {
  const w = landingWords(lang)
  const step = (x: { kicker: string; title: string; how: string; gain: string; recipe: string; caption?: string }) => [`## ${x.title}`, "", `*${x.kicker}*`, "", `**${w.ui.how}.** ${x.how}`, "", `**${w.ui.gain}.** ${x.gain}`, "", `> ${w.hero.recipeLabel} ${x.recipe}`, "", ...(x.caption ? [`*${x.caption}*`, ""] : [])]
  const list = (c: Column) => [`### ${c.name} — ${c.tag}`, "", ...c.items.map(([sign, point, line]) => `- ${sign === "-" ? "−" : sign} **${point}.** ${line}`), ""]
  return [
    `# ${w.hero.title}`, "", `*${w.brand} · ${w.pill}*`, "", `**${w.hero.sub}.**`, "", w.hero.lead, "", `> ${w.hero.recipeLabel} ${w.hero.recipe}`, "",
    ...step({ ...w.hub, caption: undefined }), ...step(w.route), ...step(w.fork), ...step(w.plan), ...step(w.anatomy),
    `## ${w.library.title}`, "", w.library.lead, "", `- **${w.library.tallA}** (${w.library.chat.title})`, ...w.library.cards.map((c) => `- **${c.title}** (${c.section}): ${c.line}`), "",
    ...step(w.review),
    `## ${w.compare.title}`, "", `*${w.compare.kicker}*`, "", ...w.compare.text.flatMap((p) => [p, ""]), ...list(w.compare.duet), ...list(w.compare.both), ...list(w.compare.ours), w.compare.source, "",
    `## ${w.two.title}`, "", w.two.lead, "", `**${w.two.easy.name}.** ${w.two.easy.text}`, "", `**${w.two.thrifty.name}.** ${w.two.thrifty.text}`, "", w.two.friend, "",
    `## ${w.end.title}`, "", w.end.text, "", w.end.lead, "", ...w.end.ways.map((c) => `- **${c.name}** (${c.tag}): ${c.text}`), "", w.end.qr.line, "", ...w.end.qr.stores.map((s) => `- [${s.label}](${s.href})`), "",
    `## ${w.faq.title}`, "", ...w.faq.items.flatMap((it) => [`### ${it.q}`, "", it.a.length === 3 ? `${it.a[0]}[${it.a[1]}](https://fractera.ai/${lang === "ru" ? "ru" : "en"})${it.a[2]}` : it.a[0], ""]),
    `## ${w.made.title}`, "", ...w.made.steps.flatMap((t) => [t, ""]),
  ].join("\n")
}
