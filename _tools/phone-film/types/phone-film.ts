// A file of the tool phone-film: the scenario's shape and the pure rules — what the screen shows at a moment (node step 980; Roma,
// Telegram 1707–1735). The player and the stills draw the SAME state, so a still is never a second drawing. No React, no DOM here.

/** A card of the feed or of the Mini App. Its words and pictures come from the caller; `picture` is an address the page can load. */
export type FilmCard =
  | { kind: "matter"; path: string; created: string; model?: string; gist: string; picture: string; buttons: string[] }
  | { kind: "notice"; tone: "reminder" | "warning"; title: string; line?: string; quote: string; picture?: string; buttons: string[] }
  | { kind: "choice"; title: string; note: string; picture: string; button: string }

export type FilmMessage = { from: "me" | "them" | "agent"; text: string }

/** What the Telegram Mini App shows over the chat. A later `miniapp` step replaces it whole. */
export type MiniScreen = {
  title: string
  text?: string
  card?: FilmCard
  buttons?: string[]
  list?: string[]
  confirm?: string
  chat?: FilmMessage[]
}

export type FilmStep =
  | { do: "voice"; text: string }
  | { do: "type"; text: string; where?: "feed" | "miniapp" }
  | { do: "say"; text: string; where?: "feed" | "miniapp" }
  | { do: "dots" }
  | { do: "card"; id?: string; card: FilmCard }
  | { do: "press"; on: string; label: string }
  | { do: "dissolve"; id: string }
  | { do: "rise"; id: string }
  | { do: "miniapp"; screen: MiniScreen }
  | { do: "scroll" }
  | { do: "close" }
  | { do: "wait"; ms?: number }

export type FilmScene = { name: string; steps: FilmStep[] } | { name: string; variants: FilmStep[][] }

/** `step` — one action's length, `pause` — the rest after it (Roma 1733: ≈ 2 s and 1 s); `zoom` — the feed's scale on the screen;
 *  `words` — the chrome's own words in the film's language (the Mini App's close, the field's placeholder): the tool has none. */
/** the words of the round button that stops a film and plays it on (Roma 1908, 1911); without them there is no button */
export type FilmControls = { pause: string; play: string }
export type FilmScenario = { step?: number; pause?: number; zoom?: number; words?: { close?: string; placeholder?: string }; controls?: FilmControls; scenes: FilmScene[] }

export type FeedItem = {
  key: string
  type: "voice" | "me" | "agent" | "dots" | "card"
  text?: string
  card?: FilmCard
  /** 0…1 — how far its own step went: the voice's words, an item's entrance */
  progress: number
  /** 0…1 — dissolving into the background (a choice not taken) */
  fading?: number
  risen?: boolean
}

export type MiniState = { screen: MiniScreen; input: string; scroll: number; opening: number; closing: number }

export type FilmState = {
  feed: FeedItem[]
  input: string
  mini: MiniState | null
  pressed: { on: string; label: string } | null
  scene: string
  index: number
}

export const STEP_MS = 2000
export const PAUSE_MS = 1000
const KINDS = new Set(["voice", "type", "say", "dots", "card", "press", "dissolve", "rise", "miniapp", "scroll", "close", "wait"])

/** The steps one loop plays: a scene with variants gives the loop's own variant (loop 0 → the first, then round). */
export function stepsOf(s: FilmScenario, loop = 0): { scene: string; step: FilmStep }[] {
  return s.scenes.flatMap((sc) => {
    const steps = "variants" in sc ? (sc.variants.length ? sc.variants[loop % sc.variants.length] : []) : sc.steps
    return steps.map((step) => ({ scene: sc.name, step }))
  })
}

/** The first thing that would draw wrong, named — or null. Every variant is checked. */
export function checkScenario(s: FilmScenario): string | null {
  if (!s || !Array.isArray(s.scenes) || !s.scenes.length) return "the scenario has no scenes"
  const loops = Math.max(1, ...s.scenes.map((sc) => ("variants" in sc ? sc.variants.length : 1)))
  for (let loop = 0; loop < loops; loop++) {
    const ids = new Set<string>()
    let mini = false
    for (const [i, { scene, step }] of stepsOf(s, loop).entries()) {
      const at = `scene «${scene}», step ${i + 1}`
      if (!step || !KINDS.has(step.do)) return `${at}: unknown step «${(step as { do?: string })?.do}»`
      if ((step.do === "voice" || step.do === "type" || step.do === "say") && !step.text) return `${at}: «${step.do}» has no text`
      if (step.do === "card") {
        if (!step.card?.kind) return `${at}: a card without a kind`
        if (step.card.kind !== "notice" && !step.card.picture) return `${at}: a ${step.card.kind} card has no picture (980: every card carries its cover)`
        if (step.id) ids.add(step.id)
      }
      if ((step.do === "dissolve" || step.do === "rise") && !ids.has(step.id)) return `${at}: no card «${step.id}» before it`
      if (step.do === "press" && step.on !== "miniapp" && !ids.has(step.on)) return `${at}: no card «${step.on}» to press`
      if (step.do === "press" && step.on === "miniapp" && !mini) return `${at}: a press in the Mini App while it is closed`
      if (((step.do === "type" || step.do === "say") && step.where === "miniapp") || step.do === "scroll" || step.do === "close") {
        if (!mini) return `${at}: «${step.do}» needs the Mini App open`
      }
      if (step.do === "miniapp") mini = true
      if (step.do === "close") mini = false
    }
  }
  return null
}

