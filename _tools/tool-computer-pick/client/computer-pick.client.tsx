"use client"
// @part tool-computer-pick — on which of their own computers a page opens (core step 1043, part V; the agreed drawings signs-1, signs-2, signs-3): one piece for every opening of the browser. It asks, opens our page with the house and waits for the button pressed ON that computer; then it is done by itself.
// @person — every computer named here is the person's own
//   none is known by its signs yet — «Вижу N ваших компьютера», «Открыть на всех» · else the list by the signs, the chosen one or the first ticked · «Не вижу домик» — the list without that computer, and «Открыть на всех»
// On all of them: one after another, each by a press signed anew. The first button pressed is the choice and is shown at once; the others are still opened, for their signs are what the person chooses by later. Only after the last one it goes on.
// 🔒 The press is waited for by one held request, repeated only while somebody may still press, this screen stands and the app is in front of their eyes. No timer.
// Its material comes from outside (`doors`, words), its result goes out (`on`): it draws no frame around itself and knows no page it stands on.
import { House } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { H2 } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import type { PickComputer, PickDoors, PickOpened, PickWords } from "../types/computer-pick"
import { ComputerList } from "./computer-list.client"

/** These end the whole work: the next computer would answer the same. */
const ENDS = ["plan_limit", "switched_off", "not_signed_in", "no_claude", "app_foreign", "asker_unknown", "stale", "not_owner", "no_press", "no_address", "none", "silent"]
const LOST_EVERY = 3000
const TEXT = "text-pretty text-[16px] leading-[1.45]", QUIET = "text-pretty text-[15px] text-(--tg-quiet) leading-[1.45]"
const KEY = "h-auto min-h-[46px] w-full whitespace-normal rounded-xl px-3 py-2 font-semibold text-[15px] leading-tight", MAIN = "bg-foreground text-background hover:bg-foreground/90", OTHER = "border-(--tg-note)/45 bg-(--tg-card)"
const put = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (h, k: string) => (k in v ? String(v[k]) : h))

type Refusal = Extract<PickOpened, { ok: false }>
type At = { s: "load" | "silent" | "all" | "list" | "opening" } | { s: "walk"; i: number; n: number } | { s: "wait" }
export type ComputerPickProps = {
  lang: string; words: PickWords; doors: PickDoors
  /** the heading of the list in the place of its own; `without` — the computers they have said no to already; `direct` — the only one is opened at once, for it was asked for by a press already */
  title?: string; without?: string[]; direct?: boolean
  on: {
    /** the button was pressed there */ done: (id: string) => void
    /** there is no computer left to open it on */ none: () => void
    /** a key was pressed, or the choice came: one line of it, for a talk */ chose?: (words: string) => void
    /** it stopped; true — the caller says it and shows its own screen */ refused?: (r: Refusal) => boolean
    /** another screen has come */ turned?: () => void
  }
}

