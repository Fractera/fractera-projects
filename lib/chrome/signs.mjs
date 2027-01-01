// THE SIGNS OF A COMPUTER (core step 1043, part V; the architect, 1 January 2027, 6799: «хочу выбирать среди тех идентификаторов которые итак видны»), pure: what a page reads of the computer it is opened on, and how a person reads it.
//   signsOf — out of what the page's own browser says; the page shows it and the server makes it anew from the same raw answer, so nobody else's words come into the list
//   titleOf · lineOf · shortOf — the two lines of a row and the few words of «Вы выбрали: …». No names: a computer is known by its system, its memory, its screen and its graphics card, and while nobody has opened a page on it — by its system and the hour it connected
// 🔒 Chrome may say at most 8 of memory on an older version; twins have the same signs. Both are as they are: nothing is guessed.

/** @typedef {{ system: string, memory: number | null, width: number | null, height: number | null, gpu: string | null }} Signs */
/** One connected Chrome as the phone knows it: `system`, `since` — of the last list; `signs` — null while no page of ours was opened there; `mine` — the chosen one. @typedef {{ id: string, system: string | null, since: number | null, signs: Signs | null, mine: boolean }} Computer */

const plain = (/** @type {unknown} */ v, /** @type {number} */ most) => (typeof v === 'string' ? v.replace(/[\p{Cc}\p{Cf}<>]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, most).trim() : '')
const size = (/** @type {unknown} */ v) => (typeof v === 'number' && v >= 100 && v <= 20_000 ? Math.round(v) : null)

/** Windows says 13 and more for the eleventh, 1 to 12 for the tenth; a Mac its own numbers; of the rest the name alone. */
function systemOf(platform, version) {
  const [major, minor] = version.split('.').map(Number)
  if (/^win/i.test(platform)) return major >= 13 ? 'Windows 11' : major >= 1 ? 'Windows 10' : 'Windows'
  if (/^mac/i.test(platform)) return major ? `macOS ${major}${Number.isInteger(minor) ? `.${minor}` : ''}` : 'macOS'
  return platform
}
/** «ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)» → «Intel Iris Xe». */
function cardOf(raw) {
  const inside = /^ANGLE \((.*)\)$/.exec(raw)?.[1]
  const name = (inside ? inside.split(/, /)[1] ?? inside : raw).replace(/^ANGLE Metal Renderer: /i, '').replace(/\((?:R|TM|C)\)/gi, ' ').replace(/\(0x[0-9a-f]+\)/gi, ' ').replace(/\b(?:Direct3D|OpenGL|D3D)\S*.*$/i, ' ').replace(/\bGraphics\b/gi, ' ').replace(/^\s*NVIDIA\s+(?=\S)/i, ' ')
  return name.replace(/\s+/g, ' ').trim().replace(/^Vulkan [\d.]+ \((.*)\)$/, '$1').slice(0, 60).trim() || null
}
/** @param {any} raw `{ platform, version, memory, width, height, gpu }`, as the page read it @returns {Signs | null} null — it did not even name its system */
export function signsOf(raw) {
  const system = systemOf(plain(raw?.platform, 40), plain(raw?.version, 40)), memory = raw?.memory
  return system ? { system, memory: typeof memory === 'number' && memory > 0 && memory <= 4096 ? memory : null, width: size(raw.width), height: size(raw.height), gpu: cardOf(plain(raw.gpu, 200)) } : null
}
/** @param {Signs} a @param {Signs} b */
export const sameSigns = (a, b) => ['system', 'memory', 'width', 'height', 'gpu'].every((k) => a[k] === b[k])

const SAID = { ru: { memory: '{n} ГБ', screen: 'экран {w} × {h}', since: 'подключился {when}', now: 'подключён сейчас', computer: 'Компьютер' }, en: { memory: '{n} GB', screen: 'screen {w} × {h}', since: 'connected {when}', now: 'connected now', computer: 'Computer' } }
const say = (/** @type {string} */ lang) => SAID[lang === 'ru' ? 'ru' : 'en']
const memoryOf = (s, lang) => (s?.memory ? say(lang).memory.replace('{n}', String(s.memory)) : null)
/** «16 ГБ · экран 1920 × 1080 · Intel Iris Xe»; what was not said is left out. @param {Signs} s @param {string} lang */
export const signsLine = (s, lang) => [memoryOf(s, lang), s.width && s.height ? say(lang).screen.replace('{w}', String(s.width)).replace('{h}', String(s.height)) : null, s.gpu].filter(Boolean).join(' · ')
/** @param {Computer} c @param {string} lang */
export const titleOf = (c, lang) => c.signs?.system ?? (c.system || say(lang).computer)
/** @param {Computer} c @param {string} lang @param {(ms: number) => string} when the hour on the wall of the person */
export const lineOfComputer = (c, lang, when) => (c.signs && signsLine(c.signs, lang)) || (c.since ? say(lang).since.replace('{when}', when(c.since)) : say(lang).now)
/** «Windows 11, 16 ГБ». @param {Computer} c @param {string} lang */
export const shortOf = (c, lang) => [titleOf(c, lang), memoryOf(c.signs, lang)].filter(Boolean).join(', ')
