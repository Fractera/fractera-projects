// The words of the connection of the mail in seven steps (core step 1015; Roma, 2026-12-26, Telegram 4888, 4896, 4907: why, the two ways, the window with the agent, the key, the rules; core step 1033, 2026-12-28: before the rules —
// the folders and the rules the person has in Gmail already, after them — what came of it, the drawings 83–86 and 94).
import type { Plural } from "@/lib/words"

export type ConnectWords = {
  title: string; step: string; withAgent: string; alone: string; next: string
  why: { title: string; points: { sign: string; text: string }[]; address: string; hint: string; only: string; agree: string; more: string; bad: string }
  way: { title: string; text: string; agent: string; first: string; agentText: string; self: string; selfText: string; what: string; how: string }
  agent: {
    title: string; checkTitle: string; checkText: string; nameless: string; account: string; who: string; you: string
    does: { me: boolean; text: string }[]; start: string; again: string; self: string; signed: string; copied: string; settings: string
    now: Record<"opening" | "sign_in" | "create" | "not_offered" | "trouble" | "not_ready", { title: string; text: string }>
  }
  self: { title: string; steps: string[]; no: string; noText: string; open: string; next: string }
  /** the steps after the key; `on` — «Далее» */
  on: string
  folders: { title: string; take: string; text: string; found: Plural; note: string; none: { title: string; text: string }; bringing: string }
  /** `alone` — the same words when no folder was brought: nothing is said of folders that are not there */
  filters: { title: string; take: string; text: string; skip: string; alone: { text: string; skip: string }; how: string; steps: string[]; load: string; loadText: string; need: string; reading: string; read: Plural; drop: string; bring: Plural; nothing: string; more: string; bringing: string; big: string }
  done: { line: string; title: string; reads: string; folders: string; rules: string; brought: string; broughtRules: string; lock: string; lockOn: string; lockOff: string; next: string; sort: string; sortText: string; best: string; go: string; soon: string; later: string }
}

