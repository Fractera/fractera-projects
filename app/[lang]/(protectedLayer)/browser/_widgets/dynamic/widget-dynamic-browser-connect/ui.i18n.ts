// The words of the helper that connects the browser (core step 1012-2, the agreed screens 7–9; 1042, the drawings of the list and of the opened page). Two languages, as the Mini App's.
import type { ChatUi } from "@/_tools/chat/types/chat"
import type { DrawWords } from "../../../_libs/drawings"

type Step = { have: string; do: string; draw: string }
export type ConnectUi = {
  crumb: string; title: string; menu: string; home: string; steps: string[]; of: string
  hello: string; atComputer: string; yes: string; link: string; later: string; chose: string
  linkSent: string; linkFailed: string; check: string; noSee: string; photo: string; checking: string; thinking: string; sending: string
  step: Record<1 | 2 | 3 | 4, Step>; asAccount: string; empty: string; emptyNo: string; limit: string
  /** the list of the person's Chromes and what is said around it */
  list: string; saved: string; showAll: string; toList: string; bring: string; bringAs: string; nameAsk: string; nameAll: string; opening: string; openingOf: string
  done: { title: string; picture: string; stands: string; text: string; back: string; manage: string }
  stale: string; noAnswer: string; busy: string; onlyPhoto: string
  draw: DrawWords; chat: ChatUi
  field: { model: string; effort: string; effortShort: string; models: Record<string, string>; efforts: Record<string, string> }
}

const en: ConnectUi = {
  crumb: "Browser", title: "Connection", menu: "Menu", home: "Home", steps: ["Chrome", "Profile", "Extension", "Sign-in", "Consent"], of: "Step {n} of 5: {name}",
  hello: "Hello! I help only with connecting the browser. Matters and building live in other chats.", atComputer: "Are you at the computer now?", yes: "Yes, I am", link: "Send a link to the computer", later: "Later", chose: "You chose: {what}",
  linkSent: "Done. The bot has written to you: open that message in Telegram on the computer and press the button, we go on there.", linkFailed: "The message did not go. Try once more.",
  // @person — their own laptop: the Chrome they opened stands there
  check: "Done, check it", noSee: "I do not see it, I will send a photo", photo: "Take a photo of the screen and attach it below, with the plus. I will say where to press.", checking: "Checking the browser", thinking: "Looking", sending: "Sending",
  step: {
    1: { have: "", do: "Open Google Chrome on the computer.", draw: "Chrome in the row of apps" },
    2: { have: "Chrome is open.", do: "Open the profile you use every day: the round picture at the top right.", draw: "The round picture of the profile" },
    3: { have: "The profile is open.", do: "Press the puzzle at the top right and choose Claude. Not in the list? Add “Claude” from the Chrome Web Store.", draw: "The puzzle and Claude under it" },
    4: { have: "The extension works.", do: "Look who is signed in to it. It must be the same Claude account your node works with.", draw: "The account in the Claude extension" },
  },
  asAccount: "Look who is signed in to it. The node works as **{account}**, the same must stand here.",
  empty: "I do not see a single Chrome yet. Either the window of that profile is closed: open it and wait half a minute. Or its extension is signed in to another Claude account: **{account}** is needed.",
  emptyNo: "I do not see a single Chrome yet. Either the window of that profile is closed: open it and wait half a minute. Or its extension is signed in to another Claude account.",
  limit: "Claude's limit is used up, so I cannot look at it now. Go on by the buttons.",
  list: "Here are your Chromes. Where the dot is green, I can work right now. Which one shall I open?", saved: "Written down: {mail}. Which one shall I open?", showAll: "I do not know, show them to me", toList: "Done, show the list",
  // @person — their own Chrome on their own computer
  bring: "**{mail}** is not connected. Open the window of this profile on the computer and wait half a minute.", bringAs: "Its Claude extension must be signed in as **{account}**.",
  nameAsk: "I opened the page “Whose Chrome is this?” in this Chrome. Type the Google mail of its profile there and press “Save”. I will see it myself.",
  nameAll: "I opened the page “Whose Chrome is this?” in each of them. Look at the computer: where there is no mail yet, type it and press “Save”.",
  opening: "Opening the page in your Chrome, up to two minutes", openingOf: "Opening the page in your Chromes, {n} of {all}",
  done: { title: "The page is open", picture: "The page {site} in your Chrome", stands: "On the page: {what}", text: "I opened it just now. The tab is on your screen, you may close it.", back: "Back to the matter", manage: "Manage the browser" },
  stale: "Telegram's signature is out of date. Close the app and open it again.", noAnswer: "I could not answer now. Go on by the buttons or ask again.", busy: "I am still answering the last question.", onlyPhoto: "I can look only at a photo here.",
  draw: { tab: "New tab", extensions: "Extensions", profile: "Your profile", signIn: "Sign in", signedAs: "your Claude account", allow: "Allow", asks: "Claude asks to open a page" },
  chat: { emptyTitle: "", emptyNote: "", placeholder: "Answer by a button or write…", send: "Send", attach: "Photo of the screen", place: "Place", event: "Event", forwarded: "from", remove: "Remove" },
  field: { model: "Model", effort: "Effort", effortShort: "effort {e}", models: { opus: "the strongest, costs more", sonnet: "texts and talk", haiku: "simple things, fast and cheap" }, efforts: { low: "quick", medium: "as a rule", high: "thinks longer" } },
}

