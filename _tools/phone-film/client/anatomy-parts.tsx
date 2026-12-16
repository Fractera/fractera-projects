// A file of the tool phone-film: the things of the scene «what a matter is made of» (types/anatomy.ts; node step 980, Roma 1854) — the
// matter's card cut into its layers, the tablet with the artifact's page, the printed sheet, the phone with the matter's own chat, a mixed
// message of the common chat. Drawn once; what moves is named (`data-p`) and moved by anatomy-draw.ts. Nothing here is a control.
import type { CSSProperties, ReactNode } from "react"
import { CARD, LAYERS, PAPER, PHONE, TABLET, type AnatomyScenario } from "../types/anatomy"
import film from "./phone-film.module.css"
import scene from "./scene.module.css"
import css from "./anatomy.module.css"

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ")
const middle = ({ w, h }: { w: number; h: number }): CSSProperties => ({ width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2 })
const Check = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12.5l4.6 4.6L19 7.4" />
  </svg>
)

/** One half of the snippet's picture: its title (60 %) or its drawn cover (40 %). */
function Half({ src, left, side }: { src: string; left: number; side: "title" | "cover" }) {
  return (
    <span className={cx(css.half, side === "title" ? css.titleHalf : css.coverHalf)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a film frame: the caller's picture as it is, no optimiser */}
      <img src={src} alt="" style={{ marginLeft: left }} />
    </span>
  )
}

/** The real card of a matter, whole while its layers lie together, open when they part. */
export function LayeredCard({ s }: { s: AnatomyScenario }) {
  const c = s.card
  const inside: ReactNode[] = [
    <div key="path" className={cx(film.capLine, film.strong)}>{c.path}</div>,
    <div key="time" className={cx(film.capLine, film.soft)}>{c.created}</div>,
    <div key="model" className={film.capLine}>{c.model}</div>,
    <div key="gist" className={cx(film.quote, css.gist)}>{c.gist}</div>,
    <Half key="title" src={c.picture} left={0} side="title" />,
    <Half key="cover" src={c.picture} left={-(LAYERS[5].x - LAYERS[4].x)} side="cover" />,
    ...c.buttons.map((label, j) => (
      <span key={label} data-p={`key${j}`} className={cx(film.key, css.key)}>
        <i data-p={`lit${j}`} className={css.lit} />
        <b>{label}</b>
      </span>
    )),
  ]
  return (
    <div data-block="phone-film-anatomy-card" data-p="card" className={css.thing} style={middle(CARD)}>
      <div data-block="phone-film-anatomy-turn" data-p="turn" className={cx(film.root, css.turn)}>
        <i data-p="base" className={css.base} />
        {LAYERS.map((l, k) => (
          <div key={k} data-block="phone-film-anatomy-layer" data-p={`layer${k}`} className={css.layer} style={{ left: l.x, top: l.y, width: l.w, height: l.h, lineHeight: `${k < 3 ? l.h : 17.5}px` }}>
            <i data-p={`plate${k}`} className={cx(css.plate, k > 3 && css.rim, k > 5 && css.rimKey)} />
            {inside[k]}
            <i data-p={`pin${k}`} className={css.pin} />
          </div>
        ))}
      </div>
    </div>
  )
}

const Lines = ({ widths, of }: { widths: number[]; of?: string }) => (
  <span className={css.lines}>{widths.map((w, j) => <i key={j} style={{ width: `${w}%` }}>{of && <u data-p={`${of}-${j}`} />}</i>)}</span>
)
const WIDTHS = [[92, 68, 44], [84, 74, 36], [88, 58, 50]]

/** The artifact on a tablet: its first tab is open, its options are picked and scrolled by. */
export function Tablet({ s }: { s: AnatomyScenario }) {
  return (
    <div data-block="phone-film-anatomy-tablet" data-p="tablet" className={cx(css.thing, css.slab)} style={middle(TABLET)}>
      <div data-block="phone-film-anatomy-screen" className={css.screen}>
        <div data-block="phone-film-anatomy-tabs" className={css.tabs}>
          <b>{s.artifact.title}</b>
          <i />
          <i />
        </div>
        <div data-block="phone-film-anatomy-view" className={css.view}>
          <div data-block="phone-film-anatomy-page" data-p="page" className={css.page}>
            <b className={css.pageTitle}>{s.artifact.title}</b>
            <Lines widths={[78, 52]} />
            {s.artifact.groups.map((b, i) => (
              <div key={b.title} data-block="phone-film-anatomy-options" className={css.options}>
                <b>{b.title}</b>
                {[0, 1, 2].map((j) => (
                  <span key={j} className={css.option}>
                    {j === b.pick && <i data-p={`frame${i}`} className={css.frame} />}
                    <span className={css.circle}>{j === b.pick && <i data-p={`disc${i}`} className={css.disc}><Check size={30} /></i>}</span>
                    <Lines widths={WIDTHS[(i + j) % 3]} of={j === b.pick ? `fill${i}` : undefined} />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** What was picked, printed: no choice any more. */
export function Paper({ s }: { s: AnatomyScenario }) {
  return (
    <div data-block="phone-film-anatomy-paper" data-p="paper" className={cx(css.thing, css.paper)} style={middle(PAPER)}>
      <b className={css.paperTitle}>{s.artifact.title}</b>
      {s.paper.map((r, i) => (
        <span key={r} className={css.paperRow}>
          <b>{r}</b>
          <Lines widths={WIDTHS[i % 3].slice(0, 2)} />
        </span>
      ))}
      <i className={css.curl} />
    </div>
  )
}

/** The matter's own chat: its talk is a skeleton, the part of the common message comes in as the last word. */
export function ProjectPhone({ s }: { s: AnatomyScenario }) {
  return (
    <div data-block="phone-film-anatomy-phone" data-p="phone" className={cx(film.root, css.thing)} style={middle(PHONE)}>
      <div data-block="phone-film-anatomy-metal" className={scene.metal}>
        <div data-block="phone-film-anatomy-bezel" className={scene.bezel}>
          <div data-block="phone-film-anatomy-glass" className={scene.glass}>
            <span className={scene.island} />
            <div data-block="phone-film-anatomy-chat-head" className={cx(scene.head, css.chatHead)}>
              <b>{s.chat.title}</b>
              <span>{s.chat.sub}</span>
            </div>
            <div data-block="phone-film-anatomy-talk" data-p="talk" className={css.talk}>
              <span data-p="say0" className={css.them}><i style={{ width: 150 }} /><i style={{ width: 104 }} /></span>
              <span data-p="say1" className={css.mine}><i style={{ width: 118 }} /></span>
              <span data-p="say2" className={cx(css.them, css.photo)}>
                <svg viewBox="0 0 170 96" aria-hidden><circle cx="132" cy="28" r="11" /><path d="M0 96 46 44l34 34 24-22 66 40z" /></svg>
                <i style={{ width: 128 }} />
              </span>
              <span data-p="say3" className={css.mine}><i style={{ width: 136 }} /><i style={{ width: 88 }} /></span>
              <span data-p="sayNew" className={cx(css.mine, css.fresh)} style={{ "--own": s.color } as CSSProperties}><i style={{ width: 112 }} /></span>
            </div>
            <span className={css.field} />
            <span className={scene.glare} />
          </div>
        </div>
      </div>
    </div>
  )
}

/** One message about several matters in the common chat, and the small chats of the other ones. */
export function Common({ s }: { s: AnatomyScenario }) {
  const [a, b] = s.common.others
  return (
    <>
      {[a, b].map((color, j) => (
        <div key={color} data-block="phone-film-anatomy-home" data-p={`home${j}`} className={css.home} style={{ "--own": color } as CSSProperties}><i /><i data-p={`homeNew${j}`} /></div>
      ))}
      <div data-block="phone-film-anatomy-common" data-p="common" className={css.common}>
        <span>{s.common.title}</span>
        <div data-block="phone-film-anatomy-mixed" className={css.mixed}>{[a, s.color, b].map((color, j) => <i key={color}><u data-p={`word${j}`} style={{ background: color }} /></i>)}</div>
      </div>
      {[a, s.color, b].map((color, j) => <i key={color} data-p={`fly${j}`} className={css.fly} style={{ background: color }} />)}
    </>
  )
}
