// The words of the landing «what Fractera projects are» (step 2). Russian is the person's language, English the base; a language without
// its own set gets English (`words.ts`). Facts about Claude Duet — from claude.com/product/claude-duet, read 2026-12-16; nothing here
// is a number we did not measure.
export type Step = { kicker: string; title: string; how: string; gain: string; recipe: string; caption?: string }
export type Words = {
  brand: string
  pill: string
  hero: { title: string; sub: string; lead: string; primary: string; second: string; site: string; recipeLabel: string; recipe: string; caption: string }
  /** `pult`, `hq` — the words of the two callouts */
  hub: Step & { pult: string; hq: string }
  matter: Step & { card: string; steps: [string, string][]; statuses: [string, string, string]; schema: string }
  clock: Step & { points: [string, string][]; schema: string }
  router: Step & { phrase: string; chips: [string, string, string][]; up: string; schema: string }
  artifact: Step & { url: string; crumbs: string; cover: string; contents: string[]; pdf: string; schema: string }
  compare: {
    kicker: string; title: string; duetHow: string; ourHow: string; source: string
    duet: { name: string; tag: string; items: string[] }
    both: { name: string; tag: string; items: string[] }
    ours: { name: string; tag: string; items: string[] }
  }
  quality: Step & { schema: string; signals: [string, string][] }
  scripts: Step & { schema: string; runs: string[]; script: string }
  two: { kicker: string; title: string; lead: string; easy: { name: string; text: string }; thrifty: { name: string; text: string }; friend: string }
  end: { title: string; text: string; cta: string; hint: string; limit: string; note: string }
  library: { kicker: string; title: string; lead: string; tallA: string; tallB: string; cards: { section: string; title: string; line: string }[]; foot: string }
  made: { title: string; steps: string[]; sign: string }
  alt: { project: string; core: string; hq: string }
  ui: { how: string; gain: string; skip: string; scroll: string }
}

