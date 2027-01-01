// A STAND-IN OF THE ENGINE THAT LEADS A PAGE (core step 1043, part V-2), by `1043/contract-steps.md` with the shapes of its section 7, for the tests and for the walk of the screens; the site never loads it. No Chrome, no model.
// Two pages nobody has described to the code of the show: made up here alone, one with a question of smoking, one in a language that is not the person's. Every kind of question stands on them, and one kind that the contract does not name.
//   engine(story) → { act(input) → { answer } | { refusal, status }, shows }   `story.breaks` — { <which question, from 0>: { by, back, again?: which question is asked anew, left? } }, each breaks once · `story.until` — ms a question waits · `story.front` · `story.page` — which page opens
// 🔒 What a press is signed for is counted here by the words of the contract, not by our own function.
import { createHash } from 'node:crypto'

const o = (name, local = null, more = {}) => ({ name, local, iso: null, on: false, ...more })
const q = (page, local, kind, more = {}) => ({ question: { page, local }, kind, must: true, options: [], field: null, go: null, other: [], ...more })
const day = (n) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10)

/** @type {Record<string, { end: { page: string, local: string | null }, asks: any[] }>} */
export const PAGES = {
  boat: {
    end: { page: 'Your place is held.\nThe letter could not be sent.', local: 'Место за вами.\nПисьмо отправить не удалось.' },
    asks: [
      q('Smoking deck?', 'Палуба для курящих?', 'yes_no', { options: [o('Yes, I smoke', 'Да, я курю'), o('No smoking', 'Нет, не курю')] }),
      q('Anything to take along?', 'Что взять с собой?', 'many', { must: false, options: [o(' Wool  “blanket” ', 'Шерстяной плед', { on: true }), o('Binoculars', 'Бинокль'), o('A very long name of a thing that never fits into one line of a narrow phone', 'Очень длинное название вещи, которое не помещается в одну строку узкого телефона')] }),
      q('Day of the trip', 'День поездки', 'day', { options: [o('Fri, January 1', null, { iso: day(0) }), o('Sat, January 2', null, { iso: day(1) }), o('Sun, January 3', null, { iso: day(2) })], other: [{ name: 'Mon, January 4 (full)', role: 'button' }] }),
      q('Departure', 'Отправление', 'time', { options: [o('11:30 AM', null, { iso: '11:30' }), o('6:05 PM', null, { iso: '18:05' })], other: [{ name: '2:00 PM', role: 'button' }] }),
      q('How windy may it be?', 'Какой ветер вам подходит?', 'scale', { options: [o('calm', 'штиль'), o('breeze', 'лёгкий'), o('storm', 'шторм')] }),
      q('Your weight, kg', 'Ваш вес, кг', 'number', { field: { name: 'Weight', type: 'number' } }),
      q('A word to the captain', 'Слово капитану', 'text', { must: false, field: { name: 'Note', type: 'text' } }),
      q('Email', 'Почта', 'mail', { field: { name: 'Email', type: 'mail' }, account: true }),
      q('', null, 'send', { go: { name: 'Hold my place', local: 'Занять место' } }),
    ],
  },
  studio: {
    end: { page: 'Teşekkürler, kaydınız alındı.', local: 'Спасибо, ваша запись принята.' },
    asks: [
      q('Hangi gün?', 'В какой день?', 'day', { field: { name: 'Gün', type: 'day' } }),
      q('Saat kaçta?', 'В котором часу?', 'time', { field: { name: 'Saat', type: 'time' } }),
      q('Kaç kişi?', 'Сколько человек?', 'number', { options: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map((n) => o(n)) }),
      q('Çamur türleri', 'Виды глины', 'many', { options: [o('Kırmızı kil', 'Красная глина'), o('Porselen', 'Фарфор')] }),
      q('Resmi kutuya sürükleyin', 'Перетащите картинку в рамку', 'unknown', { must: false }),
      q('Adım 1 / 2', 'Шаг 1 из 2', 'step', { go: { name: 'İleri', local: 'Далее' } }),
      q('E-posta', 'Электронная почта', 'mail', { field: { name: 'E-posta', type: 'mail' } }),
      q('Kaydı gönder', 'Отправить запись', 'send', { go: { name: 'Gönder', local: 'Отправить' } }),
    ],
  },
}
/** The page speaks the person's language: its words need no others. */
const SPEAKS = { boat: 'en', studio: 'tr' }
const local = (s, x) => (s.lang === SPEAKS[s.page] ? { ...x, local: null } : x)
const MASKED = 'ad…@example.com'
const no = (why, code = 'not_allowed', more = {}) => ({ status: 409, refusal: { code, why: `${why}: x`, ...more } })
const signedFor = (...words) => createHash('sha256').update(words.join(' ')).digest('hex')