const ru: ConnectUi = {
  crumb: "Браузер", title: "Подключение", menu: "Меню", home: "Главная", steps: ["Chrome", "Профиль", "Расширение", "Вход", "Согласие"], of: "Шаг {n} из 5: {name}",
  hello: "Здравствуйте! Я помогаю только с подключением браузера. Дела и стройка живут в других чатах.", atComputer: "Вы сейчас за компьютером?", yes: "Да, я за ним", link: "Пришли ссылку на компьютер", later: "Позже", chose: "Вы выбрали: {what}",
  linkSent: "Готово. Бот написал вам: откройте это сообщение в Telegram на компьютере и нажмите кнопку, продолжим там.", linkFailed: "Сообщение не ушло. Попробуйте ещё раз.",
  // @person — their own laptop: the Chrome they opened stands there
  check: "Сделал, проверь", noSee: "Не вижу такого, пришлю фото", photo: "Сфотографируйте экран и прикрепите снимок внизу, через плюс. Скажу, куда нажать.", checking: "Проверяю браузер", thinking: "Смотрю", sending: "Отправляю",
  step: {
    1: { have: "", do: "Откройте Google Chrome на компьютере.", draw: "Chrome в ряду программ" },
    2: { have: "Chrome открыт.", do: "Откройте профиль, которым пользуетесь каждый день: круглая картинка справа вверху.", draw: "Круглая картинка профиля" },
    3: { have: "Профиль открыт.", do: "Нажмите на пазл справа вверху и выберите Claude. Нет в списке? Добавьте «Claude» из магазина Chrome.", draw: "Пазл и Claude под ним" },
    4: { have: "Расширение работает.", do: "Посмотрите, кто в нём вошёл. Нужен тот же аккаунт Claude, на котором работает ваш узел.", draw: "Аккаунт в расширении Claude" },
  },
  asAccount: "Посмотрите, кто в нём вошёл. Узел работает как **{account}**, здесь должен стоять он же.",
  empty: "Пока не вижу ни одного Chrome. Либо окно этого профиля закрыто: откройте его и подождите полминуты. Либо в его расширении другой аккаунт Claude: нужен **{account}**.",
  emptyNo: "Пока не вижу ни одного Chrome. Либо окно этого профиля закрыто: откройте его и подождите полминуты. Либо в его расширении другой аккаунт Claude.",
  limit: "Лимит Claude исчерпан, посмотреть сейчас не могу. Продолжайте кнопками.",
  list: "Вот ваши Chrome. Где зелёная точка, там я могу работать прямо сейчас. Какой открыть?", saved: "Записал: {mail}. Какой открыть?", showAll: "Не знаю, покажи мне их", toList: "Готово, покажи список",
  // @person — their own Chrome on their own computer
  bring: "**{mail}** не на связи. Откройте на компьютере окно этого профиля и подождите полминуты.", bringAs: "В его расширении Claude должен стоять **{account}**.",
  nameAsk: "Открыл в этом Chrome страницу «Чей это Chrome?». Напишите там почту Google этого профиля и нажмите «Сохранить». Я увижу сам.",
  nameAll: "Открыл страницу «Чей это Chrome?» в каждом. Посмотрите на компьютере: где почты ещё нет, напишите её и нажмите «Сохранить».",
  opening: "Открываю страницу в вашем Chrome, до двух минут", openingOf: "Открываю страницу в ваших Chrome, {n} из {all}",
  done: { title: "Страница открыта", picture: "Страница {site} в вашем Chrome", stands: "На странице: {what}", text: "Открыл только что. Вкладка у вас на экране, её можно закрыть.", back: "Вернуться к делу", manage: "Управление браузером" },
  stale: "Подпись Telegram устарела. Закройте приложение и откройте его снова.", noAnswer: "Сейчас не смог ответить. Продолжайте кнопками или спросите ещё раз.", busy: "Ещё отвечаю на прошлый вопрос.", onlyPhoto: "Здесь я смотрю только фото.",
  draw: { tab: "Новая вкладка", extensions: "Расширения", profile: "Ваш профиль", signIn: "Войти", signedAs: "ваш аккаунт Claude", allow: "Разрешить", asks: "Claude хочет открыть страницу" },
  chat: { emptyTitle: "", emptyNote: "", placeholder: "Ответь кнопкой или напиши словами…", send: "Отправить", attach: "Фото экрана", place: "Место", event: "Событие", forwarded: "от", remove: "Убрать" },
  field: { model: "Модель", effort: "Усилие", effortShort: "усилие {e}", models: { opus: "сильнее всех, дороже", sonnet: "тексты и разговор", haiku: "простое, быстро и дёшево" }, efforts: { low: "быстро", medium: "обычно", high: "думает дольше" } },
}

export const connectUi = (lang: string): ConnectUi => (lang === "ru" ? ru : en)
