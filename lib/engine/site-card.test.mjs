// npm run test:sites — the card of a booking as it is drawn (core step 1043, the bridge, part 1), for no browser may look at it: the very file of the screen over the very parts of `components/ui`, in every state of A, B, E and F, for both
// sites, in Russian and in English. Of each: the site is named, the way to it stands there and leads to its address, nothing in it has a width of its own that a phone of 320 pixels could not hold.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { siteFace } from './site-cards.mjs'
import { wishId } from './sites.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..'), need = createRequire(import.meta.url), made = new Map()
/** A file of the screen with its own neighbours, compiled in memory; only the bridge to Telegram is a stand-in. */
function load(path) {
  const file = [path, `${path}.ts`, `${path}.tsx`].find((f) => /\.tsx?$/.test(f) && existsSync(f))
  if (!file) throw new Error(`no file ${path}`)
  if (!made.has(file)) {
    const m = { exports: {} }; made.set(file, m)
    const js = ts.transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText
    new Function('require', 'module', 'exports', js)((id) => (id.endsWith('tg-outside.client') ? { openOutside: (url) => opened.push(url) } : id.startsWith('@/') ? load(join(ROOT, id.slice(2))) : id.startsWith('.') ? load(join(dirname(file), id)) : need(id)), m, m.exports)
  }
  return made.get(file).exports
}
const opened = [], React = need('react'), { renderToStaticMarkup } = need('react-dom/server'), { SiteCardView } = load(join(ROOT, 'app/[lang]/(protectedLayer)/tg/_widgets/dynamic/widget-dynamic-tg-day/site-card.client.tsx'))

