/** A mail as it is kept: no spaces around, small letters; null — it is not a mail. Pure: the page of a name asks it before it spends a try of its code (core step 1042, plan 11, part C). */
export function mailOf(text) {
  const t = String(text ?? '').trim().toLowerCase()
  return t.length <= 254 && /^[^\s@<>"'`&]+@[^\s@<>"'`&.]+(\.[^\s@<>"'`&.]+)+$/.test(t) ? t : null
}
