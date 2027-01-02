// @api the permissions of our two test sites three switches each turned on by a signed press of the person
import { NextRequest, NextResponse } from "next/server"
import { isPage, isSwitch } from "@/lib/chrome/site.mjs"
import { seeSites, sitesLine, turnSite } from "@/lib/chrome/sites.mjs"
import { adminOfMiniApp, fromOwnPage } from "../../../tg/_libs/admin-only"
import { chromeIo } from "../../_libs/io"

// THE PERMISSIONS OF SITES (core step 1043, part W2, `1043/contract-sites.md`). The record is the engine's; this door asks it anew every time and keeps nothing (`lib/chrome/sites.mjs`).
//   GET                                                     → { ok, sites } | { ok: false, error, line }   sites: { restaurant, barbershop }, each { steps, send, projects }
//   POST { page, switch: steps|send|projects, on, initData } → the same   on — the core signs that very turn by the launch of the Mini App; off needs no signature
export const dynamic = "force-dynamic"

const say = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
type Ctx = { params: Promise<{ lang: string }> }
const told = (r: Awaited<ReturnType<typeof seeSites>>, lang: string) => (r.sites ? say({ ok: true, sites: r.sites }) : say({ ok: false, error: r.word, line: sitesLine(r.word, lang, r.after) }, r.word === "none" || r.word === "silent" ? 502 : 409))

export async function GET(req: NextRequest, ctx: Ctx) {
  const who = await adminOfMiniApp(req)
  return who === 200 ? told(await seeSites(chromeIo()), (await ctx.params).lang) : say({ ok: false }, who)
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const who = await adminOfMiniApp(req)
  if (who !== 200) return say({ ok: false }, who)
  if (!fromOwnPage(req)) return say({ ok: false, error: "not-here" }, 403)
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!b || !isPage(b.page) || !isSwitch(b.switch) || typeof b.on !== "boolean") return say({ ok: false, error: "bad-body" }, 400)
  return told(await turnSite(chromeIo(), { page: b.page, name: b.switch, on: b.on, initData: typeof b.initData === "string" ? b.initData : "" }), (await ctx.params).lang)
}
