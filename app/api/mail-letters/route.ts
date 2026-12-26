// @api hears from the mail which letters came, says whose they are
import { NextRequest, NextResponse } from "next/server"
import { chatSql } from "@/lib/chat/server"
import { elementDirOf } from "@/lib/cron/pen.mjs"
import { boxCame } from "@/lib/engine/loop.mjs"
import { here, whose } from "@/lib/engine/mail-in.mjs"
import { neighbourDoor } from "@/lib/neighbour.mjs"
import { needNodeKey, nodeCaller, NO_STORE } from "@/lib/node-key"
import { handle } from "./mail-letters.mjs"

// DOOR mail-letters — made by `npm run door:add` (node step 548-16). The other elements of the node call it on the machine's loopback
// (http://127.0.0.1:<port>/api/mail-letters) with the header X-Node-Key — their code through `neighbourFetch` (lib/neighbour.mjs); the gate
// of proxy.ts lets the loopback through, the key decides here and names the caller (818-7). The work is `handle()` in ./mail-letters.mjs —
// this file only checks the key, asks the core which element is the mail, and turns JSON in and out.
export const dynamic = "force-dynamic"

/** The mail waits for ten seconds: the hand is waited for less. */
const WAIT = 5_000

export async function POST(req: NextRequest) {
  const caller = nodeCaller(req.headers.get("x-node-key"))
  if (!caller) return needNodeKey()
  let input: unknown
  try { input = await req.json() } catch {
    return NextResponse.json({ error: "bad_request", reason: "the body must be JSON" }, { status: 400, headers: NO_STORE })
  }
  const { status, body } = await handle(input, caller, {
    mail: () => neighbourDoor("provides:mailbox").then((d) => d.id, () => null),
    whose: (letters: unknown[]) => whose(chatSql, letters),
    here: (letters: unknown[], { lang }: { lang: string }) => here(chatSql, elementDirOf(), letters, { lang, wait: WAIT }),
    came: (lang: string) => boxCame(chatSql, elementDirOf(), { lang }),
  })
  return NextResponse.json(body, { status, headers: NO_STORE })
}
