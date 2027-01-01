// The words of the road that connects the person's Chrome (core step 1042, plan 12; the agreed screens 47–50 and 52–73; 1043 — r1, r2, r3): code, never a model, so the helper speaks at an empty limit too. Two languages, as the Mini App's.
import type { Key, Screen } from "@/lib/chrome/road.mjs"

/** A screen that is one picture: the number of the first four, its heading, what a screen reader hears of the picture. */
type Shown = { n?: number; title: string; alt: string }
export type Pictured = "avatar" | "menu" | "create" | "mail" | "ext" | "dots" | "store" | "search" | "install" | "confirm" | "authorize" | "before" | "next" | "go" | "hello" | "limit"
export type RoadUi = {
  keys: Record<Exclude<Key, "remind">, string>; shown: Record<Pictured, Shown>
  welcome: { title: string; text: string; quiet: string }
  why: [{ title: string; text: string[]; strong: string; alt: string }, { title: string; text: string; quiet: string; alt: string }, { title: string; text: string; steps: [string, string][]; after: string; quiet: string }]
  /** `ofFive`, `ofWeek` — how much of which window; `atHour`, `onDay` — when it begins anew; `bar` — the name of the strip */
  almost: { title: string; ofFive: string; ofWeek: string; atHour: string; onDay: string; text: string; bar: string }
  spent: { title: string; atHour: string; onDay: string; started: [string, string]; kept: string; unknown: string }
  /** «Напомни» with its hour or its day */
  remindAt: string; remindOn: string
  /** 54: the words with the mail; `noMail` stands in its place when the node did not say it */
  account: { text: [string, string]; noMail: string; needs: string }
  /** 1043: is their account here — `noMail` stands in the place of `{mail}` when the node did not say it; the switch to it; the tab we opened stands beside */
  here: { title: string; text: string; noMail: string; alt: string }; into: { title: string; text: string; alt: string }; beside: { title: string; text: string; alt: string }
  link: string
  ready: { title: string; text: string; marks: [string, string] }
  /** `find` — where the tab stands: it usually opens behind the others (1043, T4) */
  seen: { title: string; find: string; alt: string }
  self: { title: string; text: string; alt: string; name: string; on: [string, string]; off: [string, string]; quiet: string }
  done: { title: string; text: string; tasks: [string, string][]; quiet: string }
}
export type Drawn = Exclude<Screen, Pictured>

