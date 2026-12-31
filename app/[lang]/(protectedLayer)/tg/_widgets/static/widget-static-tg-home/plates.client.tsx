"use client"
// @local — the two plates under «Сегодня», the browser's and the mail's (core step 1042, plan 12; the agreed screen 46). While no Chrome the person has chosen is seen — «Перейдите в браузер»: under which mail and «Помочь», two lines, to the
// road that connects it. It speaks by the last known answer and asks neither a Chrome nor Claude; no timer: it is read again when the person comes back to the home or refreshes it.
// They turned «Мой браузер» off by their own switch — «Включить» of the former plate stands in its place. Nobody is signed in to Claude on the node — neither 46 nor the mail: there is one thing to do first, and it is not these.
// Which of them stands — `lib/chrome/home.mjs`. The switch is only read here: 🔒 a check of the older browser is a run of a model, and the home asks for none.
import { MousePointer2 } from "lucide-react"
import { startTransition, useEffect, useRef, useState } from "react"
import Link from "@/components/tg/tg-link.client"
import { TgPlate } from "@/components/tg/tg-plate"
import { buttonVariants } from "@/components/ui/button"
import { readBrowser } from "@/lib/browser/door.client"
import type { BrowserState } from "@/lib/browser/face"
import { type Last, lastSeen } from "@/lib/chrome/door.client"
import { plateOf } from "@/lib/chrome/home.mjs"
import { cn } from "@/lib/utils"
import { BrowserPlate, type PlateUi } from "./browser-plate.client"
import { MailPlateView, type MailPlateUi } from "./mail-plate.client"

export type GoUi = { title: string; noMail: string; help: string }

export function HomePlates({ lang, browser, go, mail }: { lang: string; browser: PlateUi; go: GoUi; mail: MailPlateUi }) {
  const [last, setLast] = useState<Last | null>(null), [gate, setGate] = useState<BrowserState | null>()
  const turned = useRef<() => void>(() => {})
  useEffect(() => {
    let gone = false
    const read = async (fresh: boolean) => {
      const [l, g] = await Promise.all([lastSeen(lang, fresh), readBrowser(lang, fresh)])
      // silent this minute: what was known stands
      if (!gone) startTransition(() => { if (l) setLast(l); setGate((had) => g ?? had ?? null) })
    }
    void read(false)
    const again = () => void read(true)
    turned.current = again
    const back = () => { if (document.visibilityState === "visible") again() }
    window.addEventListener("tg-refresh", again)
    document.addEventListener("visibilitychange", back)
    return () => { gone = true; window.removeEventListener("tg-refresh", again); document.removeEventListener("visibilitychange", back) }
  }, [lang])
  const href = `/${lang}/browser/connect`, plate = plateOf(last, gate)
  return (
    <>
      {plate === "off" || plate === "former" ? <BrowserPlate lang={lang} onTurned={() => turned.current()} ui={browser} /> : plate === "go" ? (
        <TgPlate data-block="tg-browser-plate" data-plate="connect" href={href} mark="!" sign={<MousePointer2 aria-hidden className="size-5 fill-current" />} text={last?.list?.account ?? go.noMail} title={go.title}>
          <Link className={cn(buttonVariants({ size: "sm" }), "h-9 rounded-[9px] px-3 font-semibold text-[length:var(--fs-small)]")} href={href}>{go.help}</Link>
        </TgPlate>
      ) : null}
      {last?.out ? null : <MailPlateView lang={lang} ui={mail} />}
    </>
  )
}
