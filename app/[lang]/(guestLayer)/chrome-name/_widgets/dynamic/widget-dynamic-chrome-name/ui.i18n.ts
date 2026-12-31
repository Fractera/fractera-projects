// The words of the page «Чей это Chrome?» (core step 1042, plan 11, part C). Two languages, as the Mini App's.
export type NameUi = {
  opened: string; ask: string; why: string; field: string; example: string; save: string; once: string
  notMail: string; failed: string; saved: string; known: string; back: string; shut: string; shutWhy: string
}

const en: NameUi = {
  opened: "The agent opened this page", ask: "Whose Chrome is this?", why: "Type its Google mail. By it you will know this Chrome in the list.", field: "Google mail of this Chrome", example: "work@gmail.com",
  save: "Save", once: "This is needed once. The note stays in this Chrome.",
  notMail: "This does not look like a mail. Check it, for example work@gmail.com.", failed: "It was not saved. Press once more.",
  saved: "Written down", known: "I know this Chrome", back: "Go back to Telegram: it is in the list there. You may close this tab.",
  shut: "This page is not valid", shutWhy: "It works once and for ten minutes. Open it again from the HQ in Telegram.",
}
const ru: NameUi = {
  opened: "Агент открыл эту страницу", ask: "Чей это Chrome?", why: "Напишите его почту Google. По ней вы узнаете его в списке.", field: "Почта Google этого Chrome", example: "work@gmail.com",
  save: "Сохранить", once: "Это нужно один раз. Запись останется в этом Chrome.",
  notMail: "Это не похоже на почту. Проверьте, например work@gmail.com.", failed: "Не сохранилось. Нажмите ещё раз.",
  saved: "Записал", known: "Этот Chrome я знаю", back: "Вернитесь в Telegram: он там уже в списке. Вкладку можно закрыть.",
  shut: "Страница не действует", shutWhy: "Она работает один раз и десять минут. Откройте её снова из Личного Штаба в Telegram.",
}
export const nameUi = (lang: string): NameUi => (lang === "ru" ? ru : en)
