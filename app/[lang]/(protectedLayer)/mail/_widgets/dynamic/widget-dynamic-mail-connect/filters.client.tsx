"use client"
// @local — step 6 of 7: the rules by which Gmail itself sorts the letters (core step 1033, the drawings 84–86). Google gives them only as a file, so the switch is off at first and «Далее» works with no file. On — the instruction and the
// place for the file; it may come by the chat with the agent too, so the mail is asked of it while the page is seen. Read, the file shows every rule in words with its folder and says what is not taken; not one rule works before «Далее».
import { Check, CloudUpload } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { TG_SETTING } from "@/components/tg/tg-settings.client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { leftLine } from "@/lib/mail/bring"
import { actMail, askMail } from "@/lib/mail/door.client"
import type { MailFilters } from "@/lib/mail/face"
import { cn } from "@/lib/utils"
import { fill, plural } from "@/lib/words"
import { Label } from "../../../_components/label.client"
import type { ConnectWords } from "../../../_libs/connect.i18n"
import type { MailWords } from "../../../_libs/words.i18n"
import { BODY, CARD, Go, Numbered, SMALL, StepFrame, StepTitle, Take } from "./steps.client"

/** Gmail's export of a few hundred rules is well under it; the door holds the same line. */
const MOST = 2_000_000, FEW = 3, AGAIN_MS = 4000
const read = (a: object | null): MailFilters | null => (a && Array.isArray((a as MailFilters).rules) ? (a as MailFilters) : null)

