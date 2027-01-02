// WHAT THE PERSON READS WHEN A SHOW WAS REFUSED (core step 1043, `1043/contract-steps.md`, section 3), pure, two languages: what happened, whether anything may have been sent, one thing to do. Never a code or a word of the contract.
//   refusedWords — the card of a show that is over: a heading and one sentence; `again` — a new show may help, null — it is not the person's care and «Показать ещё раз» is not offered
//   others — no refusal to a person: the screen offers the choice of a computer in the place of the card (part V)
//   waitingLine — a press was not taken, and the same question still stands: one line under it
// 🔒 «Nothing was sent» is said only while no button of the page was pressed in this show (`pressed`): any of them may send, whatever it is called.
import { inOf } from './words.mjs'

/** A move refused by these leaves the question standing, until its time is over; any other word ends the show. */
export const STILL_WAITS = ['press_none', 'press_bad', 'press_late', 'press_used', 'press_foreign', 'chair_taken', 'plan_limit', 'claude_silent', 'cut_short', 'silent', 'broken', 'none', 'stale', 'not_owner', 'no_press', 'press_needed']

/** [what happened, what to do]; without the second — the architect's care. @type {Record<'ru' | 'en', Record<string, [string, string?]>>} */
const SAID = {
  ru: {
    press_none: ['Нажатие до меня не дошло', 'Нажмите «Показать ещё раз».'], press_bad: ['Не смог проверить ваше нажатие', 'Нажмите «Показать ещё раз».'], press_late: ['Нажатие действует минуту, она прошла', 'Нажмите «Показать ещё раз».'],
    press_used: ['По этому нажатию я уже работал', 'Нажмите «Показать ещё раз».'], press_foreign: ['Это нажатие было для другого приложения', 'Нажмите «Показать ещё раз».'],
    press_needed: ['Без вашего нажатия здесь дальше нельзя', 'Нажмите «Показать ещё раз».'],
    show_gone: ['Показ прервался', 'Не закрывайте вкладку и нажмите «Показать ещё раз».'], show_foreign: ['Этот показ начал кто-то другой', 'Нажмите «Показать ещё раз», начнём свой.'],
    show_used: ['Этот показ уже закончен', 'Нажмите «Показать ещё раз».'], move_old: ['Ответ браузера потерялся по дороге', 'Нажмите «Показать ещё раз».'],
    page_changed: ['Во вкладке уже другая страница', 'Посмотрите в Chrome, не просит ли расширение Claude разрешения, не уводите вкладку и нажмите «Показать ещё раз».'], page_failed: ['Тестовая страница не открылась', 'Подождите минуту и нажмите «Показать ещё раз».'],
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
    press_needed: ['I cannot go on here without your press', 'Press “Show it again”.'],
    show_gone: ['The show was interrupted', 'Keep the tab open and press “Show it again”.'], show_foreign: ['Somebody else began this show', 'Press “Show it again” and we begin our own.'],
    show_used: ['This show is already over', 'Press “Show it again”.'], move_old: ['The browser’s answer was lost on the way', 'Press “Show it again”.'],
    page_changed: ['The tab shows another page now', 'Look whether the Claude extension asks for permission in Chrome, leave the tab where it is and press “Show it again”.'], page_failed: ['The test page did not open', 'Wait a minute and press “Show it again”.'],
    chrome_gone: ['Chrome is not connected now', 'Open its window on the computer, wait half a minute and press “Show it again”.'], chair_taken: ['Chrome is busy with other work', 'Press “Show it again” {when}.'],
    others: ['I see other computers of yours', 'Choose the one you sit at.'],
    mail_none: ['The Claude account has no mail to write to'], not_signed_in: ['Nobody is signed in to Claude on the node'], no_claude: ['The node has no fitting Claude Code'], app_foreign: ['The HQ is not allowed a show in Chrome yet'], asker_unknown: ['The browser did not recognise your HQ'],
    plan_limit: ['Claude’s limit is used up', 'Come back {when}.'], claude_silent: ['Claude did not finish in time', 'Press “Show it again”.'], cut_short: ['The connection broke halfway', 'Press “Show it again”.'],
    silent: ['The browser does not answer now', 'Wait a minute and press “Show it again”.'], broken: ['The programs did not understand each other', 'It is not your fault. Press “Show it again”.'], none: ['This node has no show yet'],
    stale: ['Telegram’s signature is out of date', 'Close the app, open it again and begin the show anew.'], not_owner: ['Only the owner of the node may start a show'], no_press: ['The press was not signed', 'Press “Show it again”.'],
  },
}
const NOTHING = { ru: '{what}, ничего не отправлено', en: '{what}, nothing was sent' }, CARE = { ru: 'Это дело архитектора узла: скажите ему.', en: 'This is for the architect of the node: tell them.' }
/** A button of the page was pressed earlier in this show. */
export const PRESSED = { ru: 'До этого я уже нажимал кнопку на сайте: посмотрите во вкладку.', en: 'Before that I had already pressed a button on the site: look at the tab.' }
/** The question still stands. `doubt` — it is not known whether the answer reached the page. */
const WAITS = {
  ru: { ask: '{what}. Вопрос ждёт: ответьте ещё раз.', press: '{what}, кнопку на сайте я не нажал. Нажмите здесь ещё раз.', doubt: '{what}. Не знаю, дошёл ли ответ до сайта: ответьте ещё раз.', when: '{what}, этот ответ на сайт не попал. Попробуйте ещё раз {when}.' },
  en: { ask: '{what}. The question waits: answer once more.', press: '{what}, I did not press the button on the site. Press here once more.', doubt: '{what}. I do not know whether the answer reached the site: answer once more.', when: '{what}, this answer did not reach the site. Try again {when}.' },
}
/** What a second press cannot cure: the app is opened anew, or it is the owner's. */
const WAITS_BUT = {
  ru: { stale: '{what}, этот ответ на сайт не попал. Закройте приложение и откройте снова.', not_owner: 'Отвечать здесь может только владелец узла. Позовите его.' },
  en: { stale: '{what}, this answer did not reach the site. Close the app and open it again.', not_owner: 'Only the owner of the node may answer here. Call them.' },
}
const lang2 = (lang) => (lang === 'ru' ? 'ru' : 'en')
const wordIn = (l, word) => (Object.hasOwn(SAID[l], word) ? word : 'broken')

/** @param {string} word @param {string} lang @param {number | null} [after] seconds @param {boolean} [pressed] a button of the page was pressed in this show @returns {{ title: string, text: string, again: boolean }} */
export function refusedWords(word, lang, after = null, pressed = false) {
  const l = lang2(lang), [what, todo] = SAID[l][wordIn(l, word)], text = (todo ?? CARE[l]).replace('{when}', inOf(after, l))
  return { title: pressed ? what : NOTHING[l].replace('{what}', what), text: pressed ? `${PRESSED[l]} ${text}` : text, again: todo !== undefined && word !== 'stale' }
}
/** @param {string} word @param {string} lang @param {{ after?: number | null, press?: boolean }} [how] `press` — it was a button of the page, and it was surely not pressed */
export function waitingLine(word, lang, { after = null, press = false } = {}) {
  const l = lang2(lang), w = wordIn(l, word), k = WAITS[l]
  return (WAITS_BUT[l][w] ?? (['chair_taken', 'plan_limit'].includes(w) ? k.when : ['claude_silent', 'cut_short'].includes(w) ? k.doubt : press ? k.press : k.ask)).replace('{what}', SAID[l][w][0]).replace('{when}', inOf(after, l))
}
export const SHOW_WORDS = Object.keys(SAID.ru)
