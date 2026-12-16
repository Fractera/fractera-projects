// A file of the tool phone-film: the screen at one moment — the feed anchored to the bottom, the field under it, and the Telegram Mini
// App over the chat when the scenario opens it. It draws a FilmState and nothing else, so a still and a running film are one drawing.
import type { CSSProperties } from "react"
import type { FeedItem, FilmState, MiniState } from "../types/phone-film"
import { FilmBubble, FilmCardView, FilmDots, FilmKeys, FilmVoice } from "./film-cards"
import css from "./phone-film.module.css"

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ")
type Words = { close?: string; placeholder?: string }

function Item({ f, pressed }: { f: FeedItem; pressed: string | null }) {
  const entering = f.type !== "voice" && f.type !== "me" && f.progress < 0.12
  const style: CSSProperties | undefined = f.fading !== undefined ? { opacity: 1 - f.fading, filter: `blur(${f.fading * 6}px)`, transform: `scale(${1 - f.fading * 0.06})` } : undefined
  return (
    <div data-block="phone-film-item" className={cx(css.item, entering && css.enter, f.risen && css.risen)} style={style}>
      {f.type === "voice" && <FilmVoice text={f.text ?? ""} progress={f.progress} />}
      {(f.type === "me" || f.type === "agent") && <FilmBubble who={f.type} text={f.text ?? ""} />}
      {f.type === "dots" && <FilmDots />}
      {f.type === "card" && f.card && <FilmCardView card={f.card} pressed={pressed} />}
    </div>
  )
}

export function FilmInput({ text, placeholder, className }: { text: string; placeholder?: string; className?: string }) {
  return (
    <div data-block="phone-film-input" className={cx(css.inputBar, className)}>
      {text ? (
        <span className={css.inputText}>
          {text}
          <span className={css.caret} />
        </span>
      ) : (
        <span className={css.placeholder}>{placeholder ?? ""}</span>
      )}
      <span className={css.send} />
    </div>
  )
}

/** Roma 1759: a Mini App slides in and out in about 0.7 s, decisively — not a long glide. */
export const SHEET_MS = 700
const easeOut = (f: number) => 1 - (1 - f) ** 3
const easeIn = (f: number) => f * f * f

function Sheet({ mini, pressed, words, stepMs }: { mini: MiniState; pressed: string | null; words: Words; stepMs: number }) {
  const s = mini.screen
  const shift = mini.closing > 0 ? easeIn(Math.min(1, (mini.closing * stepMs) / SHEET_MS)) : 1 - easeOut(Math.min(1, (mini.opening * stepMs) / SHEET_MS))
  return (
    <div data-block="phone-film-sheet" className={css.sheet} style={{ transform: `translateY(${Math.round(shift * 100)}%)` }}>
      <div data-block="phone-film-sheet-head" className={css.sheetHead}>
        <span>{s.title}</span>
        <span className={cx(css.close, pressed === words.close && css.pressed)}>{words.close ?? ""}</span>
      </div>
      <div data-block="phone-film-sheet-body" className={css.sheetBody}>
        <div className={css.sheetScroll} style={{ "--film-scroll": mini.scroll } as CSSProperties}>
          {s.text && <div className={css.text}>{s.text}</div>}
          {s.card && <FilmCardView card={s.card} pressed={pressed} />}
          {s.buttons && <FilmKeys labels={s.buttons} pressed={pressed} />}
          {s.list && (
            <div data-block="phone-film-list" className={css.list}>
              {s.list.map((l) => (
                <span key={l} className={cx(css.listItem, pressed === l && css.pressed)}>{l}</span>
              ))}
            </div>
          )}
          {s.confirm && <div className={css.confirm}>{s.confirm}</div>}
          {s.chat?.map((m, i) => <FilmBubble key={i} who={m.from} text={m.text} />)}
        </div>
      </div>
      {s.chat && <FilmInput text={mini.input} placeholder={words.placeholder} className={css.sheetInput} />}
    </div>
  )
}

/** The screen at one moment. `zoom` scales the feed (the hero fits a voice note and two cards at 0.78). */
export function FilmScreen({ state, zoom = 1, words = {}, bare, stepMs = 2000 }: { state: FilmState; zoom?: number; words?: Words; bare?: boolean; stepMs?: number }) {
  const feedPress = state.pressed && state.pressed.on !== "miniapp" ? state.pressed : null
  const miniPress = state.pressed?.on === "miniapp" ? state.pressed.label : null
  return (
    <div data-block="phone-film-screen" className={cx(css.screen, bare && css.bare)}>
      <div data-block="phone-film-feed-wrap" className={css.feedWrap}>
        <div data-block="phone-film-feed" className={css.feed} style={{ transform: zoom === 1 ? undefined : `scale(${zoom})` }}>
          {state.feed.map((f) => (
            <Item key={f.key} f={f} pressed={feedPress && feedPress.on === f.key ? feedPress.label : null} />
          ))}
        </div>
      </div>
      <FilmInput text={state.input} placeholder={words.placeholder} />
      {state.mini && <Sheet mini={state.mini} pressed={miniPress} words={words} stepMs={stepMs} />}
    </div>
  )
}
