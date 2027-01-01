// WHAT THE PERSON READS WHEN A SHOW WAS REFUSED (core step 1043, `1043/contract-show.md`, section 3), pure, two languages. Every word of both stages: what happened, that NOTHING was sent, one thing to do. Never a code or a word of the contract.
//   refusedWords — the card of a show that is over: a heading and one sentence; `again` — a new show may help, null — it is not the person's care and «Показать ещё раз» is not offered
//   others — no refusal to a person: the screen offers the choice of a computer in the place of the card (part V)
//   waitingLine — «Отправляй» was not taken, and the show still waits: one line under it
import { inOf } from './words.mjs'

/** «Отправляй» refused by these leaves the show waiting, until its time is over; any other word ends it. */
export const STILL_WAITS = ['press_none', 'press_bad', 'press_late', 'press_used', 'press_foreign', 'chair_taken', 'silent', 'broken', 'none', 'stale', 'not_owner', 'no_press']

/** [what happened, what to do]; without the second — the architect's care. @type {Record<'ru' | 'en', Record<string, [string, string?]>>} */
const SAID = {
  ru: {
    press_none: ['Нажатие до меня не дошло', 'Нажмите «Показать ещё раз».'], press_bad: ['Не смог проверить ваше нажатие', 'Нажмите «Показать ещё раз».'], press_late: ['Нажатие действует минуту, она прошла', 'Нажмите «Показать ещё раз».'],
    press_used: ['По этому нажатию я уже работал', 'Нажмите «Показать ещё раз».'], press_foreign: ['Это нажатие было для другого приложения', 'Нажмите «Показать ещё раз».'],
    show_gone: ['Показ прервался', 'Не закрывайте вкладку и нажмите «Показать ещё раз».'], show_foreign: ['Этот показ начал кто-то другой', 'Нажмите «Показать ещё раз», начнём свой.'],
    page_changed: ['Страница оказалась не такой, как я ждал', 'Посмотрите в Chrome, не просит ли расширение Claude разрешения, и нажмите «Показать ещё раз».'], page_failed: ['Тестовая страница не открылась', 'Подождите минуту и нажмите «Показать ещё раз».'],
    chrome_gone: ['Chrome сейчас не на связи', 'Откройте его окно на компьютере, подождите полминуты и нажмите «Показать ещё раз».'], chair_taken: ['Chrome занят другой работой', 'Нажмите «Показать ещё раз» {when}.'],
    others: ['Вижу другие ваши компьютеры', 'Выберите свой.'], // @person — their own computers
    mail_none: ['В аккаунте Claude не указана почта'], not_signed_in: ['На узле никто не вошёл в Claude'], no_claude: ['На узле нет подходящего Claude Code'], app_foreign: ['Штабу пока не разрешён показ в Chrome'], asker_unknown: ['Браузер не узнал ваш Штаб'],
    plan_limit: ['Лимит Claude исчерпан', 'Приходите {when}.'], claude_silent: ['Claude не успел вовремя', 'Нажмите «Показать ещё раз».'], cut_short: ['Связь прервалась на полпути', 'Нажмите «Показать ещё раз».'],
    silent: ['Браузер сейчас не отвечает', 'Подождите минуту и нажмите «Показать ещё раз».'], broken: ['Программы не поняли друг друга', 'Это не ваша ошибка. Нажмите «Показать ещё раз».'], none: ['На этом узле показа пока нет'],
    stale: ['Подпись Telegram устарела', 'Закройте приложение, откройте снова и начните показ заново.'], not_owner: ['Показ запускает только владелец узла'], no_press: ['Нажатие не подписано', 'Нажмите «Показать ещё раз».'],
  },
  en: {
    press_none: ['Your press did not reach me', 'Press “Show it again”.'], press_bad: ['I could not check your press', 'Press “Show it again”.'], press_late: ['A press is good for a minute, and it has passed', 'Press “Show it again”.'],
    press_used: ['I have already worked by this press', 'Press “Show it again”.'], press_foreign: ['That press was for another app', 'Press “Show it again”.'],
    show_gone: ['The show was interrupted', 'Keep the tab open and press “Show it again”.'], show_foreign: ['Somebody else began this show', 'Press “Show it again” and we begin our own.'],
    page_changed: ['The page was not what I expected', 'Look whether the Claude extension asks for permission in Chrome, and press “Show it again”.'], page_failed: ['The test page did not open', 'Wait a minute and press “Show it again”.'],
    chrome_gone: ['Chrome is not connected now', 'Open its window on the computer, wait half a minute and press “Show it again”.'], chair_taken: ['Chrome is busy with other work', 'Press “Show it again” {when}.'],
    others: ['I see other computers of yours', 'Choose the one you sit at.'],
    mail_none: ['The Claude account has no mail to write to'], not_signed_in: ['Nobody is signed in to Claude on the node'], no_claude: ['The node has no fitting Claude Code'], app_foreign: ['The HQ is not allowed a show in Chrome yet'], asker_unknown: ['The browser did not recognise your HQ'],
    plan_limit: ['Claude’s limit is used up', 'Come back {when}.'], claude_silent: ['Claude did not finish in time', 'Press “Show it again”.'], cut_short: ['The connection broke halfway', 'Press “Show it again”.'],
    silent: ['The browser does not answer now', 'Wait a minute and press “Show it again”.'], broken: ['The programs did not understand each other', 'It is not your fault. Press “Show it again”.'], none: ['This node has no show yet'],
    stale: ['Telegram’s signature is out of date', 'Close the app, open it again and begin the show anew.'], not_owner: ['Only the owner of the node may start a show'], no_press: ['The press was not signed', 'Press “Show it again”.'],
  },
}
const NOTHING = { ru: '{what}, ничего не отправлено', en: '{what}, nothing was sent' }, CARE = { ru: 'Это дело архитектора узла: скажите ему.', en: 'This is for the architect of the node: tell them.' }
const WAITS = { ru: '{what}, ничего не отправлено. Показ ещё ждёт: нажмите «Отправляй» ещё раз.', en: '{what}, nothing was sent. The show still waits: press “Send it” once more.' }
/** What a second press cannot cure: the app is opened anew, or it is the owner's. */
const WAITS_BUT = {
  ru: { stale: '{what}, ничего не отправлено. Закройте приложение и откройте снова.', not_owner: 'Отправить может только владелец узла, ничего не отправлено. Позовите его.' },
  en: { stale: '{what}, nothing was sent. Close the app and open it again.', not_owner: 'Only the owner of the node may send it, nothing was sent. Call them.' },
}
const lang2 = (lang) => (lang === 'ru' ? 'ru' : 'en')
const wordIn = (l, word) => (Object.hasOwn(SAID[l], word) ? word : 'broken')

/** @param {string} word @param {string} lang @param {number | null} [after] seconds @returns {{ title: string, text: string, again: boolean }} */
export function refusedWords(word, lang, after = null) {
  const l = lang2(lang), [what, todo] = SAID[l][wordIn(l, word)]
  return { title: NOTHING[l].replace('{what}', what), text: (todo ?? CARE[l]).replace('{when}', inOf(after, l)), again: todo !== undefined && word !== 'stale' }
}
/** @param {string} word @param {string} lang */
export function waitingLine(word, lang) {
  const l = lang2(lang), w = wordIn(l, word)
  return (WAITS_BUT[l][w] ?? WAITS[l]).replace('{what}', SAID[l][w][0])
}
export const SHOW_WORDS = Object.keys(SAID.ru)