export const en: Words = {
  brand: "Fractera projects",
  pill: "Open source",
  hero: {
    title: "Matters an agent carries to the end",
    sub: "One phrase in Telegram, and every matter goes its own way: its steps, its calendar, its executor",
    lead: "Everything lives with you, on your computer and your domain. The agent works in the browser itself: answers letters, fills in forms. The last word is yours.",
    primary: "How it works",
    second: "Compare with Claude Duet",
    site: "fractera.ai",
    recipeLabel: "For example,",
    recipe: "on Tuesday you write the agent one phrase: “Buy bread, milk and sour cream, on the way back stop by the print shop to order brochures, and find out what is wrong with the car.” Let’s call that day Tuesday.",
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
  matter: {
    kicker: "Step 1 · The matter",
    title: "Every matter is a file",
    how: "A matter has a card and steps with a status: planned, in progress, done. A step can fork. The result is kept next to it as an artifact with its own address. A trifle stays one line in a list and does not get a card.",
    gain: "In a week you do not have to remember where you stopped: the history of the matter lies in the matter.",
    recipe: "from the Tuesday phrase the agent makes three: the shop, the brochures, the car. The shop is a line in a list. The brochures and the car need steps.",
    card: "Brochures at the print shop",
    steps: [["Choose a print shop", "done"], ["Layout and print run", "doing"], ["Pick up the order", "planned"]],
    statuses: ["planned", "in progress", "done"],
    schema: "Schema: how a matter looks. Not a screenshot.",
  },
  clock: {
    kicker: "Step 2 · The calendar",
    title: "A matter does not go quiet",
    how: "A newly made matter gets its first check tomorrow at 10:00. Want another time, name it. If a check brought nothing new, the agent comes back after 1, 3, 7 and 30 days. Only the words “stop reminding me” or closing the matter stop it.",
    gain: "Forgotten matters do not happen: the reminder arrives with a button that opens the matter itself.",
    recipe: "you did not get to the brochures by evening. Tomorrow at 10:00 a reminder comes: “Print shop: the layout is needed”. One button and you are inside the matter.",
    points: [["today", "the matter is made"], ["tomorrow, 10:00", "first check"], ["+3 days", "if nothing new"], ["+7 days", "again"], ["+30 days", "and again"]],
    schema: "Schema: when the reminders come.",
  },
  router: {
    kicker: "Step 3 · The model",
    title: "A model sized to the task",
    how: "A phrase in the feed sorts itself into matters. For each matter the router picks the smallest model that is enough, and says so aloud: a hint goes to Haiku, texts to Sonnet, a build to Opus at maximum. Your own choice always wins: the arrow ⬆️ raises the model with one tap.",
    gain: "Your subscription goes to what really needs a strong model, and you always know who is working.",
    recipe: "a short hint takes Haiku, the text of the brochure takes Sonnet, building a page takes Opus at maximum. If that feels too light, you tap ⬆️ and take a stronger one.",
    phrase: "Bread, milk, brochures, the car",
    chips: [["Shop list", "Haiku", "a hint"], ["Brochure text", "Sonnet", "texts"], ["A page for the order", "Opus · max", "a build"]],
    up: "⬆️ stronger",
    schema: "Schema: how the router answers.",
  },
  artifact: {
    kicker: "Step 4 · The result",
    title: "A result has its own address",
    how: "What is done, a text, a page, a PDF, is kept as an artifact and opens by its own link. A public artifact reads like an article: breadcrumbs, a cover, contents, the text, questions, a PDF. A private one only you see.",
    gain: "You can share the result with a link instead of retelling it.",
    recipe: "the comparison of three print shops lies at an address on your site. You send the link to a partner in one message.",
    url: "your-domain / en / artifacts / three-print-shops",
    crumbs: "Home › Artifacts",
    cover: "Three print shops",
    contents: ["Prices", "Terms", "Questions"],
    pdf: "PDF",
    schema: "Schema: a public artifact. Not a screenshot.",
  },
  compare: {
    kicker: "An honest comparison",
    title: "Claude Duet and Fractera projects",
    duetHow: "Claude Duet is a proactive agent in Anthropic’s own app: a morning brief, preparation for meetings, drafts for follow-ups you forgot, long goals worked on while you are away. For that it has more than 15,000 connectors, its own cloud computer and your Chrome when you allow it. It comes with the Pro, Max, Ultra and Team plans, runs on Claude Opus 5.5 by default and spends the plan’s limits, proactive work included.",
    ourHow: "Fractera projects are a different choice. Your data is on your computer or server, your sites and clients stand next to your matters, and you lead everything from Telegram. We are weaker where thousands of connections and a computer that never sleeps are needed: ours is yours and private, but it sleeps with the laptop unless the node runs on a server.",
    source: "About Duet: claude.com/product/claude-duet, read on 2026-12-16.",
    duet: { name: "Claude Duet", tag: "Stronger in", items: ["15,000+ connectors", "Its own cloud computer, always on", "Nothing to set up on your side"] },
    both: { name: "The same", tag: "Both", items: ["A proactive agent, not only a chat", "Memory and skills", "Run on your Claude plan"] },
    ours: { name: "Fractera", tag: "Stronger in", items: ["Everything on your own computer or server and domain", "Your sites and clients next to the matters", "A model sized to the task, said aloud"] },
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
    lead: "Some people spend limits easily and want things done for them. Others are talented and count their resources. Both can be right.",
    easy: { name: "Spends easily", text: "Wants the agent to do it all and does not count the limits. Claude Duet is built for this person." },
    thrifty: { name: "Talented and economical", text: "Wants a computer of their own, a model sized to the task and their data at home. Fractera is for this person, and they still pay Anthropic: our agents run on a Claude plan." },
    friend: "We are a friend of Claude, not a rival. If Duet suits you, take Duet.",
  },
  end: {
    title: "Start with Telegram",
    text: "Fractera is free and its source is open. The agent works on your own Claude plan. To begin, sign in to the plan and connect a Telegram bot.",
    cta: "Sign in and begin",
    hint: "The sign-in page of your own agent.",
    limit: "While the laptop is closed, the node sleeps. On a server it works all the time.",
    note: "A real screen: the node panel, with sample data.",
  },
  library: {
    kicker: "The map",
    title: "Where the matters go",
    lead: "Matters are sorted by sections and groups. This is a part of the map; you add your own lines to it, and no build is needed.",
    tallA: "The node panel",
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
      "The rhythm and the order of the screens come from design.fractera.ai, which is our own site. The code is ours.",
      "The page is static and reads without JavaScript.",
      "The motion is a small layer that exists only on a wide screen with a mouse. On a phone the page stands still.",
      "The phones show real screens, with sample matters. The other pictures are schemas, and each one says so.",
      "The words are written by hand. The numbers are only the ones we checked. Duet is described by its product page of 2026-12-16.",
    ],
    sign: "Fractera",
  },
  alt: { project: "The projects menu of the Telegram Mini App", core: "The node panel of the Telegram Mini App", hq: "The Projects screen of the Personal HQ in Telegram, sample data" },
  ui: { how: "How it works", gain: "What you gain", skip: "Skip to the content", scroll: "Scroll" },
}

