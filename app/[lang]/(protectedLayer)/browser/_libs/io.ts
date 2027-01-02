// WHAT THE WORK WITH THE PERSON'S CHROME NEEDS FROM THIS ELEMENT (core step 1043), one for the doors of the show and of the permissions: the store, who we are, a press signed by the core, is «Мой браузер» off.
import { browserState } from "@/lib/browser/neighbour"
import { chatSql } from "@/lib/chat/server"
import { isOff } from "@/lib/chrome/home.mjs"
import { lastOf } from "@/lib/chrome/store.mjs"
import { ownId } from "@/lib/own-id"
import { signed } from "./press"

/** Why the core did not sign, in the words of this branch. */
const UNSIGNED: Record<string, string> = { stale: "stale", "not-owner": "not_owner", "core-silent": "silent", "no-core": "silent" }
export const chromeIo = () => ({
  sql: chatSql, me: ownId(),
  sign: async (initData: string, what?: string) => { const s = await signed(initData, what); return s.token ? { token: s.token } : { word: UNSIGNED[s.error ?? ""] ?? "no_press" } },
  off: async () => { const { allowed } = await lastOf(chatSql); return isOff(allowed, allowed === null ? await browserState() : null) },
})