/** `folders` — were any brought on the step before: nothing is said of folders that are not here. */
export function Filters({ lang, w, s, folders, onNext }: { lang: string; w: MailWords; s: ConnectWords; folders: boolean; onNext: () => void }) {
  const f = s.filters, [on, setOn] = useState(false), [file, setFile] = useState<MailFilters | null>(null), [all, setAll] = useState(false)
  const [busy, setBusy] = useState<string | null>(null), [note, setNote] = useState(""), pick = useRef<HTMLInputElement>(null), turn = useRef(0)
  // 🔒 an answer that was asked for before a press of the person says nothing any more: a file just taken away would come back for a moment
  const look = useCallback(async () => {
    const mine = turn.current, got = read(await askMail<MailFilters>(lang, "filters=1", { fresh: true }))
    if (got && mine === turn.current) { setFile(got); setOn(true) }
  }, [lang])
  useEffect(() => { void look() }, [look])
  const waits = on && !file && !busy
  useEffect(() => {
    if (!waits) return
    let over = false, t: ReturnType<typeof setTimeout>
    const again = () => { t = setTimeout(() => void (document.hidden ? Promise.resolve() : look()).then(() => { if (!over) again() }), AGAIN_MS) }
    again()
    return () => { over = true; clearTimeout(t) }
  }, [waits, look])

  const act = async (body: Record<string, unknown>, words: string) => {
    turn.current++
    setNote("")
    setBusy(words)
    const a = await actMail<MailFilters>(lang, body)
    turn.current++
    setBusy(null)
    if (!a.ok) setNote(a.why ?? w.box.failed)
    return a
  }
  const give = async (got: File | undefined) => {
    if (!got) return
    if (got.size > MOST) { setNote(f.big); return }
    const a = await act({ do: "filters", file: await got.text(), name: got.name }, f.reading)
    if (a.ok) { setAll(false); setFile(read(a)) }
  }
  const drop = async () => { if ((await act({ do: "filters-drop" }, f.drop)).ok) setFile(null) }
  const go = async () => {
    // a file the person decided against is not left behind; it is no reason to keep them here
    if (!on || !file?.rules.length) { if (file) void actMail(lang, { do: "filters-drop" }); return onNext() }
    if ((await act({ do: "filters-keep" }, f.bringing)).ok) onNext()
  }
  const rules = file?.rules ?? [], shown = all ? rules : rules.slice(0, FEW)
  return (
    <StepFrame
      keys={<>
        {on && !file ? <p className={cn(SMALL, "text-center")} data-block="mail-filters-need" id="mail-filters-need">{f.need}</p> : null}
        <Go busy={busy === f.bringing ? busy : null} off={busy !== null} onPress={() => void go()} shut={on && !file} words={s.on} />
      </>}
      note={note}
    >
      <StepTitle>{f.title}</StepTitle>
      <Take id="mail-filters-take" off={busy !== null} on={on} onTurn={(v) => { setNote(""); setOn(v) }} text={folders ? f.text : f.alone.text} title={f.take} />
      {!on ? <p className={cn(SMALL, "px-1.5")} data-block="mail-filters-skip">{folders ? f.skip : f.alone.skip}</p> : !file ? (
        <>
          <div className={CARD} data-block="mail-filters-how"><p className="font-semibold text-[length:var(--fs-body)]" data-block="mail-filters-how-title">{f.how}</p><Numbered steps={f.steps} /></div>
          <Input accept=".xml,text/xml,application/xml" aria-hidden className="hidden" data-block="mail-filters-input" onChange={(e) => { void give(e.target.files?.[0]); e.target.value = "" }} ref={pick} tabIndex={-1} type="file" />
          <Button aria-describedby="mail-filters-need" className="h-auto w-full flex-col gap-1 whitespace-normal rounded-xl border border-primary border-dashed bg-transparent px-6 py-4 hover:bg-primary/5" data-block="mail-filters-load" disabled={busy !== null} onClick={() => pick.current?.click()} type="button" variant="outline">
            {busy ? <Spinner aria-hidden className="size-7 text-primary" /> : <CloudUpload aria-hidden className="size-7 text-primary" strokeWidth={1.8} />}
            <span className="font-semibold text-[length:var(--fs-body)] text-primary">{busy ?? f.load}</span>
            <span className={cn(SMALL, "font-normal")}>{f.loadText}</span>
          </Button>
        </>
      ) : (
        <>
          <div className={cn(CARD, "flex-row items-center")} data-block="mail-filters-file">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-(--tg-tile-green) text-(--tg-tile-fg)"><Check className="size-5" strokeWidth={2.6} /></span>
            <span className="flex min-w-0 flex-1 flex-col"><b className="truncate font-semibold text-[length:var(--fs-body)]">{file.name || "mailFilters.xml"}</b><span className={SMALL}>{plural(f.read, file.found, lang)}</span></span>
            <Button className="h-11 shrink-0 px-1 font-semibold text-[length:var(--fs-body)]" disabled={busy !== null} onClick={() => void drop()} type="button" variant="link">{f.drop}</Button>
          </div>
          <p className="px-1.5 pt-1 font-semibold text-[length:var(--fs-body)]" data-block="mail-filters-bring" role="heading" aria-level={3}>{rules.length ? plural(f.bring, rules.length, lang) : f.nothing}</p>
          {rules.length ? (
            <ul className={cn(TG_SETTING, "divide-y divide-border px-3.5")} data-block="mail-filters">
              {shown.map((x) => <li className={cn("flex min-h-[52px] items-center justify-between gap-3 py-2.5", BODY)} data-block="mail-filter" key={x.id}><span className="min-w-0 flex-1 break-words">{x.words}</span><span className="flex max-w-[45%] shrink-0"><Label color={x.group.color} name={x.group.name} /></span></li>)}
              {rules.length > shown.length ? <li data-block="mail-filters-more"><Button className="h-[52px] px-0 font-semibold text-[length:var(--fs-body)]" onClick={() => setAll(true)} type="button" variant="link">{fill(f.more, { n: rules.length - shown.length })}</Button></li> : null}
            </ul>
          ) : null}
          {file.left?.length ? <p className={cn(SMALL, "px-1.5")} data-block="mail-filters-left">{leftLine(file.left, lang)}</p> : null}
        </>
      )}
    </StepFrame>
  )
}
