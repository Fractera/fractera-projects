// IN WHAT LANGUAGE SOMEBODY IS WRITTEN TO (core step 1015, part 2, 13; Roma, 2026-12-26, Telegram 5122: the answer goes in the language of the other side). The mail says the language of every letter it reads; it is kept with the letter's row, so
// whoever writes from a matter writes in the language of THAT person's last letter, wherever it stood; to one who has not written yet — of our own last letter to them; nobody knows it — as the matter says, and nothing is named.

/** Address → its language, two or three small letters. A letter nobody read and a closed one name none: the one before them does. Reads only. @param {import('./hand.mjs').Sql} sql @param {(string | null | undefined)[]} addresses @returns {Promise<Map<string, string>>} */
export async function tonguesOf(sql, addresses) {
  const list = [...new Set(addresses.filter(Boolean))].slice(0, 50)
  if (!list.length) return new Map()
  // ours first, theirs after, each by its hour: the last word about an address stands
  const rows = await sql(`SELECT address, language FROM tg_letters WHERE language IS NOT NULL AND state = 'here' AND address IN (${list.map(() => '?').join(', ')}) ORDER BY mine DESC, at, rowid`, list)
  return new Map(rows.map((r) => [r.address, r.language]))
}
const count = (text, of) => (String(text ?? '').match(of) ?? []).length
/** The language that may be named beside a text that goes to these: the one all of them who are known share. 🔒 It is said of the text, not of the wish: a text in other letters (the person asked for Russian) names none. Pure. */
export function tongueOf(text, to, known) {
  const of = new Set(to.map((a) => known.get(a)).filter(Boolean)), [one] = of
  if (of.size !== 1) return null
  const cyr = count(text, /\p{Script=Cyrillic}/gu), lat = count(text, /\p{Script=Latin}/gu), script = new Intl.Locale(one).maximize().script
  return (script === 'Cyrl' && cyr <= lat) || (script === 'Latn' && lat <= cyr) ? null : one
}
/** The line a head reads before it writes to somebody, or '' — nobody's language is known. Pure. */
export function tonguesLine(known) {
  const name = (code) => new Intl.DisplayNames(['en'], { type: 'language' }).of(code)
  return known.size ? `Letters are written in the language of whoever gets them (\`text\`; \`meaning\` stays in the person's own): ${[...known].map(([address, code]) => `${address} — ${name(code)}`).join('; ')}.` : ''
}