const en: RoadUi = {
  keys: {
    start: "Start connecting", why: "Why should I connect the browser?", further: "Next", goOn: "Let us go on", did: "Done", unclear: "I do not understand what “sign in to the account” means", got: "It worked", notGot: "It did not work",
    chat: "The chat opened", asks: "It asks to sign in", none: "The sign is nowhere", link: "Send the link to the computer", copy: "Copy the link", answered: "It answered", says: "It writes about a limit", open: "Open it", yes: "Yes, I see it", no: "No, I do not see it", there: "It is open already", inList: "I see it in the list", absent: "It is not there", right: "The mail is right, next", other: "Not the one, I look at the next", nowYes: "Now I see it", noTab: "There is no such tab", home: "Back to the Personal HQ",
  },
  shown: {
    avatar: { n: 1, title: "Press the round picture at the top right", alt: "The top of a Chrome window, the round picture of the profile is circled" },
    menu: { n: 2, title: "Check the mail. Not the one? Add a profile", alt: "The menu of the profile: its mail and “Add Chrome profile” are circled" },
    create: { n: 3, title: "Press “Sign in”", alt: "The window of a new profile, “Sign in” is circled" },
    mail: { n: 4, title: "Type the mail of your Claude subscription", alt: "The sign-in page of Google: the field of the mail and “Next” are circled" },
    ext: { title: "Find Claude’s sign and press it", alt: "The top of a Chrome window, Claude’s sign and the puzzle are circled" },
    dots: { title: "Press the three dots to the right of the round picture", alt: "The top of a Chrome window, the three dots are circled" },
    store: { title: "Choose “Extensions”, then “Visit Chrome Web Store”", alt: "The menu of Chrome, both lines are circled" },
    search: { title: "Many look alike. Only one is needed: with the mark claude.com", alt: "The search of the store, the first extension is circled" },
    install: { title: "Check the mark claude.com and press the blue button", alt: "The page of the extension, “Add to Chrome” is circled" },
    confirm: { title: "Press “Add extension”", alt: "Chrome asks whether to add the extension, the button is circled" },
    authorize: { title: "First check the mail at the bottom, then press Authorize", alt: "The page that links the extension to the subscription: the mail at the bottom and Authorize are circled" },
    before: { title: "Read it and press I understand", alt: "The warning of the extension, I understand is circled" },
    next: { title: "Press Next", alt: "The extension shows how it marks its tabs, Next is circled" },
    go: { title: "Press Let’s go", alt: "The extension tells of its commands, Let’s go is circled" },
    hello: { title: "Type hello and wait for an answer", alt: "The chat of the extension: the word hello and the answer to it" },
    limit: { title: "If you see this, it is another subscription", alt: "The chat of the extension says that the limit is used up, the picture of the profile is circled" },
  },
  welcome: { title: "Hello! I will help you connect the browser", text: "This chat does nothing but the connection. It knows nothing of your work in Fractera and will not answer other questions.", quiet: "The “Personal HQ” helps with the rest." },
  why: [
    { title: "Why the agent needs your browser", text: ["With some services the agent works directly, through a door made for programs (API). This is how your mail is connected.", "A hairdresser or a restaurant usually has no such door. To book a visit or a table, or to write to support, you would have to sit down at the computer yourself."], strong: "Soon it will be enough to ask in Telegram.", alt: "A request in Telegram, and the agent fills in the form of a hairdresser’s site" },
    { title: "What you see on the phone", text: "The agent opens a site in Chrome on your computer and sends you a picture of it. It will fill in and send forms later.", quiet: "The computer is on meanwhile, and Chrome is open on it.", alt: "A picture of a filled-in form in Telegram, with the keys “Send it” and “Correct it”, which come soon" }, // @person — their own computer with their own Chrome
    { title: "Where you are needed", text: "The browser is led by Claude through the official extension of Anthropic. It has its rules, and some steps stay with you:", steps: [["🔑", "sign in to a site with your password"], ["🧩", "pass the “I am not a robot” check"], ["🛒", "pay for a purchase"], ["👤", "create a new account"]], after: "When the agent learns to press on sites, it will call you here.", quiet: "Claude takes pictures of the tabs it works in. Better not to open your bank or health records while it does." },
  ],
  almost: { title: "The limit of the subscription is almost used up", ofFive: "{n}% in 5 hours", ofWeek: "{n}% this week", atHour: "renews at {when}", onDay: "renews on {when}", text: "Connecting the browser takes little, but we may not finish in time. Shall we try now?", bar: "Used of the subscription’s limit" },
  spent: { title: "The limit of the subscription is used up", atHour: "We go on at {when}", onDay: "We go on on {when}", started: ["When we began, ", " were already used. The connection itself takes little."], kept: "All you have done is kept. We go on from this very step.", unknown: "Claude did not say when it renews. Come back later." },
  remindAt: "Remind me at {when}", remindOn: "Remind me on {when}",
  account: { text: ["Open the computer, start Chrome and sign in to the account ", "."], noMail: "with the mail of your Claude subscription", needs: "Needed: {mail}" },
  here: { title: "Is your account here?", text: "We look for {mail}. Press the round picture and look here:", noMail: "the mail of your Claude subscription", alt: "The menu of the profile: the open account with its mail is circled, and so is the list of the other profiles" },
  into: { title: "Go to it", text: "Press the name. Another Chrome window opens, check the mail in it.", alt: "The menu of the profile in the new window: the mail you need stands at the top, with a green tick" },
  beside: { title: "The tab has opened beside", text: "It is the last one, on the right. Press it and you will see the house.", alt: "The strip of tabs, the last tab “Click here” with an orange house is circled" },
  link: "Or open the page of the extension by its link, on the computer.",
  ready: { title: "I will open a tab on your computer", text: "Tick when it is ready", marks: ["I am not using the browser for anything else now", "All the tabs I do not need are closed"] }, // @person — their own computer with their own Chrome
  seen: { title: "Has a tab with this picture opened?", find: "Don't see it? It is the last one on the right, with the house.", alt: "A tab with an orange house and the words “This is your computer”" }, // @person — their own computer with their own Chrome
  self: { title: "May the agent answer for you?", text: "You asked to book a haircut. There is no place tomorrow, but the hairdresser will write if somebody cancels.", alt: "Soon: the hairdresser writes that a place is free, and the agent answers by itself", name: "Act by itself", on: ["On:", " for now the choice is only remembered."], off: ["Off:", " it does only what you ask. For example: “Find a restaurant that brings vegetarian food home”."], quiet: "You can change it any day, in the settings of the browser." },
  done: { title: "The browser is connected", text: "Try it right now:", tasks: [["💇", "Find a free time for a haircut near me"], ["🍽️", "Find a table for two for Friday evening"]], quiet: "For now I will search the internet and open a matter. Free hours in Chrome and the booking itself come later." },
}

