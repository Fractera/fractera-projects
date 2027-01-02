// WHICH PAGE A SHOW OPENS (core step 1043, part V-2; `1043/languages.md`), pure but for one look at the address. The two names and the eight languages beside English are data: eighteen exact addresses and no other. What a page asks is known to nobody here.
//   tongueOf — the language of the person's profile, never the machine's or the browser's · addressOf — the page in that language, and the English one while that version is not there (the engine does not see it)
const SITE = 'https://fractera.ai'
/** The key of the phone → the name in the address. */
const NAMES = { barbershop: 'test-barbershop', restaurant: 'test-restaurant' }
const VERSIONS = ['ru', 'de', 'es', 'fr', 'it', 'pt', 'tr', 'zh']

/** @typedef {keyof typeof NAMES} Page */
/** @param {unknown} page @returns {page is Page} */
export const isPage = (page) => typeof page === 'string' && Object.hasOwn(NAMES, page)
/** @type {Page[]} The order they stand in on the screen. */
export const PAGES = ['restaurant', 'barbershop']
/** One name of a site for all its nine languages, as the switches know it and the person reads it. @param {Page} page */
export const nameOf = (page) => `fractera.ai/${NAMES[page]}`
/** What the person may allow on a site (part W2, `sites.mjs`), in the order of the screen. @typedef {'steps' | 'send' | 'projects'} Switch */
/** @type {Switch[]} */
export const SWITCHES = ['steps', 'send', 'projects']
/** @param {unknown} x @returns {x is Switch} */
export const isSwitch = (x) => SWITCHES.includes(/** @type {Switch} */ (x))
/** As the person reads them (the drawing sites-1). @type {Record<'ru' | 'en', Record<Page, string>>} */
export const SITE_NAMES = { ru: { restaurant: 'Ресторан, тест', barbershop: 'Парикмахерская, тест' }, en: { restaurant: 'Restaurant, test', barbershop: 'Barbershop, test' } }
/** «pt_BR» → «pt-br»; what is no language — the other one. @param {unknown} said of the profile @param {string} other of the screen */
export const tongueOf = (said, other) => { const t = typeof said === 'string' ? said.trim().replace(/_/g, '-').toLowerCase() : ''; return /^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/.test(t) ? t : other }

/** Does that version stand there? Only a page that answers itself counts: one that leads elsewhere is another address. @param {string} url */
export async function isThere(url) {
  try {
    const r = await fetch(url, { redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(4000) })
    await r.body?.cancel()
    return r.status === 200
  } catch { return false }
}
/** @param {Page} page @param {string} tongue @param {(url: string) => Promise<boolean>} [there] */
export async function addressOf(page, tongue, there = isThere) {
  const english = `${SITE}/${NAMES[page]}`, own = tongue.split('-')[0]
  if (!VERSIONS.includes(own)) return english
  const url = `${SITE}/${own}/${NAMES[page]}`
  return (await there(url)) ? url : english
}
