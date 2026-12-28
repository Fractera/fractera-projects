"use client"
// @local — the mail is connected in seven steps (core step 1015; Roma, 2026-12-26, Telegram 4888, 4896, 4907; core step 1033, 2026-12-28): why and for which address — nothing begins without the person's tick; the two ways to the key; the
// window with the agent, or the instruction; the key, typed only in the core's secure window — this page never holds it; the folders of Gmail; its rules, by a file; the rules of the mail, a page of their own, and the end, here again. Back
// from the window the sign-in is checked at once and said in the mail's own words.
import { useRouter } from "next/navigation"
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react"
import { TgBranchHead } from "@/components/tg/tg-branch-head"
import { openOutside } from "@/components/tg/tg-outside.client"
import { Button, buttonVariants } from "@/components/ui/button"
import Link from "@/components/tg/tg-link.client"
import { Skeleton } from "@/components/ui/skeleton"
import { actMail, launchData } from "@/lib/mail/door.client"
import { type MailState, reasonOf, stepOf } from "@/lib/mail/face"
import { cn } from "@/lib/utils"
import { fill } from "@/lib/words"
import { MailGone } from "../../../_components/mail-gone.client"
import { useMail } from "../../../_components/use-mail.client"
import type { ConnectWords } from "../../../_libs/connect.i18n"
import type { MailWords } from "../../../_libs/words.i18n"
import { useGuide, WithAgent } from "./agent.client"
import { Done } from "./done.client"
import { Filters } from "./filters.client"
import { Folders } from "./folders.client"
import { BIG, Go, GOOGLE, Self, StepFrame, Ways, Why } from "./steps.client"

/** What was ticked and typed outlives the trip to Google's page and to the secure window; never a password — there is none here. */
const KEPT = "mail-connect"
type Step = "why" | "way" | "agent" | "self" | "folders" | "filters" | "done"
/** `take` — how the switch of the folders was left, `brought` — were any brought. */
type Kept = { agreed?: boolean; address?: string; asked?: boolean; step?: Step; opened?: boolean; take?: boolean; brought?: boolean }
const kept = (): Kept => { try { return (JSON.parse(sessionStorage.getItem(KEPT) ?? "{}") as Kept) ?? {} } catch { return {} } }
const forget = () => { try { sessionStorage.removeItem(KEPT) } catch { /* none */ } }
const BEFORE: Record<Step, Step | null> = { why: null, way: "why", agent: "way", self: "way", folders: "why", filters: "folders", done: null }, NUMBER: Record<Step, number> = { why: 1, way: 2, agent: 3, self: 3, folders: 5, filters: 6, done: 7 }
/** The steps of a box that is connected; the page of the rules leads to them by their names. */
const LATE: readonly Step[] = ["folders", "filters", "done"]