export default function ComputerPick({ lang, words: w, doors, title, without = [], direct = false, on }: ComputerPickProps) {
  const [all, setAll] = useState<PickComputer[]>([]), [no, setNo] = useState(without), [other, setOther] = useState(without.length > 0), [at, setAt] = useState<At>({ s: "load" }), [pick, setPick] = useState<string | null>(null), [note, setNote] = useState<string | null>(null), [came, setCame] = useState<string | null>(null)
  const live = useRef(true), busy = useRef(false), given = useRef({ doors, on }), turn = useRef(0), last = useRef<string | null>(null) // `turn` — of the openings: an older one is waited for no longer; `last` — the computer opened alone, null — all of them
  given.current = { doors, on }

  const show = useCallback((a: At) => { setAt(a); given.current.on.turned?.() }, [])
  /** The press made on a computer; null — its ten minutes are over, or the screen is gone. */
  const follow = useCallback(async (number: string): Promise<string | null> => {
    const own = turn.current, stands = () => live.current && turn.current === own
    while (stands()) {
      if (document.visibilityState === "hidden") await new Promise<void>((ok) => document.addEventListener("visibilitychange", () => ok(), { once: true }))
      const t = performance.now(), a = await given.current.doors.wait(number)
      if (a && (a.chosen || !a.live)) return a.chosen
      if (stands() && performance.now() - t < LOST_EVERY) await new Promise((ok) => setTimeout(ok, LOST_EVERY))
    }
    return null
  }, [])
  const ended = (r: Refusal) => given.current.on.refused?.(r) === true
  /** The list stands, with what has just happened under it. */
  const choose = useCallback((rows: PickComputer[], out: string[], words: string | null, again = out.length > 0) => {
    const left = rows.filter((c) => !out.includes(c.id))
    if (!left.length) { given.current.on.none(); return }
    setAll(rows); setNo(out); setOther(again); setNote(words); setPick((left.find((c) => c.mine) ?? left[0]).id)
    show({ s: !again && left.length > 1 && !left.some((c) => c.known) ? "all" : "list" })
  }, [show])
  const fresh = useCallback(async (had: PickComputer[]) => (await given.current.doors.computers()) ?? had, [])
  /** The page stands open there: its button is waited for, then it is done. */
  const wait = useCallback(async (number: string, rows: PickComputer[], out: string[], words: string | null, said: Promise<string | null> = follow(number)) => {
    const own = turn.current
    setNote(words)
    show({ s: "wait" })
    const chosen = await said
    if (!live.current || turn.current !== own) return
    if (chosen) given.current.on.done(chosen)
    else choose(await fresh(rows), out, w.late)
  }, [choose, follow, fresh, show, w])

  const openOne = useCallback(async (id: string, rows: PickComputer[], out: string[]) => {
    if (busy.current) return
    busy.current = true
    turn.current += 1
    last.current = id
    setNote(null)
    show({ s: "opening" })
    const a = await given.current.doors.open(id, crypto.randomUUID())
    busy.current = false
    if (!live.current) return
    const number = a.ok || a.error === "cut_short" ? a.number : undefined
    if (number) { void wait(number, rows, out, a.ok ? null : a.line); return }
    if (!a.ok && !ended(a)) choose(await fresh(rows), out, a.line)
  }, [choose, fresh, show, wait])

  const openAll = useCallback(async (rows: PickComputer[]) => {
    if (busy.current) return
    busy.current = true
    turn.current += 1
    last.current = null
    setNote(null); setCame(null)
    const round = crypto.randomUUID()
    const came: { id: string | null } = { id: null }
    let number: string | null = null, missed = 0, stop: Refusal | null = null, said: Promise<string | null> | null = null
    for (const [i, c] of rows.entries()) {
      show({ s: "walk", i: i + 1, n: rows.length })
      const a = await given.current.doors.open(c.id, round)
      if (!live.current) return
      if ((a.ok || a.error === "cut_short") && a.number) {
        number = a.number
        // one wait for the whole round: the button may be pressed while the next one is being opened
        said ??= follow(a.number).then((id) => { if (id && live.current) { came.id = id; setCame(id); void fresh(rows).then((l) => { if (live.current) setAll(l) }) } return id })
      } else if (!a.ok && ENDS.includes(a.error)) { stop = a; break } else missed++
    }
    busy.current = false
    const known = await fresh(rows), name = (id: string) => known.find((c) => c.id === id)?.short, tellName = (id: string) => { const n = name(id); if (n) given.current.on.chose?.(n) }
    if (!live.current) return
    if (came.id) { tellName(came.id); given.current.on.done(came.id); return }
    if (stop && ended(stop)) return
    const line = stop ? stop.line : missed ? put(w.missed, { n: missed }) : null
    if (!number || !said) { choose(known, [], line); return }
    setAll(known)
    void wait(number, known, [], line, said.then((id) => { if (id && live.current) tellName(id); return id }))
  }, [choose, follow, fresh, show, w, wait])

  const begin = useCallback(async () => {
    setAt({ s: "load" })
    const rows = await given.current.doors.computers()
    if (!live.current) return
    if (!rows) { show({ s: "silent" }); return }
    const left = rows.filter((c) => !without.includes(c.id))
    setAll(rows)
    if (direct && left.length === 1) void openOne(left[0].id, rows, without)
    else choose(rows, without, null)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as it was opened
  }, [])
  useEffect(() => { live.current = true; void begin(); return () => { live.current = false } }, [begin])

  const key = (name: string, label: string, act: () => void, main: boolean, off = false) => <Button className={cn(KEY, main ? MAIN : OTHER)} data-pick-key={name} disabled={off} key={name} onClick={act} type="button" variant={main ? "default" : "outline"}>{label}</Button>
  const head = (words: string) => <H2 aria-level={2} className="font-bold text-[19px] normal-case leading-tight tracking-normal md:text-[19px]" data-block="pick-title" variant="ui">{words}</H2>
  const left = all.filter((c) => !no.includes(c.id)), chosen = all.find((c) => c.id === came), tried = all.find((c) => c.id === pick)
  const onAll = () => { given.current.on.chose?.(w.all.key); setNo([]); void openAll(all) }

  let body: React.ReactNode = null, keys: React.ReactNode[] = []
  if (at.s === "load") body = <p className={cn(QUIET, "flex min-h-[46px] items-center gap-2.5")} data-block="pick-load" role="status"><Spinner aria-hidden /></p>
  else if (at.s === "silent") { body = <p className={TEXT} data-block="pick-silent" role="alert">{w.lost}</p>; keys = [key("again", w.again, () => void begin(), true)] }
  else if (at.s === "all") {
    const n = all.length, t = w.all.title
    body = <div className="flex flex-col gap-2" data-block="pick-all">{head(put(t[new Intl.PluralRules(lang).select(n)] ?? t.other, { n }))}<p className={TEXT} data-block="pick-all-text">{w.all.text}</p><p className={QUIET} data-block="pick-all-quiet">{w.all.quiet}</p></div>
    keys = [key("all", w.all.key, onAll, true)]
  } else if (at.s === "list") {
    body = <>{head(other ? w.list.other : title ?? w.list.title)}<ComputerList chosen={pick} computers={left} head={w.list.head} onChoose={setPick} /></>
    keys = [key("one", w.list.key, () => { if (tried) { given.current.on.chose?.(tried.short); void openOne(tried.id, all, no) } }, true, !tried), ...(other ? [key("all", w.all.key, onAll, false)] : [])]
  } else if (at.s === "opening") body = <>{head(w.opening.title)}<p className={cn(QUIET, "flex items-center gap-2.5")} data-block="pick-opening" role="status"><Spinner aria-hidden />{[tried?.short, w.opening.quiet].filter(Boolean).join(". ")}</p></>
  else if (at.s === "walk") body = <>{head(chosen ? put(w.walk.chosen, { what: chosen.short }) : put(w.walk.title, { i: at.i, n: at.n }))}<p className={cn(chosen ? QUIET : TEXT, "flex items-center gap-2.5")} data-block="pick-walk" role="status"><Spinner aria-hidden className="shrink-0" />{chosen ? put(w.walk.left, { n: at.n - at.i + 1 }) : w.walk.text}</p></>
  else {
    body = (
      <>
        <div data-block="pick-wait">{head(w.wait.title)}<p className={cn(QUIET, "mt-1.5")} data-block="pick-wait-text">{w.wait.text}</p></div>
        <div aria-label={w.page.alt} className="overflow-hidden rounded-[14px] border border-(--tg-note)/40 bg-[color-mix(in_oklab,var(--tg-tile-orange)_9%,var(--tg-card))]" data-block="pick-page" role="img">
          <div className="flex h-9 items-end justify-end bg-(--tg-note)/20 px-2" data-block="pick-page-tabs"><span className="flex h-7 items-center gap-1.5 rounded-t-lg bg-(--tg-card) px-2.5 font-semibold text-[12px]"><span className="grid size-[17px] place-items-center rounded-[5px] bg-[color-mix(in_oklab,var(--tg-tile-red)_45%,var(--tg-tile-orange))] text-(--tg-tile-fg)"><House className="size-3" strokeWidth={2.4} /></span>{w.page.tab}</span></div>
          <div className="flex flex-col items-center gap-2.5 px-4 py-5" data-block="pick-page-body">
            <span className="grid size-[72px] place-items-center rounded-[20px] bg-[color-mix(in_oklab,var(--tg-tile-red)_45%,var(--tg-tile-orange))] text-(--tg-tile-fg)"><House className="size-10" strokeWidth={1.9} /></span>
            <span className="font-semibold text-[15px]">{w.page.title}</span>
            <span className="rounded-[10px] bg-foreground px-4 py-2 text-center font-semibold text-[13px] text-background outline-(--tg-tile-red) outline-2 outline-offset-3">{w.page.key}</span>
          </div>
        </div>
      </>
    )
    keys = [key("cannot", w.wait.cannot, () => {
      // after one computer the list stands without it; after all of them it is whole, for now their signs are known
      const out = last.current ? [...no, last.current] : no
      turn.current += 1
      given.current.on.chose?.(w.wait.cannot)
      void fresh(all).then((l) => { if (live.current) choose(l, out, null, true) })
    }, false)]
  }
  return (
    <div className="flex flex-col gap-3" data-block="computer-pick" data-pick={at.s}>
      {body}
      {note ? <p className="text-pretty text-[15px] text-destructive leading-[1.4]" data-block="pick-note" role="alert">{note}</p> : null}
      {keys.length ? <div className="sticky bottom-(--road-dock,0px) z-10 flex flex-col gap-2.5 bg-(--tg-card) pt-1" data-block="pick-keys">{keys}</div> : null}
    </div>
  )
}
