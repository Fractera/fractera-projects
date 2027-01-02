// The words of the choice of a computer (core step 1043, part V; the agreed drawings signs-1, signs-2, signs-3). The server picks the language and hands them in; «Управлять этим компьютером» and «Нажмите сюда» are the very words of the page with the house (`(guestLayer)/chrome-page`).
import type { PickWords } from "./computer-pick"

const en: PickWords = {
  all: { title: { one: "I see {n} computer of yours", other: "I see {n} computers of yours" }, text: "I will open the house on each of them in turn and write down which computer it is. Press the button on the one you sit at.", quiet: "About 20 seconds for each.", key: "Open on all of them" },
  list: { title: "On which computer shall I open the window?", other: "Let us try another computer", head: "Choose a computer", key: "Open on the chosen one" },
  opening: { title: "I am opening the house", quiet: "It usually takes about 20 seconds." },
  walk: { title: "I am opening the house: {i} of {n}", text: "Press the button on the one you sit at.", chosen: "You chose: {what}", left: "Still to write down: {n}." },
  wait: { title: "Press the button on the computer", text: "The tab “Click here” is open there already. If there are several such tabs, you need the one with the black button.", cannot: "I do not see the house" },
  hint: { title: "The tab has opened beside", behind: "The tab is open, but it did not come forward", text: "It is the last one, on the right. Press it and you will see the house.", seen: "Now I see it", none: "There is no such tab", alt: "The strip of tabs, the last tab “Click here” with an orange house is circled", others: "New tab" },
  page: { tab: "Click here", title: "This is your computer", key: "Control this computer", alt: "The tab with the orange house and the button “Control this computer”", picture: "This is a picture. Press it on the computer." }, // @person — their own computer
  late: "The button waits for ten minutes, and they are over. Open the house once more.", missed: "I could not open it on all of them. Not opened: {n}.", gone: "The opening was broken off halfway. Press once more.", lost: "No answer. Try again.", again: "Try again",
}
const ru: PickWords = {
  all: { title: { one: "Вижу {n} ваш компьютер", few: "Вижу {n} ваших компьютера", many: "Вижу {n} ваших компьютеров", other: "Вижу {n} ваших компьютера" }, text: "Открою домик на каждом по очереди и запишу, что это за компьютер. Нажмите кнопку на том, за которым сидите.", quiet: "Около 20 секунд на каждый.", key: "Открыть на всех" }, // @person — their own computers
  list: { title: "На каком компьютере открыть окно?", other: "Попробуем другой компьютер", head: "Выберите компьютер", key: "Открыть на выбранном" },
  opening: { title: "Открываю домик", quiet: "Обычно это около 20 секунд." },
  walk: { title: "Открываю домик: {i} из {n}", text: "Нажмите кнопку на том, за которым сидите.", chosen: "Вы выбрали: {what}", left: "Осталось записать: {n}." },
  wait: { title: "Нажмите кнопку на компьютере", text: "Вкладка «Нажмите сюда» уже открыта. Если таких вкладок несколько, нужна та, где есть чёрная кнопка.", cannot: "Не вижу домик" },
  hint: { title: "Вкладка открылась рядом", behind: "Вкладка открыта, но не вышла вперёд", text: "Она справа, последняя. Нажмите на неё, и увидите домик.", seen: "Теперь вижу", none: "Такой вкладки нет", alt: "Полоса вкладок, обведена последняя вкладка «Нажмите сюда» с оранжевым домиком", others: "Новая вкладка" },
  page: { tab: "Нажмите сюда", title: "Это ваш компьютер", key: "Управлять этим компьютером", alt: "Вкладка с оранжевым домиком и кнопкой «Управлять этим компьютером»", picture: "Это картинка. Нажимать надо на компьютере." }, // @person — their own computer
  late: "Кнопка ждёт десять минут, они прошли. Откройте домик ещё раз.", missed: "Открыть получилось не на всех. Не открылось: {n}.", gone: "Открытие прервалось на полпути. Нажмите ещё раз.", lost: "Ответа нет. Попробуйте ещё раз.", again: "Попробовать ещё раз",
}
export const computerPickWords = (lang: string): PickWords => (lang === "ru" ? ru : en)