export function Connect({ lang, words: w, steps: s }: { lang: string; words: MailWords; steps: ConnectWords }) {
  const { state, load } = useMail(lang), guide = useGuide(lang), router = useRouter(), checked = useRef(false)
  const [have, setHave] = useState<Kept>({}), [busy, setBusy] = useState<string | null>(null), [note, setNote] = useState<string | null>(null)
  // 🔒 written at once, not with the next frame: the very next line may leave for the secure window (✗ 26 Dec 2026, on the bench: back from it nothing was checked)
  const keep = useCallback((more: Kept) => { const next = { ...kept(), ...more }; try { sessionStorage.setItem(KEPT, JSON.stringify(next)) } catch { /* no storage: only this opening remembers */ } setHave((h) => ({ ...h, ...more })) }, [])
  const c = w.connect, known = state !== "wait" && state?.here ? state : null
  // whatever is remembered or asked for, a box that is not connected begins at the beginning
  const step: Step = known && LATE.includes(have.step ?? "why") && stepOf(known) === "connect" ? "why" : (have.step ?? "why"), address = (have.address ?? known?.box?.address ?? "").trim()
  const to = (next: Step) => { setNote(null); keep({ step: next }); window.scrollTo({ top: 0 }) }

  /** The mail signs in with what it has. In — to the folders; no key yet — the next step; anything else — its own words. */
  const signIn = useCallback(async (box: string): Promise<"in" | "no_password" | "said"> => {
    setNote(null)
    setBusy(c.checking)
    const r = await actMail<MailState & { check?: { signedIn?: boolean } }>(lang, { do: "name", address: box, consent: true })
    const signed = r.ok && r.check?.signedIn !== false
    // the state first: an old «not connected» would lead the next step back to the first one
    if (signed) await load()
    setBusy(null)
    if (signed) { keep({ step: "folders", asked: false }); window.scrollTo({ top: 0 }); return "in" }
    if (r.error === "no_password") return "no_password"
    setNote(r.error === "servers_unknown" ? s.why.only : r.why ?? reasonOf(r as MailState)?.why ?? (r.error === "silent" ? w.silent : c.failed))
    return "said"
  }, [c, s.why.only, keep, lang, load, w.silent])

  // the opening: what was begun goes on; «Дайте новый пароль» of another screen comes straight to the two ways, the page of the rules — back to the file or on to the end. A name in the address is read once, then the memory leads; the
  // end keeps its name there, for it remembers nothing
  useEffect(() => {
    const had = kept(), asked = new URLSearchParams(window.location.search).get("step"), late = LATE.find((x) => x === asked)
    setHave(late ? { ...had, step: late } : asked === "password" && (!had.step || had.step === "why") ? { ...had, step: "way" } : had)
    if (late === "done") forget()
    else if (late) { keep({ step: late }); window.history.replaceState(window.history.state, "", window.location.pathname) }
  }, [keep])
  useEffect(() => {
    if (checked.current || !known?.password || !have.asked || !address) return
    checked.current = true
    keep({ asked: false })
    void signIn(address)
  }, [known, have.asked, address, keep, signIn])

  /** The address and the consent are named to the mail at once: it says then and there when no key will ever fit this box. */
  const named = async () => {
    if (!/^\S+@\S+\.\S+$/.test(address)) { setNote(s.why.bad); return }
    if (await signIn(address) === "no_password") { keep({ address }); await load(); to("way") }
  }
  /** Step 4: the core's secure window, above this page. */
  const key = async () => {
    const init = launchData()
    setNote(null)
    if (!init) { setNote(c.inBot); return }
    setBusy(c.opening)
    const r = await actMail<{ url: string }>(lang, { do: "password" })
    if (r.ok && r.url) { checked.current = false; keep({ asked: true, address }); window.location.href = `${r.url}#tgWebAppData=${encodeURIComponent(init)}`; return }
    setBusy(null)
    setNote(c.failed)
  }

  const back = BEFORE[step], end = step === "done", side = step === "agent" ? s.withAgent : step === "self" ? s.alone : null, line = end ? s.done.line : `${fill(s.step, { n: NUMBER[step] })}${side ? ` · ${side}` : ""}`
  const head = <TgBranchHead back={end ? null : back ? { onPress: () => to(back), label: w.back } : { href: `/${lang}/tg`, label: w.back }} line={line} title={s.title} />
  if (state === "wait") return <div aria-busy="true" className="flex flex-col gap-3" data-app-column="" data-block="mail-connect-wait">{head}<div className="flex flex-col gap-3 px-3" data-block="mlcn0"><Skeleton className="h-44 rounded-xl" /><Skeleton className="h-32 rounded-xl" /></div></div>
  if (!known) return <MailGone absent={state?.here === false} onAgain={() => void load()} words={w} />

  const shell = (body: ReactNode) => <div className="flex min-h-dvh flex-col" data-app-column="" data-block="mail-connect" data-step={step}>{head}{body}</div>
  if (step === "folders") return shell(<Folders lang={lang} onNext={(brought) => { keep({ brought }); if (brought) void load(); to("filters") }} onTake={(take) => keep({ take })} s={s} take={have.take !== false} w={w} />)
  if (step === "filters") return shell(<Filters folders={have.brought ?? Boolean(known.brought?.folders)} lang={lang} onNext={() => router.replace(`/${lang}/mail/rules?first=1`)} s={s} w={w} />)
  if (step === "done") return shell(<Done lang={lang} s={s} state={known} />)

  const main = (words: string, press: () => void, off = false) => <Go busy={busy} off={off} onPress={press} words={words} />
  const second = (words: string, press: () => void) => <Button className={cn(BIG, "font-normal")} disabled={busy !== null} onClick={press} type="button" variant="secondary">{words}</Button>
  const a = s.agent, at = guide.stand
  const acts = step === "why" ? main(s.next, () => void named(), !address || !have.agreed)
    : step === "self" ? (have.opened ? <>{main(s.self.next, () => void key())}{second(s.self.open, () => openOutside(known.box?.passwordPage ?? GOOGLE))}</> : main(s.self.open, () => { keep({ opened: true }); openOutside(known.box?.passwordPage ?? GOOGLE) }))
    : step === "way" ? null
    : at === "idle" ? main(a.start, () => void guide.go())
    : at === "opening" ? null
    : at === "sign_in" ? main(a.signed, () => void guide.go({ go: true }))
    : at === "create" ? main(a.copied, () => void key())
    : at === "not_ready" ? <><Link className={cn(buttonVariants(), BIG)} href={`/${lang}/browser`}>{a.settings}</Link>{second(a.self, () => to("self"))}</>
    : at === "not_offered" ? main(a.self, () => to("self"))
    : <>{main(a.again, () => void guide.go())}{second(a.self, () => to("self"))}</>
  return shell(
    <StepFrame keys={acts} note={note}>
      {step === "why" ? <Why address={have.address ?? known.box?.address ?? ""} agreed={have.agreed === true} lang={lang} onAddress={(v) => keep({ address: v })} onAgree={(v) => keep({ agreed: v })} s={s.why} w={w} />
        : step === "way" ? <Ways browser={guide.browser?.here === true} lang={lang} onAgent={() => to("agent")} onSelf={() => to("self")} s={s.way} />
        : step === "agent" ? <WithAgent browser={guide.browser} s={a} stand={at} /> : <Self s={s.self} />}
    </StepFrame>,
  )
}
