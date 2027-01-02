"use client"
// @local — «Работа в браузере» (core step 1012-2; the screens 4 and 6 agreed in Telegram 4571–4577, 4664): two switches, the live state with its exact
// reason, the ways on. The switch moves at once and comes back by itself when the browser is not ready — then the sheet offers to connect it. What
// has no code behind it yet is named «скоро», never hidden and never a dead button.
// Order T (1043): the page opened, come back to or a press — the check is seen to run, and it always ends with one of three words: «Подключён», «Не подключён» with what to do, «Не получилось проверить». Connected — «Открыть браузер» (`open.client.tsx`).
// Core step 1043, part W: where the node gives `chrome-open`, the line of the state and «Проверить сейчас» speak with it (`lib/chrome/state.client.ts`): one word with the home and «Настройки», by the last list; the check is a list, it opens
// nothing. The switch is our own record there and turns both ways at once: the older element is told after it, and whatever it answers moves nothing and opens no road. The journal stays with the older element, and nobody asks that one for a check of its own: it is a run of a model whose answer this screen would not show. Nobody gives `chrome-open` — the page as it was (`Former`).
import { ChevronRight } from "lucide-react"
import { useEffect, useState } from "react"
import Link from "@/components/tg/tg-link.client"
import { TG_SETTING, TgTurn, TgWay } from "@/components/tg/tg-settings.client"
import { tgPost } from "@/components/tg/tg-bridge.client"
import { type Dot, TgStateLine } from "@/components/tg/tg-state-line"
import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { PickWords } from "@/_tools/tool-computer-pick/types/computer-pick"
import { agoOf, dayAndHour } from "@/lib/browser/ago.mjs"
import { hearMessage, press } from "@/lib/browser/door.client"
import { cardOf, reasonOf } from "@/lib/browser/face"
import { useFreshBrowser } from "@/lib/browser/fresh.client"
import { lastSeen, tell } from "@/lib/chrome/door.client"
import { useBrowserIs } from "@/lib/chrome/state.client"
import { checkWords, lineOf, othersWords, wasLine } from "@/lib/chrome/words.mjs"
import { type BrowserWords, put } from "../../../_libs/words.i18n"
import { OpenBrowser, useOpening } from "./open.client"

const STATE = "flex items-center gap-2 border-border border-t pt-3"

type Props = { lang: string; words: BrowserWords }
type Line = { dot: Dot; title: string; text: string }
/** A turn of «Мой браузер»: done, the browser is to be connected first, or the words of a failure. */
type Turned = "ok" | "connect" | (string & {})

export function Work({ lang, words: w, pick }: Props & { pick: PickWords }) {
  const s = useBrowserIs(lang)
  useEffect(() => { void hearMessage(lang).then((over) => { if (over) tgPost("web_app_close") }) }, [lang])
  const opening = useOpening(lang, s)
  if (!s.last || !s.is) return s.asked ? <Silent again={s.again} words={w} /> : <Wait />
  if (s.is === "former") return <Former lang={lang} words={w} />
  const { last } = s, list = last.list, k = checkWords(lang), ended = last.check?.runs === false ? last.check : null, was = `${wasLine(last, lang)}.`
  // why it is not known: the word of the refusal, or our own door that was not reached
  const why = s.is === "busy" ? `${k.busy}.` : ended ? lineOf(ended.word, lang, ended.after) : w.failed
  const line: Line = {
    checking: { dot: "gray", title: w.checking.title, text: s.slow ? k.slow : k.long } as Line,
    on: { dot: "green", title: w.connected, text: [list?.account, list ? put(w.checkedWhen, { when: dayAndHour(list.at, lang) }) : null].filter(Boolean).join(", ") } as Line,
    off: { dot: "gray", ...w.off } as Line,
    out: { dot: "orange", title: w.notYet, text: lineOf("not_signed_in", lang) } as Line,
    // others are seen: «Не подключён. Откройте Chrome» would be untrue (part V, C)
    others: { dot: "orange", ...othersWords(lang, list?.chromes.length ?? 0) } as Line,
    none: { dot: "orange", title: w.notYet, text: last.mine ? w.notSeen.open : w.notSeen.connect } as Line,
    unknown: { dot: "gray", title: k.unknown, text: `${why} ${was}` } as Line, busy: { dot: "gray", title: k.unknown, text: `${why} ${was}` } as Line,
    plan: { dot: "gray", title: wasLine(last, lang), text: ended ? lineOf(ended.word, lang, ended.after) : w.saved } as Line,
  }[s.is]
  const turn = async (on: boolean): Promise<Turned> => {
    if (!(await tell(lang, { do: "switch", on }))) return w.failed
    s.tookSwitch(on)
    void press(lang, { do: on ? "on" : "off" }).then((r) => { if (r.state) s.tookGate(r.state) })
    return "ok"
  }
  const on = last.allowed ?? (s.is !== "off" && (last.mine?.on === true || s.gate?.allowed === true))
  return <Body busy={s.is === "checking"} journal={s.gate?.here !== false} lang={lang} line={line} mine={{ on, turn }} onCheck={s.is === "off" || opening.phase === "opening" || opening.reading || opening.picking ? null : s.check} open={<OpenBrowser lang={lang} opening={opening} pick={pick} words={w} />} words={w} />
}

