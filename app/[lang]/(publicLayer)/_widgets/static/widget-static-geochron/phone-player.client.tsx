"use client"
// @local — the phone of screen two PLAYS Claire's day (round 3; Roma, Telegram 2369, 2375, 2382, 2383). The event that is current plays its scene:
// a reminder slides up; a card rises; «📄 В артефакты» glows orange for 1 s and the Mini App's sheet slides up in 0.7 s with the artifact drawn by
// the kit's tool «Артефакт Markdown»; the document reads itself (a pause by the words in view, a scroll of ~60 % of the sheet, 10–15 s for a long
// one) and its ☑ tick one by one; a session lifts the keyboard, Claire's words are typed fast, the agent answers, the keyboard goes down and the
// resulting card rises. Before a scene the feed holds every earlier scene played to its end (feed.ts); an event change stops the scene at once and
// plays the new one; returning to an event plays it again; reduced motion shows the end at once. Loaded when the scene nears the viewport.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import ArtifactMarkdown from "@/_tools/artifact-markdown/client/artifact-markdown.client"
import { Artifact as Frame, ArtifactContent } from "@/components/ai-elements/artifact"
import { H2 } from "@/components/ui/typography"
import { SLIDE } from "./day"
import { cardOf, checksOf, history, lineOf, markdownOf, put, reminderOf, sessionCardId, type Artifact, type Msg, type Scenes, type Step } from "./feed"
import { Screen, snippetOf, type PhoneWords } from "./phone"
import raw from "./scenes-ru.json"
import s from "./phone.module.css"

const SCENES = (raw as unknown as Scenes).scenes
const MAP = (b: { src: string }) => `/geochron/${b.src}`
const CUT = Symbol("cut")
const START = 450   // an event becomes current: a breath, so a run of events passed by a jump never starts
const MOVE = 650    // one scroll of the document
const TICK = 430    // one ☑
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

type Doc = { art: Artifact }
type Live = { feed: Msg[]; bump: number; clock: string; glow: string | null; doc: Doc | null; open: boolean; closing: boolean; kbd: boolean; input: string | null; typing: boolean; phase: string }

const reset = (i: number): Live => ({ feed: history(SCENES, i, SLIDE), bump: 0, clock: SCENES[i].start, glow: null, doc: null, open: false, closing: false, kbd: false, input: null, typing: false, phase: "idle" })
const ended = (i: number): Live => ({ ...reset(i), feed: history(SCENES, i + 1, SLIDE), clock: SCENES[i].steps.at(-1)?.at ?? SCENES[i].t, phase: "done" })

/** One playing of a scene: every wait and every scroll of it dies with it. */
function makeRun() {
  const stops = new Set<() => void>()
  let dead = false
  return {
    get dead() { return dead },
    wait(ms: number) {
      return new Promise<void>((res, rej) => {
        if (dead) return rej(CUT)
        const stop = () => { clearTimeout(id); rej(CUT) }
        const id = setTimeout(() => { stops.delete(stop); res() }, ms)
        stops.add(stop)
      })
    },
    tween(ms: number, from: number, to: number, apply: (v: number) => void) {
      return new Promise<void>((res, rej) => {
        if (dead) return rej(CUT)
        const t0 = performance.now()
        let raf = 0
        const stop = () => { cancelAnimationFrame(raf); rej(CUT) }
        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / ms)
          apply(from + (to - from) * ease(p))
          if (p < 1) raf = requestAnimationFrame(step)
          else { stops.delete(stop); res() }
        }
        raf = requestAnimationFrame(step)
        stops.add(stop)
      })
    },
    kill() { dead = true; for (const f of [...stops]) f(); stops.clear() },
  }
}
type Run = ReturnType<typeof makeRun>

/** The text blocks of the document with where they stand in it and how many words they hold (no transform is measured: offsets only). */
function blocksOf(doc: HTMLElement) {
  const out: { mid: number; words: number }[] = []
  doc.querySelectorAll<HTMLElement>("h2, h3, h4, p, li, tr, img").forEach((n) => {
    if (n.parentElement?.closest("li, tr, p")) return
    let y = 0
    for (let e: HTMLElement | null = n; e && e !== doc; e = e.offsetParent as HTMLElement | null) y += e.offsetTop
    const words = n.tagName === "IMG" ? 6 : (n.textContent?.match(/[\p{L}\p{N}]+/gu) ?? []).length
    out.push({ mid: y + n.offsetHeight / 2, words })
  })
  return out
}

