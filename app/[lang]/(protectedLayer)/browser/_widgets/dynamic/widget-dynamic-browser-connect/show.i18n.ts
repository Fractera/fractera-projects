// The words of the show that ends the road (core step 1043, the six agreed screens, Telegram 6681). What is said of a refusal — `lib/chrome/show-words.mjs`. What the page itself says (a service, a day, an hour) comes in its own English and is not put into words here.
import type { ShowPage } from "@/lib/chrome/show.client"

type Ended = { title: string; text: string[] }
export type ShowUi = {
  ask: { title: string; text: string }; pages: Record<ShowPage, string>; notNow: string
  what: { title: string; text: string }; services: Record<string, string>
  where: string; places: Record<string, string>; guests: string
  watch: { title: string; text: string; find: string; alt: Record<ShowPage, string>; doing: string }
  ready: { title: string; alt: string; rows: Record<"service" | "place" | "day" | "time" | "guests" | "mail", string>; left: string; bar: string; notFront: string; sending: string }
  send: string
  ended: Record<"sent" | "not_sent" | "unknown", Ended>; noMail: string; other: Record<ShowPage, string>; done: string
  late: { title: string; text: string }; again: string
}

const en: ShowUi = {
  ask: { title: "The browser is connected. Shall I show you how I work?", text: "The booking will not be real: these are our test pages. There is nothing to pay." }, pages: { barbershop: "To the test barbershop", restaurant: "To the test restaurant" }, notNow: "Not now",
  what: { title: "What shall I book for you?", text: "I will take the first free day and time." }, services: { Haircut: "Haircut", Styling: "Styling", "Haircut + styling": "Haircut and styling" },
  where: "Where is the table?", places: { Outside: "Outside", Inside: "Inside" }, guests: "For how many people?",
  watch: { title: "Look at Chrome", text: "Stay on the tab that opened. The circle shows where I press.", find: "Don't see the tab? It is the last one on the right.", alt: { barbershop: "The page of the test barbershop, a circle stands on the chosen service", restaurant: "The page of the test restaurant, a circle stands on the chosen table" }, doing: "I am choosing and typing in the mail. It usually takes about a minute." },
  ready: { title: "All is ready, it only has to be sent", alt: "The page in your Chrome, filled in", rows: { service: "Service", place: "Table", day: "Day", time: "Time", guests: "Guests", mail: "Mail" }, left: "The booking waits for you {left} more", bar: "How long the booking still waits", notFront: "The tab stands behind another one: go to it in Chrome.", sending: "Sending it" },
  send: "Send it",
  ended: {
    sent: { title: "The letter is sent", text: ["Check {mail}, and look into spam too. The letter says that it was a test.", "I can work on other sites in the same way when you allow it."] },
    not_sent: { title: "The booking went through, but the letter did not", text: ["No more than two letters a day go to one address."] },
    unknown: { title: "I do not know whether the letter went", text: ["Look at the tab in Chrome and into your mail. I will not send it a second time by myself."] },
  }, noMail: "the mail of your Claude subscription", other: { barbershop: "Show the barbershop", restaurant: "Show the restaurant" }, done: "Done",
  late: { title: "The time is over, nothing was sent", text: "The booking waited two minutes. The page is still in Chrome, you can close it." }, again: "Show it again",
}
const ru: ShowUi = {
  ask: { title: "Браузер подключён. Показать, как я работаю?", text: "Запись будет ненастоящей: это наши тестовые страницы. Платить не придётся." }, pages: { barbershop: "В тестовую парикмахерскую", restaurant: "В тестовый ресторан" }, notNow: "Не сейчас",
  what: { title: "На что вас записать?", text: "День и время возьму первые свободные." }, services: { Haircut: "Стрижка", Styling: "Укладка", "Haircut + styling": "Стрижка и укладка" },
  where: "Где столик?", places: { Outside: "На улице", Inside: "Внутри" }, guests: "На сколько человек?",
  watch: { title: "Смотрите на Chrome", text: "Останьтесь на открытой вкладке. Круг показывает, куда я нажимаю.", find: "Не видите вкладку? Она справа, последняя.", alt: { barbershop: "Страница тестовой парикмахерской, круг стоит на выбранной услуге", restaurant: "Страница тестового ресторана, круг стоит на выбранном столике" }, doing: "Выбираю и вписываю почту. Обычно это около минуты." },
  ready: { title: "Всё готово, осталось отправить", alt: "Заполненная страница в вашем Chrome", rows: { service: "Услуга", place: "Столик", day: "День", time: "Время", guests: "Гостей", mail: "Почта" }, left: "Запись подождёт вас ещё {left}", bar: "Сколько ещё подождёт запись", notFront: "Вкладка стоит за другой: перейдите к ней в Chrome.", sending: "Отправляю" },
  send: "Отправляй",
  ended: {
    sent: { title: "Письмо отправлено", text: ["Проверьте {mail}, загляните и в спам. В письме сказано, что это был тест.", "Так же я смогу работать на других сайтах, когда вы это разрешите."] },
    not_sent: { title: "Запись прошла, а письмо не ушло", text: ["На один адрес уходит не больше двух писем в сутки."] },
    unknown: { title: "Не знаю, ушло ли письмо", text: ["Посмотрите на вкладку в Chrome и в почту. Второй раз сам не отправлю."] },
  }, noMail: "почту вашей подписки Claude", other: { barbershop: "Показать парикмахерскую", restaurant: "Показать ресторан" }, done: "Готово",
  late: { title: "Время вышло, ничего не отправлено", text: "Запись ждала две минуты. Страница осталась в Chrome, её можно закрыть." }, again: "Показать ещё раз",
}
export const showUi = (lang: string): ShowUi => (lang === "ru" ? ru : en)
