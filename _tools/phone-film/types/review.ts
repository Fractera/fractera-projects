// A file of the tool phone-film: the scene «the morning review» (Roma, Telegram 3030–3045; his «Да» on the stills, card feeb9e21). Every
// morning the Secretary of the Personal HQ looks at the matters whose check has come, quietly moves on the ones that are moving, and asks
// about the rest in ONE message of the bot: its question on top, a row per matter with «✅ Done» and «💬 <the matter>». A tap closes a
// matter: a line with the time stands under the question and the matter's row leaves. Pure: the scenario, its check, its layouts, the moment.
import type { FilmControls } from "./phone-film"

/** One moment beside the phone: the big title, the line under it, the callout note. */
export type ReviewMoment = { title: string; sub: string; note: string }

export type ReviewScenario = {
  /** the words of the round button that stops the scene and plays it on; without them there is no button */
  controls?: FilmControls
  /** the bot's chat: its name, the line under it, the letter of its picture, the day over the message, the message's time */
  chat: { name: string; sub: string; mark: string; day: string; time: string }
  placeholder: string
  /** the message's bold question */
  head: string
  /** the button that closes a matter: its sign and its word */
  done: { sign: string; text: string }
  /** the sign of the button that opens a matter's chat */
  open: string
  /** the matters in question, a row of buttons each; a tap closes the first */
  rows: string[]
  /** the line that stands under the question once the first matter is closed */
  closed: string
  /** what the side says while the message comes, while a row is tapped, once the matter is closed */
  moments: [ReviewMoment, ReviewMoment, ReviewMoment]
  /** the checklist beside the phone; `from` — the moment from which a line is ticked */
  checklist: { text: string; from: 1 | 2 | 3 }[]
}

/** The first thing that would draw wrong, named — or null. */
export function checkReview(s: ReviewScenario): string | null {
  if (!s?.chat?.name || !s.chat.time) return "the chat has a name and the message a time"
  if (!s.head) return "the message has no question"
  if (!s.done?.sign || !s.done.text || !s.open) return "the buttons have their signs and the closing one its word"
  if (!s.rows?.length || s.rows.length > 4 || s.rows.some((r) => !r)) return "the message holds 1–4 matters, a row each"
  if (new Set(s.rows).size !== s.rows.length) return "two rows name the same matter"
  if (!s.closed) return "the line of the closed matter is missing"
  if (s.moments?.length !== 3 || s.moments.some((m) => !m?.title || !m.sub || !m.note)) return "three moments, each with a title, a line and a note"
  if (!s.checklist?.length || s.checklist.some((c) => !c?.text || ![1, 2, 3].includes(c.from))) return "every line of the checklist has its words and the moment it is ticked from (1–3)"
  return null
}

/** The moment of the loop: 0 — the chat before the message, 1 — the message came, 2 — a tap on the first row, 3 — that matter closed. */
export type ReviewMomentNo = 0 | 1 | 2 | 3
/** How long each moment stands, ms: a breath before the message, then the three moments of the stills. */
export const REVIEW_BEATS = [700, 4600, 4300, 5400] as const
export const REVIEW_TOTAL = REVIEW_BEATS.reduce((a: number, b) => a + b, 0)
/** What a person who asked for no motion sees: the end — the matter closed. */
export const REVIEW_STILL = REVIEW_TOTAL - 700

/** Which moment `t` (ms) is; the loop goes round. */
export function momentAt(t: number): ReviewMomentNo {
  let left = ((t % REVIEW_TOTAL) + REVIEW_TOTAL) % REVIEW_TOTAL
  for (let f = 0; f < REVIEW_BEATS.length; f++) {
    if (left < REVIEW_BEATS[f]) return f as ReviewMomentNo
    left -= REVIEW_BEATS[f]
  }
  return 3
}

/** When each line of the checklist is ticked, in seconds after its moment begins: one after another, the lines of one moment. A line of the
 *  first moment goes before the message (the Secretary works, then writes); a line of the second waits for the tap, of the third for the line
 *  under the question. */
export function fillOf(list: ReviewScenario["checklist"]): number[] {
  const start = { 1: 0.15, 2: 1.9, 3: 0.75 }
  const seen = { 1: 0, 2: 0, 3: 0 }
  return list.map((c) => Math.round((start[c.from] + 0.38 * seen[c.from]++) * 100) / 100)
}

/** The scene in its own measure: the phone (304 × 646) and the side column — beside it on a wide page, under it on a phone's. `h` is the
 *  room kept before the first draw; then the box measures its own content (the side's words flow). */
export type ReviewLayout = { w: number; h: number; grow: number; narrow: boolean }
export const REVIEW_WIDE: ReviewLayout = { w: 700, h: 646, grow: 1, narrow: false }
export const REVIEW_NARROW: ReviewLayout = { w: 350, h: 1080, grow: 1.15, narrow: true }