export function engine(story = {}) {
  const shows = new Map(), broken = new Set()
  let made = 0
  const answer = (s, broke = null) => {
    const page = PAGES[s.page], chosen = s.chosen.map(({ at: _, ...c }) => c)
    if (s.at >= page.asks.length) { s.ended = true; return { answer: { show: s.show, ended: true, outcome: story.outcome ?? 'told', said: story.outcome === 'unknown' ? null : local(s, page.end), chosen, broke } } }
    const { account, ...raw } = page.asks[s.at], ask = { ...raw, question: local(s, raw.question), options: raw.options.map((x) => local(s, x)), go: raw.go && local(s, raw.go) }
    return { answer: { show: s.show, move: s.move, url: s.url, chrome: { name: 'Browser 1', system: 'macOS' }, front: story.front !== false, ...ask, chosen, account: account ? MASKED : null, until: new Date(Date.now() + (story.until ?? 300_000)).toISOString(), broke } }
  }
  const act = (input) => {
    const { do: what, press } = input
    if (what === 'open') {
      if (press !== 'press:plain') return no('press_foreign')
      const s = { show: `show-${++made}-${'a'.repeat(20)}`, page: story.page ?? 'boat', url: input.url, lang: input.lang?.split('-')[0], back: null, at: 0, move: 1, chosen: [], ended: false }
      shows.set(s.show, s)
      return answer(s)
    }
    const s = shows.get(input.show), value = what === 'pick' ? JSON.stringify(input.options) : what === 'type' ? input.value : what === 'press' ? input.button : undefined
    if (!s) return no('show_gone')
    if (s.ended) return no('show_used')
    if (press !== `press:${signedFor('chrome/show', what, input.show, input.move, ...(value === undefined ? [] : [value]))}`) return no('press_foreign')
    if (input.move !== s.move) return no('move_old')
    const ask = PAGES[s.page].asks[s.at], names = ask.options.map((x) => x.name), bad = no('bad', 'bad_request')
    const fits = { pick: () => names.length && input.options.every((n) => names.includes(n)) && (ask.kind === 'many' ? input.options.length || !ask.must : input.options.length === 1), type: () => ask.field && typeof input.value === 'string' && input.value, skip: () => !ask.must || ask.kind === 'unknown', press: () => ask.go && input.button === ask.go.name }[what]
    if (!fits?.()) return bad
    s.move++
    const b = story.breaks?.[s.at], broke = b && !broken.has(s.at) ? { by: 'chrome', back: 'same_tab', left: false, ...b, again: b.again === undefined ? null : PAGES[s.page].asks[b.again].question.page } : null
    if (broke) broken.add(s.at)
    if (broke?.back === null) return answer(s, broke)
    // one element for each answer, a pressed button too; no `iso`, and of typed words only a mail comes back, masked
    const typed = what === 'type', picked = what === 'pick' ? ask.options.filter((x) => input.options.includes(x.name)) : what === 'press' ? [ask.go] : []
    s.chosen.push({ at: s.at, question: local(s, ask.question), answers: picked.map(({ name, ...x }) => ({ name, local: local(s, x).local })), typed, text: typed && ask.kind === 'mail' ? MASKED : null, passed: what === 'skip' })
    s.at = s.back ?? s.at + 1; s.back = null
    if (b && broke && b.again !== undefined) { s.chosen = s.chosen.filter((c) => c.at !== b.again); s.back = s.at; s.at = b.again }
    return answer(s, broke)
  }
  return { act, shows }
}
