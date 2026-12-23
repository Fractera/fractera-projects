// The words of the landing «what Fractera projects are» (step 2). Russian is the person's language, English the base; a language without
// its own set gets English (`words.ts`). Facts about Claude Duet — from claude.com/product/claude-duet, read 2026-12-16; nothing here
// is a number we did not measure.
export type Step = { kicker: string; title: string; how: string; gain: string; recipe: string; caption?: string }
export type Row = [sign: "+" | "-" | "=", point: string, line: string]
export type Column = { name: string; tag: string; items: Row[] }
export type Words = {
  /** an answer of three parts carries a link in the middle one */
  faq: { title: string; items: { q: string; a: string[] }[] }
  cookie: { message: string; policyLinkLabel: string; accept: string; reject: string }
  brand: string
  pill: string
  hero: { title: string; sub: string; lead: string; primary: string; second: string; source: string; recipeLabel: string; recipe: string; caption: string }
  /** `pult`, `hq` — the words of the two callouts */
  hub: Step & { pult: string; hq: string }
  /** the four steps; `caption` stands under the scene */
  route: Step
  fork: Step
  plan: Step
  anatomy: Step
  /** the morning review, after the map (Roma, Telegram 3030–3045); `caption` stands under its scene */
  review: Step
  compare: {
    kicker: string; title: string; text: string[]; source: string
    duet: Column; both: Column; ours: Column
  }
  quality: Step & { schema: string; signals: [string, string][] }
  scripts: Step & { schema: string; runs: string[]; script: string }
  two: { kicker: string; title: string; lead: string; easy: { name: string; text: string }; thrifty: { name: string; text: string }; friend: string }
  end: { title: string; text: string; cta: string; hint: string; lead: string; ways: { name: string; tag: string; text: string }[]; qr: { line: string; stores: { label: string; aria: string; href: string }[] }; note: string }
  library: { kicker: string; title: string; lead: string; chat: { title: string; sub: string; mark: string }; tallA: string; tallB: string; cards: { section: string; title: string; line: string }[]; foot: string }
  made: { title: string; steps: string[]; sign: string }
  alt: { project: string; core: string; hq: string }
  ui: { how: string; gain: string; skip: string; scroll: string }
}

