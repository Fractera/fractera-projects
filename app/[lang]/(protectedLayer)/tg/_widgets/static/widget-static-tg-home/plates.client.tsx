"use client"
// @local — the two plates under «Сегодня», the browser's and the mail's (core step 1042, plan 12; the agreed screen 46). While no Chrome the person has chosen is seen — «Перейдите в браузер»: under which mail and «Помочь», two lines, to the
// road that connects it. It speaks by the last known answer and asks neither a Chrome nor Claude; no timer: it is read again when the person comes back to the home or refreshes it.
// Nobody is signed in to Claude on the node — neither plate: there is one thing to do first, and it is not these. Nobody on the node gives `chrome-open` — the former plate of the element «Браузер».
import { MousePointer2 } from "lucide-react"
import { startTransition, useEffect, useState } from "react"
import Link from "@/components/tg/tg-link.client"
import { TgPlate } from "@/components/tg/tg-plate"
import { buttonVariants } from "@/components/ui/button"
import { type Last, lastSeen } from "@/lib/chrome/door.client"
import { cn } from "@/lib/utils"
import { BrowserPlate, type PlateUi } from "./browser-plate.client"
import { MailPlateView, type MailPlateUi } from "./mail-plate.client"

export type GoUi = { title: string; noMail: string; help: string }

export function HomePlates({ lang, browser, go, mail }: { lang: string; browser: PlateUi; go: GoUi; mail: MailPlateUi }) {
  const [last, setLast] = useState<Last | null>(null)
  useEffect(() => {
    let gone = false
    const read = async (fresh: boolean) => { const l = await lastSeen(lang, fresh); if (!gone && l) startTransition(() => setLast(l)) }
    void read(false)
    const again = () => void read(true), back = () => { if (document.visibilityState === "visible") again() }
    window.addEventListener("tg-refresh", again)
    document.addEventListener("visibilitychange", back)
    return () => { gone = true; window.removeEventListener("tg-refresh", again); document.removeEventListener("visibilitychange", back) }
  }, [lang])
  if (last?.out) return null
  const href = `/${lang}/browser/connect`
  return (
    <>
      {last?.here === false ? <BrowserPlate lang={lang} ui={browser} /> : last && !last.mine?.on ? (
        <TgPlate data-block="tg-browser-plate" data-plate="connect" href={href} mark="!" sign={<MousePointer2 aria-hidden className="size-5 fill-current" />} text={last.list?.account ?? go.noMail} title={go.title}>
          <Link className={cn(buttonVariants({ size: "sm" }), "h-9 rounded-[9px] px-3 font-semibold text-[length:var(--fs-small)]")} href={href}>{go.help}</Link>
        </TgPlate>
      ) : null}
      <MailPlateView lang={lang} ui={mail} />
    </>
  )
}