const NOW = Date.parse('2027-01-04T10:00:00Z'), LONG = 'Очень длинное название встречи с людьми, которое не помещается в одну строку узкого телефона'
const q = (ask) => ({ chosen: [], options: [], field: null, go: null, goOn: null, question: { page: 'How many people will come with you that evening?', local: 'Сколько человек придёт с вами в этот вечер?' }, ...ask })
/** Every moment of a booking: what its action and its show are, and the state of the card. */
const MOMENTS = {
  'A, it goes': ['goes', { state: 'running', result: { hour: true } }, { phase: 'moving', auto: true }], 'A, it has not begun': ['goes', { state: 'ready' }, null], 'A, it opens': ['goes', { state: 'starting' }, { phase: 'opening', auto: true }], 'A, booked': ['booked', { state: 'done', result: { end: 'booked', at: { day: '2027-01-10', time: '11:00' } } }, null],
  'B, the first switch is off': ['open', { state: 'running', result: { waits: 'open' } }, null], 'B, the second one is off': ['send', { state: 'running' }, { phase: 'asks', until: NOW + 60_000, ask: q({ go: { name: 'Book', local: null } }) }], 'B, the site asks': ['asks', { state: 'running', result: { hour: false, unchecked: true } }, { phase: 'asks', until: NOW + 60_000, ask: q({ options: [{ name: '2' }] }) }],
  'E, his own stop': ['failed', { state: 'failed', why: 'held', result: { end: 'failed' } }, null], 'E, the site said no': ['failed', { state: 'failed', why: 'told', result: { end: 'failed', said: 'We are closed for a private party that day, please choose another one' } }, null], 'E, nobody has heard of it yet': ['failed', { state: 'running' }, { phase: 'refused', word: 'chrome_gone' }],
  'F, nobody saw the end': ['unknown', { state: 'failed', result: { end: 'unknown' } }, null],
}
const ASKED = { failed: { ru: ['Ещё раз', 'Сделаю сам', 'Снять из дня'], en: ['Once more', 'I will do it', 'Take it off the day'] }, unknown: { ru: ['Пришло', 'Не пришло'], en: ['It came', 'It did not come'] } }
const KEYS = { goes: { ru: [/^Смотреть, как бронирую$/, /^Не отправлять$/], en: [/^Watch me book$/, /^Do not send$/] }, booked: { ru: [], en: [] }, open: { ru: [/^Открыть (ресторан|парикмахерскую)$/], en: [/^Open the (restaurant|barbershop)$/] }, send: { ru: [/^Проверить и отправить$/], en: [/^Check and send$/] }, asks: { ru: [/^Ответить$/], en: [/^Answer$/] } }
const SITES = { restaurant: { ru: 'Ресторан, тест', en: 'Restaurant, test' }, barbershop: { ru: 'Парикмахерская, тест', en: 'Barbershop, test' } }, GO = { ru: 'Перейти на сайт ↗', en: 'Go to the site ↗' }, EARLY = { ru: /^Предварительно, (ресторан|парикмахерская) ещё не подтвердила?$/, en: /^Preliminary, the (restaurant|barbershop) has not confirmed yet$/ }
const urlOf = (page, lang) => `https://fractera.ai/${lang === 'ru' ? 'ru/' : ''}test-${page}`
function cardOf(name, page, lang, title = 'Столик в ресторане') {
  const [state, act, show] = MOMENTS[name], a = { id: 'a1', matter: 'm1', round: 0, event: 'e2', tool: 'site', goal: 'x', why: null, result: null, input: { page, visit: 'e1' }, ...act }, asked = act.state === 'failed' ? { id: 'q1', buttons: ASKED[state][lang].map((l, i) => [String(i), l]) } : null
  return siteFace({ a, visit: { id: 'e1', state: 'open', title, minutes: 30 }, entry: { start: '2027-01-10', time: '11:00', repeat: 'once' }, show: show && { id: wishId(a), wish: wishId(a), action: 'a1', tongue: lang, ...show, ...(show.ask && lang === 'en' ? { ask: { ...show.ask, question: { ...show.ask.question, local: null } } } : {}) }, question: asked }, { lang, today: '2027-01-04', now: NOW, url: urlOf(page, lang) })
}
const draw = (card) => renderToStaticMarkup(React.createElement(SiteCardView, { card, onKey() {} })), textOf = (html) => html.replace(/<[^>]+>/g, '\n').replace(/&amp;/g, '&').split('\n').map((s) => s.trim()).filter(Boolean)
const each = (f) => { let n = 0; for (const name of Object.keys(MOMENTS)) for (const page of ['restaurant', 'barbershop']) for (const lang of ['ru', 'en']) { const c = cardOf(name, page, lang); assert.ok(c, `${name}: no card`); f(c, draw(c), { name, page, lang, at: `${name}, ${page}, ${lang}` }); n += 1 } assert.equal(n, 44) }

