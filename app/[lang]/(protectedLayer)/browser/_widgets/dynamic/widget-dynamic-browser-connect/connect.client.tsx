"use client"
// @local — the helper that connects the person's Chrome (core step 1042, plan 12): one road for everybody, one screen at a time. What stands and where a key leads is `lib/chrome/road.mjs`; here the presses are carried out:
// the list of Chromes and one page are asked of the element that gives `chrome-open`, the person's own choices are kept by our door. The key pressed closes its screen and leaves a line of it, all but a plain «Дальше».
// Claude is asked for these two things alone, so the helper speaks at an empty limit too. A question typed by the person is answered as before: up to the word hello by the older element (`browser-gate`), from it on by a line.
// Part W2 (1043): a wish about one of our sites, typed here or brought by the key of the bot (`?wish=`), begins the show with what was said; an address in the person's words is masked in the talk.
// A spent limit (1043, 17): before its card is drawn, when they come back to the app and after an answer of a model the list is asked whether there is room again, once a minute at most and by no timer; by the key of the card at any moment.
// This talk is kept nowhere. Drawn by the chat tool as every talk of the Mini App; the screen stands in its `bottom`.
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Chat from "@/_tools/chat/client/chat.client"
import type { ChatButton, ChatMessage, ChatPicker, ChatSendPayload, ChatVoice } from "@/_tools/chat/types/chat"
import { TG_DOCK } from "@/components/tg/tg-dock"
import { agoOf } from "@/lib/browser/ago.mjs"
import { hearMessage, press as askOlder } from "@/lib/browser/door.client"
import { oneKeyboard } from "@/lib/chat/one-keyboard.mjs"
import ComputerPick from "@/_tools/tool-computer-pick/client/computer-pick.client"
import type { PickWords } from "@/_tools/tool-computer-pick/types/computer-pick"
import { askChromes, lastSeen, type Listed, type Refused, tell } from "@/lib/chrome/door.client"
import { pickDoors } from "@/lib/chrome/pick.client"
import { maskMails } from "@/lib/chrome/question.mjs"
import { lookShow, moving, pressShow, sayWish, seeShow, type ShowView, type Waits } from "@/lib/chrome/show.client"
import { SITE_NAMES } from "@/lib/chrome/site.mjs"
import { Card } from "@/components/ui/card"
import { begun, cutShort, enough, goneOn, heldBy, type Key, looked, nowhere, picked, type Place, press, renewed, returned, STORE, whose } from "@/lib/chrome/road.mjs"
import { typedLine } from "@/lib/chrome/words.mjs"
import { theClock } from "@/lib/clock-window.mjs"
import type { PictureWords } from "../../../_libs/pictures.i18n"
import { shrink } from "./photo.client"
import type { RoadUi } from "./road.i18n"
import { RoadScreen, type When } from "./screen.client"
import { Show } from "./show.client"
import type { ShowUi } from "./show.i18n"
import { ConnectTop } from "./top.client"
import type { ConnectUi } from "./ui.i18n"

const MODELS = ["sonnet", "haiku", "opus"], EFFORTS = ["low", "medium", "high"]
/** So long an answer of the list is good for the beginning of the road. */
const FRESH = 10 * 60_000
/** A window of five hours ends sooner than that: a moment further off is named by its day. */
const FIVE_HOURS = 5 * 3600_000
/** Which of its own steps the older element is asked about, by the screen of ours; from hello on — nobody. */
const OLD_STEP: Partial<Record<Place["at"], number>> = { hello: 0, limit: 0, ready: 0, pick: 0, self: 0, done: 0, show: 0, account: 2, avatar: 2, here: 2, into: 2, menu: 2, create: 2, mail: 2, ext: 3, dots: 3, store: 3, search: 3, install: 3, confirm: 3, authorize: 3, before: 3, next: 3, go: 3 }
const now = () => theClock().now()

