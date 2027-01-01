"use client"
// The list of computers by their signs (core step 1043, part V; the agreed drawings signs-2, signs-3; the architect, 1 January 2027, 6805: «показывай не больше трёх браузеров и сделай вертикальную прокрутку … чтобы было видно самое начало четвёртой карточки»).
// Three rows whole and the very beginning of the fourth, the rest by a scroll inside the list; three or fewer — no scroll and no edge. 🔒 One row, one height: a long graphics card is cut by «…», never wrapped.
import { Check, ChevronDown } from "lucide-react"
import { useState } from "react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Button } from "@/components/ui/button"
import { Command, CommandItem, CommandList } from "@/components/ui/command"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import type { PickComputer } from "../types/computer-pick"

const WHOLE = 3, ROW = 66, EDGE = 28

export function ComputerList({ computers, chosen, head, onChoose }: { computers: PickComputer[]; chosen: string | null; head: string; onChoose: (id: string) => void }) {
  const [open, setOpen] = useState(true), scrolls = computers.length > WHOLE, taken = computers.find((c) => c.id === chosen)
  const rows = (
    <Command className="rounded-none bg-transparent" data-block="pick-command" label={head} loop shouldFilter={false}>
      <CommandList className="max-h-none overflow-visible" data-block="pick-rows">
        {computers.map((c) => (
          <CommandItem aria-checked={c.id === chosen} className={cn("flex h-[66px] cursor-pointer items-center gap-2 rounded-none border-(--tg-note)/25 border-t py-0 pr-3 pl-4 data-[selected=true]:bg-transparent data-[selected=true]:text-foreground", c.id === chosen && "bg-(--tg-tile-blue)/10 data-[selected=true]:bg-(--tg-tile-blue)/10")} data-block="pick-row" data-chosen={c.id === chosen || undefined} key={c.id} onSelect={() => onChoose(c.id)} value={c.id}>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[16px] leading-tight">{c.title}</span>
              <span className="truncate text-(--tg-quiet) text-[13px] leading-tight">{c.line}</span>
            </span>
            {c.id === chosen ? <Check aria-hidden className="size-5 text-foreground" strokeWidth={2.2} /> : null}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  )
  return (
    <Collapsible className="overflow-hidden rounded-[14px] border border-(--tg-tile-blue)" data-block="pick-list" onOpenChange={setOpen} open={open}>
      <CollapsibleTrigger asChild>
        <Button className="h-[47px] w-full justify-between gap-3 rounded-none px-4 font-semibold text-[16px] hover:bg-transparent aria-expanded:bg-transparent" data-block="pick-head" type="button" variant="ghost">
          <span className="truncate">{open ? head : taken?.title ?? head}</span><ChevronDown aria-hidden className={cn("size-4 transition-transform motion-reduce:transition-none", !open && "-rotate-90")} />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent data-block="pick-open">
        {scrolls
          // the inner box of the scroll is a table that grows with its longest line: laid out as plain rows, they are cut instead
          ? <ScrollArea className="[&_[data-slot=scroll-area-scrollbar]]:w-2 [&_[data-slot=scroll-area-scrollbar]]:p-0.5 [&_[data-slot=scroll-area-thumb]]:bg-(--tg-note)/70 [&_[data-slot=scroll-area-viewport]>div]:block! [&_[data-slot=scroll-area-viewport]]:overscroll-contain" data-block="pick-scroll" style={{ height: WHOLE * ROW + EDGE }} type="always">{rows}</ScrollArea>
          : rows}
      </CollapsibleContent>
    </Collapsible>
  )
}
