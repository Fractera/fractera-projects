// @local — two screens taken off the landing (Roma, 2026-12-16: «будут отрисованные на другой странице»): «quality from your actions» and
// «repeated work goes to a script», kept whole for that page. Nothing renders them now.
import type { ReactNode } from "react"
import { Activity, ArrowDown, Repeat } from "lucide-react"
import type { Words } from "./landing.i18n"
import { Copy, Screen, type Side } from "./screen-parts"
import s from "./landing.module.css"

/** The glass plate with a drawn schema inside: the stage of the screens that have no real screenshot. */
function Schema({ side, caption, children }: { side: Side; caption: string; children: ReactNode }) {
  return (
    <div data-block="fp110" className={`${s.stage} ${s.stageSchema} ${side === "l" ? s.stageL : s.stageR}`}>
      <div data-block="fp111" className={s.group}>
        <div data-block="fp112" className={s.card}>{children}</div>
        <p data-block="fp113" className={s.cap}>{caption}</p>
      </div>
    </div>
  )
}

export function LaterScreens({ w }: { w: Words }) {
  return (
    <>
      {/* 8 · quality (schema), the day begins */}
      <Screen id="quality" n={8} side="r" day>
        <Copy w={w} step={w.quality} icon={<Activity />} />
        <Schema side="r" caption={w.quality.schema}>
          <ul data-block="fp320" className={s.routes}>
            {w.quality.signals.map(([act, means], i) => (
              <li data-block="fp321" key={act} className={s.route} style={{ ["--i" as string]: i }}>
                <span data-block="fp322" className={s.routeName}>{act}</span>
                <span data-block="fp323" className={s.model}>{means}</span>
              </li>
            ))}
          </ul>
        </Schema>
      </Screen>

      {/* 9 · scripts (schema) */}
      <Screen id="scripts" n={9} side="l" day>
        <Schema side="l" caption={w.scripts.schema}>
          <ul data-block="fp330" className={s.runs}>{w.scripts.runs.map((r, i) => <li data-block="fp331" key={`${r}${i}`} style={{ ["--i" as string]: i }}>{r}</li>)}</ul>
          <p data-block="fp332" className={s.arrowDown} aria-hidden><ArrowDown /></p>
          <p data-block="fp333" className={s.scriptChip}><Repeat aria-hidden />{w.scripts.script}</p>
        </Schema>
        <Copy w={w} step={w.scripts} icon={<Repeat />} />
      </Screen>
    </>
  )
}
