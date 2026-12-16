// A file of the tool phone-film: one card that is a Telegram chat with its bot (node step 980; Roma, Telegram 1858, 1871) — the dark look
// of the messenger: the wallpaper with its doodles, the round head, the bubbles of both sides, the field below; every word in it is a skeleton, only
// the chat's name is read. A still picture drawn by code: no state, no script, it scales with the width it is given and fills a parent that has a height.
import type { CSSProperties } from "react"
import css from "./chat-card.module.css"

/** [whose, widths of its lines in %] — from the oldest to the newest; the oldest are seen only in a tall card. */
const TALK: ["them" | "me", number[]][] = [["me", [92, 70]], ["them", [90, 96, 84, 52]], ["me", [94, 48]], ["them", [92, 76, 88, 44]], ["me", [90, 96, 62]], ["them", [94, 58]], ["me", [88, 94, 80, 36]]]
const DOODLES = "M14 22c3-6 11-6 13 0 2-6 10-6 13 0 2 7-8 13-13 17-5-4-15-10-13-17zM78 14l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1zM120 24l30-12-9 30-7-11zM24 74h20v10a10 10 0 0 1-20 0zM44 77h5a5 5 0 0 1 0 10h-5M88 68c10-8 24 2 18 14-8 12-24 4-18-14zM96 66c2-7 8-10 14-9M140 66v22M129 77h22M60 112c8-10 20-10 26 0-6 10-18 10-26 0zM118 108l16 8-16 8zM20 118a9 9 0 1 0 18 0 9 9 0 1 0-18 0"

/**
 * @param title the chat's name — the only words on it; `sub` — the line under it; `mark` — the sign in the round picture
 */
export default function ChatCard({ title, sub, mark, className }: { title: string; sub: string; mark: string; className?: string }) {
  return (
    <div data-block="phone-film-chat-card" className={[css.card, className].filter(Boolean).join(" ")} role="img" aria-label={title}>
      <div data-block="phone-film-chat-card-inner" className={css.inner} aria-hidden>
        <svg className={css.paper} aria-hidden>
          <defs>
            <pattern id="phone-film-doodles" width="166" height="140" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
              <path d={DOODLES} fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#phone-film-doodles)" />
        </svg>
        <div data-block="phone-film-chat-card-talk" className={css.talk}>
          {TALK.map(([who, lines], i) => (
            <span key={i} className={who === "me" ? css.me : css.them}>
              {lines.map((w, j) => <i key={j} style={{ width: `${w}%` } as CSSProperties} />)}
              <u />
            </span>
          ))}
        </div>
        <div data-block="phone-film-chat-card-head" className={css.head}>
          <span className={css.round}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M14.5 5.5 8 12l6.5 6.5" /></svg></span>
          <span className={css.name}><b>{title}</b><i>{sub}</i></span>
          <span className={`${css.round} ${css.mark}`}>{mark}</span>
        </div>
        <div data-block="phone-film-chat-card-field" className={css.field}>
          <span className={`${css.round} ${css.blue}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" aria-hidden><rect x="6" y="6" width="12" height="12" rx="3" /></svg></span>
          <span className={css.input}><i /></span>
          <span className={`${css.round} ${css.blue}`}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M3.6 11.2 20 4.2c.8-.3 1.5.3 1.3 1.2l-2.8 13.2c-.2 1-1 1.2-1.8.7l-4.3-3.2-2.1 2c-.4.4-1 .3-1.1-.4l-.6-4.1 7.4-6.6-9.1 5.7-3.2-1c-.9-.3-.9-1.2-.1-1.5z" /></svg></span>
        </div>
      </div>
    </div>
  )
}
