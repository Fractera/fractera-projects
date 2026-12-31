"use client"
// @local — the top of the helper (core steps 1012-2, 1042): where the person is, with ☰. No ladder of steps: the road is one screen at a time.
import { Menu } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { H2 } from "@/components/ui/typography"
import type { ConnectUi } from "./ui.i18n"

export function ConnectTop({ ui, ways }: { ui: ConnectUi; ways: { label: string; href: string }[] }) {
  const router = useRouter()
  return (
    <div className="sticky top-0 z-10 flex flex-col gap-1.5 bg-[color-mix(in_oklab,var(--tg-card)_45%,transparent)] px-2.5 pt-2 pb-2 backdrop-blur-md" data-block="browser-connect-top">
      <div className="flex min-h-11 items-center rounded-xl bg-[var(--tg-card)]" data-block="browser-connect-where">
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button aria-label={ui.menu} className="size-11 shrink-0" size="icon" type="button" variant="ghost"><Menu aria-hidden className="size-5" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-56">
            {ways.map((w) => <DropdownMenuItem className="min-h-11 text-[length:var(--fs-body)]" key={w.href} onClick={() => router.push(w.href)}>{w.label}</DropdownMenuItem>)}
          </DropdownMenuContent>
        </DropdownMenu>
        <H2 aria-level={1} className="min-w-0 truncate font-normal text-[length:var(--fs-body)] md:text-[length:var(--fs-body)]" data-block="browser-connect-title" variant="ui">{ui.crumb} › <span className="font-semibold">{ui.title}</span></H2>
      </div>
    </div>
  )
}