const Wait = () => (
  <div aria-busy="true" className="flex flex-col gap-3 px-3 pt-3.5" data-block="browser-work-wait">
    <Skeleton className="h-[8.6rem] rounded-xl" /><Skeleton className="h-[5.6rem] rounded-xl" /><Skeleton className="h-[47px] rounded-xl" /><Skeleton className="h-[47px] rounded-xl" /><Skeleton className="h-[47px] rounded-xl" />
  </div>
)
const Silent = ({ again, words: w }: { again: () => void; words: BrowserWords }) => (
  <div className="flex flex-col items-center gap-3 px-6 pt-16 text-center" data-block="browser-silent" role="alert">
    <p data-block="brsl1">{w.silent}</p><Button className="h-11" onClick={again} variant="secondary">{w.again}</Button>
  </div>
)

/** Nobody on the node gives `chrome-open`: the state, its reasons and the check of the older element. */
function Former({ lang, words: w }: Props) {
  const { state, look, asked, now, took, check } = useFreshBrowser(lang)
  if (!state && !asked) return <Wait />
  if (!state?.here) return <Silent again={check} words={w} />
  const card = cardOf(state, look), why = look === "silent" ? null : reasonOf(state)
  const line: Line = card === "checking" ? { dot: "gray", ...w.checking }
    : why && why !== "forbidden" && !state.allowed ? { dot: "orange", title: w.notYet, text: w.lack[why] }
    : why ? { dot: why === "forbidden" ? "gray" : "orange", title: w.why[why].title, text: why === "not_seen" && state.account ? put(w.seenAs, { account: state.account }) : w.why[why].text }
    : card === "broken" ? { dot: "orange", ...w.notChecked }
    : { dot: "green", title: w.ready.title, text: [state.browser?.name ? put(w.ready.text, { name: state.browser.name }) : w.readyNoName, state.claude ? put(w.claude, { account: state.claude }) : null, state.checkedAt ? put(w.checked, { ago: agoOf(state.checkedAt, { lang, now }) }) : null].filter(Boolean).join(". ") }
  const turn = async (on: boolean): Promise<Turned> => {
    const r = await press(lang, { do: on ? "on" : "off" })
    if (r.state) took(r.state)
    return r.ok ? "ok" : r.error === "not_ready" ? "connect" : r.error === "stale" || r.error === "no-data" ? w.stale : r.error === "not-owner" || r.error === "not-hq" ? w.notOwner : w.failed
  }
  return <Body busy={line.title === w.checking.title} journal lang={lang} line={line} mine={{ on: state.allowed === true, slow: true, turn }} onCheck={state.allowed ? check : null} why={why ? `/${lang}/browser/why` : null} words={w} />
}

