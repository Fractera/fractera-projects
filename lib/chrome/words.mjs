// WHAT THE PERSON READS WHEN A CHROME IS NOT REACHED, one line for every word of refusal (core step 1042, part 2, plan 11, part A). Pure,
// two languages, as the Mini App's; and the words of a check (1043). A line says whose care it is and what to do; the steady words are the contract's (`1042/contract.md`), the rest are this element's own.

import { dayAndHour } from '../browser/ago.mjs'

/** The words `why` of a refusal of `chrome/list` and `chrome/open` begins with. */
export const STEADY = [
  'not_signed_in', 'no_claude', 'plan_limit', 'app_foreign',
  'press_none', 'press_bad', 'press_late', 'press_used', 'press_foreign', 'chrome_gone', 'site_leave',
  'address_closed', 'page_failed', 'chair_taken', 'claude_silent', 'asker_unknown', 'cut_short',
]
/** …and those of `chrome/show` alone (1043); what is said of a show that was refused — `show-words.mjs`. */
export const SHOW_STEADY = ['show_gone', 'show_used', 'show_foreign', 'move_old', 'page_changed', 'mail_none', 'press_needed']
/** …and that of `chrome/sites` (part W2): what is said of it — `sites.mjs`. */
export const SITES_STEADY = ['steps_first']
/** This element's own: none — nobody on the node gives `chrome-open`; silent — it does not answer; broken — two programs did not understand each other; no_address — this node has no
 *  public address, so our page cannot be opened there; switched_off — «Мой браузер» is off, and nobody was asked; stale, not_owner, no_press — why the core did not sign the press. */
export const OWN = ['none', 'silent', 'broken', 'no_address', 'switched_off', 'stale', 'not_owner', 'no_press']
export const REFUSALS = [...STEADY, ...OWN]

