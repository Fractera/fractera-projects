"use client"
// @local — the helper that connects the person's Chrome (core step 1012-2; since 1042, part 2, it asks the element that gives `chrome-open`: drawings 1 and 3). The list of the
// person's Chromes is asked by itself as the window opens: one of them connected proves the steps 1–3, so its list comes at once. Until then the steps are walked here, by the
// person's own word («told», never green), while the list is asked behind them. Then one press is one page. This talk is kept nowhere. The older element (`browser-gate`) is
// asked for one thing only: words and photos on the steps 1–3, where a model looks at the person's screen. Drawn by the chat tool as every talk of the Mini App.
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Chat from "@/_tools/chat/client/chat.client"
import type { ChatButton, ChatMessage, ChatPicker, ChatSendPayload, ChatSmall, ChatVoice } from "@/_tools/chat/types/chat"
import { TG_DOCK } from "@/components/tg/tg-dock"
import { toTalkEnd, useStayAtEnd } from "@/components/tg/tg-talk-end.client"
import { agoOf } from "@/lib/browser/ago.mjs"
import { hearMessage, press } from "@/lib/browser/door.client"
import { oneKeyboard } from "@/lib/chat/one-keyboard.mjs"
import { askChromes, lastSeen, openIn, pictureOf, type Listed, type Opened, type Refused, type Row } from "@/lib/chrome/door.client"
import { keyOf, typedLine } from "@/lib/chrome/words.mjs"
import { theClock } from "@/lib/clock-window.mjs"
import { drawing } from "../../../_libs/drawings"
import { OpenedPage, type Page } from "./opened.client"
import { shrink } from "./photo.client"
import { ConnectTop, type Mark } from "./top.client"
import type { ConnectUi } from "./ui.i18n"

type Line = ChatMessage & { past?: ChatSmall | null }
type Step = 1 | 2 | 3 | 4
const FRESH: Mark[] = ["now", "next", "next", "next", "next"], SEEN: Mark[] = ["done", "done", "done", "now", "next"], ALL: Mark[] = ["done", "done", "done", "done", "done"]
const MODELS = ["sonnet", "haiku", "opus"], EFFORTS = ["low", "medium", "high"]
/** The page of a name takes one for ten minutes: so long its answer is waited for, looked at every four seconds. */
const NAME_FOR = 600_000, NAME_EVERY = 4000
const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))
const key = (label: string, v: string): ChatButton[] => [{ label, press: v }]

