// What the person brings from Gmail, in words (core step 1033, the drawings 83 and 86). Pure: the day of a folder's last letter, and the one line about the rules that are not taken — made of the mail's reasons, never of a rule's own text.
import type { LeftWhy } from "@/lib/mail/face"

/** «сегодня», «вчера», «26 декабря», of an older year «май 2020»: by this day a live folder is told from a forgotten one. */
export function folderDay(iso: string | null | undefined, lang: string, now = new Date()): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "")
  if (!m) return ""
  const at = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])), ago = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - at.getTime()) / 86_400_000)
  if (ago === 0 || ago === 1) return new Intl.RelativeTimeFormat(lang, { numeric: "auto" }).format(-ago, "day")
  if (at.getFullYear() === now.getFullYear()) return new Intl.DateTimeFormat(lang, { day: "numeric", month: "long" }).format(at)
  return new Intl.DateTimeFormat(lang, { month: "long", year: "numeric" }).format(at).replace(/\s*г\.$/, "")
}

/** `one`, `many` — what such a rule does; `their` — the same once the letters were named; `alone` — the whole reason when it is the only one: of one rule, of several. */
type Does = { one: string; many: string; their?: { one: string; many: string }; alone: [string, string] }
type Words = { numbers: string[]; head: (n: string, one: boolean, few: boolean) => string; other: string; more: string; tail: [string, string]; does: Record<LeftWhy, Does> }
const ru: Words = {
  numbers: ["", "одно", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять"], head: (n, one, few) => `${n} ${one ? "правило" : few ? "правила" : "правил"} не беру`, other: "другое", more: "ещё одно",
  tail: ["В Gmail оно продолжит работать.", "В Gmail они продолжат работать."],
  does: {
    forwards: { one: "пересылает письма на другой адрес", many: "пересылают письма на другой адрес", alone: ["оно пересылает письма на другой адрес", "они пересылают письма на другой адрес"] },
    deletes: { one: "удаляет письма", many: "удаляют письма", their: { one: "их удаляет", many: "их удаляют" }, alone: ["оно удаляет письма", "они удаляют письма"] },
    unreadable: { one: "не смог прочитать", many: "не смог прочитать", alone: ["не смог его прочитать", "не смог их прочитать"] },
  },
}
const en: Words = {
  numbers: ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], head: (n, one) => `${n} ${one ? "rule" : "rules"} I leave out`, other: "the other", more: "one more", tail: ["It goes on working in Gmail.", "They go on working in Gmail."],
  does: {
    forwards: { one: "forwards letters to another address", many: "forward letters to another address", alone: ["it forwards letters to another address", "they forward letters to another address"] },
    deletes: { one: "deletes letters", many: "delete letters", their: { one: "deletes them", many: "delete them" }, alone: ["it deletes letters", "they delete letters"] },
    unreadable: { one: "I could not read", many: "I could not read", alone: ["I could not read it", "I could not read them"] },
  },
}
const ORDER: LeftWhy[] = ["forwards", "deletes", "unreadable"]

/** «Два правила не беру: одно пересылает письма на другой адрес, другое их удаляет. В Gmail они продолжат работать.»; nothing was left out — an empty line. A reason this screen does not know is one that could not be read. */
export function leftLine(left: { why: string }[], lang: string): string {
  if (!left.length) return ""
  const w = lang === "ru" ? ru : en, rules = new Intl.PluralRules(lang === "ru" ? "ru" : "en"), word = (n: number) => w.numbers[n] ?? String(n), n = left.length, form = rules.select(n)
  const kinds = ORDER.map((why) => ({ why, n: left.filter((x) => (ORDER.includes(x.why as LeftWhy) ? x.why : "unreadable") === why).length })).filter((k) => k.n)
  let singles = 0
  const said = kinds.length === 1 ? w.does[kinds[0].why].alone[n === 1 ? 0 : 1] : kinds.map((k, i) => {
    const d = w.does[k.why], does = i && kinds[i - 1].why === "forwards" && d.their ? d.their : d, who = k.n === 1 && singles++ ? (n === 2 ? w.other : w.more) : word(k.n)
    return `${who} ${rules.select(k.n) === "one" ? does.one : does.many}`
  }).join(", ")
  const line = `${w.head(word(n), form === "one", form === "few")}: ${said}. ${w.tail[n === 1 ? 0 : 1]}`
  return line[0].toUpperCase() + line.slice(1)
}
