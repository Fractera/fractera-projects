// The words around the road that connects the browser (core steps 1012-2, 1042): the head, the clouds while somebody is asked, the lines the helper says, the field. The screens themselves — `road.i18n.ts`. Two languages, as the Mini App's.
import type { ChatUi } from "@/_tools/chat/types/chat"
import type { Told } from "@/lib/chrome/road.mjs"

export type ConnectUi = {
  crumb: string; title: string; menu: string; home: string; chose: string
  /** while `chrome/list` is asked */
  beginning: string; renewing: string; looking: string; sending: string; thinking: string
  told: Record<Told, string>; linkSent: string; linkFailed: string; copied: string; notCopied: string
  remindedAt: string; remindedOn: string; notReminded: string; noClock: string; notGiven: string
  /** 1043, 17: is the limit there again — it is; not yet, with its hour, its day or with none */ room: string; notYetAt: string; notYetOn: string; notYet: string
  limit: string; stale: string; noAnswer: string; busy: string; onlyPhoto: string
  /** part W2: another site waits for the person, and this wish begins after it; a wish whose button came too late */ waits: string; hold: string; oldWish: string
  chat: ChatUi
  field: { model: string; effort: string; effortShort: string; models: Record<string, string>; efforts: Record<string, string> }
}

const en: ConnectUi = {
  crumb: "Browser", title: "Connection", menu: "Menu", home: "Home", chose: "You chose: {what}",
  beginning: "Looking at your subscription, up to 20 seconds", renewing: "Checking whether the limit is renewed, up to 20 seconds", looking: "Looking for your Chrome, up to 20 seconds", sending: "Sending", thinking: "Looking",
  told: {
    without: "Without this account the agent cannot lead the browser. Let us walk through it once more.",
    elsewhere: "Then the tab opens on another computer. Let us begin from the first step, at the computer you sit at.", // @person — their own computers
    foreign: "I do not see this Chrome. Claude answered there under another subscription. Check the mail, first in the extension, then in the profile.",
  },
  linkSent: "Done. The bot has sent you the link: open Telegram on the computer and press it there.", linkFailed: "The message did not go. Try once more or copy the link.", copied: "The link is copied. Open it on the computer.", notCopied: "I could not copy it. Here is the link:",
  remindedAt: "All right, I will write to you at {when}.", remindedOn: "All right, I will write to you on {when}.", notReminded: "The reminder was not set. Try once more.", noClock: "I do not know your clock yet, so the time is by the clock of your node.", notGiven: "The task did not go. Press it once more.",
  room: "The limit is there again, we go on.", notYetAt: "Not yet, it renews at {when}.", notYetOn: "Not yet, it renews on {when}.", notYet: "Not yet. Claude did not say when it renews.",
  limit: "Claude's limit is used up, so I cannot look at it now. Go on by the buttons.",
  stale: "Telegram's signature is out of date. Close the app and open it again.", noAnswer: "I could not answer now. Go on by the buttons or ask again.", busy: "I am still answering the last question.", onlyPhoto: "I can look only at a photo here.",
  waits: "Another site waits for you now: {site}. I begin your wish when that one is over. Answer there or stop it.", hold: "Do not send", oldWish: "This wish waits no more. Say it once again.",
  chat: { emptyTitle: "", emptyNote: " ", placeholder: "Answer by a button or write…", send: "Send", attach: "Photo of the screen", place: "Place", event: "Event", forwarded: "from", remove: "Remove" },
  field: { model: "Model", effort: "Effort", effortShort: "effort {e}", models: { opus: "the strongest, costs more", sonnet: "texts and talk", haiku: "simple things, fast and cheap" }, efforts: { low: "quick", medium: "as a rule", high: "thinks longer" } },
}

const ru: ConnectUi = {
  crumb: "Браузер", title: "Подключение", menu: "Меню", home: "Главная", chose: "Вы выбрали: {what}",
  beginning: "Смотрю на вашу подписку, до 20 секунд", renewing: "Проверяю, не обновился ли лимит, до 20 секунд", looking: "Ищу ваш Chrome, до 20 секунд", sending: "Отправляю", thinking: "Смотрю",
  told: {
    without: "Без этого аккаунта агент не сможет вести браузер. Пройдём ещё раз.",
    elsewhere: "Значит, вкладка открывается на другом компьютере. Начнём с первого шага за тем компьютером, где вы сидите.", // @person — their own computers
    foreign: "Этого Chrome я не вижу. Claude там ответил под другой подпиской. Проверьте почту сначала в расширении, потом в профиле.",
  },
  linkSent: "Готово. Бот прислал вам ссылку: откройте Telegram на компьютере и нажмите её там.", linkFailed: "Сообщение не ушло. Попробуйте ещё раз или скопируйте ссылку.", copied: "Ссылка скопирована. Откройте её на компьютере.", notCopied: "Скопировать не вышло. Вот ссылка:",
  remindedAt: "Хорошо, напишу вам в {when}.", remindedOn: "Хорошо, напишу вам {when}.", notReminded: "Напоминание не записалось. Попробуйте ещё раз.", noClock: "Ваших часов я пока не знаю, поэтому время стоит по часам узла.", notGiven: "Просьба не ушла. Нажмите её ещё раз.",
  room: "Лимит снова есть, продолжаем.", notYetAt: "Пока нет, обновится в {when}.", notYetOn: "Пока нет, обновится {when}.", notYet: "Пока нет. Когда обновится, Claude не сказал.",
  limit: "Лимит Claude исчерпан, посмотреть сейчас не могу. Продолжайте кнопками.",
  stale: "Подпись Telegram устарела. Закройте приложение и откройте его снова.", noAnswer: "Сейчас не смог ответить. Продолжайте кнопками или спросите ещё раз.", busy: "Ещё отвечаю на прошлый вопрос.", onlyPhoto: "Здесь я смотрю только фото.",
  waits: "Сейчас вас ждёт другой сайт: {site}. Вашу просьбу начну, когда закончим там. Ответьте ему или остановите.", hold: "Не отправлять", oldWish: "Эта просьба уже не ждёт. Скажите её ещё раз.",
  chat: { emptyTitle: "", emptyNote: " ", placeholder: "Ответьте кнопкой или напишите словами…", send: "Отправить", attach: "Фото экрана", place: "Место", event: "Событие", forwarded: "от", remove: "Убрать" },
  field: { model: "Модель", effort: "Усилие", effortShort: "усилие {e}", models: { opus: "сильнее всех, дороже", sonnet: "тексты и разговор", haiku: "простое, быстро и дёшево" }, efforts: { low: "быстро", medium: "обычно", high: "думает дольше" } },
}

export const connectUi = (lang: string): ConnectUi => (lang === "ru" ? ru : en)
