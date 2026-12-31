// ONE PRESS OF THE PERSON, SIGNED BY THE CORE (core steps 1012-2, 1042): the launch Telegram signed for this element's bot goes to the core, the core checks it and that the person
// owns the node, and signs one press, good for a minute. Two doors of this branch take it: `api/browser` and `api/chrome`. This element signs nothing itself.
import { coreUrlOf } from "@/lib/neighbour.mjs"

/** The signature, or a word of refusal. */
export async function signed(initData: string): Promise<{ token?: string; error?: string }> {
  const url = coreUrlOf(), key = process.env.SETTINGS_SECRET?.trim()
  if (!url || !key) return { error: "no-core" }
  try {
    const r = await fetch(`${url}/api/node/press`, { method: "POST", headers: { "x-node-key": key, "content-type": "application/json" }, body: JSON.stringify({ initData }), cache: "no-store", signal: AbortSignal.timeout(5000) })
    const b = (await r.json().catch(() => null)) as { ok?: boolean; token?: string; reason?: string } | null
    return b?.ok && b.token ? { token: b.token } : { error: b?.reason ?? `core-${r.status}` }
  } catch { return { error: "core-silent" } }
}