const LINES = {
  ru: {
    not_signed_in: 'На узле никто не вошёл в Claude. Это дело архитектора узла: нужно войти заново.',
    no_claude: 'На узле нет подходящего Claude Code. Это дело архитектора узла: поставить его или обновить.',
    plan_limit: 'Лимит Claude исчерпан. Приходите {when}.',
    app_foreign: 'Штабу не разрешено открывать страницы в Chrome. Это дело архитектора узла.',
    press_none: 'Нажатие до меня не дошло. Нажмите кнопку ещё раз.',
    press_bad: 'Не смог проверить ваше нажатие. Нажмите кнопку ещё раз.',
    press_late: 'Нажатие действует одну минуту, она прошла. Нажмите кнопку ещё раз.',
    press_used: 'По этому нажатию страница уже открывалась. Нажмите кнопку ещё раз.',
    press_foreign: 'Это нажатие было для другого приложения. Нажмите кнопку здесь ещё раз.',
    chrome_gone: 'Этот Chrome сейчас не на связи. Откройте его окно на компьютере, подождите полминуты и нажмите ещё раз.',
    site_leave: 'Расширение Claude спрашивает разрешение для этого сайта. Разрешите в том Chrome и нажмите ещё раз.',
    address_closed: 'Такой адрес я не открываю.',
    page_failed: 'Страница не открылась: сайт не ответил. Попробуйте ещё раз чуть позже.',
    chair_taken: 'Сейчас открывается другая страница. Нажмите ещё раз {when}.',
    claude_silent: 'Claude не ответил вовремя. Попробуйте ещё раз.',
    asker_unknown: 'Штаб не узнали: он не смог назвать себя. Это дело архитектора узла.',
    cut_short: 'Связь прервалась на полпути. Посмотрите в тот Chrome, на последнюю вкладку справа: если домика там нет, нажмите ещё раз.',
    none: 'На этом узле пока нет элемента, который открывает страницы в Chrome.',
    silent: 'Элемент, который открывает страницы, сейчас не отвечает. Попробуйте через минуту.',
    broken: 'Ответ пришёл не такой, как мы договорились. Это ошибка программ, не ваша.',
    no_address: 'У этого узла нет адреса в интернете, поэтому открыть на вашем компьютере нечего.', // @person — their own computer
    switched_off: 'Браузер выключен. Включите его и нажмите ещё раз.',
    stale: 'Подпись Telegram устарела. Закройте приложение и откройте снова.',
    not_owner: 'Открывать страницы в Chrome может только владелец узла.',
    no_press: 'Нажатие не подписано. Попробуйте ещё раз.',
  },
  en: {
    not_signed_in: 'Nobody is signed in to Claude on the node. This is for the architect of the node: sign in again.',
    no_claude: 'The node has no fitting Claude Code. This is for the architect of the node: install or update it.',
    plan_limit: 'Claude’s limit is used up. Come back {when}.',
    app_foreign: 'The HQ is not allowed to open pages in Chrome. This is for the architect of the node.',
    press_none: 'Your press did not reach me. Press the button once more.',
    press_bad: 'I could not check your press. Press the button once more.',
    press_late: 'A press is good for one minute, and it has passed. Press the button once more.',
    press_used: 'A page was already opened by this press. Press the button once more.',
    press_foreign: 'That press was for another app. Press the button here once more.',
    chrome_gone: 'This Chrome is not connected now. Open its window on the computer, wait half a minute and press again.',
    site_leave: 'The Claude extension asks for permission for this site. Allow it in that Chrome and press again.',
    address_closed: 'I do not open such an address.',
    page_failed: 'The page did not open: the site did not answer. Try again a little later.',
    chair_taken: 'Another page is being opened now. Press again {when}.',
    claude_silent: 'Claude did not answer in time. Try again.',
    asker_unknown: 'The HQ was not recognised: it could not name itself. This is for the architect of the node.',
    cut_short: 'The connection broke halfway. Look at that Chrome, at the last tab on the right: if there is no house on it, press again.',
    none: 'This node has no element that opens pages in Chrome yet.',
    silent: 'The element that opens pages does not answer now. Try again in a minute.',
    broken: 'The answer was not the one agreed on. It is a fault of the programs, not yours.',
    no_address: 'This node has no address on the internet, so there is nothing to open on your computer.', // @person — their own computer
    switched_off: 'The browser is off. Turn it on and press again.',
    stale: 'Telegram’s signature is out of date. Close the app and open it again.',
    not_owner: 'Only the owner of the node may open pages in Chrome.',
    no_press: 'The press was not signed. Try again.',
  },
}
const TYPED = {
  ru: { typed: 'Здесь отвечают кнопки. Последняя проверка, {when}: {list}. Вопрос словами задайте в чате Штаба.', never: 'Здесь отвечают кнопки, ваши Chrome я ещё не проверял. Вопрос словами задайте в чате Штаба.', nobody: 'ни одного Chrome на связи', some: 'Chrome на связи: {n}' },
  en: { typed: 'Here the buttons answer. The last check, {when}: {list}. Ask a question in words in the chat of the HQ.', never: 'Here the buttons answer, I have not checked your Chromes yet. Ask a question in words in the chat of the HQ.', nobody: 'no Chrome connected', some: 'Chromes connected: {n}' },
}
/** The check as the three screens tell it (1043, order T): `long` — what it promises, `slow` — twenty seconds have passed, `unknown` — no answer came, `busy` — another work holds the Chrome, `press` — nobody asks by itself now; the last hour that is known. */
const CHECK = {
  ru: { long: 'Это до двадцати секунд', slow: 'Пока не вижу ваш Chrome. Он открыт на компьютере?', unknown: 'Не получилось проверить', busy: 'Chrome сейчас занят другой работой', press: 'Нажмите, и я проверю', was: 'Был на связи {when}', last: 'Последняя проверка: {when}', never: 'Проверки ещё не было' },
  en: { long: 'It takes up to twenty seconds', slow: 'I do not see your Chrome yet. Is it open on the computer?', unknown: 'I could not check it', busy: 'Chrome is busy with other work now', press: 'Press, and I will check', was: 'It was connected {when}', last: 'The last check: {when}', never: 'It was never checked' },
}
/** The chosen Chrome is not there and others are (part V, C): one sentence for the three screens and for the choice itself. */
const OTHERS = { ru: { one: 'Вижу другой ваш компьютер', many: 'Вижу другие ваши компьютеры', text: 'Выберите свой' }, en: { one: 'I see another computer of yours', many: 'I see other computers of yours', text: 'Choose the one you sit at' } } // @person — their own computers
/** The connection dropped in the middle of a work (part V, D; `1043/contract-steps.md`, section 3): who broke it, and what became of the answers. The person is never sent to the beginning. */
const BROKE = {
  ru: {
    chrome: 'Chrome отключился, возвращаюсь на ваш шаг', tab: 'Вкладка пропала, возвращаюсь на ваш шаг', claude: 'Claude прервался, возвращаюсь на ваш шаг', page: 'Страница сбилась, возвращаюсь на ваш шаг', some: 'Связь прервалась, возвращаюсь на ваш шаг',
    same_tab: 'Связь вернулась, прежние ответы снова на сайте.', new_tab: 'Открыл новую вкладку, прежние ответы снова на сайте.', none: 'Вернулся не сразу, и этот ответ на сайт не попал. Ответьте ещё раз.', again: 'Ответьте заново: «{what}».', left: 'Старая вкладка осталась открытой, её можно закрыть.',
  },
  en: {
    chrome: 'Chrome disconnected, I am going back to your step', tab: 'The tab was lost, I am going back to your step', claude: 'Claude was interrupted, I am going back to your step', page: 'The page lost its way, I am going back to your step', some: 'The connection dropped, I am going back to your step',
    same_tab: 'The connection is back, your answers are on the site again.', new_tab: 'I opened a new tab, your answers are on the site again.', none: 'I was not back in time, and this answer did not reach the site. Answer once more.', again: 'Answer anew: “{what}”.', left: 'The old tab stayed open, you can close it.',
  },
}
const lang2 = (lang) => (lang === 'ru' ? 'ru' : 'en')