const lengthOf = (s: FilmScenario, step: FilmStep) => (step.do === "wait" ? step.ms ?? s.step ?? STEP_MS : s.step ?? STEP_MS)

/** Every step's start and length in one loop; `total` — the loop's length. */
export function timelineOf(s: FilmScenario, loop = 0) {
  const pause = s.pause ?? PAUSE_MS
  let t = 0
  const marks = stepsOf(s, loop).map(({ scene, step }) => {
    const m = { scene, step, start: t, length: lengthOf(s, step) }
    t += m.length + pause
    return m
  })
  return { marks, total: t }
}

const dropDots = (feed: FeedItem[]) => (feed.length && feed[feed.length - 1].type === "dots" ? feed.slice(0, -1) : feed)
const typed = (text: string, p: number) => text.slice(0, Math.ceil(text.length * Math.min(1, p / 0.8)))

/** What the screen shows at `t` ms of loop `loop`: the steps before it done, the current one at its own progress. */
export function stateAt(s: FilmScenario, t: number, loop = 0): FilmState {
  let st: FilmState = { feed: [], input: "", mini: null, pressed: null, scene: "", index: -1 }
  for (const [i, m] of timelineOf(s, loop).marks.entries()) {
    if (t < m.start) break
    st = apply(st, m.step, Math.min(1, (t - m.start) / m.length), i)
    st.scene = m.scene
    st.index = i
  }
  return st
}

function apply(st: FilmState, step: FilmStep, p: number, i: number): FilmState {
  const key = `s${i}`
  const feed = st.feed
  const mini = st.mini
  const next: FilmState = { ...st, pressed: null }
  switch (step.do) {
    case "voice":
      return { ...next, feed: [...feed, { key, type: "voice", text: typed(step.text, p), progress: p }] }
    case "dots":
      return { ...next, feed: [...feed, { key, type: "dots", progress: p }] }
    case "say":
      if (step.where === "miniapp" && mini) return { ...next, mini: { ...mini, screen: { ...mini.screen, chat: [...(mini.screen.chat ?? []), { from: "agent", text: step.text }] } } }
      return { ...next, feed: [...dropDots(feed), { key, type: "agent", text: step.text, progress: p }] }
    case "type": {
      const sent = p >= 0.9
      if (step.where === "miniapp" && mini) {
        const chat = sent ? [...(mini.screen.chat ?? []), { from: "me" as const, text: step.text }] : mini.screen.chat
        return { ...next, mini: { ...mini, input: sent ? "" : typed(step.text, p), screen: { ...mini.screen, chat } } }
      }
      return sent ? { ...next, input: "", feed: [...feed, { key, type: "me", text: step.text, progress: 1 }] } : { ...next, input: typed(step.text, p) }
    }
    case "card":
      return { ...next, feed: [...dropDots(feed), { key: step.id ?? key, type: "card", card: step.card, progress: p }] }
    case "press":
      return p < 1 ? { ...next, pressed: { on: step.on, label: step.label } } : next
    case "dissolve":
      return { ...next, feed: p < 1 ? feed.map((f) => (f.key === step.id ? { ...f, fading: p } : f)) : feed.filter((f) => f.key !== step.id) }
    case "rise":
      return { ...next, feed: feed.map((f) => (f.key === step.id ? { ...f, risen: true, progress: p } : f)) }
    case "miniapp":
      return { ...next, mini: mini ? { ...mini, screen: step.screen, scroll: 0 } : { screen: step.screen, input: "", scroll: 0, opening: p, closing: 0 } }
    case "scroll":
      return mini ? { ...next, mini: { ...mini, scroll: p } } : next
    case "close":
      return mini && p < 1 ? { ...next, mini: { ...mini, closing: p } } : { ...next, mini: null }
    default:
      return next
  }
}
