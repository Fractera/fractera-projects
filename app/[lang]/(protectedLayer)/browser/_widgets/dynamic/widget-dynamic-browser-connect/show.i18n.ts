// The words of the show that ends the road (core step 1043, part V-2; the agreed drawings steps-1, 2 to 4, and steps-2, and of the earlier ones the choice, the waiting and the end). What is said of a refusal — `lib/chrome/show-words.mjs`, of a break — `lib/chrome/words.mjs`.
// 🔒 No question, option or title of a page stands here (the architect, 6810): what the page asks comes with the engine's answer, in the person's language. The two sites are named, for the person chooses which one opens.
import type { ShowPage } from "@/lib/chrome/show.client"

export type QuestionUi = {
  opened: string; openedOn: string; ruling: string; asks: string; notFront: string; /** in the place of the question, from the tap on */ thanks: string; passing: string
  /** what has just been done on the site */ picked: string; typed: string; passed: string; pressed: string; blank: string; none: string; unread: string
  /** a hint of the kind of a question, where it has one */ hints: Partial<Record<string, string>>
  noWords: string; nothing: string; choose: string; write: string; skip: string
  /** part W2: what stands marked was said beforehand · a row of what the agent did by itself · …and its button */ said: string; itself: string; button: string
  mail: { own: string; said: string; other: string; title: string; text: string; take: string; example: string }
  send: { title: string; text: string; /** a button that is not the last one */ may: string; go: string; press: string; hold: string }
  unknown: { title: string; written: string; text: string; further: string }
}
export type ShowUi = {
  ask: { title: string; text: string }; pages: Record<ShowPage, string>; notNow: string
  watch: { title: string; text: string; find: string; doing: string }
  question: QuestionUi
  /** the road that goes by itself (part W2; no drawing has it, it is built of the same parts) */ road: { title: string; answering: string; pressing: string; stopping: string; did: string }
  ended: { told: { title: string; text: string }; unknown: { title: string; text: string }; held: { title: string; text: string } }; other: Record<ShowPage, string>; done: string
  late: { title: string; pressed: string; text: string }; again: string
}