export const en: Words = {
  faq: {
    title: "Questions and answers",
    items: [
      { q: "What are Fractera projects?", a: ["Your matters in Telegram: from one message the agent opens, runs and closes them, each with its own steps, calendar and chat. Everything lives on your computer or server."] },
      { q: "Do I need a server?", a: ["No. Start on your laptop: it works while the laptop is on. Take a server when matters should run around the clock."] },
      { q: "What does it cost and how do I start?", a: ["Fractera is free and open source, and the agent works on your own Claude plan. ", "Get Fractera free", ", sign in to the plan and connect a Telegram bot."] },
    ],
  },
  cookie: { message: "This site keeps in your browser only what it needs to work: the page width you chose and your answer here. See our {policy}.", policyLinkLabel: "Cookie Policy", accept: "Accept", reject: "Decline" },
  brand: "Fractera projects",
  pill: "Open source",
  hero: {
    title: "Matters an agent carries to the end",
    sub: "One phrase in Telegram, and every matter goes its own way: its steps, its calendar, its executor",
    lead: "Everything lives with you, on your computer and your domain. The agent works in the browser itself: answers letters, fills in forms. The last word is yours.",
    primary: "How it works",
    second: "Compare with Claude Duet",
    source: "Source code on GitHub",
    recipeLabel: "For example,",
    recipe: "on Tuesday you write the agent one phrase: “Buy bread, milk and sour cream, on the way back stop by the print shop to order brochures, and plan a trip to Barcelona.” Let’s call that day Tuesday.",
    caption: "A film of a day in Telegram, drawn from the node’s real matter cards. The matters in it are samples, not anyone’s data.",
  },
  hub: {
    kicker: "Two apps",
    title: "The Pult and the Personal HQ",
    how: "Your node has two apps in Telegram. The Pult watches the server: subscriptions, load, the agents' questions. The Personal HQ runs projects: matters, sites and apps. The rest of this page is about the Personal HQ.",
    gain: "One computer holds up to a thousand Personal HQs: one for every employee and family member, each with a life of its own.",
    recipe: "in the Personal HQ of the Cherry café you run its purchasing, shifts and orders.",
    caption: "Left, the Pult; right, a Personal HQ. Sample data.",
    pult: "Your server's Pult",
    hq: "Personal HQ",
  },
  route: {
    kicker: "Step 1 · Routing and matters",
    title: "One message, several matters",
    how: "Write the way you think, everything at once. The agent sorts the message into matters: it opens a new one, finds and continues an old one, closes a finished one, and sends a change to the site into development.",
    gain: "You don’t have to remember where each matter lives or open them one by one. There is one chat, and every matter keeps its own history.",
    recipe: "this message turned into three matters: the interview is created, the business card is updated, the button on the site has gone into development.",
    caption: "The cards are as in your Telegram, the matters are examples.",
  },
  fork: {
    kicker: "Step 2 · Optimization",
    title: "Each matter gets its own model",
    how: "Before any work starts, the agent looks at how hard the matter is and picks a model. Quick Haiku will remind you of the meeting, Sonnet will write to the printer, and Opus at maximum effort will build the page.",
    gain: "Your plan’s limit goes where a strong model is really needed. The card shows its name, and one tap raises it to a stronger one.",
    recipe: "one message went to three models: Haiku keeps the interview, Sonnet the business card, and Opus builds the button on the site.",
    caption: "The cards are as in your Telegram, the matters are examples.",
  },
  plan: {
    kicker: "Step 3 · Planning",
    title: "Every matter has its own time",
    how: "All your matters live on one timeline. Say “tomorrow at 11\u00a0am” and the matter takes its place. If you name no time, the agent checks the matter itself tomorrow at\u00a010:00, and if there is nothing new it comes back after 1, 3, 7 and 30\u00a0days.",
    gain: "You no longer have to keep matters in your head. At the right minute the agent wakes up and writes to you in Telegram, and a button in the message opens the matter itself.",
    recipe: "the interview is set for tomorrow, the agent will ask about the business card at noon and show the button on the site today at 3:30\u00a0pm.",
    caption: "The matters and the hours are examples.",
  },
  anatomy: {
    kicker: "Step 4 · A matter",
    title: "What a matter is made of",
    how: "A matter comes to you as a card: where it lives, how many steps it has taken, which model runs it and what is important now. Under the picture there are two buttons. One opens the finished results, a page or a PDF, the other opens this matter’s own chat.",
    gain: "Write into one common chat, about everything at once. The agent carries each part of the message to the chat it belongs to, even when a trip, an interview and a website are mixed in it.",
    recipe: "the Barcelona matter keeps the options for flights, hotels and tours, and the talk about it does not mix with the rest.",
    caption: "The cards are as in your Telegram, the matters are examples.",
  },
  review: {
    kicker: "Morning review",
    title: "The Secretary sorts out old matters",
    how: "Every morning the Secretary of your Personal HQ looks at the matters that are due for a check. The ones that are moving it quietly moves on by a couple of days. About the rest it sends one message: a row per matter and a “✅ Done” button.",
    gain: "You don’t have to dig through the backlog yourself. And nothing gets closed without your tap.",
    recipe: "of five old matters the Secretary quietly moved three and asked about the drawer and the business card. One tap, and the drawer is closed.",
    caption: "The message is as in your Telegram, the matters are examples.",
  },
  compare: {
    kicker: "An honest comparison",
    title: "Claude Duet and Fractera projects",
    text: ["Both run on Claude and both write to you first. Duet is easier to start: you open the app and work. With Fractera more is in your hands: which model runs a matter, what stands next to it and how much it spends.", "Each has its pluses and minuses, here they are side by side."],
    source: "About Duet: claude.com/product/claude-duet, read on 2026-12-16.",
    duet: { name: "Claude Duet", tag: "A ready service", items: [
      ["+", "Easy start", "Open the app and work, nothing to install."],
      ["+", "Cloud computer", "Always on, even when your laptop is closed."],
      ["+", "Strong brand", "Anthropic stands behind it and needs no introduction."],
      ["-", "Control over the processes", "They run in someone else’s cloud, by its rules."],
      ["-", "Cost of use", "Opus 5.5 works by default, and even the work done without you spends the plan’s limit."],
      ["-", "Room to scale", "More matters spend more: the next step is a higher plan."],
    ] },
    both: { name: "The same", tag: "Both", items: [
      ["=", "A proactive agent", "It writes to you first."],
      ["=", "Memory and skills", "It remembers what you said and takes ready skills."],
      ["=", "Your Claude plan", "No separate payment for the model."],
      ["=", "Long matters", "They move while you are away."],
      ["=", "Your Chrome", "It opens it when you allow."],
      ["=", "The last word is yours", "It asks before any payment."],
    ] },
    ours: { name: "Fractera", tag: "A node of your own", items: [
      ["+", "Constant optimization", "Each matter gets its own model, and what repeats moves into a script and stops spending the limit."],
      ["+", "Heavy apps built in", "A shop, a database or your own program lives next to the matters."],
      ["+", "Savings", "The strong model comes in only where nothing else will do. Fractera itself is free."],
      ["-", "Needs your own computer or a VPS", "Close the laptop and the node sleeps. On a server it works all the time."],
      ["-", "Needs Telegram", "Almost everything is run through it."],
      ["-", "More responsibility", "The computer, the data and the keys are yours, and so is looking after them."],
    ] },
  },
  quality: {
    kicker: "Step 5 · Quality",
    title: "Quality is read from what you do",
    how: "There are no ratings and no thumbs. If you raised the model with ⬆️, the chosen one was not enough. The router reads such actions and never asks you to score it.",
    gain: "Nobody has to be graded. You just work, and the system notices where its strength fell short.",
    recipe: "you raise the model for the brochure layout. For the router it is a signal: a light model is too little for layouts.",
    schema: "Schema: which actions count as a signal.",
    signals: [["⬆️ the model was raised", "it was not enough"], ["the matter was closed", "it was enough"]],
  },
  scripts: {
    kicker: "Step 6 · Scripts",
    title: "What repeats leaves the model for a script",
    how: "When the same thing comes again and again, the agent offers to make a script, a form or a timer of it. The model stays only at the key points, and you decide.",
    gain: "It is cheaper and faster: a script does not spend your plan’s limits and behaves the same every time.",
    recipe: "every Tuesday you ask for the same list of groceries. The agent offers a timer and a template: the list arrives by itself, and the model joins only when a product needs replacing.",
    runs: ["Tuesday: the list", "Tuesday: the list", "Tuesday: the list"],
    script: "a timer and a template",
    schema: "Schema: a repeat becomes a script.",
  },
  two: {
    kicker: "Two people",
    title: "Who each one is for",
    lead: "Some people want everything done for them. Others want their data to stay at home. Both are right.",
    easy: { name: "Spends easily", text: "Wants the agent to do it all and does not count the limits. Is fine with keeping matters and documents in Anthropic’s cloud and would rather not install anything. Claude Duet is made for this person." },
    thrifty: { name: "Keeps what is theirs", text: "Wants matters, documents and the client base stored at home, on their own computer or server. Counts what is spent and decides which model gets which job. Fractera is made for this person." },
    friend: "We are a friend of Claude, not a rival. If Duet suits you, take Duet.",
  },
  end: {
    title: "Start with Telegram",
    text: "Fractera is free and its source is open. The agent works on your own Claude plan. To begin, sign in to the plan and connect a Telegram bot.",
    cta: "Sign in and begin",
    hint: "The sign-in page of your own agent.",
    lead: "Start the project on your own laptop, and take a server when you need one.",
    ways: [
      { name: "On a laptop", tag: "Free", text: "Works while the laptop is on and online. It gets its address on the internet by itself through Cloudflare, and you can connect your own domain later." },
      { name: "On a server", tag: "Around the clock", text: "Always works, even with the laptop closed. You buy the server and the domain, the certificate comes by itself." },
    ],
    qr: { line: "No Telegram yet? Point your phone’s camera at a code or open the store.", stores: [
      { label: "App Store, for iPhone", aria: "QR code: Telegram on the App Store", href: "https://apps.apple.com/app/telegram-messenger/id686449807" },
      { label: "Google Play, for Android", aria: "QR code: Telegram on Google Play", href: "https://play.google.com/store/apps/details?id=org.telegram.messenger" },
    ] },
    note: "A real screen: the node panel, with sample data.",
  },
  library: {
    kicker: "The map",
    title: "Where the matters go",
    lead: "Matters are sorted by sections and groups. This is a part of the map; you add your own lines to it, and no build is needed.",
    chat: { title: "Telegram bot chat", sub: "bot", mark: "🍒" },
    tallA: "Common chat",
    tallB: "The projects menu",
    cards: [
      { section: "Business", title: "Sales", line: "The catalog and the client’s way from interest to payment." },
      { section: "Business", title: "Customers", line: "Who buys from you and how to keep each of them." },
      { section: "Voice and audience", title: "Content", line: "Everything your publications are made of." },
      { section: "Voice and audience", title: "Social networks", line: "Your channels and the posts in them." },
      { section: "Knowledge and tools", title: "Ideas", line: "A place where ideas do not get lost." },
      { section: "Knowledge and tools", title: "AI tools and automation", line: "Tools and links that work for you." },
      { section: "Life", title: "Car and transport", line: "Service, costs and everything about the car." },
      { section: "Life", title: "Home and smart home", line: "The house, its devices, repairs and daily life." },
    ],
    foot: "Sections and groups come from the Mini App of this very element.",
  },
  made: {
    title: "How this page was made",
    steps: [
      "Someone opened a matter in Telegram, “Page development”, and told which screens they wanted to see. The matter was split into parts, one for each screen.",
      "Two agents worked. One, at maximum effort, kept the conversation and drew the scenes. The other built the page from its tasks.",
      "It took about five hours on a Pro plan. Nobody opened a terminal, a phone was enough.",
      "All that time the person was on Fañabé beach, in Tenerife.",
      "The matters on the screens are examples, the cards are real. Duet is described by its product page of 2026-12-16.",
    ],
    sign: "Fractera",
  },
  alt: { project: "The projects menu of the Telegram Mini App", core: "The node panel of the Telegram Mini App", hq: "The Projects screen of the Personal HQ in Telegram, sample data" },
  ui: { how: "How it works", gain: "What you gain", skip: "Skip to the content", scroll: "Scroll" },
}

