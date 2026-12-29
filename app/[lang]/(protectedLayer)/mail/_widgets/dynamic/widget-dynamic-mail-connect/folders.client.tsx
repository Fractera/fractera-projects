"use client"
// @local — step 5 of 7: the folders the person has in Gmail already (core step 1033, the drawing 83). The switch is on from the start and every folder is ticked: they take away what they do not need, by the day of its last letter.
// «Далее» brings the ticked ones over with their letters; in Gmail itself nothing changes. A mail that is silent keeps nobody here: «Далее» goes on without the folders.
import { useCallback, useEffect, useState } from "react"
import { TG_SETTING } from "@/components/tg/tg-settings.client"
import { Checkbox } from "@/components/ui/checkbox"
import { EmptyState } from "@/components/ui/empty-state"
import { Field, FieldLabel } from "@/components/ui/field"
import { Skeleton } from "@/components/ui/skeleton"
import { useClock } from "@/lib/clock.client"
import { folderDay } from "@/lib/mail/bring"
import { actMail, askMail } from "@/lib/mail/door.client"
import type { MailFolder } from "@/lib/mail/face"
import { cn } from "@/lib/utils"
import { plural } from "@/lib/words"
import { Label } from "../../../_components/label.client"
import { MailGone } from "../../../_components/mail-gone.client"
import type { ConnectWords } from "../../../_libs/connect.i18n"
import type { MailWords } from "../../../_libs/words.i18n"
import { Go, NOTE, StepFrame, StepTitle, Take } from "./steps.client"

/** `take` — how the switch stood when the person was here last; `onNext` — was anything brought. */
export function Folders({ lang, w, s, take, onTake, onNext }: { lang: string; w: MailWords; s: ConnectWords; take: boolean; onTake: (v: boolean) => void; onNext: (brought: boolean) => void }) {
  const f = s.folders, clock = useClock(), [list, setList] = useState<MailFolder[] | null | "wait">("wait"), [busy, setBusy] = useState(false), [note, setNote] = useState("")
  const load = useCallback(async () => { setList("wait"); const a = await askMail<{ list: MailFolder[] }>(lang, "folders=1", { fresh: true }); setList(Array.isArray(a?.list) ? a.list : null) }, [lang])
  useEffect(() => { void load() }, [load])

  const known = Array.isArray(list) ? list : [], ids = take ? known.filter((x) => x.on).map((x) => x.id) : []
  const go = async () => {
    if (list === null) return onNext(false)
    setNote("")
    setBusy(true)
    const a = await actMail(lang, { do: "folders", take: ids.length > 0, ids })
    setBusy(false)
    if (a.ok) onNext(ids.length > 0); else setNote(a.why ?? w.box.failed)
  }
  return (
    <StepFrame keys={<Go busy={busy ? (ids.length ? f.bringing : s.on) : null} off={take && list === "wait"} onPress={() => void go()} words={s.on} />} note={note}>
      <StepTitle>{f.title}</StepTitle>
      <Take id="mail-folders-take" off={busy} on={take} onTurn={onTake} text={f.text} title={f.take} />
      {!take ? null : list === "wait" ? <div aria-busy="true" className="flex flex-col gap-3" data-block="mail-folders-wait"><Skeleton className="mx-1.5 h-6 w-40 rounded-md" /><Skeleton className="h-64 rounded-xl" /></div>
        : list === null ? <MailGone absent={false} inside onAgain={() => void load()} words={w} />
        : !list.length ? <EmptyState data-block="mail-folders-none" hint={f.none.text} title={f.none.title} />
        : (
          <>
            <p className="px-1.5 pt-1 font-semibold text-[length:var(--fs-body)]" data-block="mail-folders-found" role="heading" aria-level={3}>{plural(f.found, list.length, lang)}</p>
            <ul className={cn(TG_SETTING, "divide-y divide-border px-3.5")} data-block="mail-folders">
              {list.map((x, i) => (
                <li data-block="mail-folder" data-folder={x.id} key={x.id}>
                  <Field className="items-start gap-3 py-2.5" data-block="mail-folder-row" orientation="horizontal">
                    <Checkbox checked={x.on} className="mt-0.5 size-[26px] rounded-[7px] [&_svg]:size-[18px]! [&_svg]:stroke-[2.6]!" disabled={busy} id={`mail-folder-${i}`} onCheckedChange={(v) => setList((was) => (Array.isArray(was) ? was.map((y) => (y.id === x.id ? { ...y, on: v === true } : y)) : was))} />
                    <FieldLabel className="min-w-0 flex-1 items-start justify-between gap-3 font-normal" htmlFor={`mail-folder-${i}`}>
                      <span className="flex min-w-0 flex-col items-start gap-1.5"><Label color={x.color} name={x.name} /><span className={cn(NOTE, "tabular-nums")}>{plural(w.letters.count, x.letters, lang)}</span></span>
                      <span className={cn(NOTE, "shrink-0 pt-1 tabular-nums")}>{folderDay(x.last, lang, clock.today())}</span>
                    </FieldLabel>
                  </Field>
                </li>
              ))}
            </ul>
            <p className={cn(NOTE, "px-1.5")} data-block="mail-folders-note">{f.note}</p>
          </>
        )}
    </StepFrame>
  )
}