const en: ShowUi = {
  ask: { title: "The browser is connected. Shall I show you how I work?", text: "The booking will not be real: these are our test pages. There is nothing to pay." }, pages: { barbershop: "To the test barbershop", restaurant: "To the test restaurant" }, notNow: "Not now",
  watch: { title: "Look at Chrome", text: "Stay on the tab that opens. What the site asks will come here, and your answers I will press there.", find: "Don't see the tab? It is the last one on the right.", doing: "I am opening the site. It usually takes up to half a minute." },
  question: {
    opened: "The site is open in your Chrome", openedOn: "The site is open in Chrome on {system}", ruling: "I lead the browser. Look at the screen", asks: "The site asks: {what}", notFront: "The tab stands behind another one: go to it in Chrome.", thanks: "Thank you, you chose: {what}", passing: "I am giving the answer to the site…",
    picked: "Chosen on the site: {what}", typed: "Typed in on the site: {what}", passed: "Left without an answer: {what}", pressed: "Pressed on the site: {what}", blank: "no answer", none: "none of these", unread: "answered, look at the site",
    hints: { day: "These are the free days of the site.", time: "These are the free hours of the site.", many: "You can choose several." },
    noWords: "What shall I answer?", nothing: "None of these", choose: "Choose", write: "Type it in", skip: "Skip", said: "You have said this already, only confirm it.", itself: "by itself", button: "The button of the site",
    mail: { own: "the mail of your Claude account", said: "the address you named", other: "Another mail", title: "Write the address", text: "I will type it in on the site.", take: "Take {mail}", example: "name@example.com" },
    send: { title: "It only has to be sent", text: "After “{key}” I will press “{button}” on the site.", may: "The button “{button}” may send everything above.", go: "Send it", press: "Press “{button}”", hold: "Do not send" },
    unknown: { title: "I do not know how to answer this", written: "The site says: {what}", text: "You can answer in the tab yourself or leave it as it is. Then press “Go on”.", further: "Go on" },
  },
  road: { title: "I go through the steps by your words", answering: "I am answering the site: {what}", pressing: "I am pressing the button on the site", stopping: "I am stopping: the step that was begun is ending", did: "What I did by myself is marked." },
  ended: {
    told: { title: "The site has answered", text: "I can work on other sites in the same way when you allow it." },
    unknown: { title: "I do not know what the site answered", text: "The button may have been pressed. Look at the tab and into your mail. I will not press it a second time." },
    held: { title: "Nothing more was pressed", text: "I left the last button of the site alone. The tab can be closed." },
  }, other: { barbershop: "Show the barbershop", restaurant: "Show the restaurant" }, done: "Done",
  late: { title: "The time is over, nothing was sent", pressed: "The time is over", text: "The site waited for your answer five minutes. The tab can be closed." }, again: "Show it again",
}
const ru: ShowUi = {
  ask: { title: "Браузер подключён. Показать, как я работаю?", text: "Запись будет ненастоящей: это наши тестовые страницы. Платить не придётся." }, pages: { barbershop: "В тестовую парикмахерскую", restaurant: "В тестовый ресторан" }, notNow: "Не сейчас",
  watch: { title: "Смотрите на Chrome", text: "Останьтесь на открытой вкладке. Вопросы сайта придут сюда, а ваши ответы я нажму там.", find: "Не видите вкладку? Она справа, последняя.", doing: "Открываю сайт. Обычно это до половины минуты." },
  question: {
    opened: "Сайт открыт в вашем Chrome", openedOn: "Сайт открыт в Chrome на {system}", ruling: "Управляю браузером. Смотрите на экран", asks: "Сайт спрашивает: {what}", notFront: "Вкладка стоит за другой: перейдите к ней в Chrome.", thanks: "Спасибо, вы выбрали: {what}", passing: "Передаю ответ сайту…",
    picked: "На сайте выбрано: {what}", typed: "На сайте вписано: {what}", passed: "Оставили без ответа: {what}", pressed: "На сайте нажато: {what}", blank: "без ответа", none: "ничего из этого", unread: "ответ дан, посмотрите на сайте",
    hints: { day: "Это свободные дни с сайта.", time: "Это свободные часы с сайта.", many: "Можно выбрать несколько." },
    noWords: "Что ответить сайту?", nothing: "Ничего из этого", choose: "Выбрать", write: "Вписать", skip: "Пропустить", said: "Это вы уже сказали, осталось подтвердить.", itself: "сам", button: "Кнопка на сайте",
    mail: { own: "почта вашего аккаунта Claude", said: "адрес, который вы назвали", other: "Другая почта", title: "Напишите адрес", text: "Впишу его на сайте.", take: "Взять {mail}", example: "name@example.com" },
    send: { title: "Осталось отправить", text: "После «{key}» нажму на сайте кнопку «{button}».", may: "Кнопка «{button}» может отправить всё, что выше.", go: "Отправляй", press: "Нажать «{button}»", hold: "Не отправлять" },
    unknown: { title: "Не знаю, как на это ответить", written: "На сайте написано: {what}", text: "Можно ответить самому во вкладке или оставить как есть. Потом нажмите «Дальше».", further: "Дальше" },
  },
  road: { title: "Прохожу шаги по вашим словам", answering: "Отвечаю сайту: {what}", pressing: "Нажимаю кнопку на сайте", stopping: "Останавливаюсь: заканчиваю начатый шаг", did: "Что сделал сам, отмечено." },
  ended: {
    told: { title: "Сайт ответил", text: "Так же я смогу работать на других сайтах, когда вы это разрешите." },
    unknown: { title: "Не знаю, что ответил сайт", text: "Кнопка могла быть нажата. Посмотрите во вкладку и в почту. Второй раз сам не нажму." },
    held: { title: "Больше ничего не нажимал", text: "Последнюю кнопку на сайте не тронул. Вкладку можно закрыть." },
  }, other: { barbershop: "Показать парикмахерскую", restaurant: "Показать ресторан" }, done: "Готово",
  late: { title: "Время вышло, ничего не отправлено", pressed: "Время вышло", text: "Сайт ждал вашего ответа пять минут. Вкладку можно закрыть." }, again: "Показать ещё раз",
}
export const showUi = (lang: string): ShowUi => (lang === "ru" ? ru : en)