export function PhonePlayer({ index, words }: { index: number; words: PhoneWords }) {
  const [live, setLive] = useState<Live>(() => reset(index))
  const [seen, setSeen] = useState(false)
  const [calm, setCalm] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const feedRef = useRef<HTMLDivElement>(null)
  const docRef = useRef<HTMLDivElement>(null)
  const lastBump = useRef(0)

  // plays only while the phone is on the screen, and never when the visitor asked for less motion
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen((v) => (v ? e.intersectionRatio > 0.02 : e.intersectionRatio >= 0.35)), { threshold: [0, 0.02, 0.35, 0.6] })
    io.observe(el)
    const mq = matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setCalm(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => { io.disconnect(); mq.removeEventListener("change", on) }
  }, [])

  // a new message rises from under the input bar: the column stands lower by its height and slides up into place
  useLayoutEffect(() => {
    const el = feedRef.current
    const grew = live.bump > lastBump.current
    lastBump.current = live.bump
    if (!el || !grew) return
    const last = el.lastElementChild as HTMLElement | null
    if (!last) return
    el.style.transition = "none"
    el.style.transform = `translateY(${last.offsetHeight + 6}px)`
    void el.offsetHeight
    el.style.transition = "transform 440ms cubic-bezier(0.23, 1, 0.32, 1)"
    el.style.transform = ""
  }, [live.bump])

  // the event changed: the feed stands at once, before the screen is painted, at the history of the new event (or at its end, for less motion)
  useLayoutEffect(() => { setLive(calm ? ended(index) : reset(index)) }, [index, calm])

  // its scene plays while the phone is on the screen — always from its history: it may come back into view half played
  useEffect(() => {
    if (calm || !seen) return
    setLive(reset(index))
    const run = makeRun()
    const set = (p: Partial<Live>) => setLive((l) => ({ ...l, ...p }))
    const add = (m: Msg) => setLive((l) => ({ ...l, feed: put(l.feed, m), bump: l.bump + 1 }))
    const sc = SCENES[index]
    // the pictures of this scene are fetched while its first message rises
    for (const st of sc.steps) {
      const c = st.kind === "session" ? st.card : st.kind === "card" ? st.card : undefined
      const snip = c && snippetOf(c.matter)
      if (snip) new Image().src = snip
      if (st.kind === "card" && st.artifact) for (const b of st.artifact.blocks) if (b.type === "map") new Image().src = MAP(b)
    }

    async function read(art: Artifact) {
      const doc = docRef.current
      if (!doc) return
      const V = doc.clientHeight
      const max = Math.max(0, doc.scrollHeight - V)
      const blocks = blocksOf(doc)
      const wordsIn = (y: number) => blocks.reduce((n, b) => n + (b.mid >= y && b.mid < y + V ? b.words : 0), 0)
      const pause = (y: number) => clamp(1.2 + wordsIn(y) * 0.024, 1.2, 2.5) * 1000
      const checks = checksOf(art)
      const stopsAt = (f: number) => {
        const at = [0]
        while (at[at.length - 1] < max) at.push(Math.min(max, at[at.length - 1] + f * V))
        if (at.length > 2 && max - at[at.length - 2] < 0.2 * V) at.splice(at.length - 2, 1)
        return at
      }
      const cost = (at: number[]) => at.reduce((t, y) => t + pause(y), 0) + (at.length - 1) * MOVE + checks * TICK
      // a long document is read in fewer, longer moves: 10–15 s in all
      let at = stopsAt(0.6)
      for (const f of [0.7, 0.8, 0.9]) if (cost(at) > 15000) at = stopsAt(f)
      const squeeze = Math.max(0.65, Math.min(1, (15000 - (at.length - 1) * MOVE - checks * TICK) / at.reduce((t, y) => t + pause(y), 0)))
      // the document stands with its ☑ already in the body; they look empty until ticked (attributes, not a re-render: the tool would redraw all)
      const boxes = [...doc.querySelectorAll<HTMLElement>('[data-slot="checkbox"][data-checked]')].slice(0, checks)
      const list = boxes[0]?.closest("ul") ?? null
      let listY = 0
      for (let e: HTMLElement | null = list; e && e !== doc; e = e.offsetParent as HTMLElement | null) listY += e.offsetTop
      let ticked = 0
      for (let i = 0; i < at.length; i++) {
        if (i > 0) await run.tween(MOVE, doc.scrollTop, at[i], (v) => { doc.scrollTop = v })
        const last = i === at.length - 1
        // the checklist stands whole in view (or this is the end): she ticks the ☑ one by one
        if (list && ticked < boxes.length && (listY + list.offsetHeight <= at[i] + V || last)) {
          await run.wait(600)
          while (ticked < boxes.length) { boxes[ticked].setAttribute("data-tick", ""); ticked++; doc.dataset.ticked = String(ticked); await run.wait(TICK) }
        }
        await run.wait(pause(at[i]) * squeeze)
      }
    }

    async function open(id: string, art: Artifact) {
      set({ phase: "press", glow: id })
      await run.wait(1000)
      set({ glow: null, doc: { art }, phase: "sheet" })
      if (docRef.current) { docRef.current.scrollTop = 0; docRef.current.dataset.ticked = "0" }
      await run.wait(80)
      set({ open: true })
      await run.wait(700 + 300)
      set({ phase: "reading" })
      await read(art)
      set({ open: false, closing: true, phase: "closing" })
      await run.wait(520)
      set({ doc: null, closing: false })
      await run.wait(350)
    }

    async function talk(si: number, k: number, st: Extract<Step, { kind: "session" }>) {
      set({ phase: "session", kbd: true, input: "" })
      await run.wait(420)
      for (let j = 0; j < st.lines.length; j++) {
        const l = st.lines[j]
        if (l.who === "claire") {
          const chars = [...l.text]
          for (let n = 2; n < chars.length + 2; n += 2) { set({ input: chars.slice(0, n).join("") }); await run.wait(26) }
          await run.wait(300)
          set({ input: "" })
          add(lineOf(`s${si}.${k}.${j}`, st.at, l))
          await run.wait(700)
        } else {
          set({ typing: true })
          await run.wait(clamp(500 + l.text.length * 7, 900, 1700))
          set({ typing: false })
          add(lineOf(`s${si}.${k}.${j}`, st.at, l))
          await run.wait(clamp(l.text.length * 24, 1300, 3000))
        }
      }
      set({ kbd: false, input: null })
      await run.wait(450)
      if (st.card) { add(cardOf(sessionCardId(si, k), st.at, st.card, false)); await run.wait(1300) }
    }

    async function play() {
      await run.wait(START)
      for (let k = 0; k < sc.steps.length; k++) {
        const st = sc.steps[k]
        set({ clock: st.at })
        if (st.kind === "reminder") {
          set({ phase: "reminder" })
          add(reminderOf(SLIDE, `s${index}.${k}`, st.at, st.text))
          await run.wait(1500)
        } else if (st.kind === "card") {
          set({ phase: "card" })
          add(cardOf(`s${index}.${k}`, st.at, st.card, Boolean(st.artifact)))
          await run.wait(1300)
          if (st.artifact) await open(`s${index}.${k}`, st.artifact)
        } else await talk(index, k, st)
      }
      set({ phase: "done" })
    }
    play().catch((e) => { if (e !== CUT) throw e })
    return () => run.kill()
  }, [index, seen, calm])

  // the document is drawn once per opening: nothing of the player redraws it while it is read
  const doc = live.doc
  const sheet = useMemo(() => doc && (
    <div data-block="gp080">
      <H2 data-block="gp081" className={s.docTitle}>{doc.art.title}</H2>
      <Frame data-block="gp082" className={`${s.frame} rounded-xl border-0 bg-[var(--tg-card,var(--card))] shadow-none`}>
        <ArtifactContent data-block="gp083" className="overflow-visible p-3">
          <ArtifactMarkdown artifact={{ id: "geochron", tool: "artifact-markdown", version: "1.2.1", title: doc.art.title, body: markdownOf(doc.art, MAP), updatedAt: 0 }} lang="ru" />
        </ArtifactContent>
      </Frame>
    </div>
  ), [doc])
  return (
    <div data-block="gp090" ref={rootRef} className={s.host}>
      <Screen
        w={words} feedRef={feedRef} docRef={docRef}
        st={{ feed: live.feed, clock: live.clock, typing: live.typing, kbd: live.kbd, input: live.input, glow: live.glow, sheet, sheetOpen: live.open, closing: live.closing, scene: index, phase: live.phase }}
      />
    </div>
  )
}