/** `mine` — «Мой браузер» and its turn, `slow` — a turn is a check of the older element and says so; `journal` — somebody keeps one; `why` — the page of its reasons; `onCheck` — null: there is nothing to check; `open` — the key that shows the browser. */
function Body({ lang, words: w, mine, journal, line: stands, busy: looking, why = null, onCheck, open = null }: Props & { mine: { on: boolean; slow?: boolean; turn: (on: boolean) => Promise<Turned> }; journal: boolean; line: Line; busy: boolean; why?: string | null; onCheck: (() => void) | null; open?: React.ReactNode }) {
  const [turning, setTurning] = useState<boolean | null>(null) // where the finger has put the switch, until the answer
  const [sheet, setSheet] = useState(false)
  const [note, setNote] = useState("")
  const [self, setSelf] = useState<boolean | null>(null) // «Действовать самому»; null — not known yet
  const base = `/${lang}/browser`, slow = turning !== null && mine.slow === true, busy = looking || slow, line: Line = slow ? { dot: "gray", ...w.checking } : stands

  useEffect(() => {
    // the plate of the home could not turn it on: the sheet stands at once
    if (new URLSearchParams(window.location.search).get("connect") === "1") { setSheet(true); window.history.replaceState(null, "", window.location.pathname) }
  }, [])

  // one value with the last screen but one of the connection (core step 1042): for now the choice is only remembered
  useEffect(() => { void lastSeen(lang).then((l) => setSelf(l ? l.self : null)) }, [lang])
  const turnSelf = async (on: boolean) => {
    setNote("")
    setSelf(on)
    if (await tell(lang, { do: "self", on })) return
    setSelf(!on)
    setNote(w.failed)
  }

  const turn = async (on: boolean) => {
    setNote("")
    setTurning(on)
    const how = await mine.turn(on)
    setTurning(null)
    if (how === "connect") setSheet(true)
    else if (how !== "ok") setNote(how)
  }

  return (
    <div className="flex flex-col gap-3 px-3 pt-3.5" data-block="browser-work-body">
      <div className={cn(TG_SETTING, "flex flex-col gap-3 px-3.5 py-3")} data-block="browser-mine">
        <TgTurn {...w.mine} disabled={turning !== null} on={turning ?? mine.on} onTurn={(v) => void turn(v)} />
        {why
          ? <Link className={STATE} data-block="browser-mine-state" href={why}><TgStateLine busy={busy} dot={line.dot} text={line.text} title={line.title} /><ChevronRight aria-hidden className="size-4 text-muted-foreground opacity-60" /></Link>
          : <div aria-live="polite" className={STATE} data-block="browser-mine-state"><TgStateLine busy={busy} dot={line.dot} text={line.text} title={line.title} /></div>}
        {onCheck && !busy ? <Button className="-mt-2 ml-5 h-9 self-start px-0 font-normal text-[length:var(--fs-body)]" data-block="browser-check-now" onClick={() => { setNote(""); onCheck() }} type="button" variant="link">{w.checkNow}</Button> : null}
        {open}
      </div>
      {note ? <p className="px-3.5 text-[length:var(--fs-small)] text-destructive" data-block="browser-note" role="alert">{note}</p> : null}
      <div className={cn(TG_SETTING, "px-3.5 py-3")} data-block="browser-self"><TgTurn disabled={self === null} on={self === true} onTurn={(v) => void turnSelf(v)} text={w.self.text} title={w.self.title} /></div>
      <div className="flex flex-col gap-2" data-block="browser-ways">
        <TgWay href={`${base}/connect`} title={w.other} />
        <TgWay href={`${base}/sites`} title={w.consents} />
        {journal ? <TgWay href={`${base}/journal`} title={w.journal} /> : null}
      </div>
      <Sheet onOpenChange={setSheet} open={sheet}>
        <SheetContent className="gap-0 rounded-t-[22px] px-[18px] pt-2.5 pb-7" data-block="browser-connect-sheet" showCloseButton={false} side="bottom">
          <span aria-hidden className="mx-auto mb-3 h-[5px] w-10 rounded-full bg-border" />
          <SheetTitle className="font-bold text-[length:var(--fs-h3)] leading-tight">{w.connect.title}</SheetTitle>
          <SheetDescription className="mt-1 mb-3.5 text-pretty text-[length:var(--fs-body)] text-muted-foreground leading-snug">{w.connect.text}</SheetDescription>
          <div className="flex gap-2" data-block="browser-connect-acts">
            <Button className="h-12 flex-[.55] rounded-[13px] font-semibold text-[length:var(--fs-body)]" onClick={() => setSheet(false)} type="button" variant="secondary">{w.later}</Button>
            <Link className={cn(buttonVariants(), "h-12 flex-1 rounded-[13px] font-semibold text-[length:var(--fs-body)]")} href={`${base}/connect`}>{w.help}</Link>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
