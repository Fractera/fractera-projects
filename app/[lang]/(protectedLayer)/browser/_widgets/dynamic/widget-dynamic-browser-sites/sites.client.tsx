"use client"
// @local — the permissions of sites as the person moves them (core step 1043, part W2; the drawing sites-1). The record is the engine's: it is asked when the screen is drawn and answered by every turn, nothing is kept in the phone.
// 🔒 A switch goes over with the finger and comes back by itself with one line when it was not taken; until the answer is here no switch says how it stands.
import { ChevronRight } from "lucide-react"
import { Fragment, type ReactNode, useCallback, useEffect, useState } from "react"
import Link from "@/components/tg/tg-link.client"
import { TG_SETTING, TgTurn } from "@/components/tg/tg-settings.client"
import { TgStateLine } from "@/components/tg/tg-state-line"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { launch } from "@/lib/chrome/door.client"
import { type Page, PAGES, type Switch, SWITCHES } from "@/lib/chrome/site.mjs"
import type { Sites } from "@/lib/chrome/sites.mjs"
import { cn } from "@/lib/utils"
import type { SitesUi } from "./sites.i18n"

type Answer = { ok?: boolean; sites?: Sites; line?: string } | null
/** The words of these screens are all of one strength, as drawn: only what is locked is quiet. */
const PLAIN = "[&_span]:text-foreground", CARD = cn(TG_SETTING, "px-3.5 py-3"), LABEL = "px-1 text-[length:var(--fs-small)]"

function useSites(lang: string) {
  const door = `/${lang}/browser/api/sites`
  const [sites, setSites] = useState<Sites | null>(null), [line, setLine] = useState<string | null>(null)
  const take = useCallback(async (ask: Promise<Response>, lost: string) => {
    const a = (await ask.then((r) => r.json()).catch(() => null)) as Answer
    if (a?.ok && a.sites) { setSites(a.sites); setLine(null); return true }
    setLine(a?.line ?? lost)
    return false
  }, [])
  const look = useCallback((lost: string) => { setLine(null); void take(fetch(door, { cache: "no-store" }), lost) }, [door, take])
  const turn = (page: Page, name: Switch, on: boolean, lost: string) => take(fetch(door, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ page, switch: name, on, ...(on ? { initData: launch() } : {}) }) }), lost)
  return { sites, line, look, turn }
}

const Note = ({ children }: { children: string }) => <p className="px-1 text-[length:var(--fs-small)] text-destructive" data-block="brsit1" role="alert">{children}</p>
const Words = ({ title, text }: { title: string; text: ReactNode }) => (
  <div className={cn(CARD, "flex flex-col gap-1")} data-block="brsit2">
    <p className="font-semibold text-[length:var(--fs-body)]" data-block="brsit3">{title}</p>
    <p className="text-pretty text-[length:var(--fs-small)] leading-snug" data-block="brsit4">{text}</p>
  </div>
)

export function SiteList({ lang, ui }: { lang: string; ui: SitesUi }) {
  const { sites, line, look } = useSites(lang)
  useEffect(() => look(ui.silent), [look, ui])
  return (
    <div className="flex flex-col gap-3 px-3 pt-3.5" data-block="browser-site-list">
      <p className={LABEL} data-block="brsit5">{ui.trial}</p>
      <div className={cn(CARD, "-mt-1.5 py-0")} data-block="brsit6">
        {PAGES.map((p, i) => {
          const s = sites?.[p]
          return (
            <Link className={cn("flex items-center gap-2 py-3", PLAIN, i > 0 && "border-border border-t")} data-block="browser-site-row" href={`/${lang}/browser/sites/${p}`} key={p}>
              {/* until the answer is here the row stands without a word of how the steps go */}
              <TgStateLine dot="green" text={s ? (s.send ? ui.by.send : s.steps ? ui.by.steps : ui.by.person) : "\u00a0"} title={ui.names[p]} />
              <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          )
        })}
      </div>
      {line ? <><Note>{line}</Note><Again onPress={() => look(ui.silent)} ui={ui} /></> : null}
      <p className={LABEL} data-block="brsit7">{ui.own}</p>
      <div className="-mt-1.5 flex flex-col gap-3" data-block="brsit8"><Words {...ui.none} /><Words {...ui.never} /></div>
    </div>
  )
}
const Again = ({ onPress, ui }: { onPress: () => void; ui: SitesUi }) => <Button className="h-11 self-start" onClick={onPress} type="button" variant="secondary">{ui.again}</Button>

export function OneSite({ lang, page, ui }: { lang: string; page: Page; ui: SitesUi }) {
  const { sites, line, look, turn } = useSites(lang)
  const [going, setGoing] = useState<{ name: Switch; on: boolean } | null>(null) // where the finger has put a switch, until the answer
  useEffect(() => look(ui.silent), [look, ui])
  const s = sites?.[page], is = (name: Switch) => (going?.name === name ? going.on : s?.[name] === true && !(name === "send" && going?.name === "steps" && !going.on))
  const press = async (name: Switch, on: boolean) => { setGoing({ name, on }); await turn(page, name, on, ui.silent); setGoing(null) }
  return (
    <div className="flex flex-col gap-3 px-3 pt-3.5" data-block="browser-site">
      <div className={cn(CARD, PLAIN)} data-block="brsit9"><TgStateLine dot="green" text={ui.allowed.text} title={ui.allowed.title} /></div>
      {s ? (
        <div className={cn(CARD, "py-0")} data-block="browser-site-switches">
          {SWITCHES.map((name, i) => {
            const locked = name === "send" && !is("steps"), w = ui.switches[name]
            return (
              <Fragment key={name}>
                {i ? <span aria-hidden className="block h-px bg-border" /> : null}
                <div className={cn("py-3", locked ? "[&_[data-block=tg-turn-words]_span]:text-muted-foreground" : PLAIN)} data-block="brsita" data-switch={name}>
                  <TgTurn disabled={going !== null || locked} on={is(name)} onTurn={(v) => void press(name, v)} text={locked ? ui.locked : is(name) ? w.on : w.off} title={w.title} />
                </div>
              </Fragment>
            )
          })}
        </div>
      ) : line ? null : <Skeleton className="h-[15rem] rounded-xl" />}
      {line ? <Note>{line}</Note> : null}
      {line && !s ? <Again onPress={() => look(ui.silent)} ui={ui} /> : null}
      <Words text={ui.say.words[page]} title={ui.say.title} />
      <p className={LABEL} data-block="brsitb">{ui.stays}</p>
    </div>
  )
}
