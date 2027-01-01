"use client"
// @local — «Открыть браузер» in the card «Мой браузер» (core step 1043, T3; the drawing t-open-browser, agreed in Telegram 6718): among their many browsers a tab opens in the one the HQ works with, and says so. One press, one tab.
// The key stands only while the browser is connected; a Chrome that has not answered makes the state «Не подключён», and that says it all. 🔒 The tab usually cannot be brought forward (T4): the words lead to it, and nothing here says that it stands before their eyes.
import { useEffect, useRef, useState } from "react"
import Link from "@/components/tg/tg-link.client"
import { Button, buttonVariants } from "@/components/ui/button"
import { openHere } from "@/lib/chrome/door.client"
import type { useBrowserIs } from "@/lib/chrome/state.client"
import { cn } from "@/lib/utils"
import type { BrowserWords } from "../../../_libs/words.i18n"

const KEY = "h-12 w-full rounded-xl font-semibold text-[length:var(--fs-body)]"
type Phase = "idle" | "opening" | "opened"

/** The press and what came of it. It lives above the key: while the browser is asked again the key is away, and the opened tab is not forgotten. */
export function useOpening(lang: string, s: ReturnType<typeof useBrowserIs>) {
  const [phase, setPhase] = useState<Phase>("idle"), [front, setFront] = useState(false), [trouble, setTrouble] = useState<string | null>(null)
  const busy = useRef(false), live = useRef(true), chrome = s.last?.mine?.chrome
  useEffect(() => { live.current = true; return () => { live.current = false } }, [])
  const open = async () => {
    if (busy.current || !chrome) return
    busy.current = true
    setTrouble(null)
    setPhase("opening")
    const a = await s.during(() => openHere(lang, chrome))
    // the hour of a list asked on the way, a Chrome that has gone: every screen says it
    await s.read()
    busy.current = false
    if (!live.current) return
    setPhase(a.ok ? "opened" : "idle")
    if (a.ok) setFront(a.front === true)
    else if (a.error !== "chrome_gone") setTrouble(a.line)
  }
  return { phase, front, trouble, open: () => void open(), stands: s.is === "on" || phase === "opening" || (phase === "opened" && s.is === "checking") }
}

export function OpenBrowser({ lang, opening: o, words: w }: { lang: string; opening: ReturnType<typeof useOpening>; words: BrowserWords }) {
  if (!o.stands) return null
  const opened = o.phase === "opened", opening = o.phase === "opening"
  return (
    <div className="flex flex-col gap-3" data-block="browser-open" data-phase={o.phase}>
      {opened ? (
        <div className="rounded-xl bg-(--tg-tile-green)/10 px-3.5 py-3 text-[length:var(--fs-body)] leading-snug" data-block="browser-open-done" role="status">
          <p className="font-semibold" data-block="browser-open-title">{w.open.done}</p><p className="text-pretty" data-block="browser-open-find">{w.open.find}</p>
          {o.front ? null : <p className="mt-1 text-pretty" data-block="browser-open-behind">{w.open.behind}</p>}
        </div>
      ) : null}
      <Button aria-busy={opening} className={KEY} data-block="browser-open-key" disabled={opening} onClick={o.open} type="button" variant={opened ? "secondary" : "default"}>{opening ? w.open.opening : opened ? w.open.again : w.open.key}</Button>
      {o.trouble ? <p className="text-pretty text-[length:var(--fs-small)] text-destructive" data-block="browser-open-trouble" role="alert">{o.trouble}</p> : null}
      {opened ? <Link className={cn(buttonVariants({ variant: "link" }), "h-9 self-center px-0 font-normal text-[length:var(--fs-body)]")} href={`/${lang}/browser/connect`}>{w.open.other}</Link>
        : <p className="text-pretty text-[length:var(--fs-small)] text-muted-foreground" data-block="browser-open-text">{w.open.text}</p>}
    </div>
  )
}