test('🔒 every state names the site: its sign, its name in this language, its address', () => each((c, html, { page, lang, at, name }) => {
  const words = textOf(html); assert.equal(c.state, MOMENTS[name][0], at); assert.ok(words.includes(SITES[page][lang]), `${at}: ${words.join(' | ')}`); assert.ok(words.includes('fractera.ai'), at); assert.ok(words.includes({ restaurant: '🍽️', barbershop: '💈' }[page]), at)
}))
test('🔒 every state has the way to the site, a plain link to its very page in the language of the profile', () => each((_c, html, { page, lang, at }) => {
  const links = [...html.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)]; assert.equal(links.length, 1, at); assert.equal(links[0][2], GO[lang], at); assert.match(links[0][1], new RegExp(`href="${urlOf(page, lang)}"`), at); assert.match(links[0][1], /target="_blank"/, at)
}))
/** The widths an element asks for by itself, in pixels, and words that may not break. */
function widths(html) {
  const out = []
  for (const [, list] of html.matchAll(/class="([^"]*)"/g)) for (const raw of list.split(/\s+/)) {
    const c = raw.replace(/^.*:/, ''), m = /^(?:min-w|w|size|basis)-(?:\[([\d.]+)(px|rem|em)\]|(\d+(?:\.\d+)?))$/.exec(c)
    if (m) out.push([raw, m[3] ? Number(m[3]) * 4 : Number(m[1]) * (m[2] === 'px' ? 1 : 16)])
    if (/^(?:min-w|w|basis)-(?:\d*xs|sm|md|lg|\d*xl|screen|max|min|fit)$/.test(c)) out.push([raw, 999])
    if (c === 'whitespace-nowrap' || c === 'whitespace-pre') out.push([raw, 999])
  }
  for (const [, style] of html.matchAll(/style="([^"]*)"/g)) if (/width/.test(style)) out.push([style, 999])
  return out
}
test('🔒 no line of any state has a fixed width a phone of 320 pixels could not hold, the longest words too', () => {
  each((_c, html, { at }) => { for (const [what, px] of widths(html)) assert.ok(px <= 260, `${at}: ${what}`) })
  const html = draw(cardOf('B, the site asks', 'barbershop', 'ru', LONG)); for (const [what, px] of widths(html)) assert.ok(px <= 260, what); assert.match(html, /min-w-0/); assert.ok(textOf(html).includes(LONG))
  // what may not fit is broken or cut: every key and every line says so itself
  for (const [, cls] of html.matchAll(/<(?:p|a|button)\b[^>]*class="([^"]*)"/g)) assert.match(cls, /break-words|whitespace-normal|min-w-0/, cls)
  assert.deepEqual(widths('<p class="w-[340px] whitespace-nowrap">').map(([w]) => w), ['w-[340px]', 'whitespace-nowrap'], 'the check sees what it looks for')
})
test('🔒 the words and the keys of each state, by section 5; «предварительно» stands only while it goes or waits for him', () => each((c, html, { name, lang, at }) => {
  const words = textOf(html), early = words.some((x) => EARLY[lang].test(x)), want = name.includes('nobody has heard') ? /* its question comes with the next look */ [] : ASKED[c.state]?.[lang] ?? KEYS[c.state][lang], got = c.keys.map((k) => k.label); assert.equal(early, ['goes', 'open', 'send', 'asks'].includes(c.state), at)
  const rest = c.state === 'goes' && got.length === 1 ? want.slice(1) : want; assert.equal(got.length, rest.length, `${at}: ${got}`); rest.forEach((k, i) => (typeof k === 'string' ? assert.equal(got[i], k, at) : assert.match(got[i], k, at))); for (const k of got) assert.ok(words.includes(k), at)
  assert.ok(words.includes(lang === 'ru' ? 'воскресенье, 11:00–11:30' : 'Sunday, 11:00–11:30'), at); assert.doesNotMatch(html, /undefined|null|NaN|\[object|\{\w+\}/, at); if (lang === 'en') assert.doesNotMatch(html.replace('Столик в ресторане', ''), /[а-яё]/i, at)
  assert.equal([...html.matchAll(/bg-foreground/g)].length > 0, c.keys.some((k) => k.main), at)
}))
test('🔒 B, E and F are made of the parts of A: the same blocks in the same order', () => {
  const parts = (html) => [...html.matchAll(/data-block="(tg-site-[^"]+)"/g)].map((m) => m[1]), A = parts(draw(cardOf('A, it goes', 'restaurant', 'ru'))); each((c, html, { at }) => assert.deepEqual(parts(html), c.keys.length ? A : A.filter((b) => b !== 'tg-site-keys'), at))
})
test('the press on the way to the site opens the browser of the phone and nothing else', () => {
  const c = cardOf('A, booked', 'restaurant', 'ru'), find = (e) => (e?.props?.['data-site-go'] !== undefined ? e : [e?.props?.children].flat(9).filter((x) => x && typeof x === 'object').map(find).find(Boolean)), a = find(SiteCardView({ card: c, onKey() { throw new Error('a key') } })); let stopped = false
  a.props.onClick({ preventDefault() { stopped = true } }); assert.deepEqual([opened, stopped], [['https://fractera.ai/ru/test-restaurant'], true])
})
