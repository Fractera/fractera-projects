// The words of screen one (the README hero of Fractera/fractera-geochron, first-screen.md) and of the interlude (Roma's text).
// The words of screen two live in ONE file: day-ru.json. Russian only for now: a language without its own set answers in Russian.
export type GeochronWords = {
  brand: string
  pill: string
  title: string
  lead1: string
  lead2: string
  primary: string
  why: string
  source: string
  exampleLabel: string
  example: string
  honest: string
  peek: string
  open: string
  close: string
  area: string
}

const ru: GeochronWords = {
  brand: "Геохрон · Fractera",
  pill: "Открытый исходный код",
  title: "Время, места и люди в\u00a0одном плане",
  lead1: "Календарь, который знает, что вы не умеете телепортироваться",
  lead2: "Он считает дорогу и окна мастеров, а по теории Уикенса видит, что можно делать одновременно. Считает код, ИИ только переводит слова в план.",
  primary: "Как это устроено",
  why: "Почему считает код",
  source: "Открыть Геохрон на GitHub",
  exampleLabel: "Например,",
  example: "слесарь у вас дома до 16:00, а кино в 16:00 на другом конце города. Календарь конфликта не видит. Геохрон видит 55 минут дороги и заранее предлагает сеанс, на который вы успеете, или мастера на утро.",
  honest: "Мы стремимся к тому, чтобы вам не пришлось вникать, как работает Геохрон. Если вы захотите его открыть, мы будем считать это багом и обязательно его исправим, потому что наша цель в том, чтобы всё само волшебным образом работало идеально и незаметно.",
  peek: "Но всё же можете взглянуть одним глазком. Там вау-машина!",
  // the button of the interlude waits (Roma 2360): it will open the big Geochron display; not shown until there is one
  open: "Взглянуть одним глазком",
  close: "Спрятать обратно",
  area: "Один день Клэр: вау-машина Геохрона",
}

export const REPO = "https://github.com/Fractera/fractera-geochron"
// Until the page has its own section on the method, «Почему считает код» opens the README of the repository.
export const WHY = `${REPO}#readme`

export function geochronWords(_lang: string): GeochronWords {
  return ru
}
