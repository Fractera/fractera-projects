import { sendWithButtons } from "../../projects/telegram.mjs"
import { allowed, personLang } from "../telegram"

// THE EVENT «GO ON CONNECTING THE BROWSER» (core step 1042, plan 12; the agreed screens 52, 53): the limit of the subscription has begun anew, and the person asked to be told. Its message has one key, the way back to the road:
// it goes on from the step it stopped at, or begins with the welcome (`returned`, `lib/chrome/road.mjs`). No model.
const WORDS = {
  ru: { text: "Лимит подписки обновился. Можно продолжить подключение браузера.", key: "Подключить браузер" },
  en: { text: "The limit of the subscription is renewed. We can go on connecting the browser.", key: "Connect the browser" },
}

export default async function browserReminder(): Promise<{ ok: boolean; detail: string }> {
  const chat = allowed()[0], lang = personLang()
  if (!chat) return { ok: false, detail: "nobody is admitted to the bot" }
  const r = await sendWithButtons(process.env, { chat, text: WORDS[lang].text, buttons: [{ label: WORDS[lang].key, href: `/${lang}/browser/connect` }], max: 1 })
  return { ok: r.ok, detail: r.detail }
}