/** «через 30 секунд» · «через 12 минут» · «через 3 часа»; nobody said how long — «позже». */
export function inOf(after, lang) {
  if (!after) return lang === 'ru' ? 'чуть позже' : 'a little later'
  const [n, unit] = after < 90 ? [after, 'second'] : after < 5400 ? [Math.ceil(after / 60), 'minute'] : [Math.ceil(after / 3600), 'hour']
  return new Intl.RelativeTimeFormat(lang).format(n, /** @type {Intl.RelativeTimeFormatUnit} */ (unit))
}
/** @param {string} lang */
export const checkWords = (lang) => CHECK[lang2(lang)]
/** @param {string} lang @param {number} n how many are seen @returns {{ title: string, text: string }} */
export const othersWords = (lang, n) => { const k = OTHERS[lang2(lang)]; return { title: n === 1 ? k.one : k.many, text: k.text } }
/** What is said of a break; `ended` — the work is over, and only a tab left open is worth a word. @param {import('./question.mjs').Broke | null | undefined} b @param {string} lang @param {boolean} [ended] @returns {{ title: string | null, text: string[] } | null} */
export function brokeWords(b, lang, ended = false) {
  if (!b || (ended && !b.left)) return null
  const k = BROKE[lang2(lang)], left = b.left ? [k.left] : []
  return ended ? { title: null, text: left } : { title: ['chrome', 'tab', 'claude', 'page'].includes(b.by) ? k[b.by] : k.some, text: [k[b.back ?? 'none'], ...(b.again ? [k.again.replace('{what}', () => b.again ?? '')] : []), ...left] }
}
/** «Был на связи сегодня в 16:18»: the last hour that is known, never as an answer of now. @param {{ list: { at: number } | null, mine: { on: boolean } | null } | null} last @param {string} lang */
export const wasLine = (last, lang) => { const k = checkWords(lang); return last?.list ? (last.mine?.on ? k.was : k.last).replace('{when}', dayAndHour(last.list.at, lang)) : k.never }
/** The one line of a refusal. @param {string} word @param {string} lang @param {number | null} [after] seconds */
export function lineOf(word, lang, after = null) {
  const l = lang2(lang)
  return (LINES[l][word] ?? LINES[l].broken).replace('{when}', inOf(after, l))
}

/** What is answered, without a model, to words or a photo typed into the window from the word hello on. @param {{ chromes: string[] } | null} list @param {string} when the hour of the check in words (`lib/browser/ago.mjs`) @param {string} lang */
export function typedLine(list, when, lang) {
  const k = TYPED[lang2(lang)]
  return list ? k.typed.replace('{when}', () => when).replace('{list}', () => (list.chromes.length ? k.some.replace('{n}', String(list.chromes.length)) : k.nobody)) : k.never
}
