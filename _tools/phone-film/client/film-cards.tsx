// A file of the tool phone-film: the pieces of the feed — a voice note, a bubble, the dots, and one card of any kind (a matter's card of
// 971, a reminder or a warning, a choice). Pure drawing from data: no clock, no state — the player and the stills hand the moment in.
// Nothing here is a control: the film is a picture of a person's taps, so a «button» is a span and the whole film is aria-hidden.
import type { CSSProperties } from "react"
import type { FilmCard } from "../types/phone-film"
import css from "./phone-film.module.css"

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ")
const BARS = [28, 65, 42, 79, 56, 33, 70, 47, 84, 61, 38, 75, 52, 66]

/** The voice note: while its step runs (progress < 1) the microphone pulses and the equalizer moves; the words grow with it. */
export function FilmVoice({ text, progress }: { text: string; progress: number }) {
  return (
    <div data-block="phone-film-voice" className={cx(css.voice, progress < 1 && css.live)}>
      <span className={css.mic}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <rect x="9" y="2.5" width="6" height="12" rx="3" fill="#fff" />
          <path d="M5 11a7 7 0 0 0 14 0" />
          <path d="M12 18v3.5" />
        </svg>
      </span>
      <span className={css.bars}>
        {BARS.map((h, i) => (
          <i key={i} className={css.bar} style={{ height: `${h}%`, animationDelay: `${(i % 5) * 0.12}s` } as CSSProperties} />
        ))}
      </span>
      <span className={css.voiceText}>
        {text}
        {progress < 1 && <span className={css.caret} />}
      </span>
    </div>
  )
}

export function FilmBubble({ who, text }: { who: "me" | "agent" | "them"; text: string }) {
  return <div data-block="phone-film-bubble" className={cx(css.bubble, who === "me" ? css.me : css.agent)}>{text}</div>
}

export function FilmDots() {
  return (
    <div data-block="phone-film-dots" className={css.dots}>
      <i className={css.dot} />
      <i className={css.dot} />
      <i className={css.dot} />
    </div>
  )
}

/** The buttons under a card; `pressed` — the label lit at this moment (a person's tap). */
export function FilmKeys({ labels, pressed }: { labels: string[]; pressed?: string | null }) {
  if (!labels.length) return null
  return (
    <div data-block="phone-film-keys" className={css.keys}>
      {labels.map((l) => (
        <span key={l} className={cx(css.key, pressed === l && css.pressed)}>{l}</span>
      ))}
    </div>
  )
}

/** One card, alone or in the feed (1733: the tool draws a card without the phone too). */
export function FilmCardView({ card, pressed }: { card: FilmCard; pressed?: string | null }) {
  if (card.kind === "choice") {
    return (
      <div data-block="phone-film-choice">
        <div className={css.choice}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a film frame: the caller's picture as it is, no optimiser */}
          <img className={css.choicePic} src={card.picture} alt="" />
          <div className={css.choiceBody}>
            <div className={css.strong}>{card.title}</div>
            <div className={css.soft}>{card.note}</div>
          </div>
        </div>
        <FilmKeys labels={[card.button]} pressed={pressed} />
      </div>
    )
  }
  const lines =
    card.kind === "matter"
      ? [
          <div key="p" className={cx(css.capLine, css.strong)}>{card.path}</div>,
          <div key="c" className={cx(css.capLine, css.soft)}>{card.created}</div>,
          card.model ? <div key="m" className={css.capLine}>{card.model}</div> : null,
        ]
      : [
          <div key="t" className={cx(css.capLine, css.strong, card.tone === "warning" && css.warn)}>{card.title}</div>,
          card.line ? <div key="l" className={cx(css.capLine, css.soft)}>{card.line}</div> : null,
        ]
  const quote = card.kind === "matter" ? card.gist : card.quote
  return (
    <div data-block={`phone-film-${card.kind}`}>
      <div className={css.msg}>
        <div className={css.cap}>
          {lines}
          <div className={css.quote}>{quote}</div>
        </div>
        {card.picture && (
          // eslint-disable-next-line @next/next/no-img-element -- a film frame: the caller's picture as it is, no optimiser
          <img className={css.pic} src={card.picture} alt="" />
        )}
      </div>
      <FilmKeys labels={card.buttons} pressed={pressed} />
    </div>
  )
}
