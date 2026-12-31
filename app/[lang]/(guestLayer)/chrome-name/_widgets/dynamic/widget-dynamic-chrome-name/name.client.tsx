"use client"
// @local — the question of the page (core step 1042, plan 11, part C, the agreed drawing 2). It opens by asking the door whether its code is good; a Chrome that remembers its mail says it
// at once and asks nothing. The mail is remembered in this Chrome's own storage, only after the HQ took it. No code, a late or a used one — one and the same card: a stranger learns nothing.
import { type FormEvent, useEffect, useRef, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { H2 } from "@/components/ui/typography"
import { mailOf } from "@/lib/chrome/mail.mjs"
import type { NameUi } from "./ui.i18n"

const KEPT = "fractera-chrome-mail"
type Face = { at: "ask" } | { at: "shut" } | { at: "saved" | "known"; mail: string }
type Said = "no" | "mail" | "silent" | { mail: string }

const codeHere = () => new URLSearchParams(window.location.search).get("code") ?? ""
const remembered = () => { try { return mailOf(localStorage.getItem(KEPT)) } catch { return null } }

export function ChromeName({ lang, ui }: { lang: string; ui: NameUi }) {
  const [face, setFace] = useState<Face>({ at: "ask" })
  const [text, setText] = useState("")
  const [busy, setBusy] = useState(true) // until the door has said the code is good
  const [wrong, setWrong] = useState<string | null>(null)
  const field = useRef<HTMLInputElement>(null), asked = useRef(false)

  const tell = async (mail?: string): Promise<Said> => {
    try {
      const r = await fetch(`/${lang}/chrome-name/api/name`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: codeHere(), ...(mail ? { mail } : {}) }) })
      const b = (await r.json().catch(() => null)) as { ok?: boolean; mail?: string; error?: string } | null
      return b?.ok && b.mail ? { mail: b.mail } : b?.error === "no" || b?.error === "mail" ? b.error : "silent"
    } catch { return "silent" }
  }

  useEffect(() => {
    if (asked.current) return
    asked.current = true
    const mine = remembered()
    // without a code there is nothing to ask the door
    void (codeHere() ? tell(mine ?? undefined) : Promise.resolve<Said>("no")).then((s) => {
      setBusy(false)
      if (s === "no") return setFace({ at: "shut" })
      if (typeof s === "object") return setFace({ at: "known", mail: s.mail })
      if (mine) setText(mine)
      field.current?.focus()
    })
  })

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const mail = mailOf(text)
    // a mistyped mail never reaches the door: a code dies after ten tries
    if (!mail) { setWrong(ui.notMail); field.current?.focus(); return }
    setWrong(null)
    setBusy(true)
    const s = await tell(mail)
    setBusy(false)
    if (s === "no") return setFace({ at: "shut" })
    if (typeof s !== "object") return setWrong(s === "mail" ? ui.notMail : ui.failed)
    try { localStorage.setItem(KEPT, s.mail) } catch { /* it keeps nothing: it will be asked again next time */ }
    setFace({ at: "saved", mail: s.mail })
  }

  const quiet = "text-pretty text-[17px] text-[color-mix(in_oklab,var(--foreground)_75%,var(--tg-card))] leading-normal"
  return (
    <Card className="w-full max-w-[452px] items-center gap-0 rounded-[18px] px-6 py-8 text-center border border-(--tg-note)/25 ring-0" data-block="chrome-name-card" data-face={face.at}>
      {face.at === "shut" ? null : <Badge className="h-9 gap-1.5 rounded-full bg-(--tg-tile-green)/15 px-4 font-semibold text-[15px] text-[color-mix(in_oklab,var(--tg-tile-green)_50%,var(--tg-tile-ink))]" data-block="cnbd1" variant="secondary"><span aria-hidden className="size-1.5 rounded-full bg-current" data-block="cnbd2" />{ui.opened}</Badge>}
      <H2 aria-level={1} className="mt-4 text-balance font-bold text-[33px] normal-case leading-tight tracking-normal max-[380px]:text-[28px] md:text-[33px]" data-block="cnhd1" variant="ui">{face.at === "ask" ? ui.ask : face.at === "shut" ? ui.shut : face.at === "saved" ? ui.saved : ui.known}</H2>
      <div aria-live="polite" className="w-full" data-block="chrome-name-body">
        {face.at === "ask" ? (
          <form className="flex w-full flex-col items-center" data-block="chrome-name-form" noValidate onSubmit={save}>
            <p className={`mt-1.5 ${quiet}`} data-block="cnwy1">{ui.why}</p>
            <Label className="sr-only" htmlFor="chrome-mail">{ui.field}</Label>
            <div className="mt-5 flex w-full gap-2.5 max-[380px]:flex-col" data-block="chrome-name-row">
              <Input aria-describedby="chrome-mail-note" aria-invalid={wrong ? true : undefined} autoComplete="email" className="h-[46px] min-w-0 flex-1 rounded-xl border-(--tg-note)/60 px-3.5 placeholder:text-(--tg-note) text-[17px] md:text-[17px] max-[380px]:flex-none" id="chrome-mail" inputMode="email" onChange={(e) => { setText(e.target.value); setWrong(null) }} placeholder={ui.example} ref={field} spellCheck={false} type="email" value={text} />
              <Button className="h-[46px] rounded-xl bg-clip-border px-[18px] font-semibold text-[17px]" disabled={busy} type="submit">{ui.save}</Button>
            </div>
            <p className={`mt-4 text-pretty text-[15px] leading-normal ${wrong ? "text-destructive" : "text-[color-mix(in_oklab,var(--foreground)_75%,var(--tg-card))]"}`} data-block="cnnt1" id="chrome-mail-note" role={wrong ? "alert" : undefined}>{wrong ?? ui.once}</p>
          </form>
        ) : face.at === "shut" ? <p className={`mt-2 ${quiet}`} data-block="cnsh1">{ui.shutWhy}</p> : (
          <>
            <p className="mt-2 break-all font-semibold text-[20px] leading-normal" data-block="cnml1">{face.mail}</p>
            <p className={`mt-2 ${quiet}`} data-block="cnbk1">{ui.back}</p>
          </>
        )}
      </div>
    </Card>
  )
}