const en: ConnectWords = {
  title: "Connecting the mail", step: "Step {n} of 7", withAgent: "with the agent", alone: "by yourself", next: "Next",
  why: {
    title: "Why connect the mail", points: [{ sign: "🔴", text: "I tell you at once when a letter is urgent" }, { sign: "✍️", text: "I prepare an answer and send it only after your “yes”" }, { sign: "🔎", text: "I find the answer in your letters: “Who wrote about the contract?”" }, { sign: "☀️", text: "One digest in the morning instead of twenty letters" }],
    address: "Your Gmail address", hint: "name@gmail.com", only: "Only Gmail can be connected for now. Another mail will not fit.", agree: "I agree that Claude reads my letters", more: "What exactly it will see", bad: "This does not look like an address.",
  },
  way: {
    title: "How do we get the key to the mail?", text: "Google gives programs a spare key. Your main password stays with you.", agent: "With the agent, in the browser", first: "If it is your first time", agentText: "The agent opens the right page and tells you where to press. You need a laptop with Chrome.",
    self: "By yourself, by the instruction", selfText: "Faster if you have made such keys before. Can be done from the phone.", what: "What Google's app password is", how: "How to connect the browser",
  },
  agent: {
    title: "We make the key together", checkTitle: "Check which browser is open", checkText: "On the laptop it must be this very one:", nameless: "the Chrome you connected", account: "Claude account {account}", who: "Who does what", you: "You",
    does: [{ me: true, text: "opens the right page of Google" }, { me: false, text: "sign in, if Google asks" }, { me: true, text: "types the name and looks away" }, { me: false, text: "press “Create” and copy the key" }],
    start: "Begin", again: "Try again", self: "Do it myself", signed: "I have signed in", copied: "I have the key", settings: "Browser settings",
    now: {
      opening: { title: "Opening Google's page", text: "It takes about half a minute. Look at the laptop." }, sign_in: { title: "Google asks you to sign in", text: "Sign in on the laptop, then come back here." }, create: { title: "Your turn: press “Create”", text: "The name is typed, I have looked away. Copy the 16 letters Google shows: it shows them once." },
      not_offered: { title: "Google does not offer a key here", text: "2-Step Verification is off, or this is a work account where such keys are closed." }, trouble: { title: "The page did not open", text: "Nothing was changed in your account. You can try again or do it yourself." }, not_ready: { title: "The browser is not ready", text: "Turn it on in the settings, or make the key yourself." },
    },
  },
  self: { title: "Make the key", steps: ["Open Google's page and sign in", "Type a name, for example “Personal HQ”", "Press “Create” and copy the key", "Come back here"], no: "Google does not let you?", noText: "Turn on 2-Step Verification in your account: without it Google gives no keys. A work account may have none at all.", open: "Open Google's page", next: "I have the key" },
  on: "Next",
  folders: { title: "Your folders of Gmail", take: "Bring my folders", text: "I take them as they are, with the letters. Nothing changes in Gmail itself.", found: { one: "Found {n} folder", other: "Found {n} folders" }, note: "On the right is the day of the last letter. Untick a folder you do not need any more.", none: { title: "You have no folders of your own in Gmail", text: "There is nothing to bring, go on." }, bringing: "Bringing the folders" },
  filters: {
    title: "Your rules of Gmail", take: "Bring the rules too", text: "The rules by which Gmail puts letters into these folders.", skip: "You can skip this. The folders are here already, and you can add rules for them in words or by voice.", alone: { text: "The rules by which Gmail puts letters into folders.", skip: "You can skip this. You can add rules in words or by voice." },
    how: "How to get the file", steps: ["Open Gmail on a computer", "Press the gear, then “See all settings”", "Open “Filters and Blocked Addresses”", "Tick the rules and press “Export” below"], load: "Upload the file", loadText: "Is the file on the computer? Send it to the chat with the agent, it will appear here.", need: "Upload the file or turn the switch off",
    reading: "Reading the file", read: { one: "Read {n} rule", other: "Read {n} rules" }, drop: "Remove", bring: { one: "I will bring {n} rule", other: "I will bring {n} rules" }, nothing: "There is nothing to bring", more: "Show {n} more", bringing: "Bringing the rules", big: "The file is larger than 2 MB. I need mailFilters.xml from Gmail.",
  },
  done: { line: "Done", title: "The mail is connected", reads: "I read all the mail and delete nothing", folders: "Folders", rules: "Rules", brought: "Brought {n}", broughtRules: "Brought {n}, change them in words or by voice", lock: "Letters with passwords", lockOn: "I keep them out of the Personal HQ", lockOff: "I let them into the Personal HQ", next: "The next stage", sort: "Sort the last 200 letters", sortText: "I will see how many letters fall into your folders and offer new groups for the others. Ten at most.", best: "Recommended", go: "Sort 200 letters", soon: "soon", later: "Later" },
}
const ru: ConnectWords = {
  title: "Подключение почты", step: "Шаг {n} из 7", withAgent: "с агентом", alone: "сам", next: "Дальше",
  why: {
    title: "Зачем подключать почту", points: [{ sign: "🔴", text: "Скажу сразу, если письмо срочное" }, { sign: "✍️", text: "Подготовлю ответ и отправлю только после вашего «да»" }, { sign: "🔎", text: "Найду ответ в письмах: «Кто писал про договор?»" }, { sign: "☀️", text: "Утром пришлю одну сводку вместо двадцати писем" }],
    address: "Ваш адрес Gmail", hint: "имя@gmail.com", only: "Пока подключается только Gmail. Другая почта не подойдёт.", agree: "Разрешаю Claude читать мои письма", more: "Что именно он увидит", bad: "Это не похоже на адрес.",
  },
  way: {
    title: "Как получим ключ от почты?", text: "Google выдаёт для программ запасной ключ. Ваш главный пароль останется у вас.", agent: "С агентом, в браузере", first: "Если делаете впервые", agentText: "Агент откроет нужные страницы и подскажет, где нажать. Нужен ноутбук с Chrome.",
    self: "Сам, по инструкции", selfText: "Быстрее, если вы уже создавали такие ключи. Можно с телефона.", what: "Что такое пароль приложения Google", how: "Как подключить через браузер",
  },
  agent: {
    title: "Создаём ключ вместе", checkTitle: "Проверьте, какой браузер открыт", checkText: "На экране ноутбука должен быть именно этот:", nameless: "тот Chrome, который вы подключили", account: "аккаунт Claude {account}", who: "Кто что делает", you: "Вы",
    does: [{ me: true, text: "откроет нужную страницу Google" }, { me: false, text: "войдёте, если Google попросит" }, { me: true, text: "впишет название и отвернётся" }, { me: false, text: "нажмёте «Создать» и скопируете ключ" }],
    start: "Начать", again: "Попробовать ещё раз", self: "Сделаю сам", signed: "Вход выполнен", copied: "Ключ у меня", settings: "Настройки браузера",
    now: {
      opening: { title: "Открываю страницу Google", text: "Это около полуминуты. Посмотрите на ноутбук." }, sign_in: { title: "Google просит войти", text: "Войдите на ноутбуке и вернитесь сюда." }, create: { title: "Ваш ход: нажмите «Создать»", text: "Название вписано, я отвернулся. Скопируйте 16 букв: Google покажет их один раз." },
      not_offered: { title: "Google не даёт здесь ключ", text: "Выключена двухэтапная проверка, или это рабочая почта, где такие ключи закрыты." }, trouble: { title: "Страница не открылась", text: "В вашем аккаунте ничего не изменилось. Попробуйте ещё раз или сделайте сами." }, not_ready: { title: "Браузер не готов", text: "Включите его в настройках или создайте ключ сами." },
    },
  },
  self: { title: "Создайте ключ", steps: ["Откройте страницу Google и войдите", "Впишите название, например «Личный Штаб»", "Нажмите «Создать» и скопируйте ключ", "Вернитесь сюда"], no: "Google не даёт создать?", noText: "Включите в аккаунте двухэтапную проверку: без неё Google ключей не выдаёт. У рабочей почты их может не быть совсем.", open: "Открыть страницу Google", next: "Ключ у меня" },
  on: "Далее",
  folders: { title: "Ваши папки из Gmail", take: "Перенести мои папки", text: "Возьму их как есть, с письмами. В самом Gmail ничего не изменится.", found: { one: "Нашёл {n} папку", few: "Нашёл {n} папки", many: "Нашёл {n} папок", other: "Нашёл {n} папки" }, note: "Справа день последнего письма. Снимите галочку, если папка больше не нужна.", none: { title: "Своих папок в Gmail нет", text: "Переносить нечего, идите дальше." }, bringing: "Переношу папки" },
  filters: {
    title: "Ваши правила из Gmail", take: "Перенести и правила", text: "Правила, по которым Gmail раскладывает письма по этим папкам.", skip: "Можно пропустить. Папки уже перенесены, а правила для них вы добавите словами или голосом.", alone: { text: "Правила, по которым Gmail раскладывает письма по папкам.", skip: "Можно пропустить. Правила вы добавите словами или голосом." },
    how: "Как получить файл", steps: ["Откройте Gmail на компьютере", "Нажмите шестерёнку, затем «Все настройки»", "Откройте «Фильтры и заблокированные адреса»", "Отметьте правила галочками и нажмите внизу «Экспорт»"], load: "Загрузить файл", loadText: "Файл на компьютере? Пришлите его в чат с агентом, он появится здесь.", need: "Загрузите файл или выключите переключатель",
    reading: "Читаю файл", read: { one: "Прочитал {n} правило", few: "Прочитал {n} правила", many: "Прочитал {n} правил", other: "Прочитал {n} правила" }, drop: "Убрать", bring: { one: "Перенесу {n} правило", few: "Перенесу {n} правила", many: "Перенесу {n} правил", other: "Перенесу {n} правила" }, nothing: "Переносить нечего", more: "Показать ещё {n}", bringing: "Переношу правила", big: "Файл больше 2 МБ. Нужен mailFilters.xml из Gmail.",
  },
  done: { line: "Готово", title: "Почта подключена", reads: "Читаю всю почту, ничего не удаляю", folders: "Папки", rules: "Правила", brought: "Перенёс {n}", broughtRules: "Перенёс {n}, меняйте их словами или голосом", lock: "Письма с паролями", lockOn: "Не пускаю их в Личный Штаб", lockOff: "Пропускаю их в Личный Штаб", next: "Следующий этап", sort: "Разложить 200 последних писем", sortText: "Посмотрю, сколько писем попадёт в ваши папки, и предложу новые группы для остальных. Не больше десяти.", best: "Рекомендуется", go: "Разложить 200 писем", soon: "скоро", later: "Позже" },
}
export const connectWords = (lang: string): ConnectWords => (lang === "ru" ? ru : en)
