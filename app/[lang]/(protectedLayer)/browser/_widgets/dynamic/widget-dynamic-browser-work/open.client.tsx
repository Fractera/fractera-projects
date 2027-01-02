"use client"
// @local — «Открыть браузер» in the card «Мой браузер» (core step 1043, T3; the drawing t-open-browser, agreed in Telegram 6718): among their many browsers a tab opens in the one the HQ works with, and says so. One press, one tab.
// The key stands only while the browser is connected; a Chrome that has not answered makes the state «Не подключён», and that says it all. 🔒 The tab usually cannot be brought forward (T4): the words lead to it, and nothing here says that it stands before their eyes.
// Part V: the chosen computer is not there and others are — «Выбрать компьютер»; «Это не тот браузер», while another computer is connected, — the same choice without this one. The choice itself is one piece for the whole HQ (`_tools/tool-computer-pick`).
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import ComputerPick from "@/_tools/tool-computer-pick/client/computer-pick.client"
import type { PickWords } from "@/_tools/tool-computer-pick/types/computer-pick"
import Link from "@/components/tg/tg-link.client"
import { Button, buttonVariants } from "@/components/ui/button"
import { openHere } from "@/lib/chrome/door.client"
import { pickDoors } from "@/lib/chrome/pick.client"
import type { useBrowserIs } from "@/lib/chrome/state.client"
import { cn } from "@/lib/utils"
import type { BrowserWords } from "../../../_libs/words.i18n"

const KEY = "h-12 w-full rounded-xl font-semibold text-[length:var(--fs-body)]", WAY = cn(buttonVariants({ variant: "link" }), "h-9 self-center px-0 font-normal text-[length:var(--fs-body)]")
type Phase = "idle" | "opening" | "opened"

/** The press and what came of it. It lives above the key: while the browser is asked again the key is away, and the opened tab is not forgotten. */
export function useOpening(lang: string, s: ReturnType<typeof useBrowserIs>) {
  const [phase, setPhase] = useState<Phase>("idle"), [front, setFront] = useState<boolean | null>(null), [trouble, setTrouble] = useState<string | null>(null)
  const [picking, setPicking] = useState<{ without: string[] } | null>(null)
  const busy = useRef(false), live = useRef(true), chrome = s.last?.mine?.chrome, router = useRouter()
  useEffect(() => { live.current = true; return () => { live.current = false } }, [])
  const open = async () => {
    if (busy.current || !chrome) return
    busy.current = true
    setTrouble(null)
    setPhase("opening")
    setFront(null)
    // the tab stands open: whether it came forward is known only with the whole answer
    const a = await s.during(() => openHere(lang, chrome, () => { if (live.current) setPhase("opened") }))
    // the hour of a list asked on the way, a Chrome that has gone: every screen says it
    await s.read()
    busy.current = false
    if (!live.current) return
    setPhase(a.ok ? "opened" : "idle")
    if (a.ok) setFront(a.front === true)
    else if (a.error !== "chrome_gone") setTrouble(a.line)
  }
  const choose = (without: string[] = []) => { setTrouble(null); setPhase("idle"); setPicking({ without }) }
  return {
    phase, front, /** the tab stands open, Claude still reads it */ reading: phase === "opened" && front === null, trouble, picking, choose, open: () => void open(), stands: s.is === "on" || phase === "opening" || (phase === "opened" && s.is === "checking"), others: s.is === "others",
    /** the chosen one, while another computer is connected beside it */
    beside: chrome && (s.last?.list?.chromes.length ?? 0) > 1 ? chrome : null,
    doors: pickDoors(lang, s.during),
    // the button was pressed there: the state says the rest · nobody is left: the road connects another one
    done: () => { void s.read().then(() => { if (live.current) setPicking(null) }) }, none: () => router.push(`/${lang}/browser/connect`),
  }
}

export function OpenBrowser({ lang, opening: o, words: w, pick }: { lang: string; opening: ReturnType<typeof useOpening>; words: BrowserWords; pick: PickWords }) {
  if (o.picking) return <div className="border-border border-t pt-3.5" data-block="browser-pick"><ComputerPick doors={o.doors} lang={lang} on={o} without={o.picking.without} words={pick} /></div>
  if (o.others) return <Button className={KEY} data-block="browser-pick-key" onClick={() => o.choose()} type="button">{w.open.choose}</Button>
  if (!o.stands) return null
  const opened = o.phase === "opened", opening = o.phase === "opening", beside = o.beside
  return (
    <div className="flex flex-col gap-3" data-block="browser-open" data-phase={o.phase}>
      {opened ? (
        <div className="rounded-xl bg-(--tg-tile-green)/10 px-3.5 py-3 text-[length:var(--fs-body)] leading-snug" data-block="browser-open-done" role="status">
          <p className="font-semibold" data-block="browser-open-title">{w.open.done}</p><p className="text-pretty" data-block="browser-open-find">{w.open.find}</p>
          {o.front !== false ? null : <p className="mt-1 text-pretty" data-block="browser-open-behind">{w.open.behind}</p>}
        </div>
      ) : null}
      <Button aria-busy={opening} className={KEY} data-block="browser-open-key" disabled={opening || o.reading} onClick={o.open} type="button" variant={opened ? "secondary" : "default"}>{opening ? w.open.opening : opened ? w.open.again : w.open.key}</Button>
      {o.trouble ? <p className="text-pretty text-[length:var(--fs-small)] text-destructive" data-block="browser-open-trouble" role="alert">{o.trouble}</p> : null}
      {opened ? (beside ? <Button className="h-9 self-center px-0 font-normal text-[length:var(--fs-body)]" data-block="browser-open-other" onClick={() => o.choose([beside])} type="button" variant="link">{w.open.other}</Button> : <Link className={WAY} href={`/${lang}/browser/connect`}>{w.open.other}</Link>)
        : <p className="text-pretty text-[length:var(--fs-small)] text-muted-foreground" data-block="browser-open-text">{w.open.text}</p>}
    </div>
  )
}
