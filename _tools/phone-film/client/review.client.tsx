"use client"
// A scene of the tool phone-film — the morning review (Roma, Telegram 3030–3045; his «Да» on the stills, card feeb9e21): the Secretary's ONE
// message in the bot's chat — its question, a row per matter with «✅ Done» and «💬 <the matter>» — comes, a tap closes a matter, a line with
// the time stands under the question and the row leaves; beside the phone a title, a note and a checklist that fills as the scene goes. The
// clock writes only the moment (types/review.ts) as data-f on the scene; review.module.css draws the rest — no layer is moved by script.
import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from "react"
import { Check } from "lucide-react"
import { checkReview, fillOf, momentAt, REVIEW_NARROW, REVIEW_STILL, REVIEW_TOTAL, REVIEW_WIDE, type ReviewLayout, type ReviewScenario } from "../types/review"
import { FilmPause } from "./film-pause"
import { roomOf, useSceneClock, useSceneLayout, useSceneScale } from "./scene-clock"
import film from "./phone-film.module.css"
import scene from "./scene.module.css"
import css from "./review.module.css"

export type { ReviewScenario } from "../types/review"

/** One button of the message's keyboard: its sign and its words; the closing button of the first row carries the finger. */
function Key({ sign, text, tap }: { sign: string; text: string; tap?: boolean }) {
  return (
    <span className={`${film.key} ${css.key}`} data-tap={tap ? "" : undefined}>
      <span className={css.sign}>
        {sign}
        {tap && <i className={css.tap} />}
      </span>
      <span className={css.word}>{text}</span>
    </span>
  )
}

/**
 * @param scenario the chat, the message and its matters, the three moments beside the phone, the checklist; a broken one draws nothing
 *   and says why on the console once
 * @param at a frozen moment in ms — a still; without it the scene plays from the beginning when it comes before the eyes, and loops
 * @param layout fixes one; without it the scene takes the narrow one in a phone's room
 */
export default function FilmReview({ scenario: s, at, layout: fixed, className }: { scenario: ReviewScenario; at?: number; layout?: ReviewLayout; className?: string }) {
  const broken = useMemo(() => checkReview(s), [s])
  const fill = useMemo(() => (broken ? [] : fillOf(s.checklist)), [s, broken])
  const root = useRef<HTMLDivElement>(null)
  const L = useSceneLayout(root, REVIEW_WIDE, REVIEW_NARROW, fixed)
  useEffect(() => { if (broken) console.warn(`[phone-film] ${broken}`) }, [broken])

  // the one thing the script draws: which moment it is
  const draw = useCallback((t: number) => {
    const el = root.current
    const f = String(momentAt(t))
    if (el && el.dataset.f !== f) el.dataset.f = f
  }, [])
  useSceneScale(root, L, true)
  const clock = useSceneClock({ box: root, total: REVIEW_TOTAL, still: REVIEW_STILL, at, draw })

  if (broken) return null
  // the message comes with the last line of the first moment: the Secretary has worked, then writes
  const arrive = Math.max(0.3, ...s.checklist.map((c, i) => (c.from === 1 ? fill[i] : 0)))
  return (
    <div ref={root} data-block="phone-film-review" data-held={clock.paused ? "" : undefined} className={[scene.scene, css.review, className].filter(Boolean).join(" ")} style={{ ...roomOf(REVIEW_WIDE, REVIEW_NARROW, L), "--rv-arrive": `${arrive}s` } as CSSProperties}>
      <div data-block="phone-film-review-box" data-l={L.narrow ? "n" : "w"} className={`${scene.box} ${css.box}`} style={{ width: L.w }} aria-hidden>
        <div data-block="phone-film-review-phone" className={`${film.root} ${css.phone}`}>
          <div data-block="phone-film-review-metal" className={scene.metal}>
            <div data-block="phone-film-review-bezel" className={scene.bezel}>
              <div data-block="phone-film-review-glass" className={scene.glass}>
                <span className={scene.island} />
                <div data-block="phone-film-review-head" className={scene.head}>
                  <span className={scene.round}>‹</span>
                  <span className={scene.who}>
                    <b>{s.chat.name}</b>
                    <i>{s.chat.sub}</i>
                  </span>
                  <span className={`${scene.round} ${css.mark}`}>{s.chat.mark}</span>
                </div>
                <div data-block="phone-film-review-feed" className={css.feed}>
                  <span className={css.day}>{s.chat.day}</span>
                  <div data-block="phone-film-review-stack" className={css.stack}>
                    <div data-block="phone-film-review-message" className={css.msg}>
                      <b className={css.ask}>{s.head}</b>
                      <p data-block="phone-film-review-closed" className={css.closed}>{s.closed}</p>
                      <i className={css.time}>{s.chat.time}</i>
                    </div>
                    <div data-block="phone-film-review-keys" className={css.keys}>
                      {s.rows.map((title, i) => (
                        <div data-block="phone-film-review-row" key={title} data-row={i} className={css.row}>
                          <Key sign={s.done.sign} text={s.done.text} tap={i === 0} />
                          <Key sign={s.open} text={title} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <span className={css.field}>{s.placeholder}</span>
                <span className={scene.glare} />
              </div>
            </div>
          </div>
        </div>

        <div data-block="phone-film-review-side" className={css.side}>
          <div data-block="phone-film-review-moments" className={css.moments}>
            {s.moments.map((m, i) => (
              <div data-block="phone-film-review-moment" key={m.title} data-m={i + 1} className={css.moment}>
                <p data-block="phone-film-review-title" className={css.big}>{m.title}</p>
                <p data-block="phone-film-review-sub" className={css.sub}>{m.sub}</p>
                <p data-block="phone-film-review-note" className={css.note}>{m.note}</p>
              </div>
            ))}
          </div>
          <ul data-block="phone-film-review-list" className={css.list}>
            {s.checklist.map((c, i) => (
              <li data-block="phone-film-review-line" key={c.text} data-from={c.from} className={css.line} style={{ "--d": `${fill[i]}s` } as CSSProperties}>
                <span className={css.tick}><Check strokeWidth={3.4} aria-hidden /></span>
                <span className={css.lineText}>{c.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {s.controls && at === undefined && <FilmPause paused={clock.paused} onToggle={clock.toggle} words={s.controls} />}
    </div>
  )
}
