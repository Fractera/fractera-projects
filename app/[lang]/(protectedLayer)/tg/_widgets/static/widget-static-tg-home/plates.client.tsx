"use client"
// @local — the two plates under «Сегодня», the browser's and the mail's (core step 1042, the agreed screen 46; 1043, part W, the drawing agreed in Telegram 6674: «Зачем вообще скрывается этот виджет?»). The browser's stands always, in one place:
//   on — a calm white card, its mail and the hour of the last check · off — a calm grey one: «Включить можно в любой момент» · none — 46, «Перейдите в браузер» with «Помочь», to the road that connects it
//   out — nobody is signed in to Claude on the node: neither this one nor the mail's, there is one thing to do first and it is not these · former — nobody gives `chrome-open`: the plate of the older element, as it was
// Which of them — `lib/chrome/home.mjs`, one word for this screen, for «Работа в браузере» and for «Настройки». It speaks by the last known answer and asks neither a Chrome nor Claude (`lib/chrome/state.client.ts`); while that answer is on
// its way the place is held by a card of the same height, and a silence leaves the last card with its hour. Nothing was ever known and nobody answers — the way to connect it.
import { MousePointer2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "@/components/tg/tg-link.client"
import { TgPlate } from "@/components/tg/tg-plate"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { dayAndHour } from "@/lib/browser/ago.mjs"
import { broughtBack } from "@/lib/chrome/show.client"
import { useBrowserIs } from "@/lib/chrome/state.client"
import { cn } from "@/lib/utils"
import { fill } from "../../../_libs/words"
import { BrowserPlate, type PlateUi } from "./browser-plate.client"
import { MailPlateView, type MailPlateUi } from "./mail-plate.client"

export type GoUi = { title: string; noMail: string; help: string; on: string; checked: string; off: string; offText: string }

export function HomePlates({ lang, browser, go, mail }: { lang: string; browser: PlateUi; go: GoUi; mail: MailPlateUi }) {
  const { last, is, asked } = useBrowserIs(lang)
  const card = is ?? (asked ? "none" : null), href = `/${lang}/browser`, road = `${href}/connect`
  // a show waits for its person two minutes: the app closed and opened again stands on its screen (1043). Once an opening, so the way home stays open
  const router = useRouter(), going = last?.show === true
  useEffect(() => { if (asked && broughtBack() && going) router.replace(road) }, [asked, going, road, router])
  const sign = <MousePointer2 aria-hidden className="size-5 fill-current" />
  return (
    <>
      {card === null ? <Skeleton aria-hidden className="-mt-3.5 h-[5.125rem] rounded-xl bg-[var(--tg-card)]" data-block="tg-browser-wait" data-tg-plate="" />
        : card === "former" ? <BrowserPlate lang={lang} ui={browser} />
        : card === "on" ? <TgPlate calm="green" data-block="tg-browser-plate" data-plate="on" href={href} sign={sign} text={[last?.list?.account, last?.list ? fill(go.checked, { when: dayAndHour(last.list.at, lang) }) : null].filter(Boolean).join("\n")} title={go.on} />
        : card === "off" ? <TgPlate calm="gray" data-block="tg-browser-plate" data-plate="off" href={href} sign={sign} text={go.offText} title={go.off} />
        : card === "none" ? (
          <TgPlate data-block="tg-browser-plate" data-plate="connect" href={road} mark="!" sign={sign} text={last?.list?.account ?? go.noMail} title={go.title}>
            <Link className={cn(buttonVariants({ size: "sm" }), "h-9 rounded-[9px] px-3 font-semibold text-[length:var(--fs-small)]")} href={road}>{go.help}</Link>
          </TgPlate>
        ) : null}
      {last?.out ? null : <MailPlateView lang={lang} ui={mail} />}
    </>
  )
}