export const ru: Words = {
  faq: {
    title: "Вопросы и ответы",
    items: [
      { q: "Что такое проекты Fractera?", a: ["Ваши дела в Telegram: из одного сообщения агент заводит, ведёт и закрывает их, у каждого свои шаги, календарь и чат. Всё живёт на вашем компьютере или сервере."] },
      { q: "Нужен ли сервер?", a: ["Нет. Начните на своём ноутбуке: он работает, пока включён. Сервер нужен, когда дела должны идти круглосуточно."] },
      { q: "Сколько это стоит и с чего начать?", a: ["Fractera бесплатна, исходный код открыт, агент работает на вашей подписке Claude. ", "Получите Fractera бесплатно", ", войдите в подписку и подключите бота в Telegram."] },
    ],
  },
  cookie: { message: "Сайт хранит в вашем браузере только то, что нужно для его работы: выбранную ширину страницы и ваш ответ здесь. Подробнее — {policy}.", policyLinkLabel: "Политика использования файлов cookie", accept: "Принять", reject: "Отклонить" },
  brand: "Проекты Fractera",
  pill: "Открытый исходный код",
  hero: {
    title: "Дела, которые агент ведёт до конца",
    sub: "Одна фраза в Telegram, и каждое дело идёт своим путём: свои шаги, свой календарь, свой исполнитель",
    lead: "Всё живёт у вас, на вашем компьютере и домене. Агент сам работает в браузере: отвечает на письма, заполняет формы. Последнее слово за вами.",
    primary: "Как это устроено",
    second: "Сравнить с Claude Duet",
    source: "Source code on GitHub",
    recipeLabel: "Например,",
    recipe: "во вторник вы пишете агенту одну фразу: «Купить хлеб, молоко и сметану, на обратном пути заехать в типографию заказать буклеты и подготовить поездку в Барселону». Назовём этот день Вторником.",
    caption: "Фильм о дне в Telegram, нарисованный по настоящим карточкам дел узла. Дела в нём примерные, чужих данных нет.",
  },
  hub: {
    kicker: "Два приложения",
    title: "Пульт и Личный Штаб",
    how: "У вашего узла в Telegram два приложения. Пульт следит за сервером: подписки, нагрузка, вопросы агентов. Личный Штаб ведёт проекты: дела, сайты и приложения. Дальше на этой странице речь о Личном Штабе.",
    gain: "На одном компьютере живёт до тысячи Личных Штабов: свой у каждого сотрудника и члена семьи, и у каждого своя жизнь.",
    recipe: "в Личном Штабе кофейни «Вишенка» вы ведёте её закупки, смены и заказы.",
    caption: "Слева Пульт, справа Личный Штаб. Данные примерные.",
    pult: "Пульт вашего сервера",
    hq: "Личный Штаб",
  },
  route: {
    kicker: "Шаг 1 · Маршрутизация и задачи",
    title: "Одно сообщение, несколько дел",
    how: "Пишите как думаете, обо всём сразу. Агент сам разложит сообщение по делам: новое заведёт, старое найдёт и продолжит, законченное закроет, а правку сайта отдаст в разработку.",
    gain: "Не нужно помнить, где лежит какое дело, и открывать их по одному. Чат один, а история у каждого дела своя.",
    recipe: "из этого сообщения вышло три дела: собеседование создано, визитка дополнена, кнопка на сайте ушла в разработку.",
    caption: "Карточки как в вашем Telegram, дела примерные.",
  },
  fork: {
    kicker: "Шаг 2 · Оптимизация",
    title: "Каждому делу своя модель",
    how: "Перед работой агент смотрит, насколько дело сложное, и подбирает модель. О встрече напомнит быстрая Haiku, письмо в типографию напишет Sonnet, страницу сайта соберёт Opus на максимальном усилии.",
    gain: "Лимит подписки уходит туда, где сильная модель и правда нужна. Её имя видно на карточке, а поднять модель можно одним нажатием.",
    recipe: "одно сообщение разошлось на три модели: собеседование ведёт Haiku, визитку Sonnet, кнопку на сайте делает Opus.",
    caption: "Карточки как в вашем Telegram, дела примерные.",
  },
  plan: {
    kicker: "Шаг 3 · Планирование",
    title: "У каждого дела своё время",
    how: "Все дела живут на одной ленте времени. Сказали «завтра в\u00a011:00», и дело встало на своё место. Не назвали время, агент сам проверит дело завтра в\u00a010:00, а если нового нет, вернётся через 1, 3, 7 и 30\u00a0дней.",
    gain: "Держать дела в голове больше не нужно. В нужную минуту агент просыпается и пишет вам в Telegram, а кнопка в сообщении открывает само дело.",
    recipe: "собеседование встало на завтра, о визитке агент спросит в полдень, а кнопку на сайте покажет сегодня в\u00a015:30.",
    caption: "Дела и часы примерные.",
  },
  anatomy: {
    kicker: "Шаг 4 · Дело",
    title: "Из чего состоит дело",
    how: "Дело приходит вам карточкой: где оно лежит, сколько шагов пройдено, какая модель его ведёт и что сейчас важно. Под картинкой две кнопки. Одна открывает готовые результаты, страницу или PDF, другая чат этого дела.",
    gain: "Пишите в один общий чат и сразу обо всём. Агент сам разнесёт сообщение по чатам дел, даже если в нём вперемешку поездка, собеседование и сайт.",
    recipe: "в деле о поездке в Барселону лежат варианты билетов, отелей и экскурсий, а переписка о ней не мешается с остальными.",
    caption: "Карточки как в вашем Telegram, дела примерные.",
  },
  review: {
    kicker: "Утренний разбор",
    title: "Старые дела разбирает Секретарь",
    how: "Каждое утро Секретарь Личного Штаба смотрит дела, по которым подошла проверка. Дела, которые движутся, он молча переносит на пару дней. Про остальные присылает одно сообщение: строка на дело и кнопка «✅ Выполнено».",
    gain: "Разгребать завалы самому не нужно. А без вашего касания ничего не закрывается.",
    recipe: "из пяти старых дел три Секретарь тихо передвинул, а про ящик и визитку спросил. Одно касание, и ящик закрыт.",
    caption: "Сообщение как в вашем Telegram, дела примерные.",
  },
  compare: {
    kicker: "Честное сравнение",
    title: "Claude Duet и проекты Fractera",
    text: ["Оба работают на Claude и оба пишут вам первыми. С Duet проще начать: открыли приложение и работаете. С Fractera больше в ваших руках: какая модель ведёт дело, что стоит рядом с ним и сколько это расходует.", "Плюсы и минусы есть у каждого, вот они рядом."],
    source: "О Duet: claude.com/product/claude-duet, страница прочитана 16.12.2026.",
    duet: { name: "Claude Duet", tag: "Готовый сервис", items: [
      ["+", "Лёгкий старт", "Открыли приложение и работаете, ставить ничего не нужно."],
      ["+", "Облачный компьютер", "Всегда включён, даже когда ваш ноутбук закрыт."],
      ["+", "Сильный бренд", "За ним стоит Anthropic, представлять её не нужно."],
      ["-", "Контроль над процессами", "Они идут в чужом облаке и по его правилам."],
      ["-", "Стоимость использования", "По умолчанию работает Opus 5.5, и даже работа без вас тратит лимит тарифа."],
      ["-", "Возможность масштабирования", "Больше дел, больше расход: дальше только тариф выше."],
    ] },
    both: { name: "Одинаково", tag: "У обоих", items: [
      ["=", "Проактивный агент", "Пишет вам первым."],
      ["=", "Память и навыки", "Помнит, что вы говорили, и берёт готовые навыки."],
      ["=", "Ваш тариф Claude", "Отдельно за модель платить не нужно."],
      ["=", "Долгие дела", "Двигаются, пока вас нет."],
      ["=", "Ваш Chrome", "Открывает его, когда вы разрешите."],
      ["=", "Последнее слово за вами", "Перед оплатой спросит."],
    ] },
    ours: { name: "Fractera", tag: "Свой узел", items: [
      ["+", "Непрерывная оптимизация", "Каждому делу своя модель, а повторы уходят в скрипт и лимит не тратят."],
      ["+", "Встраивание тяжёлых приложений", "Магазин, база данных или ваша программа живут рядом с делами."],
      ["+", "Экономия", "Сильная модель включается там, где без неё никак. Сама Fractera бесплатна."],
      ["-", "Требуется свой компьютер или VPS", "Ноутбук закрыт, и узел спит. На сервере он работает всегда."],
      ["-", "Требуется Telegram", "Почти всё управление идёт в нём."],
      ["-", "Больше ответственности", "Компьютер, данные и ключи ваши, и следить за ними вам."],
    ] },
  },
  quality: {
    kicker: "Шаг 5 · Качество",
    title: "Качество читаем по вашим действиям",
    how: "Оценок и «пальцев вверх» нет. Если вы подняли модель стрелкой ⬆️, значит, выбранной не хватило. Роутер читает такие действия и никогда не просит поставить оценку.",
    gain: "Никого не нужно оценивать. Вы просто работаете, а система замечает, где ей не хватило сил.",
    recipe: "вы поднимаете модель для макета буклета. Для роутера это сигнал: на макеты слабой модели мало.",
    schema: "Схема: какие действия считаются сигналом.",
    signals: [["⬆️ модель подняли", "её не хватило"], ["дело закрыли", "её хватило"]],
  },
  scripts: {
    kicker: "Шаг 6 · Скрипты",
    title: "Повторяющееся уходит из модели в скрипт",
    how: "Если одно и то же приходит снова и снова, агент предлагает собрать из этого скрипт, форму или таймер. Модель остаётся только в ключевых точках, а решение за вами.",
    gain: "Дешевле и быстрее: скрипт не тратит лимиты тарифа и каждый раз ведёт себя одинаково.",
    recipe: "каждый вторник вы просите один и тот же список продуктов. Агент предлагает таймер и шаблон: список приходит сам, а модель подключается, только когда продукт нужно заменить.",
    runs: ["Вторник: список", "Вторник: список", "Вторник: список"],
    script: "таймер и шаблон",
    schema: "Схема: повтор становится скриптом.",
  },
  two: {
    kicker: "Двое людей",
    title: "Кому что подходит",
    lead: "Одни хотят, чтобы всё делали за них. Другим важно, чтобы данные оставались дома. Правы оба.",
    easy: { name: "Тратит легко", text: "Хочет, чтобы агент делал всё, и не считает лимиты. Хранить дела и документы в облаке Anthropic ему спокойно, а ставить что-то у себя не хочется. Claude Duet сделан для такого человека." },
    thrifty: { name: "Бережёт своё", text: "Хочет, чтобы дела, документы и база клиентов хранились у него, на своём компьютере или сервере. Считает расходы и сам решает, какой модели что доверить. Fractera сделана для такого человека." },
    friend: "Мы друг Claude, а не соперник. Если вам подходит Duet, берите Duet.",
  },
  end: {
    title: "Начните с Telegram",
    text: "Fractera бесплатна, исходный код открыт. Агент работает на вашем тарифе Claude. Чтобы начать, войдите в тариф и подключите бота в Telegram.",
    cta: "Войти и начать",
    hint: "Страница входа вашего собственного агента.",
    lead: "Сначала разверните проект на своём ноутбуке, а сервер возьмёте, когда понадобится.",
    ways: [
      { name: "На ноутбуке", tag: "Бесплатно", text: "Работает, пока ноутбук включён и в сети. Адрес в интернете получает сам через Cloudflare, а свой домен можно подключить позже." },
      { name: "На сервере", tag: "Круглые сутки", text: "Работает всегда, даже когда ноутбук закрыт. Сервер и домен покупаете вы, сертификат приходит сам." },
    ],
    qr: { line: "Telegram ещё нет? Наведите камеру телефона на код или откройте магазин.", stores: [
      { label: "App Store, для iPhone", aria: "QR-код: Telegram в App Store", href: "https://apps.apple.com/app/telegram-messenger/id686449807" },
      { label: "Google Play, для Android", aria: "QR-код: Telegram в Google Play", href: "https://play.google.com/store/apps/details?id=org.telegram.messenger" },
    ] },
    note: "Настоящий экран: панель узла, с примерными данными.",
  },
  library: {
    kicker: "Карта",
    title: "Куда ложатся дела",
    lead: "Дела раскладываются по разделам и группам. Это часть карты: свои строки вы добавляете сами, пересборка не нужна.",
    chat: { title: "Чат Telegram-бота", sub: "бот", mark: "🍒" },
    tallA: "Общий чат",
    tallB: "Меню проектов",
    cards: [
      { section: "Дело", title: "Продажи", line: "Каталог и путь клиента от интереса до оплаты." },
      { section: "Дело", title: "Покупатели", line: "Кто у вас покупает и как удержать каждого." },
      { section: "Голос и аудитория", title: "Контент", line: "Всё, из чего делаются ваши публикации." },
      { section: "Голос и аудитория", title: "Соцсети", line: "Ваши каналы и публикации в них." },
      { section: "Знания и инструменты", title: "Идеи", line: "Место, где идеи не теряются." },
      { section: "Знания и инструменты", title: "Нейросети и автоматизация", line: "Инструменты и связки, которые работают за вас." },
      { section: "Жизнь", title: "Авто и транспорт", line: "Обслуживание, расходы и всё, что связано с машиной." },
      { section: "Жизнь", title: "Дом и умный дом", line: "Дом, его устройства, ремонт и быт." },
    ],
    foot: "Разделы и группы взяты из мини-приложения этого самого элемента.",
  },
  made: {
    title: "Как сделана эта страница",
    steps: [
      "Человек открыл в Telegram дело «Разработка страницы» и рассказал, какие экраны хочет увидеть. Дело разбили на части, по одной на каждый экран.",
      "Работали два агента. Один, на максимальном усилии, вёл переписку и рисовал сцены. Второй собирал страницу по его заданиям.",
      "Это заняло около пяти часов на подписке Pro. Терминал не открывали, хватило телефона.",
      "Человек всё это время был на пляже Фаньябе, на Тенерифе.",
      "Дела на экранах примерные, карточки настоящие. Duet описан по странице продукта от 16.12.2026.",
    ],
    sign: "Fractera",
  },
  alt: { project: "Меню проектов в мини-приложении Telegram", core: "Панель узла в мини-приложении Telegram", hq: "Экран «Проекты» Личного Штаба в Telegram, данные примерные" },
  ui: { how: "Как это работает", gain: "Что вы получите", skip: "Перейти к содержанию", scroll: "Листайте" },
}