export function Connect({ lang, ui, road, show, pick, pictures, workWord }: { lang: string; ui: ConnectUi; road: RoadUi; show: ShowUi; pick: PickWords; pictures: PictureWords; workWord: string }) {
  const [lines, setLines] = useState<ChatMessage[]>([])
  const [place, setPlace] = useState<Place | null>(null)
  const [round, setRound] = useState(0) // the same screen shown again begins anew: nothing is ticked beforehand
  const [busy, setBusy] = useState<string | null>(null) // the words of the cloud while somebody is asked
  const [account, setAccount] = useState<string | null>(null)
  const [self, setSelf] = useState(false)
  const [going, setGoing] = useState<ShowView | null>(null) // the show that stood when the window was opened
  const [wish, setWish] = useState<Waits | null>(null), next = useRef<{ wish: Waits; show: ShowView } | null>(null), hears = useRef(false), known = useRef<Promise<void> | null>(null) // `next` — it waits for another show to end; `hears` — the chosen Chrome is known, so words may be a wish; `known` — how things stand has been read: words typed sooner wait for it
  const [clock, setClock] = useState(true)
  const [how, setHow] = useState({ model: "sonnet", effort: "medium" })
  const seen = useRef<Omit<Listed, "ok"> | null>(null), stopped = useRef(false), alive = useRef(true), working = useRef(false), n = useRef(0)
  const box = useRef<HTMLDivElement>(null), spoke = useRef(false)
  const router = useRouter()

  const add = useCallback((from: "user" | "assistant", text: string, more: Partial<ChatMessage> = {}) => {
    n.current += 1
    spoke.current = from === "assistant"
    const id = `c${n.current}`, c = theClock(), time = c.hour(c.now(), lang)
    setLines((l) => [...l, { id, from, text, time, ...more }])
  }, [lang])

  /** A screen comes. A road stopped by a spent limit is kept until it goes on. */
  const stand = useCallback((p: Place) => {
    setPlace(p)
    setRound((r) => r + 1)
    if (p.at === "spent") { stopped.current = true; void tell(lang, { do: "stop", stop: { at: p.spentAt ?? "welcome", until: p.until ?? null, began: p.began ?? null } }) }
    else if (stopped.current) { stopped.current = false; void tell(lang, { do: "stop", stop: null }) }
  }, [lang])

  /** A wish begins its show; while another one is live it is never pushed out: a line says so, with the key that stops it. */
  const wished = useCallback((w: Waits, show: ShowView | null) => {
    if (!show || show.wish === w.id || !(moving(show) || show.phase === "asks")) return setWish(w)
    next.current = { wish: w, show }
    add("assistant", ui.waits.replace("{site}", SITE_NAMES[lang === "ru" ? "ru" : "en"][show.page]), { buttons: [[{ label: ui.hold, press: "hold" }]] })
  }, [add, lang, ui])

  const ask = useCallback(async (words: string) => {
    setBusy(words)
    const a = await askChromes(lang)
    if (!alive.current) return null
    setBusy(null)
    if (a.ok) { seen.current = a; setAccount(a.account) }
    return a
  }, [lang])

  /** There is room again: the step they stopped at. What is left of the stop and its reminder go with their next press, as the road goes on (`stand`). */
  const goOn = useCallback((p: Place, line = true) => { if (line) add("assistant", ui.room); setPlace(p); setRound((r) => r + 1) }, [add, ui])
  /** Is there room again? `pressed` — by the key of the card: then a refusal is said too, by itself it only moves the hour. Words typed meanwhile wait for the answer. */
  const renew = useCallback((p: Place, pressed = false): Promise<void> => {
    const work = async () => {
      const a = await ask(ui.renewing)
      if (!a) return
      const r = renewed(p, a, now())
      if (r.room) return goOn(r.place)
      if (pressed) { const w = r.place.until ? whenOf(r.place, r.place.until) : null; add("assistant", r.line && !a.ok ? a.line : w ? (w.day ? ui.notYetOn : ui.notYetAt).replace("{when}", w.words) : ui.notYet) }
      if (r.still) return stand(r.place)
      // nobody could say: the card as it stood; by itself and with no hour known — the step, as ever
      goOn(pressed || p.until ? p : goneOn(p), false)
    }
    known.current = work()
    return known.current
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `whenOf` reads the clock alone
  }, [add, ask, goOn, stand, ui])
  /** They look at the card again, or a model has answered them, so there may be room: first what is known, then the list. A press or words that came meanwhile go first. */
  const lookAgain = useCallback(async (p: Place) => {
    const was = n.current, l = await lastSeen(lang)
    if (!l || !alive.current || n.current !== was || working.current) return
    if (!l.stop || l.stop.free) return goOn(goneOn(p))
    const held = heldBy(l, now())
    if (!held) return goOn(goneOn(p), false)
    if (!held.ask) return
    working.current = true
    try { await renew(p) } finally { working.current = false }
  }, [goOn, lang, renew])
  const spent = place?.at === "spent" && !busy ? place : null
  useEffect(() => {
    if (!spent) return
    const back = () => { if (document.visibilityState === "visible" && !working.current) void lookAgain(spent) }
    document.addEventListener("visibilitychange", back)
    return () => document.removeEventListener("visibilitychange", back)
  }, [lookAgain, spent])

  const started = useRef(false)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => {
    if (started.current) return
    started.current = true
    void hearMessage(lang)
    const asked = new URLSearchParams(window.location.search).get("wish")
    if (asked) window.history.replaceState(null, "", window.location.pathname)
    known.current = Promise.all([lastSeen(lang), seeShow(lang, asked), pickDoors(lang).where("", 0)]).then(([l, s, all]) => {
      if (!alive.current) return
      seen.current = l?.list ?? null
      setAccount(l?.list?.account ?? null)
      setSelf(l?.self === true)
      setClock(l?.clock !== false)
      hears.current = s?.given === true && l?.mine != null
      stopped.current = Boolean(l?.stop)
      const back = returned(l?.stop, now()), given = s?.given === true
      // the key of the bot was their press: the wish begins, unless its show is there already
      if (asked && s?.given && s.show?.wish !== asked) {
        if (s.wish) { const live = s.show && (moving(s.show) || s.show.phase === "asks") ? s.show : null; setGoing(live); setPlace({ at: "show", show: true }); return wished(s.wish, live) }
        add("assistant", ui.oldWish)
      }
      // a show that goes on, or has just ended, stands where it stood; a limit has its own screen
      if (s?.show && (!l?.stop || l.show)) { setGoing(s.show); setPlace({ at: "show", show: given }); return }
      // «Открыть на всех» goes on without the phone: the window stands where it is
      if (all && all !== "gone") { setPlace({ at: "pick", show: given }); return }
      const held = l && heldBy(l, now())
      if (held?.ask) return renew({ ...held.place, show: given })
      if (l?.stop?.free) add("assistant", ui.room)
      const to = held?.place ?? back
      setPlace({ ...to, at: to.at === "show" && !given ? "done" : to.at, show: given })
    })
  }, [add, lang, renew, ui, wished])

  // the field's height, for the keys that stand above it; and where the eye goes: to what was just said, else to the head of the screen
  useEffect(() => {
    const field = box.current?.querySelector("[data-chat]")?.lastElementChild
    if (!field) return
    const ro = new ResizeObserver(() => box.current?.style.setProperty("--road-dock", `${(field as HTMLElement).offsetHeight}px`))
    ro.observe(field)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const rows = box.current?.querySelectorAll("[data-chat-row]"), to = spoke.current ? rows?.[rows.length - 1] : busy ? box.current?.querySelector("[data-chat-thinking]") : box.current?.querySelector('[data-block="browser-road"]')
    const frame = requestAnimationFrame(() => to?.scrollIntoView({ block: "start" }))
    return () => cancelAnimationFrame(frame)
  }, [round, busy, lines.length, place])

  /** Where an answer leads, and what is said on the way. */
  const settle = useCallback((r: { place: Place; line?: boolean; told?: keyof ConnectUi["told"] }, line?: string) => {
    if (r.told) add("assistant", ui.told[r.told])
    else if (r.line && line) add("assistant", line)
    stand(r.place)
  }, [add, stand, ui])

  const carry = useCallback(async (p: Place, key: Key) => {
    const r = press(p, key)
    if (r.act === "home") return router.push(`/${lang}/tg`)
    if (r.act === "begin") {
      const had = seen.current, a = had && now() - had.at < FRESH && had.at <= now() ? { ok: true as const, ...had } : await ask(ui.beginning)
      return a ? settle(begun(p, a, now()), a.ok ? undefined : a.line) : undefined
    }
    if (r.act === "look" || r.act === "whose") {
      if (r.act === "whose" && enough(seen.current?.limit && now() - seen.current.at < FRESH ? seen.current.limit : null, now())) return stand({ ...p, at: "limit", again: false })
      const a = await ask(ui.looking)
      return a ? settle(r.act === "look" ? looked(p, a, now()) : whose(p, a, now()), a.ok ? undefined : a.line) : undefined
    }
    if (r.act === "recheck") return renew(p, true)
    if (r.act === "link" || r.act === "copy") {
      const sent = r.act === "link"
      let ok = false
      if (sent) { setBusy(ui.sending); ok = await tell(lang, { do: "link" }); if (!alive.current) return; setBusy(null) } else try { await navigator.clipboard.writeText(STORE); ok = true } catch { /* the phone does not let it: the address itself is said */ }
      add("assistant", ok ? (sent ? ui.linkSent : ui.copied) : sent ? ui.linkFailed : `${ui.notCopied}\n${STORE}`)
      // by the link they stand at once on the page of the extension
      return stand(ok || !sent ? { ...p, at: "install" } : p)
    }
    if (r.act === "remind") {
      const at = p.at === "spent" ? p.until ?? 0 : Date.parse(p.limit?.resetsAt ?? ""), w = whenOf(p, at)
      setBusy(ui.sending)
      const ok = await tell(lang, { do: "remind", at })
      if (!alive.current) return
      setBusy(null)
      if (!ok) { add("assistant", ui.notReminded); return stand(p) }
      add("assistant", (w.day ? ui.remindedOn : ui.remindedAt).replace("{when}", w.words), { buttons: [[{ label: road.keys.home, press: "home" }]] })
      return setPlace(null)
    }
    if (r.act === "self") void tell(lang, { do: "self", on: self })
    settle(r)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `whenOf` reads the clock alone
  }, [add, ask, lang, renew, road, router, self, settle, stand, ui])

  /** A line of a press of the person, as every key of this window leaves it. */
  const chose = useCallback((label: string) => {
    n.current += 1
    spoke.current = false
    const id = `c${n.current}`
    setLines((l) => [...l, { id, from: "user", text: ui.chose.replace("{what}", () => label), note: {} }])
  }, [ui])
  const off = useCallback((line: string) => add("assistant", line, { buttons: [[{ label: workWord, press: "switch" }]] }), [add, workWord])
  const onShow = useMemo(() => ({
    // the road a limit had stopped goes on with the first choice, as with any other step
    chose: (label: string) => { if (stopped.current) { stopped.current = false; void tell(lang, { do: "stop", stop: null }) } chose(label) }, home: () => router.push(`/${lang}/tg`), turned: () => { spoke.current = false; setRound((r) => r + 1) },
    off,
    spent: (line: string, until: number | null) => { add("assistant", line); stand({ at: "spent", spentAt: "show", until, began: null, show: true }) },
  }), [add, chose, lang, off, router, stand])

  /** On which computer the page opens: for the road itself and, with other computers there, for the show. Nowhere left — the road begins at theirs. */
  const doors = useMemo(() => pickDoors(lang), [lang])
  const elsewhere = useCallback(() => settle(nowhere(place ?? { at: "pick" })), [place, settle])
  const onPick = useMemo(() => ({
    chose, turned: onShow.turned, done: () => { if (place) stand(picked(place)) }, none: elsewhere,
    refused: (r: Refused) => {
      if (!place || (r.error !== "switched_off" && r.error !== "plan_limit")) return false
      if (r.error === "switched_off") { off(r.line); stand({ ...place, at: "ready" }) } else { add("assistant", r.line); stand(cutShort(place, r.after, now())) }
      return true
    },
  }), [add, chose, elsewhere, off, onShow, place, stand])

  const onKey = useCallback(async (key: Key, label: string) => {
    if (!place || working.current) return
    working.current = true
    spoke.current = false
    // a plain «Дальше» says nothing worth a line: five of them in a row pushed the picture down
    if (key !== "further") chose(label)
    try { await carry(place, key) } finally { working.current = false }
  }, [carry, chose, place])

  /** A task of the last screen: their words go into the HQ's chat of the day and become one matter. One press — one number: pressed again after a break, it finds what was done. */
  const task = useRef<{ words: string; press: string } | null>(null)
  const onTask = useCallback(async (words: string) => {
    if (working.current) return
    working.current = true
    if (task.current?.words !== words) task.current = { words, press: crypto.randomUUID() }
    setBusy(ui.sending)
    let ok = false
    try { ok = ((await (await fetch(`/${lang}/tg/api/plan`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ do: "seek", press: task.current.press, text: words }) })).json()) as { ok?: boolean }).ok === true } catch { /* said below */ }
    working.current = false
    if (!alive.current) return
    if (ok) return router.push(`/${lang}/tg/plan`)
    setBusy(null)
    add("assistant", ui.notGiven)
  }, [add, lang, router, ui])

  function whenOf(p: Place, at: number): When {
    const c = theClock(), day = p.at === "almost" ? p.limit?.window === "seven_day" : at - now() > FIVE_HOURS
    return { words: day ? c.say(at, lang, { day: "numeric", month: "long" }) : c.hour(at, lang), day, note: clock ? null : ui.noClock }
  }
  const end = place?.at === "almost" ? Date.parse(place.limit?.resetsAt ?? "") : place?.at === "spent" ? place.until ?? null : null

  const onSend = useCallback(async ({ text, files }: ChatSendPayload) => {
    const photo = files[0]
    if (photo && !photo.mediaType.startsWith("image/")) { add("assistant", ui.onlyPhoto); throw new Error("not a photo") }
    const url = photo ? await shrink(photo.url) : null, step = OLD_STEP[place?.at ?? "welcome"] ?? 1
    add("user", maskMails(text), url ? { attachments: [{ kind: "image", url, mediaType: "image/jpeg" }] } : {})
    if (text.trim() && !url) { setBusy(ui.thinking); await known.current; if (!alive.current) return; setBusy(null) }
    if (text.trim() && !url && (hears.current || place?.at === "show")) {
      setBusy(ui.thinking)
      const w = await sayWish(lang, text), s = w ? await seeShow(lang) : null
      if (!alive.current) return
      setBusy(null)
      if (w) { if (place?.at !== "show") { setGoing(s?.show ?? null); stand({ at: "show", show: true }) } return wished(w, s?.show ?? null) }
    }
    // from the word hello on no model answers: what the last check saw, and where a question belongs; the keys of the screen stay alive
    if (!step) { const s = seen.current; add("assistant", typedLine(s, s ? agoOf(Math.floor(s.at / 1000), { lang }) : "", lang)); return }
    setBusy(ui.thinking)
    const r = await askOlder(lang, { do: "ask", ...(text.trim() ? { words: text.slice(0, 1000) } : {}), ...(url ? { photo: url } : {}), step, ...how })
    if (!alive.current) return
    setBusy(null)
    add("assistant", r.ok && typeof r.answer === "string" ? r.answer : r.error === "busy" ? ui.busy : r.error === "claude_limit" ? ui.limit : r.error === "stale" || r.error === "no-data" ? ui.stale : ui.noAnswer)
    if (r.ok && place?.at === "spent") await lookAgain(place)
  }, [add, how, lang, lookAgain, place, stand, ui, wished])

  /** «Не отправлять» of the line above: that show ends, then the wish that waited begins. */
  const onHold = useCallback(async () => {
    const n = next.current
    if (!n) return
    next.current = null
    chose(ui.hold)
    await pressShow(lang, { do: "hold", id: n.show.id })
    for (let v = await lookShow(lang); alive.current && v && moving(v);) v = await lookShow(lang, v.turn)
    if (alive.current) setWish(n.wish)
  }, [chose, lang, ui])

  const f = ui.field
  const pickers: ChatPicker[] = [
    { id: "model", label: f.model, value: how.model, options: MODELS.map((v) => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1), hint: f.models[v] })), onChange: (model) => setHow((h) => ({ ...h, model })) },
    { id: "effort", label: f.effort, value: how.effort, options: EFFORTS.map((v) => ({ value: v, label: v, short: f.effortShort.replace("{e}", v), hint: f.efforts[v] })), onChange: (effort) => setHow((h) => ({ ...h, effort })) },
  ]
  const voice = useMemo<ChatVoice>(() => ({ lang, url: `/${lang}/tg/api/transcribe` }), [lang])
  return (
    <div className="flex min-h-dvh flex-col" data-app-column="" data-block="browser-connect" data-tg-wallpaper="">
      <ConnectTop ui={ui} ways={[{ label: workWord, href: `/${lang}/browser` }, { label: ui.home, href: `/${lang}/tg` }]} />
      {/* the keys of a screen stand above the field while it is scrolled, so the box of the talk between them does not scroll by itself: the page does */}
      <div className="flex flex-1 flex-col px-1.5 [&_[data-chat-row]]:scroll-mt-20 [&_[data-block=browser-road]]:scroll-mt-20 [&_[role=log]>div]:overflow-visible! [&_[role=log]]:overflow-visible!" data-block="browser-connect-talk" ref={box}>
        <Chat
          bottom={place?.at === "show" ? <Show doors={doors} elsewhere={elsewhere} going={going} lang={lang} on={onShow} pick={pick} ui={show} wish={wish} />
            : place?.at === "pick" ? <Card className="gap-3 overflow-clip rounded-2xl bg-(--tg-card) px-[18px] pt-5 pb-[18px] text-foreground" data-block="browser-road" data-screen="pick"><ComputerPick direct doors={doors} lang={lang} on={onPick} words={pick} /></Card>
            : place && !busy ? <RoadScreen account={account} key={round} onKey={(k, label) => void onKey(k, label)} onSelf={setSelf} onTask={(words) => void onTask(words)} pictures={pictures} place={place} self={self} ui={road} when={end ? whenOf(place, end) : null} /> : null}
          className="flex-1"
          composerClassName={`${TG_DOCK} -mx-1.5!`}
          keysBusy={busy !== null}
          look="bubbles"
          messages={oneKeyboard(lines, { closed: busy !== null })}
          onKey={(k: ChatButton) => { if (k.press === "hold") void onHold(); else if (k.press === "home" || k.press === "switch") router.push(k.press === "home" ? `/${lang}/tg` : `/${lang}/browser`) }}
          onSend={onSend}
          photos="large"
          pickers={pickers}
          size="large"
          thinking={busy ? { text: busy } : null}
          ui={ui.chat}
          voice={voice}
        />
      </div>
    </div>
  )
}
