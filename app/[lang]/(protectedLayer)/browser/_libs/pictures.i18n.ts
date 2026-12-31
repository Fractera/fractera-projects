// The words inside the pictures of the connection (core step 1042, plan 12). Chrome speaks to each person in the language of their window, so both dictionaries carry its own names of the keys; what the extension says only in English stays English in the drawing (`pictures.ts`).
export type PictureWords = {
  newTab: string; address: string; typeAddress: string; other: string; mine: string; vera: string; studio: string; veraMail: string; otherMail: string; yourMail: string
  sync: string; turnOn: string; otherProfiles: string; addProfile: string; guest: string
  createProfile: string; createText: string; signIn: string; dontSignIn: string; signInChrome: string; useGoogle: string; emailOrPhone: string; forgot: string; createAccount: string; next: string
  signIsIt: string; signIsNot: string; customizeChrome: string; downloads: string; bookmarks: string; tabGroups: string; extensions: string; manageExtensions: string; visitStore: string; zoom: string; print: string
  addNote: string | null; notThis: string; addClaude: string; rights: string[]; cancel: string; addExtension: string; otherMailAsk: string; otherMailDo: string; warnings: string[]; inEnglish: string | null; ownTabs: string; notNeeded: string; hi: string
  /** the title of our page with the house, the very word of its tab (`(guestLayer)/chrome-page`) */
  clickHere: string; yourComputer: string
  request: string; salon: string; booking: string; friday: string; cut: string; submit: string; leads: string; filled: string; send: string; fix: string; freed: string; yesPlease: string; byItself: string
}

const en: PictureWords = {
  newTab: "New tab", address: "Address", typeAddress: "Type an address", other: "Oliver", mine: "Maria", vera: "Vera", studio: "Studio", veraMail: "vera@gmail.com", otherMail: "oliver@gmail.com", yourMail: "the mail of your subscription",
  sync: "To get back to the sites you visited, turn on the sync of history and tabs with the account", turnOn: "Turn on", otherProfiles: "Other Chrome profiles", addProfile: "Add Chrome profile", guest: "Open Guest profile",
  createProfile: "Create a Chrome profile", createText: "Sign in to get your passwords, bookmarks and more on all your devices.", signIn: "Sign in", dontSignIn: "Don’t sign in", signInChrome: "Sign in to Chrome", useGoogle: "Use your Google Account", emailOrPhone: "Email or phone", forgot: "Forgot email?", createAccount: "Create account", next: "Next",
  signIsIt: "This is Claude’s sign. Press it.", signIsNot: "No sign? Press here and look for Claude in the list.", customizeChrome: "Customize and control Google Chrome", downloads: "Downloads", bookmarks: "Bookmarks and lists", tabGroups: "Tab groups", extensions: "Extensions", manageExtensions: "Manage extensions", visitStore: "Visit Chrome Web Store", zoom: "Zoom", print: "Print…",
  addNote: null, notThis: "another author, it will not do", addClaude: "Add “Claude”?", rights: ["It can:", "Access the page debugger backend", "Read and change all your data on all websites", "Display notifications", "Manage your downloads", "Communicate with cooperating native applications"], cancel: "Cancel", addExtension: "Add extension", otherMailAsk: "Another mail?", otherMailDo: "Press Switch account and sign in with yours.",
  warnings: ["Claude acts in the browser in your name, and you answer for what it does.", "It can take pictures of the screen. Do not open health and dating sites while it works.", "Sites and letters may carry hidden orders that try to trick an AI."], inEnglish: null, ownTabs: "Claude sees the tabs of its own group", notNeeded: "Ready-made commands, not needed now", hi: "hi",
  clickHere: "Click here", yourComputer: "This is your computer", // @person — their own computer with their own Chrome
  request: "Book me a haircut on Friday at three", salon: "Hairdresser", booking: "Book a haircut", friday: "Friday, 15:00", cut: "Cut and styling", submit: "Send", leads: "Soon: the agent will move the pointer and fill in the fields by itself", filled: "The form is filled in. Shall I send it?", send: "Send it · soon", fix: "Correct it · soon",
  freed: "A place is free tomorrow at 15:00. Shall we book you?", yesPlease: "Yes, please do", byItself: "Soon: the agent will answer by itself if you are free at 15:00",
}

const ru: PictureWords = {
  newTab: "Новая вкладка", address: "Адрес", typeAddress: "Введите адрес", other: "Олег", mine: "Мария", vera: "Вера", studio: "Студия", veraMail: "vera@gmail.com", otherMail: "oleg@gmail.com", yourMail: "почта вашей подписки",
  sync: "Чтобы быстро возвращаться к просмотренным сайтам, включите синхронизацию истории и вкладок с аккаунтом", turnOn: "Включить", otherProfiles: "Другие профили Chrome", addProfile: "Добавить профиль Chrome", guest: "Открыть гостевой профиль",
  createProfile: "Создайте профиль Chrome", createText: "Войдите, чтобы получить доступ к паролям, закладкам и многому другому на всех своих устройствах.", signIn: "Войти", dontSignIn: "Не входить", signInChrome: "Вход в Chrome", useGoogle: "Используйте аккаунт Google", emailOrPhone: "Телефон или электронный адрес", forgot: "Забыли адрес электронной почты?", createAccount: "Создать аккаунт", next: "Далее",
  signIsIt: "Это значок Claude. Нажмите на него.", signIsNot: "Значка нет? Нажмите сюда и поищите Claude в списке.", customizeChrome: "Настройка и управление Google Chrome", downloads: "Загрузки", bookmarks: "Закладки и списки", tabGroups: "Группы вкладок", extensions: "Расширения", manageExtensions: "Управление расширениями", visitStore: "Перейти в интернет-магазин Chrome", zoom: "Масштаб", print: "Печать…",
  addNote: "По-русски на кнопке написано «Установить».", notThis: "другой автор, не подойдёт", addClaude: "Установить \"Claude\"?", rights: ["Разрешения:", "Доступ к работе отладчика страниц", "Просмотр и изменение ваших данных на всех сайтах", "Показ уведомлений", "Управление скачанными файлами", "Установка соединения со смежными нативными приложениями"], cancel: "Отмена", addExtension: "Установить расширение", otherMailAsk: "Почта другая?", otherMailDo: "Нажмите Switch account и войдите под своей.",
  warnings: ["Claude действует в браузере от вашего имени, за эти действия отвечаете вы.", "Он может делать снимки экрана. Не открывайте при нём сайты о здоровье и знакомствах.", "На сайтах и в письмах бывают спрятанные команды, которые пытаются обмануть ИИ."], inEnglish: "На экране это написано по-английски", ownTabs: "Claude видит вкладки своей группы", notNeeded: "Готовые команды, сейчас они не нужны", hi: "привет",
  clickHere: "Нажмите сюда", yourComputer: "Это ваш компьютер", // @person — their own computer with their own Chrome
  request: "Запиши меня на стрижку в пятницу, на три часа", salon: "Парикмахерская", booking: "Запись на стрижку", friday: "Пятница, 15:00", cut: "Стрижка и укладка", submit: "Отправить", leads: "Скоро: агент сам поведёт курсор и заполнит поля", filled: "Форма заполнена. Отправляю?", send: "Отправляй · скоро", fix: "Исправить · скоро",
  freed: "Освободилось завтра в 15:00. Записать вас?", yesPlease: "Да, запишите, пожалуйста", byItself: "Скоро: агент ответит сам, если в 15:00 вы свободны",
}

export const pictureWords = (lang: string): PictureWords => (lang === "ru" ? ru : en)