export const ru: Words = {
  brand: "Проекты Fractera",
  pill: "Открытый исходный код",
  hero: {
    title: "Дела, которые агент ведёт до конца",
    sub: "Одна фраза в Telegram, и каждое дело идёт своим путём: свои шаги, свой календарь, свой исполнитель",
    lead: "Всё живёт у вас, на вашем компьютере и домене. Агент сам работает в браузере: отвечает на письма, заполняет формы. Последнее слово за вами.",
    primary: "Как это устроено",
    second: "Сравнить с Claude Duet",
    site: "fractera.ai",
    recipeLabel: "Например,",
    recipe: "во вторник вы пишете агенту одну фразу: «Купить хлеб, молоко и сметану, на обратном пути заехать в типографию заказать буклеты и посмотреть, что барахлит в машине». Назовём этот день Вторником.",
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
  matter: {
    kicker: "Шаг 1 · Дело",
    title: "Каждое дело — это файл",
    how: "У дела есть карточка и шаги со статусом: запланирован, в работе, готов. Шаг может ветвиться. Результат лежит рядом как артефакт со своим адресом. Мелочь остаётся строкой в списке и карточки не получает.",
    gain: "Через неделю не нужно вспоминать, на чём вы остановились: история дела лежит в самом деле.",
    recipe: "из фразы про Вторник агент делает три дела: магазин, буклеты, машина. Магазин — строка в списке. Буклетам и машине нужны шаги.",
    card: "Буклеты в типографии",
    steps: [["Выбрать типографию", "done"], ["Макет и тираж", "doing"], ["Забрать заказ", "planned"]],
    statuses: ["запланирован", "в работе", "готов"],
    schema: "Схема: как выглядит дело. Не снимок экрана.",
  },
  clock: {
    kicker: "Шаг 2 · Календарь",
    title: "Дело не молчит",
    how: "Новое дело получает первую проверку на завтра в 10:00. Хотите другое время, назовите его. Если проверка ничего нового не принесла, агент вернётся через 1, 3, 7 и 30 дней. Остановить это можно только словами «не напоминай» или закрытием дела.",
    gain: "Забытых дел не бывает: напоминание приходит с кнопкой, которая открывает само дело.",
    recipe: "до буклетов вы за вечер не добрались. Завтра в 10:00 приходит напоминание: «Типография: нужен макет». Одна кнопка, и вы внутри дела.",
    points: [["сегодня", "дело заведено"], ["завтра, 10:00", "первая проверка"], ["+3 дня", "если нового нет"], ["+7 дней", "ещё раз"], ["+30 дней", "и ещё раз"]],
    schema: "Схема: когда приходят напоминания.",
  },
  router: {
    kicker: "Шаг 3 · Модель",
    title: "Модель по размеру задачи",
    how: "Фраза в ленте сама раскладывается по делам. Для каждого дела роутер берёт самую маленькую модель, которой хватит, и говорит об этом вслух: подсказка идёт на Haiku, тексты на Sonnet, сборка на Opus на максимуме. Ваш выбор главнее: стрелка ⬆️ поднимает модель одним нажатием.",
    gain: "Подписка тратится на то, что правда требует сильной модели, и вы всегда знаете, кто работает.",
    recipe: "короткую подсказку берёт Haiku, текст буклета — Sonnet, сборку страницы — Opus на максимуме. Если кажется, что слабовато, нажимаете ⬆️ и берёте сильнее.",
    phrase: "Хлеб, молоко, буклеты, машина",
    chips: [["Список для магазина", "Haiku", "подсказка"], ["Текст буклета", "Sonnet", "тексты"], ["Страница для заказа", "Opus · максимум", "сборка"]],
    up: "⬆️ сильнее",
    schema: "Схема: как отвечает роутер.",
  },
  artifact: {
    kicker: "Шаг 4 · Результат",
    title: "У результата свой адрес",
    how: "Что готово, будь то текст, страница или PDF, сохраняется как артефакт и открывается по своей ссылке. Публичный артефакт читается как статья: хлебные крошки, обложка, оглавление, текст, вопросы, PDF. Закрытый видите только вы.",
    gain: "Результатом можно поделиться ссылкой, а не пересказывать его.",
    recipe: "сравнение трёх типографий лежит по адресу вашего сайта. Ссылку вы отправляете партнёру одним сообщением.",
    url: "ваш-домен / ru / artifacts / tri-tipografii",
    crumbs: "Главная › Артефакты",
    cover: "Три типографии",
    contents: ["Цены", "Сроки", "Вопросы"],
    pdf: "PDF",
    schema: "Схема: публичный артефакт. Не снимок экрана.",
  },
  compare: {
    kicker: "Честное сравнение",
    title: "Claude Duet и проекты Fractera",
    duetHow: "Claude Duet — проактивный агент в собственном приложении Anthropic: утренняя сводка, подготовка к встречам, черновики забытых ответов, долгие цели, над которыми он работает, пока вас нет. Для этого у него больше 15 000 коннекторов, свой облачный компьютер и ваш Chrome, когда вы разрешите. Он входит в тарифы Pro, Max, Ultra и Team, по умолчанию работает на Claude Opus 5.5 и тратит лимиты тарифа, в том числе на проактивную работу.",
    ourHow: "Проекты Fractera — другой выбор. Ваши данные на вашем компьютере или сервере, ваши сайты и клиенты стоят рядом с делами, а вести всё можно из Telegram. Мы слабее там, где нужны тысячи подключений и компьютер, который не спит: наш принадлежит вам и закрыт от посторонних, но засыпает вместе с ноутбуком, если узел не стоит на сервере.",
    source: "О Duet: claude.com/product/claude-duet, страница прочитана 16.12.2026.",
    duet: { name: "Claude Duet", tag: "Сильнее в", items: ["Больше 15 000 коннекторов", "Свой облачный компьютер, всегда включён", "На вашей стороне ничего не нужно ставить"] },
    both: { name: "Одинаково", tag: "У обоих", items: ["Проактивный агент, а не только чат", "Память и навыки", "Работают на вашем тарифе Claude"] },
    ours: { name: "Fractera", tag: "Сильнее в", items: ["Всё на вашем компьютере или сервере и домене", "Ваши сайты и клиенты рядом с делами", "Модель по размеру задачи, названная вслух"] },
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
    lead: "Одни легко тратят лимиты и хотят, чтобы всё делали за них. Другие талантливы и считают ресурсы. Правы оба.",
    easy: { name: "Тратит легко", text: "Хочет, чтобы агент делал всё, и не считает лимиты. Claude Duet сделан для такого человека." },
    thrifty: { name: "Талантлив и бережлив", text: "Хочет свой компьютер, модель по размеру задачи и свои данные дома. Для такого человека Fractera, и он всё равно платит Anthropic: наши агенты работают на тарифе Claude." },
    friend: "Мы друг Claude, а не соперник. Если вам подходит Duet, берите Duet.",
  },
  end: {
    title: "Начните с Telegram",
    text: "Fractera бесплатна, исходный код открыт. Агент работает на вашем тарифе Claude. Чтобы начать, войдите в тариф и подключите бота в Telegram.",
    cta: "Войти и начать",
    hint: "Страница входа вашего собственного агента.",
    limit: "Пока ноутбук закрыт, узел спит. На сервере он работает всегда.",
    note: "Настоящий экран: панель узла, с примерными данными.",
  },
  library: {
    kicker: "Карта",
    title: "Куда ложатся дела",
    lead: "Дела раскладываются по разделам и группам. Это часть карты: свои строки вы добавляете сами, пересборка не нужна.",
    tallA: "Панель узла",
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
      "Ритм и порядок экранов взяты у design.fractera.ai, это наш же сайт. Код свой.",
      "Страница статичная и читается без JavaScript.",
      "Движение — маленький слой, который есть только на широком экране с мышью. На телефоне страница стоит неподвижно.",
      "На телефонах настоящие экраны с примерными делами. Остальные картинки — схемы, и каждая это говорит.",
      "Тексты написаны вручную. Цифры только те, что мы проверили. Duet описан по странице продукта от 16.12.2026.",
    ],
    sign: "Fractera",
  },
  alt: { project: "Меню проектов в мини-приложении Telegram", core: "Панель узла в мини-приложении Telegram", hq: "Экран «Проекты» Личного Штаба в Telegram, данные примерные" },
  ui: { how: "Как это работает", gain: "Что вы получите", skip: "Перейти к содержанию", scroll: "Листайте" },
}
