// The words of «Разрешения по сайтам» (core step 1043, part W2; the agreed drawing sites-1, word for word). What the drawing has no state for is marked: the line of a site that is gone through by itself, the second switch turned on, the phrase of the barbershop.
import type { Page, Switch } from "@/lib/chrome/site.mjs"

export type SitesUi = {
  back: string; title: string; line: string; trial: string; names: Record<Page, string>
  /** who goes through the steps: the person, the agent, the agent that sends too */ by: { person: string; steps: string; send: string }
  own: string; none: { title: string; text: string }; never: { title: string; text: string }
  allowed: { title: string; text: string }; switches: Record<Switch, { title: string; off: string; on: string }>; locked: string
  say: { title: string; words: Record<Page, string> }; stays: string; again: string; silent: string
}

const ru: SitesUi = {
  back: "Назад", title: "Разрешения по сайтам", line: "Решаете вы, агент запоминает", trial: "Для пробы, стоят всегда", names: { restaurant: "Ресторан, тест", barbershop: "Парикмахерская, тест" },
  by: { person: "Каждый шаг выбираете вы", steps: "Агент проходит сам", send: "Агент проходит и отправляет сам" },
  own: "Ваши сайты", none: { title: "Пока пусто", text: "Перед первым заходом на новый сайт агент спросит вас. Ответ он запомнит, и отказ тоже" },
  never: { title: "Чего агент не делает никогда", text: "Не платит, не заводит аккаунты, не вводит пароли и коды. Страницы узла и claude.ai для него закрыты" },
  allowed: { title: "Разрешено", text: "Учебная страница. Никого не записывают, платить не нужно" },
  switches: {
    steps: { title: "Проходить шаги самому", off: "Сейчас каждый шаг приходит вам экраном, выбираете вы", on: "Сейчас агент идёт по вашим словам. Спросит, только если чего-то не хватает" },
    send: { title: "Отправлять без моего слова", off: "Сейчас он всё заполнит, покажет итог и подождёт вас", on: "Сейчас он отправит сам и скажет, что сделал" },
    projects: { title: "Проекты могут записывать здесь", off: "Сейчас только вы сами", on: "Сейчас задание может дать и проект" },
  }, locked: "Откроется, когда агент проходит шаги сам",
  say: { title: "Попробуйте сказать", words: { restaurant: "«Закажи столик в тестовом ресторане: снаружи, на двоих, в субботу в 11:30»", barbershop: "«Запиши меня в тестовую парикмахерскую: в субботу в 11:30»" } },
  stays: "Этот сайт стоит здесь всегда, удалить его нельзя.", again: "Ещё раз", silent: "Не дошёл до вашего Штаба. Проверьте интернет и нажмите «Ещё раз».",
}
const en: SitesUi = {
  back: "Back", title: "Permissions by site", line: "You decide, the agent remembers", trial: "For a try, always here", names: { restaurant: "Restaurant, test", barbershop: "Barbershop, test" },
  by: { person: "You choose every step", steps: "The agent goes by itself", send: "The agent goes and sends by itself" },
  own: "Your sites", none: { title: "Nothing yet", text: "Before the first visit to a new site the agent asks you. It remembers the answer, a refusal too" },
  never: { title: "What the agent never does", text: "It does not pay, open accounts or type passwords and codes. The pages of the node and claude.ai are closed to it" },
  allowed: { title: "Allowed", text: "A training page. Nobody is booked, there is nothing to pay" },
  switches: {
    steps: { title: "Go through the steps itself", off: "Now every step comes to you as a screen, you choose", on: "Now the agent goes by your words. It asks only when something is missing" },
    send: { title: "Send without my word", off: "Now it fills everything in, shows the summary and waits for you", on: "Now it sends by itself and says what it did" },
    projects: { title: "Projects may book here", off: "Now only you yourself", on: "Now a project may give the task too" },
  }, locked: "Opens when the agent goes through the steps itself",
  say: { title: "Try to say", words: { restaurant: "“Book a table at the test restaurant: outside, for two, on Saturday at 11:30”", barbershop: "“Book me at the test barbershop: on Saturday at 11:30”" } },
  stays: "This site is always here, it cannot be removed.", again: "Once more", silent: "I did not reach your HQ. Check the internet and press “Once more”.",
}
export const sitesUi = (lang: string): SitesUi => (lang === "ru" ? ru : en)
