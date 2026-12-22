// The words of a living artifact (step 8, part 1) — for its owner's two screens (the Mini App and the private page) and for the message
// «Готово» leaves in the matter's talk. The server picks the language and hands the screens their words; `{…}` are filled in place.
export type LiveUi = {
  placeholder: string
  /** the field's name for a screen reader; `{line}` — the line it stands under */
  field: string
  /** the microphone: waiting, recording, writing the speech down, out of reach */
  mic: string; micStop: string; hearing: string; micOff: string
  /** Telegram keeps the microphone's «no» in the bot's profile — the browser's own words lead nowhere there */
  micTelegram: string
  /** `{when}` — the server's time of the words */
  kept: string; keeping: string; waits: string; yesterday: string
  /** `{when}`, `{text}` — words another device wrote at the same time */
  earlier: string
  old: string
  /** the bar at the bottom: `{n}` of `{all}` and what the saving does */
  sum: string; saved: string; saving: string; offline: string; loading: string; failed: string
  hint: string; nothingNew: string; sent: string; queued: string; notRun: string; notSent: string
  done: string
}

const en: LiveUi = {
  placeholder: "Say or type", field: "Your words: {line}",
  mic: "Hold and speak", micStop: "Stop the recording", hearing: "Writing it down…", micOff: "The microphone needs a secure page (https)",
  micTelegram: "Telegram did not give the microphone. Allow it in this bot's profile, or type your words here.",
  kept: "{when} · saved", keeping: "saving…", waits: "waits for the network", yesterday: "yesterday",
  earlier: "Written on another device, {when}: «{text}»", old: "Your words to lines that were rewritten since",
  sum: "{n} of {all}", saved: "saved", saving: "saving…", offline: "no network, kept on this device", loading: "loading…", failed: "your answers did not load",
  hint: "«Done» sends your words to the matter's chat. The matter stays open", nothingNew: "Tick or say something new, then press «Done»",
  sent: "Sent to the matter's chat, the secretary is answering", queued: "Sent to the matter's chat, the secretary will answer when free",
  notRun: "Your words are in the chat, but the secretary did not start. Press again", notSent: "Not sent. Your words are kept, press again",
  done: "Done",
}
const ru: LiveUi = {
  placeholder: "Сказать или написать", field: "Ваши слова: {line}",
  mic: "Удерживайте и говорите", micStop: "Остановить запись", hearing: "Записываю словами…", micOff: "Микрофону нужна защищённая страница (https)",
  micTelegram: "Telegram не дал микрофон. Разрешите его в профиле этого бота или напишите слова здесь.",
  kept: "{when} · сохранено", keeping: "сохраняю…", waits: "ждёт сеть", yesterday: "вчера",
  earlier: "С другого устройства, {when}: «{text}»", old: "Ваши слова к строкам, которые потом переписали",
  sum: "{n} из {all}", saved: "сохранено", saving: "сохраняю…", offline: "нет сети, храню на устройстве", loading: "загружаю…", failed: "ответы не загрузились",
  hint: "«Готово» отправит слова в чат дела. Дело останется открытым", nothingNew: "Отметьте или скажите что-нибудь новое и нажмите «Готово»",
  sent: "Отправлено в чат дела, секретарь отвечает", queued: "Отправлено в чат дела, секретарь ответит, как освободится",
  notRun: "Слова в чате дела, но секретарь не запустился. Нажмите ещё раз", notSent: "Не отправилось. Слова сохранены, нажмите ещё раз",
  done: "Готово",
}
const DICT: Record<string, LiveUi> = { en, ru }
export const liveUi = (lang: string): LiveUi => DICT[lang] ?? en

const ANSWERS: Record<string, Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }> = {
  en: { one: "{n} new answer", other: "{n} new answers" },
  ru: { one: "{n} новый ответ", few: "{n} новых ответа", many: "{n} новых ответов", other: "{n} новых ответов" },
}
/** What «Готово» writes into the talk: the line of the sum and the tail of a list that did not fit. */
export function doneUi(lang: string): { sum: string; more: string; answers: (n: number) => string } {
  const l = lang in DICT ? lang : "en"
  const answers = (n: number) => (ANSWERS[l][new Intl.PluralRules(l).select(n)] ?? ANSWERS[l].other).replace("{n}", String(n))
  return l === "ru"
    ? { sum: "✅ «{title}»: {ticked} из {all}, {answers}", more: "… и ещё {n}, все слова — в артефакте", answers }
    : { sum: "✅ «{title}»: {ticked} of {all}, {answers}", more: "… and {n} more, all the words are in the artifact", answers }
}
