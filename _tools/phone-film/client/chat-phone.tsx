// A file of the tool phone-film: a phone with a Telegram chat in which a person types one message (node step 980; Roma 1817) — the chat's
// head, an earlier word of the agent, the keyboard whose keys light under the fingers, the field that grows, and the message itself cut into
// words, so a marker can find every matter's own. Drawn once; what moves is named (`data-p`) and moved by routing-draw.ts.
import type { CSSProperties } from "react"
import type { Piece, RoutingScenario } from "../types/routing"
import film from "./phone-film.module.css"
import css from "./scene.module.css"

const KEYS = { ru: ["йцукенгшщзх", "фывапролджэ", "ячсмитьбю"], en: ["qwertyuiop", "asdfghjkl", "zxcvbnm"] }
/** The key that types a letter. */
export const keyOf = (c: string) => (c === " " ? "space" : /\p{L}/u.test(c) ? c.toLowerCase().replace("ё", "е") : "123")

export function ChatPhone({ scenario: s, pieces }: { scenario: RoutingScenario; pieces: Piece[] }) {
  const rows = /[а-яё]/i.test(s.phrase) ? KEYS.ru : KEYS.en
  return (
    <div data-block="phone-film-place" data-p="phone" className={`${film.root} ${css.place}`}>
      <div data-block="phone-film-tilt" data-p="tilt" className={css.tilt}>
        <div data-block="phone-film-metal" className={css.metal}>
          <div data-block="phone-film-bezel" className={css.bezel}>
            <div data-block="phone-film-glass" className={css.glass}>
              <span className={css.island} />
              <div data-block="phone-film-chat-head" className={css.head}>
                <span className={css.round}>‹</span>
                <span className={css.who}>
                  <b>{s.chat.name}</b>
                  <i>{s.chat.sub}</i>
                </span>
                <span className={css.round}>{s.chat.mark}</span>
              </div>
              <span className={css.day}>{s.chat.day}</span>
              <span className={css.earlier}>{s.chat.earlier}</span>
              <span data-p="dots" className={css.wait}>
                <i data-p="dot0" />
                <i data-p="dot1" />
                <i data-p="dot2" />
              </span>
              <div data-block="phone-film-low" data-p="low" className={css.low}>
                <div data-block="phone-film-field" className={css.field}>
                  <span className={css.clip}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M21 11.5l-8.8 8.8a5.6 5.6 0 0 1-8-8l8.9-8.8a3.8 3.8 0 0 1 5.4 5.4l-8.9 8.8a1.9 1.9 0 0 1-2.7-2.7l8.2-8.1" />
                    </svg>
                  </span>
                  <span className={css.typed}>
                    <span data-p="hint" className={css.hint}>{s.placeholder}</span>
                    <span data-p="typed" />
                    <span data-p="caret" className={css.caret} />
                  </span>
                  <span data-p="send" className={css.send}>
                    <svg className={css.arrow} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M12 20V5M5 11l7-7 7 7" />
                    </svg>
                    <svg className={css.voiceKey} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                      <rect x="9" y="2.5" width="6" height="12" rx="3" />
                      <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" />
                    </svg>
                  </span>
                </div>
                <div data-block="phone-film-keyboard" className={css.keyboard}>
                  {rows.map((r, i) => (
                    <span key={r} className={css.row}>
                      {i === 2 && <i className={css.dark}>⇧</i>}
                      {[...r].map((c) => <i key={c} data-p={`key-${c}`}>{c}</i>)}
                      {i === 2 && <i className={css.dark}>⌫</i>}
                    </span>
                  ))}
                  <span className={css.row}>
                    <i data-p="key-123" className={`${css.dark} ${css.wide}`}>123</i>
                    <i data-p="key-space" className={css.space} />
                    <i className={`${css.dark} ${css.wide}`}>⏎</i>
                  </span>
                </div>
              </div>
              <span className={css.glare} />
            </div>
          </div>
        </div>
        {/* the message lies above the glass: the marker's moment lifts it out of the phone */}
        <div data-block="phone-film-message" data-p="bubble" className={css.bubble}>
          {pieces.map((w, i) => (
            <span key={i} data-m={w.matter} data-w={i} className={w.matter < 0 ? undefined : css.word} style={w.matter < 0 ? undefined : ({ "--mark": s.matters[w.matter].color } as CSSProperties)}>{w.text}</span>
          ))}
          <i className={css.time}>{s.chat.time} ✓✓</i>
        </div>
      </div>
    </div>
  )
}
