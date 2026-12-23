// The words of a living artifact (step 8, parts 1 and 2) — for its owner's two screens (the Mini App and the private page) and for the message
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
  /** answers whose line left the text; `{text}` — given while the line had another field */
  old: string; before: string
  /** the photos of a line: the empty field (where the picker takes none — `photoPick`), one more, taken away and back; `{photos}` — «2 фото» */
  photo: string; photoPick: string; photoMore: string; photoAway: string; photoBack: string; photosKept: string; photoWaits: string; photoBad: string; photoMany: string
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
  earlier: "Written on another device, {when}: «{text}»", old: "Your answers to lines that are no longer in the text", before: "You answered before: {text}",
  photo: "Take or choose a photo", photoPick: "Choose a photo", photoMore: "More", photoAway: "Remove the photo", photoBack: "Return",
  photosKept: "{photos} · {when} · saved", photoWaits: "the photo waits for the network, keep this screen open",
  photoBad: "This photo did not open. Choose another one", photoMany: "There are 10 photos here already. Remove one first",
  sum: "{n} of {all}", saved: "saved", saving: "saving…", offline: "no network, kept on this device", loading: "loading…", failed: "your answers did not load",
  hint: "«Done» sends your answers to the matter's chat. The matter stays open", nothingNew: "Tick or answer something new, then press «Done»",
  sent: "Sent to the matter's chat, the secretary is answering", queued: "Sent to the matter's chat, the secretary will answer when free",
  notRun: "Your answers are in the chat, but the secretary did not start. Press again", notSent: "Not sent. Your answers are kept, press again",
  done: "Done",
}
const ru: LiveUi = {
  placeholder: "Сказать или написать", field: "Ваши слова: {line}",
  mic: "Удерживайте и говорите", micStop: "Остановить запись", hearing: "Записываю словами…", micOff: "Микрофону нужна защищённая страница (https)",
  micTelegram: "Telegram не дал микрофон. Разрешите его в профиле этого бота или напишите слова здесь.",
  kept: "{when} · сохранено", keeping: "сохраняю…", waits: "ждёт сеть", yesterday: "вчера",
  earlier: "С другого устройства, {when}: «{text}»", old: "Ваши ответы к строкам, которых больше нет в тексте", before: "Раньше вы ответили: {text}",
  photo: "Снять или выбрать фото", photoPick: "Выбрать фото", photoMore: "Ещё", photoAway: "Убрать фото", photoBack: "Вернуть",
  photosKept: "{photos} · {when} · сохранено", photoWaits: "фото ждёт сеть, не закрывайте экран",
  photoBad: "Это фото не открылось. Выберите другое", photoMany: "Здесь уже 10 фото. Сначала уберите лишнее",
  sum: "{n} из {all}", saved: "сохранено", saving: "сохраняю…", offline: "нет сети, храню на устройстве", loading: "загружаю…", failed: "ответы не загрузились",
  hint: "«Готово» отправит ответы в чат дела. Дело останется открытым", nothingNew: "Отметьте или ответьте что-нибудь новое и нажмите «Готово»",
  sent: "Отправлено в чат дела, секретарь отвечает", queued: "Отправлено в чат дела, секретарь ответит, как освободится",
  notRun: "Ответы в чате дела, но секретарь не запустился. Нажмите ещё раз", notSent: "Не отправилось. Ответы сохранены, нажмите ещё раз",
  done: "Готово",
}
const DICT: Record<string, LiveUi> = { en, ru }
export const liveUi = (lang: string): LiveUi => DICT[lang] ?? en

type Forms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
const ANSWERS: Record<string, Forms> = {
  en: { one: "{n} new answer", other: "{n} new answers" },
  ru: { one: "{n} новый ответ", few: "{n} новых ответа", many: "{n} новых ответов", other: "{n} новых ответов" },
}
const PHOTOS: Record<string, Forms> = { en: { one: "{n} photo", other: "{n} photos" }, ru: { other: "{n} фото" } }
const counted = (forms: Record<string, Forms>, lang: string, n: number) => {
  const l = lang in forms ? lang : "en"
  return (forms[l][new Intl.PluralRules(l).select(n)] ?? forms[l].other).replace("{n}", String(n))
}
/** «2 фото». */
export const photosWord = (lang: string, n: number) => counted(PHOTOS, lang, n)

/** What «Готово» writes into the talk: the line of the sum and the tail of a list that did not fit. */
export function doneUi(lang: string): { sum: string; more: string; answers: (n: number) => string; photos: (n: number) => string } {
  const words = { answers: (n: number) => counted(ANSWERS, lang, n), photos: (n: number) => counted(PHOTOS, lang, n) }
  return lang === "ru"
    ? { sum: "✅ «{title}»: {ticked} из {all}, {answers}", more: "… и ещё {n}, все ответы — в артефакте", ...words }
    : { sum: "✅ «{title}»: {ticked} of {all}, {answers}", more: "… and {n} more, all the answers are in the artifact", ...words }
}
