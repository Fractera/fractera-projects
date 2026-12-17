// The words of the Geochron landing, part 1 (Roma, Telegram 2219–2246). Russian only for now: a language without its own set answers in Russian.
export type GeochronWords = {
  brand: string
  pill: string
  title: string
  lead1: string
  lead2: string
  primary: string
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
  title: "Время, места и люди в одном плане",
  lead1: "Видите точку? Это событие в одном из ваших дел. Геохрон видит все события этого года.",
  lead2: "Он сгруппировал дела, связал кратчайшим путём, согласовал с вами окно. Иногда хватит сообщения в чат: что сделать сейчас или что уже сделано.",
  primary: "Что за точкой",
  source: "Открыть Геохрон на GitHub",
  exampleLabel: "Например,",
  example: "шарик «Визитки» в 12:10. За ним Геохрон сложил типографию, банк и магазин в одну поездку: 60 минут вместо 110, а в дороге включится ваш подкаст.",
  honest: "Мы стремимся к тому, чтобы вам не пришлось вникать, как работает Геохрон. Если вы захотите его открыть, мы будем считать это багом и обязательно его исправим, потому что наша цель в том, чтобы всё само волшебным образом работало идеально и незаметно.",
  peek: "Но всё же можете взглянуть одним глазком. Там вау-машина!",
  open: "Взглянуть одним глазком",
  close: "Спрятать обратно",
  area: "Здесь будет вау-машина",
}

export const REPO = "https://github.com/Fractera/fractera-geochron"

export function geochronWords(_lang: string): GeochronWords {
  return ru
}
