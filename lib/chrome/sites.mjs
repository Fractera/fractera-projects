// THE PERMISSIONS OF OUR TWO SITES (core step 1043, part W2; `1043/contract-sites.md`, section 1). Three switches a site: `steps` — «Проходить шаги самому», `send` — «Отправлять без моего слова», `projects` — «Проекты могут записывать здесь».
// 🔒 The one record is the engine's (`chrome/sites`), where the press itself is made: nothing of it is kept here, it is asked anew for every screen and every wish. A switch nobody could read is off.
// 🔒 ON is one signed press of the person, signed for that very switch of that very site; an agent, a project and a page have no launch to sign by. OFF needs nothing.
//   seeSites — how they stand · turnSite — one switch · sitesLine — what is said when it did not work, pure
import { createHash } from 'node:crypto'
import { askSites } from './neighbour.mjs'
import { nameOf, PAGES } from './site.mjs'
import { inOf } from './words.mjs'

/** @typedef {import('./site.mjs').Page} Page */
/** @typedef {import('./site.mjs').Switch} Switch */
/** @typedef {Record<Page, Record<Switch, boolean>>} Sites */

/** Both sites always; one the answer does not name has nothing allowed. @param {any} answer @returns {Sites} */
export function sitesIn(answer) {
  const of = (/** @type {Page} */ page) => { const s = answer?.sites?.find?.((/** @type {any} */ x) => x?.site === nameOf(page)), steps = s?.steps === true; return { steps, send: steps && s?.send === true, projects: s?.projects === true } }
  return /** @type {Sites} */ (Object.fromEntries(PAGES.map((p) => [p, of(p)])))
}
/** What turning one on is signed for, by the contract. @param {Page} page @param {Switch} name */
export const whatOfSwitch = (page, name) => createHash('sha256').update(`chrome/sites set ${nameOf(page)} ${name} on`).digest('hex')

/** @typedef {{ sites: Sites, word?: undefined } | { sites?: undefined, word: string, after: number | null }} Seen */
/** @param {import('./neighbour.mjs').Said} said @returns {Seen} */
const seen = (said) => (said.state === 'done' ? { sites: sitesIn(said.answer) } : said.state === 'refused' ? { word: said.word, after: said.after } : { word: 'silent', after: null })

/** @param {{ me: string | null }} io @returns {Promise<Seen>} */
export const seeSites = async ({ me }) => seen(await askSites({ do: 'list' }, { me }))
/** @param {{ me: string | null, sign: (initData: string, what?: string) => Promise<{ token?: string, word?: string }> }} io @param {{ page: Page, name: Switch, on: boolean, initData: string }} turn @returns {Promise<Seen>} */
export async function turnSite({ me, sign }, { page, name, on, initData }) {
  const input = { do: 'set', site: nameOf(page), switch: name, to: on ? 'on' : 'off' }
  if (!on) return seen(await askSites(input, { me }))
  const press = await sign(initData, whatOfSwitch(page, name))
  return press.token ? seen(await askSites({ ...input, press: press.token }, { me })) : { word: press.word ?? 'no_press', after: null }
}

const SAID = {
  ru: { steps_first: 'Сначала включите «Проходить шаги самому».', press: 'Не смог проверить ваше нажатие. Сдвиньте переключатель ещё раз.', stale: 'Подпись Telegram устарела. Закройте приложение и откройте снова.', not_owner: 'Разрешения меняет только владелец узла.', none: 'На этом узле разрешений по сайтам пока нет.', silent: 'Не могу узнать разрешения: браузер не отвечает. Попробуйте через минуту.', care: 'Не могу узнать разрешения. Это дело архитектора узла: скажите ему.', busy: 'Браузер занят. Попробуйте {when}.' },
  en: { steps_first: 'Turn on “Go through the steps itself” first.', press: 'I could not check your press. Move the switch once more.', stale: 'Telegram’s signature is out of date. Close the app and open it again.', not_owner: 'Only the owner of the node changes permissions.', none: 'This node has no permissions by site yet.', silent: 'I cannot read the permissions: the browser does not answer. Try again in a minute.', care: 'I cannot read the permissions. This is for the architect of the node: tell them.', busy: 'The browser is busy. Try again {when}.' },
}
/** @param {string} word @param {string} lang @param {number | null} [after] seconds */
export function sitesLine(word, lang, after = null) {
  const l = lang === 'ru' ? 'ru' : 'en', k = SAID[l]
  if (word === 'steps_first' || word === 'stale' || word === 'not_owner' || word === 'none') return k[word]
  if (word.startsWith('press_') || word === 'no_press') return k.press
  return word === 'chair_taken' ? k.busy.replace('{when}', inOf(after, l)) : word === 'app_foreign' || word === 'asker_unknown' ? k.care : k.silent
}