export function Connect({ lang, ui, workWord }: { lang: string; ui: ConnectUi; workWord: string }) {
  const [lines, setLines] = useState<Line[]>([])
  const [marks, setMarks] = useState<Mark[]>(FRESH)
  const [busy, setBusy] = useState<string | null>(null) // the words of the cloud while the keys wait
  const [behind, setBehind] = useState(false) // the list is asked while the keys live
  const [how, setHow] = useState({ model: "sonnet", effort: "medium" })
  const [page, setPage] = useState<Page | null>(null)
  const step = useRef<Step>(1), listed = useRef(false) // the list has been shown: no more steps
  const seen = useRef<Omit<Listed, "ok"> | null>(null), naming = useRef<string[]>([])
  // one list is asked at a time: `pressed` — the person asked for it, `held` — the keys wait for it, `turn` — a press ends the waiting for a name
  const running = useRef(false), pressed = useRef(false), held = useRef(false), turn = useRef(0), alive = useRef(true), n = useRef(0)
  const box = useRef<HTMLDivElement>(null)
  const router = useRouter()
  useStayAtEnd(box, true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const add = useCallback((from: "user" | "assistant", text: string, more: Partial<Line> = {}) => {
    n.current += 1
    const id = `c${n.current}`, clock = theClock(), time = clock.hour(clock.now(), lang)
    setLines((l) => [...l, { id, from, text, time, ...more }])
  }, [lang])

  /** A step on the screen: what is already there, what to do, where to press. `words` — said instead of it, an empty list. */
  const show = useCallback((s: Step, words?: string) => {
    step.current = s
    const w = ui.step[s], account = seen.current?.account ?? ""
    const what = words ?? `${w.have ? `🟢 ${w.have}\n` : ""}${s === 4 && account ? ui.asAccount.replace("{account}", account) : `**${w.do}**`}`
    // a photo is looked at on the steps 1–3 alone: the element that looks at it knows nothing of the list
    add("assistant", what, { attachments: [{ kind: "image", url: drawing(s, ui.draw, account), mediaType: "image/svg+xml", name: w.draw }], photoBelow: true, buttons: [key(ui.check, "check"), s < 4 ? key(ui.noSee, "photo") : key(ui.later, "later")] })
  }, [add, ui])

  const refuse = useCallback((r: Refused) => add("assistant", r.line, { buttons: [key(ui.check, "check"), key(ui.later, "later")] }), [add, ui])

  /** The list has answered. Its Chromes — drawing 1 from wherever the person stands; an empty one is said on step 4, or when the list stood here before. */
  const take = useCallback((a: Listed | Refused) => {
    const wanted = pressed.current
    pressed.current = false
    if (held.current) { held.current = false; setBusy(null) }
    if (!a.ok) { if (wanted) refuse(a); return }
    seen.current = a
    if (a.chromes.some((c) => c.on)) {
      const saved = a.chromes.filter((c) => c.mail && naming.current.includes(c.id)).map((c) => c.mail)
      naming.current = []
      listed.current = true
      setMarks(SEEN)
      add("assistant", saved.length ? ui.saved.replace("{mail}", () => saved.join(", ")) : ui.list, { buttons: [...a.chromes.map((c) => key(keyOf(c, lang), `${c.on ? "c" : "g"}:${c.id}`)), key(ui.showAll, "all")] })
      return
    }
    if (wanted && (listed.current || step.current === 4)) show(4, a.account ? ui.empty.replace("{account}", a.account) : ui.emptyNo)
  }, [add, lang, refuse, show, ui])

  const look = useCallback(async () => {
    if (running.current) return
    running.current = true
    setBehind(true)
    const a = await askChromes(lang)
    running.current = false
    if (!alive.current) return
    setBehind(false)
    take(a)
  }, [lang, take])

  /** «Сделал, проверь». On the steps 1–3 the next one comes at once, the list is asked behind it; from step 4 on the answer is waited for. */
  const check = useCallback(() => {
    pressed.current = true
    if (!listed.current && step.current < 4) {
      const next = (step.current + 1) as Step
      setMarks(FRESH.map((_, i) => (i + 1 < next ? "told" : i + 1 === next ? "now" : "next")))
      show(next)
    } else { held.current = true; setBusy(ui.checking) }
    void look()
  }, [look, show, ui])

  const hello = useRef(false)
  useEffect(() => {
    if (hello.current) return
    hello.current = true
    void hearMessage(lang)
    add("assistant", ui.hello)
    add("assistant", ui.atComputer, { buttons: [key(ui.yes, "yes"), key(ui.link, "link"), key(ui.later, "later")] })
    void look()
  }, [add, lang, look, ui])

  /** The page «Чей это Chrome?» stands open: the moment every Chrome that had no name has one, the list comes by itself. */
  const waitNames = useCallback(async (ids: string[]) => {
    naming.current = ids
    const mine = ++turn.current
    for (const from = performance.now(); ids.length && performance.now() - from < NAME_FOR;) {
      await rest(NAME_EVERY)
      if (!alive.current || turn.current !== mine) return
      if (document.hidden) continue
      const rows = (await lastSeen(lang))?.list?.chromes ?? []
      if (!alive.current || turn.current !== mine) return
      if (ids.every((id) => rows.some((c) => c.id === id && c.mail))) return check()
    }
  }, [check, lang])

  /** The page of a name in these Chromes, one after another: a signature and an opening each. */
  const askNames = useCallback(async (rows: Row[], all: boolean) => {
    for (const [i, c] of rows.entries()) {
      setBusy(rows.length > 1 ? ui.openingOf.replace("{n}", String(i + 1)).replace("{all}", String(rows.length)) : ui.opening)
      const r = await openIn(lang, c.id, "name")
      if (!alive.current) return
      if (!r.ok) { setBusy(null); return refuse(r) }
    }
    setBusy(null)
    add("assistant", all && rows.length > 1 ? ui.nameAll : ui.nameAsk, { buttons: [key(ui.toList, "check"), key(ui.later, "later")] })
    void waitNames(rows.filter((c) => !c.mail).map((c) => c.id))
  }, [add, lang, refuse, ui, waitNames])

  const openSite = useCallback(async (c: Row) => {
    setBusy(ui.opening)
    const r = await openIn(lang, c.id, "site")
    if (!alive.current) return
    setBusy(null)
    if (!r.ok) return refuse(r)
    const o: Opened = r
    setMarks(ALL)
    setPage({ site: o.host ?? "", mail: o.mail ?? c.mail ?? "", picture: pictureOf(lang, o), sentence: o.sentence ?? null })
  }, [lang, refuse, ui])

  const onKey = useCallback(async (k: ChatButton, m: ChatMessage) => {
    const v = k.press ?? "", rows = seen.current?.chromes ?? [], row = /^[cg]:/.test(v) ? rows.find((c) => c.id === v.slice(2)) : undefined
    turn.current += 1
    requestAnimationFrame(toTalkEnd)
    setLines((l) => l.map((x) => (x.id === m.id ? { ...x, past: null, buttons: undefined } : x)))
    n.current += 1
    const id = `c${n.current}`
    setLines((l) => [...l, { id, from: "user", text: ui.chose.replace("{what}", () => k.label), note: {} }])
    if (v === "later") { router.push(`/${lang}/browser`); return }
    if (v === "photo") { add("assistant", ui.photo, { buttons: [key(ui.check, "check")] }); return }
    if (v === "link") {
      setBusy(ui.sending)
      const r = await press(lang, { do: "link" })
      setBusy(null)
      // the list may have come meanwhile: its keys stay the last ones
      add("assistant", r.ok ? ui.linkSent : ui.linkFailed, listed.current ? {} : { buttons: [key(ui.yes, "yes"), ...(r.ok ? [] : [key(ui.link, "link")]), key(ui.later, "later")] })
      return
    }
    if (v === "yes") return show(1)
    if (v === "all") return askNames(rows.filter((c) => c.on), true)
    if (row?.on) return row.mail ? openSite(row) : askNames([row], false)
    if (row) {
      const account = seen.current?.account
      add("assistant", [ui.bring.replace("{mail}", () => row.mail ?? ""), account ? ui.bringAs.replace("{account}", account) : null].filter(Boolean).join(" "), { buttons: [key(ui.check, "check"), key(ui.later, "later")] })
      return
    }
    check()
  }, [add, askNames, check, lang, openSite, router, show, ui])

  const onSend = useCallback(async ({ text, files }: ChatSendPayload) => {
    const photo = files[0]
    if (photo && !photo.mediaType.startsWith("image/")) { add("assistant", ui.onlyPhoto); throw new Error("not a photo") }
    const url = photo ? await shrink(photo.url) : null
    add("user", text, url ? { attachments: [{ kind: "image", url, mediaType: "image/jpeg" }] } : {})
    // from step 4 on no model answers: what the last check saw, and where a question belongs; the keys above stay alive
    if (listed.current || step.current === 4) { const s = seen.current; add("assistant", typedLine(s, s ? agoOf(Math.floor(s.at / 1000), { lang }) : "", lang)); return }
    setBusy(ui.thinking)
    const r = await press(lang, { do: "ask", ...(text.trim() ? { words: text.slice(0, 1000) } : {}), ...(url ? { photo: url } : {}), step: step.current, ...how }), good = r.ok && typeof r.answer === "string"
    setBusy(null)
    add("assistant", good ? String(r.answer) : r.error === "busy" ? ui.busy : r.error === "claude_limit" ? ui.limit : r.error === "stale" || r.error === "no-data" ? ui.stale : ui.noAnswer, listed.current ? {} : { buttons: [key(ui.check, "check"), good ? key(ui.noSee, "photo") : key(ui.later, "later")] })
  }, [add, how, lang, ui])

  const f = ui.field
  const pickers: ChatPicker[] = [
    { id: "model", label: f.model, value: how.model, options: MODELS.map((v) => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1), hint: f.models[v] })), onChange: (model) => setHow((h) => ({ ...h, model })) },
    { id: "effort", label: f.effort, value: how.effort, options: EFFORTS.map((v) => ({ value: v, label: v, short: f.effortShort.replace("{e}", v), hint: f.efforts[v] })), onChange: (effort) => setHow((h) => ({ ...h, effort })) },
  ]
  const voice = useMemo<ChatVoice>(() => ({ lang, url: `/${lang}/tg/api/transcribe` }), [lang])
  return (
    <div className="flex min-h-dvh flex-col" data-app-column="" data-block="browser-connect" data-step={page ? 6 : marks.indexOf("now") + 1} data-tg-wallpaper="">
      <ConnectTop marks={marks} ui={ui} ways={[{ label: workWord, href: `/${lang}/browser` }, { label: ui.home, href: `/${lang}/tg` }]} />
      <div className="flex flex-1 flex-col px-3" data-block="browser-connect-talk" ref={box}>
        <Chat
          bottom={page ? <OpenedPage onBack={() => router.push(`/${lang}/tg`)} onManage={() => router.push(`/${lang}/browser`)} page={page} ui={ui.done} /> : null}
          className="flex-1"
          composerClassName={TG_DOCK}
          keysBusy={busy !== null}
          look="bubbles"
          messages={oneKeyboard(lines, { closed: busy !== null })}
          onKey={(k, m) => void onKey(k, m)}
          onSend={onSend}
          photos="large"
          pickers={pickers}
          size="large"
          thinking={busy ? { text: busy } : behind ? { text: ui.checking } : null}
          ui={ui.chat}
          voice={voice}
        />
      </div>
    </div>
  )
}
