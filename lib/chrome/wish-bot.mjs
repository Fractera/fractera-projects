// A WISH THAT COMES FROM THE CHAT OF THE BOT, from the person or from a project (core step 1043, part W2; the command `npm run browser -- wish`, the door `browser/api/wish`). Every end of it is ONE message of the bot with ONE key.
//   hearWish — the three switches: «Проходить шаги самому» on — the road begins by itself, with no press; off — the key opens the show, what was said stands marked there · standsMessage — a show that began in the chat needs the person, or is over, and nobody looks
// 🔒 A wish of a project with its switch off is refused here, before anything but that switch is asked of the engine: the engine cannot tell who made a wish. A switch that could not be read is off.
// 🔒 A show that waits is never pushed out by a new wish: the person is told where it waits, and «Не отправлять» stands there.
import { beginShow } from './show.mjs'
import { refusedWords } from './show-words.mjs'
import { sayWords } from './question.mjs'
import { SITE_NAMES } from './site.mjs'
import { seeSites } from './sites.mjs'
import { isLive, showOf } from './store.mjs'
import { keepWish, soundWish } from './wish.mjs'

/** @typedef {{ text: string, buttons: { label: string, href: string }[] }} Message */
const SAID = {
  ru: {
    goes: ['{site}: иду туда и делаю, как вы сказали. Если чего-то не хватит, спрошу.', 'Смотреть'], button: ['{site}: каждый шаг там выбираете вы. Сказанное уже отмечу, останется подтвердить.', 'Открыть сайт'],
    waits: ['Новую просьбу пока не начал: {site} ждёт вашего ответа. Ответьте там или нажмите «Не отправлять».', 'Открыть'], off: ['Браузер выключен, на сайт не пошёл. Включите его и скажите ещё раз.', 'Открыть настройки'],
    project: ['{site}: проект «{matter}» просил записать вас, я отказал. Проектам здесь пока нельзя записывать.', 'Разрешения'], unread: ['{site}: проект «{matter}» просил записать вас, я отказал: не смог узнать, разрешили ли вы это проектам.', 'Разрешения'],
    asks: ['{site}: нужен ваш ответ. {what}', 'Ответить'], send: ['{site}: всё заполнил. Посмотрите и решите, отправлять ли.', 'Посмотреть'], told: ['{site}, ответ сайта: {what}', 'Что я сделал'], unknown: ['{site}: не знаю, что ответил сайт. Посмотрите во вкладку и в почту.', 'Что я сделал'], refused: ['{site}. {what}', 'Открыть'],
  },
  en: {
    goes: ['{site}: I am going there and do as you said. If something is missing, I will ask.', 'Watch'], button: ['{site}: you choose every step there. What you said I will mark, you only confirm it.', 'Open the site'],
    waits: ['I have not begun the new wish yet: {site} waits for your answer. Answer there or press “Do not send”.', 'Open'], off: ['The browser is off, I did not go to the site. Turn it on and say it again.', 'Open the settings'],
    project: ['{site}: the project “{matter}” asked to book you, I refused. Projects may not book here yet.', 'Permissions'], unread: ['{site}: the project “{matter}” asked to book you, I refused: I could not read whether you allowed it to projects.', 'Permissions'],
    asks: ['{site}: your answer is needed. {what}', 'Answer'], send: ['{site}: everything is filled in. Look and decide whether to send it.', 'Look'], told: ['{site}, the site answered: {what}', 'What I did'], unknown: ['{site}: I do not know what the site answered. Look at the tab and into your mail.', 'What I did'], refused: ['{site}. {what}', 'Open'],
  },
}
/** @param {keyof typeof SAID['ru']} kind @param {string} lang @param {string} href @param {{ page: import('./site.mjs').Page, matter?: string | null, what?: string }} of @returns {Message} */
function message(kind, lang, href, { page, matter = '', what = '' }) {
  const l = lang === 'ru' ? 'ru' : 'en', [text, label] = SAID[l][kind], put = /** @type {Record<string, string>} */ ({ site: SITE_NAMES[l][page], matter: matter ?? '', what })
  return { text: text.replace(/\{(\w+)\}/g, (_, k) => put[k]).trim(), buttons: [{ label, href: `/${l}/browser${href}` }] }
}

/** @param {import('./show.mjs').Io} io @param {{ form: unknown, words: string, today: string | null, chat: string, matter?: string | null, lang: string, tongue: string }} wish `matter` — the name of the project's matter; without it the person asks
 *  @returns {Promise<{ kind: 'goes' | 'button' | 'waits' | 'off' | 'project' | 'unread', message: Message } | null>} null — no wish about one of our sites */
export async function hearWish(io, { form, words, today, chat, matter = null, lang, tongue }) {
  const said = soundWish(form, words, today)
  if (!said) return null
  const { page } = said, end = (/** @type {any} */ kind, /** @type {string} */ href, of = page) => ({ kind, message: message(kind, lang, href, { page: of, matter }) })
  if (await io.off()) return end('off', '')
  const { sites } = await seeSites(io), may = sites?.[page]
  if (matter !== null && !may?.projects) return end(sites ? 'project' : 'unread', `/sites/${page}`)
  const was = await showOf(io.sql), wish = await keepWish(io.sql, said, { by: matter === null ? 'person' : 'project', matter, chat })
  if (was && isLive(was, Date.now())) return end('waits', `/connect?wish=${wish.id}`, was.page)
  if (!may?.steps || !said.pairs.length) return end('button', `/connect?wish=${wish.id}`)
  await beginShow(io, { id: wish.id, page, tongue, initData: null, wish, auto: true, chat })
  return end('goes', '/connect')
}

/** @param {import('./store.mjs').Show} s @param {string} lang @param {string} today @returns {Message | null} null — the person ended it themselves */
export function standsMessage(s, lang, today) {
  const tell = (/** @type {any} */ kind, what = '') => message(kind, lang, '/connect', { page: s.page, what })
  if (s.phase === 'asks' && s.ask) { const what = sayWords(s.ask.question, s.tongue, today); return s.ask.go && !s.ask.options.length && !s.ask.field ? tell('send') : tell('asks', what) }
  if (s.phase === 'refused') { const w = refusedWords(s.word ?? 'broken', lang, s.after ?? null, s.pressed === true); return tell('refused', `${w.title}. ${w.text}`) }
  return s.outcome === 'told' && s.said ? tell('told', sayWords(s.said, s.tongue, today)) : s.outcome === 'unknown' ? tell('unknown') : null
}
