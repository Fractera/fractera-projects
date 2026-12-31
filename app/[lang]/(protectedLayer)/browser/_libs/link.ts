// «ПРИШЛИ ССЫЛКУ НА КОМПЬЮТЕР» (core steps 1012-2, 1042): a message of this element's own bot, to the very person who pressed; Telegram on the computer shows it. Two doors of this branch send by it: `api/browser` — the way
// into the helper, `api/chrome` — the page of the extension in the store.
import { checkInit } from "@/lib/auth/telegram-ticket.mjs"
import { allowed, token } from "@/lib/cron/telegram"
import { sendWithButtons } from "@/lib/projects/telegram.mjs"

export async function writeTo(initData: string, text: string, button: { label: string; href: string }): Promise<boolean> {
  const who = checkInit(initData, token(), { allow: allowed() }) as { ok: boolean; user?: string }
  return who.ok && who.user ? (await sendWithButtons(process.env, { chat: who.user, text, buttons: [button], max: 1 })).ok : false
}
