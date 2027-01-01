"use client"
// @local — what this computer is, read by the page itself in the browser it stands in, and the button that chooses it (core step 1043, part V; the agreed drawing signs-1; the architect, 6785: «Пользователь будет нажимать эту кнопку и подтверждаешь что он собирается управлять именно через этот ноутбук»).
// 🔒 The button stands only when the address carries a secret that still lives: whoever comes by the bare address sees their own signs, no button, and nothing of them leaves the page.
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { type Signs, signsLine, signsOf } from "@/lib/chrome/signs.mjs"

export type ComputerWords = { key: string; done: string; other: string; used: string; late: string; lost: string }
type State = "live" | "done" | "other" | "used" | "none"
type Hints = { platform?: string; getHighEntropyValues?: (hints: string[]) => Promise<{ platformVersion?: string }> }

/** As the browser says it; what it does not say stays out. */
async function read() {
  const nav = navigator as Navigator & { userAgentData?: Hints; deviceMemory?: number }, ua = nav.userAgentData
  let gpu = "", version = ""
  try { version = (await ua?.getHighEntropyValues?.(["platformVersion"]))?.platformVersion ?? "" } catch { /* it keeps it to itself */ }
  try { const gl = document.createElement("canvas").getContext("webgl"), x = gl?.getExtension("WEBGL_debug_renderer_info"); if (gl && x) gpu = String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) } catch { /* no picture card to speak of */ }
  return { platform: ua?.platform || nav.platform, version, memory: nav.deviceMemory, width: screen.width * devicePixelRatio, height: screen.height * devicePixelRatio, gpu }
}
const secretOf = () => /^#k=([\w-]{32})$/.exec(location.hash)?.[1] ?? null

export function Computer({ lang, words: w }: { lang: string; words: ComputerWords }) {
  const [signs, setSigns] = useState<Signs | null>(null), [state, setState] = useState<State | null>(null), [lost, setLost] = useState(false), [busy, setBusy] = useState(false)
  const raw = useRef<Awaited<ReturnType<typeof read>> | null>(null), held = useRef(false)
  const send = async (k: string, press: boolean): Promise<State | null> => {
    try { const r = await fetch(`/${lang}/chrome-page/api/computer`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ k, signs: raw.current, ...(press ? { press } : {}) }) }); return ((await r.json()) as { state?: State }).state ?? null } catch { return null }
  }
  useEffect(() => {
    let live = true
    const look = async () => {
      raw.current = await read()
      if (!live) return
      setSigns(signsOf(raw.current))
      const k = secretOf(), said = k ? await send(k, false) : null
      // the signs did not go by: the button stands all the same, its press carries them too
      if (live && k) setState(said ?? "live")
    }
    void look()
    window.addEventListener("hashchange", look)
    return () => { live = false; window.removeEventListener("hashchange", look) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once a page; `send` reads the language alone
  }, [])
  const press = async () => {
    const k = secretOf()
    if (!k || held.current) return
    held.current = true
    setBusy(true); setLost(false)
    const said = await send(k, true)
    held.current = false
    setBusy(false)
    if (said) setState(said)
    else setLost(true)
  }
  const line = signs ? signsLine(signs, lang) : "", word = lost ? w.lost : state === "done" ? w.done : state === "other" ? w.other : state === "used" ? w.used : state === "none" ? w.late : null
  return (
    <div className="flex min-h-[126px] w-full max-w-[430px] flex-col items-center gap-3 md:min-h-[150px] md:max-w-[514px] md:gap-5" data-block="chrome-computer" data-state={state ?? "own"}>
      <p className="min-h-[2.9em] text-balance break-words text-(--tg-quiet) text-[17px] leading-[1.45] md:text-[21px] md:leading-[1.55]" data-block="chrome-computer-signs">{signs ? <>{signs.system}{line ? <><br />{line}</> : null}</> : null}</p>
      {state === "live" ? <Button aria-busy={busy} className="h-[54px] w-full rounded-2xl bg-foreground font-semibold text-[17px] md:h-16 md:text-[22px] text-background hover:bg-foreground/90" data-block="chrome-computer-key" disabled={busy} onClick={() => void press()} type="button">{w.key}</Button> : null}
      {word ? <p className="text-pretty text-[17px] leading-[1.45] md:text-[21px]" data-block="chrome-computer-said" role="status">{word}</p> : null}
    </div>
  )
}