const ru: RoadUi = {
  keys: {
    start: "Начать подключение", why: "Зачем мне подключать браузер?", further: "Дальше", goOn: "Продолжаем", did: "Выполнено", unclear: "Не понимаю, что значит «войти в аккаунт»", got: "Получилось", notGot: "Не получилось",
    chat: "Чат открылся", asks: "Просит войти", none: "Значка нигде нет", link: "Пришли ссылку на компьютер", copy: "Скопировать ссылку", answered: "Ответил", says: "Пишет про лимит", open: "Открывай", yes: "Да, вижу её", no: "Нет, не вижу", there: "Он уже открыт", inList: "Вижу его в списке", absent: "Его нет", right: "Почта та, дальше", other: "Не та, смотрю следующий", nowYes: "Теперь вижу", noTab: "Такой вкладки нет", home: "Вернуться в «Личный Штаб»",
  },
  shown: {
    avatar: { n: 1, title: "Нажмите на аватарку справа вверху", alt: "Верх окна Chrome, обведена аватарка" },
    menu: { n: 2, title: "Проверьте почту. Не та? Добавьте профиль", alt: "Меню профиля: обведены его почта и «Добавить профиль Chrome»" },
    create: { n: 3, title: "Нажмите «Войти»", alt: "Окно нового профиля, обведена кнопка «Войти»" },
    mail: { n: 4, title: "Введите почту своей подписки Claude", alt: "Страница входа Google: обведены поле почты и «Далее»" },
    ext: { title: "Найдите значок Claude и нажмите на него", alt: "Верх окна Chrome, обведены значок Claude и пазл" },
    dots: { title: "Нажмите на три точки справа от аватарки", alt: "Верх окна Chrome, обведены три точки" },
    store: { title: "Выберите «Расширения», потом «Перейти в интернет-магазин Chrome»", alt: "Меню Chrome, обведены обе строки" },
    search: { title: "Похожих много. Нужно только одно: с отметкой claude.com", alt: "Поиск в магазине, обведено первое расширение" },
    install: { title: "Проверьте отметку claude.com и нажмите синюю кнопку", alt: "Страница расширения, обведена кнопка установки" },
    confirm: { title: "Нажмите «Установить расширение»", alt: "Chrome спрашивает, установить ли расширение, кнопка обведена" },
    authorize: { title: "Сначала проверьте почту внизу, потом нажмите Authorize", alt: "Страница, которая связывает расширение с подпиской: обведены почта внизу и Authorize" },
    before: { title: "Прочитайте и нажмите I understand", alt: "Предупреждение расширения, обведена кнопка I understand" },
    next: { title: "Нажмите Next", alt: "Расширение показывает, как отмечает свои вкладки, обведена кнопка Next" },
    go: { title: "Нажмите Let’s go", alt: "Расширение рассказывает о командах, обведена кнопка Let’s go" },
    hello: { title: "Напишите hello и дождитесь ответа", alt: "Чат расширения: слово hello и ответ на него" },
    limit: { title: "Если видите такое, это другая подписка", alt: "Чат расширения пишет, что лимит закончился, обведена аватарка" },
  },
  welcome: { title: "Здравствуйте! Помогу подключить браузер", text: "Этот чат занимается только подключением. Он ничего не знает о вашей работе в Fractera и на другие вопросы не ответит.", quiet: "С остальным вам поможет «Личный Штаб»." },
  why: [
    { title: "Зачем агенту ваш браузер", text: ["С некоторыми сервисами агент работает напрямую, через служебный вход для программ (API). Так подключается ваша почта.", "У парикмахерской или ресторана такого входа обычно нет. Чтобы записаться, забронировать столик или написать в поддержку, вам пришлось бы самим сесть за компьютер."], strong: "Скоро будет достаточно попросить в Telegram.", alt: "Просьба в Telegram, и агент заполняет форму на сайте парикмахерской" },
    { title: "Что вы видите в телефоне", text: "Агент открывает сайт в Chrome на вашем компьютере и присылает вам снимок. Заполнять и отправлять формы он будет позже.", quiet: "Компьютер в это время включён, а Chrome на нём открыт.", alt: "Снимок заполненной формы в Telegram, под ним кнопки «Отправляй» и «Исправить», они появятся скоро" }, // @person — their own computer with their own Chrome
    { title: "Где без вас не обойтись", text: "Браузером управляет Claude через официальное расширение компании Anthropic. У него есть правила, и часть шагов остаётся за вами:", steps: [["🔑", "войти на сайт со своим паролем"], ["🧩", "пройти проверку «я не робот»"], ["🛒", "оплатить покупку"], ["👤", "создать новый аккаунт"]], after: "Когда агент научится нажимать на сайтах, здесь он будет звать вас.", quiet: "Claude делает снимки вкладок, в которых работает. Банк и медицину при нём лучше не открывать." },
  ],
  almost: { title: "Лимит подписки почти израсходован", ofFive: "{n}% за 5 часов", ofWeek: "{n}% за неделю", atHour: "обновится в {when}", onDay: "обновится {when}", text: "Подключение браузера тратит немного, но можем не успеть. Попробуем сейчас?", bar: "Израсходовано лимита подписки" },
  spent: { title: "Лимит подписки закончился", atHour: "Продолжим в {when}", onDay: "Продолжим {when}", started: ["Когда мы начали, было израсходовано уже ", ". Само подключение тратит немного."], kept: "Всё сделанное сохранено. Продолжим с этого же шага.", unknown: "Когда он обновится, Claude не сказал. Загляните сюда позже." },
  remindAt: "Напомни в {when}", remindOn: "Напомни {when}",
  account: { text: ["Откройте компьютер, запустите Chrome и войдите в аккаунт ", "."], noMail: "с почтой вашей подписки Claude", needs: "Нужна почта {mail}" },
  here: { title: "Есть ли здесь ваш аккаунт?", text: "Ищем {mail}. Нажмите на аватарку и посмотрите сюда:", noMail: "почту вашей подписки Claude", alt: "Меню профиля: обведены открытый аккаунт с его почтой и список других профилей" },
  into: { title: "Перейдите в него", text: "Нажмите на имя. Откроется другое окно Chrome, проверьте почту в нём.", alt: "Меню профиля в новом окне: сверху нужная почта с зелёной галочкой" },
  beside: { title: "Вкладка открылась рядом", text: "Она справа, последняя. Нажмите на неё, и увидите домик.", alt: "Полоса вкладок, обведена последняя вкладка «Нажмите сюда» с оранжевым домиком" },
  link: "Или откройте страницу расширения по прямой ссылке, на компьютере.",
  ready: { title: "Открою вкладку на вашем компьютере", text: "Отметьте, когда будет готово", marks: ["Я сейчас не использую браузер для других дел", "Все неиспользуемые вкладки закрыты"] }, // @person — their own computer with their own Chrome
  seen: { title: "Открылась вкладка с такой картинкой?", find: "Не видите? Она справа, последняя, с домиком.", alt: "Вкладка с оранжевым домиком и словами «Это ваш компьютер»" }, // @person — their own computer with their own Chrome
  self: { title: "Можно ли агенту отвечать за вас?", text: "Вы попросили записать вас на стрижку. На завтра мест нет, но мастер напишет, если кто-то откажется.", alt: "Скоро: парикмахерская пишет, что место освободилось, и агент отвечает сам", name: "Действовать самому", on: ["Включено:", " пока выбор только запоминается."], off: ["Выключено:", " он выполняет только ваши просьбы. Например: «Найди ресторан с вегетарианской едой на дом»."], quiet: "Изменить можно в любой день, в настройках браузера." },
  done: { title: "Браузер подключён", text: "Попробуйте прямо сейчас:", tasks: [["💇", "Найди свободное время на стрижку рядом со мной"], ["🍽️", "Найди столик на двоих на вечер пятницы"]], quiet: "Пока я поищу в интернете и заведу дело. Свободные часы в Chrome и сама запись — позже." },
}

export const roadUi = (lang: string): RoadUi => (lang === "ru" ? ru : en)
