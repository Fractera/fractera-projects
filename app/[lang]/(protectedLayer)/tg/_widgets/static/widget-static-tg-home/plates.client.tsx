"use client"
// @local — the two plates under «Сегодня», the browser's and the mail's (core step 1042, the agreed screen 46; 1043, part W, the drawing agreed in Telegram 6674: «Зачем вообще скрывается этот виджет?»). The browser's stands always, in one place:
//   checking — «Проверяю браузер…» in an orange frame that softly lights up and goes out, from the first frame of every opening, before any state (order T; the architect, 6709) · on — a calm white card, its mail and the hour of this check
//   none — 46, «Перейдите в браузер» with «Помочь», to the road that connects it · off — a calm grey one: «Включить можно в любой момент»
//   others — the chosen computer is not there and others are (part V): they choose on `/browser`, nobody is told to open a Chrome that is open
//   unknown, busy, plan — calm and grey, with the last hour that is known: no answer came, another work holds the Chrome, or the limit is nearly spent and a press alone asks
//   out — nobody is signed in to Claude on the node: neither this one nor the mail's, there is one thing to do first and it is not these · former — nobody gives `chrome-open`: the plate of the older element, as it was
// Which of them — `lib/chrome/home.mjs`, one word for this screen, for «Работа в браузере» and for «Настройки»; when the browser is asked — `lib/chrome/watch.mjs`. 🔒 Never a state before the answer, never an old one as if it were new.
import { MousePointer2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "@/components/tg/tg-link.client"
import { TgPlate } from "@/components/tg/tg-plate"
import { buttonVariants } from "@/components/ui/button"
import { dayAndHour } from "@/lib/browser/ago.mjs"
import { broughtBack } from "@/lib/chrome/show.client"
import { useBrowserIs } from "@/lib/chrome/state.client"
import { checkWords, lineOf, othersWords, wasLine } from "@/lib/chrome/words.mjs"
import { cn } from "@/lib/utils"
import { fill } from "../../../_libs/words"
import { BrowserPlate, type PlateUi } from "./browser-plate.client"
import { MailPlateView, type MailPlateUi } from "./mail-plate.client"

export type GoUi = { title: string; noMail: string; help: string; choose: string; on: string; checked: string; off: string; offText: string }

export function HomePlates({ lang, browser, go, mail }: { lang: string; browser: PlateUi; go: GoUi; mail: MailPlateUi }) {
  const { last, is, asked, slow, check } = useBrowserIs(lang)
  const card = is ?? "checking", k = checkWords(lang), ended = last?.check?.runs === false ? last.check : null, href = `/${lang}/browser`, road = `${href}/connect`
  // a show waits for its person five minutes: the app closed and opened again stands on its screen (1043). Once an opening, so the way home stays open
  const router = useRouter(), going = last?.show === true
  useEffect(() => { if (asked && broughtBack() && going) router.replace(road) }, [asked, going, road, router])
  const sign = <MousePointer2 aria-hidden className="size-5 fill-current" />
  return (
    <>
      {card === "checking" ? <TgPlate busy calm="gray" data-block="tg-browser-plate" data-plate="checking" href={href} sign={sign} text={slow ? k.slow : k.long} title={browser.checking} />
        : card === "former" ? <BrowserPlate lang={lang} ui={browser} />
        : card === "on" ? <TgPlate calm="green" data-block="tg-browser-plate" data-plate="on" href={href} sign={sign} text={[last?.list?.account, last?.list ? fill(go.checked, { when: dayAndHour(last.list.at, lang) }) : null].filter(Boolean).join("\n")} title={go.on} />
        : card === "off" ? <TgPlate calm="gray" data-block="tg-browser-plate" data-plate="off" href={href} sign={sign} text={go.offText} title={go.off} />
        : card === "unknown" ? <TgPlate calm="gray" data-block="tg-browser-plate" data-plate="unknown" href={href} sign={sign} text={wasLine(last, lang)} title={k.unknown} />
        : card === "busy" ? <TgPlate calm="gray" data-block="tg-browser-plate" data-plate="busy" href={href} sign={sign} text={k.busy} title={wasLine(last, lang)} />
        : card === "plan" ? <TgPlate calm="gray" data-block="tg-browser-plate" data-plate="plan" href={href} onPress={check} sign={sign} text={ended ? lineOf(ended.word, lang, ended.after) : k.press} title={wasLine(last, lang)} />
        : card === "others" ? (
          <TgPlate data-block="tg-browser-plate" data-plate="others" href={href} mark="!" sign={sign} {...othersWords(lang, last?.list?.chromes.length ?? 0)}>
            <Link className={cn(buttonVariants({ size: "sm" }), "h-9 rounded-[9px] px-3 font-semibold text-[length:var(--fs-small)]")} href={href}>{go.choose}</Link>
          </TgPlate>
        ) : card === "none" ? (
          <TgPlate data-block="tg-browser-plate" data-plate="connect" href={road} mark="!" sign={sign} text={last?.list?.account ?? go.noMail} title={go.title}>
            <Link className={cn(buttonVariants({ size: "sm" }), "h-9 rounded-[9px] px-3 font-semibold text-[length:var(--fs-small)]")} href={road}>{go.help}</Link>
          </TgPlate>
        ) : null}
      {last?.out ? null : <MailPlateView lang={lang} ui={mail} />}
    </>
  )
}
