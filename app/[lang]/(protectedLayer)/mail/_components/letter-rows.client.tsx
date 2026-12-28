"use client"
// @local — letters as rows of a list (core step 1015, the agreed screens 8 and 22): whoever waits — by name, what they want and since when; one that was dealt with is the very thin card of every feed (core step 1016,
// `lib/chat/small-card.mjs`); a bill wears its own sign. A press opens the letter; one with a key or a code in it opens nothing here, its key leads into Gmail (part 2).
import { FileText, KeyRound, Mail } from "lucide-react"
import { ChatSmallView } from "@/_tools/chat/client/chat-small.client"
import { TgGroup } from "@/components/tg/tg-list.client"
import { TgRowView } from "@/components/tg/tg-row"
import { doneCard, hourOf, type Letter, rowFace } from "@/lib/mail/face"
import type { MailWords } from "../_libs/words.i18n"
import { LetterAsk } from "./letter-ask.client"

const I = "size-[18px]"

const SMALL = "text-[length:var(--fs-small)] text-muted-foreground"

export function LetterRow({ letter: l, lang, day, divided, words: w }: { letter: Letter; lang: string; day: string; divided?: boolean; words: MailWords }) {
  const { title, hint, waits, closed, href, gmail } = rowFace(l, { lang, access: w.letters.access }), mine = l.state === "wait_them"
  if (closed) return (
    <TgRowView away={gmail ? { href: gmail, label: w.letters.inGmail } : null} divided={divided} media={<KeyRound aria-hidden className={I} />} middle title={title} tone={waits ? "blue" : "gray"}>
      {/* the mail's own words say what else stands beside the key: they are never cut */}
      <span className={`text-pretty leading-snug ${SMALL}`}>{hint}</span>
      <span className={`tabular-nums ${SMALL}`}>{hourOf(l.at, day, lang)}</span>
    </TgRowView>
  )
  const row = (
    <TgRowView divided={divided} hint={hint} href={href} media={l.amount && !waits ? <FileText aria-hidden className={I} /> : <Mail aria-hidden className={I} />} middle title={title} tone={waits ? "blue" : mine ? "orange" : l.amount ? "teal" : "gray"}>
      <span className={`tabular-nums ${SMALL}`}>{hourOf(l.at, day, lang)}</span>
    </TgRowView>
  )
  // the question stands beside the row, never inside its link: a press on a key opens no page under it
  return l.under ? <div data-block="mail-row-asked">{row}<LetterAsk lang={lang} under={l.under} words={w} /></div> : row
}

/** A letter of a group (the agreed drawings of the rules and of the mailings): a dot while it is not read, who in bold, what in one line, the hour at the right. `away` — it is read in Gmail alone. */
export function GroupRow({ who, line, at, href, unread, lang, day, divided, address, away }: { who: string; line: string; at: number; href: string | null; unread: boolean; lang: string; day: string; divided: boolean; address: string; away?: { href: string; label: string } | null }) {
  return (
    <div className="relative pl-3" data-block={address} data-unread={unread || undefined}>
      {unread ? <span aria-hidden className="absolute top-[19px] left-3 z-10 size-2 rounded-full bg-primary" /> : null}
      <TgRowView away={away} divided={divided} hint={line} href={href} stamp={hourOf(at, day, lang)} strong title={who} />
    </div>
  )
}

/** What was dealt with: thin cards, one under another. */
export function DoneCards({ list, lang, title, words: w }: { list: Letter[]; lang: string; title: string; words: MailWords }) {
  return (
    <TgGroup title={title}>
      <div className="flex flex-col" data-block="mail-done">{list.map((l) => <ChatSmallView key={l.id} small={doneCard(l, { lang, answered: w.letters.answered, marked: w.letters.marked, access: w.letters.access })} />)}</div>
    </TgGroup>
  )
}
