// WHAT THE WORK WITH THE PERSON'S CHROME NEEDS FROM THIS ELEMENT (core step 1043), one for the doors of the show and of the permissions: the store, who we are, a press signed by the core, is «Мой браузер» off, a message of the bot about a show that began in its chat; the planner's ear for a show that does an action of its own (the bridge); and what day it is for the person.
import { browserState } from "@/lib/browser/neighbour"
import { chatSql } from "@/lib/chat/server"
import { isOff } from "@/lib/chrome/home.mjs"
import { lastOf, type Show } from "@/lib/chrome/store.mjs"
import { siteEnded, siteStandsNow } from "@/lib/cron/events/thread-bound"
import { standsMessage } from "@/lib/chrome/wish-bot.mjs"
import { dayOf } from "@/lib/clock.mjs"
import { sureZone } from "@/lib/clock-asked.mjs"
import { wallAt } from "@/lib/cron/moment.cjs"
import { elementDirOf } from "@/lib/cron/pen.mjs"
import { ownId } from "@/lib/own-id"
import { linkLang, sendWithButtons } from "@/lib/projects/telegram.mjs"
import { nameOf } from "@/lib/zones.mjs"
import { signed } from "./press"

/** Why the core did not sign, in the words of this branch. */
const UNSIGNED: Record<string, string> = { stale: "stale", "not-owner": "not_owner", "core-silent": "silent", "no-core": "silent" }
export const chromeIo = () => ({
  sql: chatSql, me: ownId(), dir: elementDirOf(),
  sign: async (initData: string, what?: string) => { const s = await signed(initData, what); return s.token ? { token: s.token } : { word: UNSIGNED[s.error ?? ""] ?? "no_press" } },
  off: async () => { const { allowed } = await lastOf(chatSql); return isOff(allowed, allowed === null ? await browserState() : null) },
  over: siteEnded, stands: siteStandsNow,
  tell: async (show: Show) => { const m = standsMessage(show, linkLang(process.env), dayOf()); return m && show.chat ? sendWithButtons(process.env, { chat: show.chat, ...m, max: 1 }) : null },
})
/** The day on the person's wall: by the zone of the phone in their hand, else by the one they confirmed. null — nobody knows their clock, and the machine's is never taken. */
export const todayOf = (phone: unknown = null): string | null => { const zone = nameOf(phone) ?? sureZone(process.env); return zone ? wallAt(Date.now(), zone).start : null }
