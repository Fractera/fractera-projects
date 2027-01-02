// A STAND-IN OF THE ENGINE THAT LEADS A PAGE (core step 1043, part V-2), by `1043/contract-steps.md` with the shapes of its section 7, for the tests and for the walk of the screens; the site never loads it. No Chrome, no model.
// Two pages nobody has described to the code of the show: made up here alone, one with a question of smoking, one in a language that is not the person's. Every kind of question stands on them, and one kind that the contract does not name.
//   engine(story) → { act(input) → { answer } | { refusal, status }, shows }   `story.breaks` — { <which question, from 0>: { by, back, again?: which question is asked anew, left? } }, each breaks once · `story.until` — ms a question waits · `story.front` · `story.page` — which page opens
//   part W2 (`1043/contract-sites.md`): `sites(input)` — `chrome/sites` with its three switches a site (`story.switches` — how they stand at first, { steps, send, projects } of every site), `said` of `open`, `said` and `go_on` of a question, `go`, `stop`, `by`.
//   Nothing understands words here, so a question of the page `table` names the words that mean its answer (`means`), and a pair of the person's answers a question whose `about` it bears.
// 🔒 What a press is signed for is counted here by the words of the contract, not by our own function.
import { createHash } from 'node:crypto'

const o = (name, local = null, more = {}) => ({ name, local, iso: null, on: false, ...more })
const q = (page, local, kind, more = {}) => ({ question: { page, local }, kind, must: true, options: [], field: null, go: null, other: [], ...more })

/** @type {Record<string, { end: { page: string, local: string | null }, asks: any[] }>} */
export const PAGES = {
  boat: {
    end: { page: 'Your place is held.\nThe letter could not be sent.', local: 'Место за вами.\nПисьмо отправить не удалось.' },
    asks: [
      q('Smoking deck?', 'Палуба для курящих?', 'yes_no', { options: [o('Yes, I smoke', 'Да, я курю'), o('No smoking', 'Нет, не курю')] }),
      q('Anything to take along?', 'Что взять с собой?', 'many', { must: false, options: [o(' Wool  “blanket” ', 'Шерстяной плед', { on: true }), o('Binoculars', 'Бинокль'), o('A very long name of a thing that never fits into one line of a narrow phone', 'Очень длинное название вещи, которое не помещается в одну строку узкого телефона')] }),
      q('Day of the trip', 'День поездки', 'day', { options: [o('Fri, January 1', null, { iso: '2027-01-01' }), o('Sat, January 2', null, { iso: '2027-01-02' }), o('Sun, January 3', null, { iso: '2027-01-03' })], other: [{ name: 'Mon, January 4 (full)', role: 'button' }] }),
      q('Departure', 'Отправление', 'time', { options: [o('11:30 AM', null, { iso: '11:30' }), o('6:05 PM', null, { iso: '18:05' })], other: [{ name: '2:00 PM', role: 'button' }] }),
      q('How windy may it be?', 'Какой ветер вам подходит?', 'scale', { options: [o('calm', 'штиль'), o('breeze', 'лёгкий'), o('storm', 'шторм')] }),
      q('Your weight, kg', 'Ваш вес, кг', 'number', { field: { name: 'Weight', type: 'number' } }),
      q('A word to the captain', 'Слово капитану', 'text', { must: false, field: { name: 'Note', type: 'text' } }),
      q('Email', 'Почта', 'mail', { field: { name: 'Email', type: 'mail' }, account: true }),
      q('', null, 'send', { go: { name: 'Hold my place', local: 'Занять место' } }),
    ],
  },
  table: {
    end: { page: 'Thank you, Roman. Your table is booked.', local: 'Спасибо, Роман. Столик за вами.' },
    asks: [
      q('Where would you like to sit?', 'Где вы хотите сидеть?', 'one', { about: /сидеть|seat/, means: { Inside: /внутри|inside/, Outside: /снаружи|outside/ }, options: [o('Inside', 'Внутри'), o('Outside', 'Снаружи')] }),
      q('How many people?', 'Сколько вас будет?', 'number', { about: /сколько|many/, means: { 2: /двоих|two/, 4: /четверых|four/ }, options: ['1', '2', '3', '4'].map((n) => o(n)) }),
      q('Which day?', 'Какой день?', 'day', { about: /день|day/, options: [o('Saturday, January 9', null, { iso: '2027-01-09' }), o('Sunday, January 10', null, { iso: '2027-01-10' })] }),
      q('What time?', 'В какое время?', 'time', { about: /время|time/, options: [o('11:30 AM', null, { iso: '11:30' }), o('6:30 PM', null, { iso: '18:30' })], other: [{ name: '1:00 PM', role: 'button' }] }),
      q('Anything to add?', 'Что-нибудь добавить?', 'many', { about: /добавить|add/, must: false, means: { 'High chair': /стул|chair/ }, options: [o('High chair', 'Детский стул'), o('Window seat', 'Место у окна')] }),
      q('Your name', 'Ваше имя', 'text', { about: /имя|name/, field: { name: 'Name', type: 'text' } }),
      q('Where should we send the confirmation?', 'Куда отправить подтверждение?', 'mail', { about: /почта|mail/, field: { name: 'Email', type: 'mail' }, account: true }),
      q('Is everything right?', 'Всё верно?', 'send', { go: { name: 'Book', local: 'Забронировать' } }),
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
      q('Adım 1 / 2', 'Шаг 1 из 2', 'step', { go: { name: 'İleri', local: 'Далее' }, harmless: true }),
      q('E-posta', 'Электронная почта', 'mail', { field: { name: 'E-posta', type: 'mail' } }),
      q('Kaydı gönder', 'Отправить запись', 'send', { go: { name: 'Gönder', local: 'Отправить' } }),
    ],
  },
}
/** The page speaks the person's language: its words need no others. */
const SPEAKS = { boat: 'en', table: 'en', studio: 'tr' }
const local = (s, x) => (s.lang === SPEAKS[s.page] ? { ...x, local: null } : x)
const MASKED = 'ad…@example.com'
const no = (why, code = 'not_allowed', more = {}) => ({ status: 409, refusal: { code, why: `${why}: x`, ...more } })
const signedFor = (...words) => createHash('sha256').update(words.join(' ')).digest('hex')

const SITES = ['fractera.ai/test-barbershop', 'fractera.ai/test-restaurant'], SWITCHES = ['steps', 'send', 'projects']
const siteOf = (url) => SITES.find((x) => url.replace(/^https:\/\/fractera\.ai\/(?:[a-z]{2}\/)?/, 'fractera.ai/') === x)

export function engine(story = {}) {
  const shows = new Map(), broken = new Set(), turned = new Map(SITES.map((x) => [x, { steps: false, send: false, projects: false, changed: null, ...story.switches }])), spent = new Set()
  let made = 0
  /** `chrome/sites` */
  const sites = ({ do: what, site, switch: name, to, press, ...rest }) => {
    const list = { answer: { sites: SITES.map((x) => ({ site: x, ...turned.get(x) })) } }, bad = no('bad', 'bad_request')
    if (Object.keys(rest).length) return bad
    if (what === 'list') return site || name || to || press ? bad : list
    const t = turned.get(site)
    if (what !== 'set' || !t || !SWITCHES.includes(name) || !['on', 'off'].includes(to)) return bad
    if (to === 'off') { if (press !== undefined) return bad; t[name] = false; if (name === 'steps') t.send = false } else {
      if (name === 'send' && !t.steps) return no('steps_first')
      if (!press) return no('press_none')
      if (press !== `press:${createHash('sha256').update(`chrome/sites set ${site} ${name} on`).digest('hex')}`) return no('press_foreign')
      if (spent.has(press) && story.once) return no('press_used')
      spent.add(press); t[name] = true
    }
    t.changed = new Date().toISOString()
    return sites({ do: 'list' })
  }
  /** What was said of this question beforehand: the contract's `said`, by the rules of its sections 2 and 3. */
  const saidOf = (s, ask) => {
    for (const [at, p] of s.said.entries()) {
      if (s.used.has(at) || !ask.about?.test(p.about)) continue
      if (ask.options.length) {
        const fit = ask.options.filter((x) => (x.iso ? x.iso === p.iso : ask.means?.[x.name]?.test(p.words)))
        if (fit.length && (ask.kind === 'many' || fit.length === 1)) return { at, options: fit.map((x) => x.name) }
      } else if (ask.field && (!['day', 'time'].includes(ask.field.type) || p.iso)) return { at, options: null }
    }
    return null
  }
  /** By which switch it would go by itself now. */
  const goOn = (s, ask, said) => {
    const t = turned.get(s.site)
    if (said) return t.steps ? 'steps' : null
    if (!ask.go || ask.options.length || ask.field || s.doubt) return null
    return t.send ? 'send' : t.steps && ask.harmless && !s.chosen.some((c) => c.typed) ? 'steps' : null
  }
  const answer = (s, broke = null) => {
    const page = PAGES[s.page], chosen = s.chosen.map(({ at: _, ...c }) => c)
    if (s.at >= page.asks.length) { s.ended = true; return { answer: { show: s.show, ended: true, outcome: story.outcome ?? 'told', said: story.outcome === 'unknown' ? null : local(s, page.end), chosen, broke } } }
    const { account, about, means, harmless, ...raw } = page.asks[s.at], said = saidOf(s, page.asks[s.at]), ask = { ...raw, question: local(s, raw.question), options: raw.options.map((x) => local(s, x)), go: raw.go && local(s, raw.go) }
    return { answer: { show: s.show, move: s.move, url: s.url, chrome: { name: 'Browser 1', system: 'macOS' }, front: story.front !== false, ...ask, chosen, account: account ? MASKED : null, said, go_on: goOn(s, page.asks[s.at], said), until: new Date(Date.now() + (story.until ?? 300_000)).toISOString(), broke } }
  }
  const act = (input) => {
    const { do: what, press } = input
    if (what === 'open') {
      const site = siteOf(input.url), said = input.said ?? []
      if (input.said !== undefined && !(Array.isArray(said) && said.length >= 1 && said.length <= 20 && said.every((p) => p.about && p.words && Object.keys(p).every((k) => ['about', 'words', 'iso'].includes(k)) && (p.iso === undefined || /^(\d{4}-\d{2}-\d{2}|\d{2}:\d{2})$/.test(p.iso))))) return no('bad', 'bad_request')
      if (press === undefined) {
        if (!said.length || !turned.get(site).steps) return no('press_none')
        if ([...shows.values()].some((x) => !x.ended)) return no('chair_taken', 'busy', { retryAfter: 240 })
      } else if (press !== 'press:plain') return no('press_foreign')
      const s = { show: `show-${++made}-${'a'.repeat(20)}`, page: story.page ?? 'boat', url: input.url, lang: input.lang?.split('-')[0], back: null, at: 0, move: 1, chosen: [], ended: false, site, said, used: new Set() }
      shows.set(s.show, s)
      return answer(s)
    }
    const s = shows.get(input.show)
    if (what === 'stop') { if (Object.keys(input).sort().join() !== 'do,show') return no('bad', 'bad_request'); const stopped = Boolean(s && !s.ended); if (s) s.ended = true; return { answer: { show: input.show, ended: true, stopped } } }
    if (what === 'go') {
      if (Object.keys(input).sort().join() !== 'do,move,show') return no('bad', 'bad_request')
      if (!s) return no('show_gone')
      if (s.ended) return no('show_used')
      if (input.move !== s.move) return no('move_old')
      const ask = PAGES[s.page].asks[s.at], said = saidOf(s, ask), by = goOn(s, ask, said), p = said && s.said[said.at]
      if (!by) return no('press_needed')
      return made1(s, said ? (said.options ? { do: 'pick', options: said.options } : { do: 'type', value: p.iso ?? p.words }) : { do: 'press', button: ask.go.name }, by)
    }
    const value = what === 'pick' ? JSON.stringify(input.options) : what === 'type' ? input.value : what === 'press' ? input.button : undefined
    if (!s) return no('show_gone')
    if (s.ended) return no('show_used')
    if (press !== `press:${signedFor('chrome/show', what, input.show, input.move, ...(value === undefined ? [] : [value]))}`) return no('press_foreign')
    if (input.move !== s.move) return no('move_old')
    return made1(s, input, 'press')
  }
  const made1 = (s, input, by) => {
    const what = input.do, ask = PAGES[s.page].asks[s.at], names = ask.options.map((x) => x.name), bad = no('bad', 'bad_request')
    const fits = { pick: () => names.length && input.options.every((n) => names.includes(n)) && (ask.kind === 'many' ? input.options.length || !ask.must : input.options.length === 1), type: () => ask.field && typeof input.value === 'string' && input.value, skip: () => !ask.must || ask.kind === 'unknown', press: () => ask.go && input.button === ask.go.name }[what]
    if (!fits?.()) return bad
    s.move++
    const b = story.breaks?.[s.at], broke = b && !broken.has(s.at) ? { by: 'chrome', back: 'same_tab', left: false, ...b, again: b.again === undefined ? null : PAGES[s.page].asks[b.again].question.page } : null
    if (broke) broken.add(s.at)
    if (broke?.back === null) return answer(s, broke)
    const was = saidOf(s, ask); if (was) s.used.add(was.at)
    // one element for each answer, a pressed button too; no `iso`, and of typed words only a mail comes back, masked
    const typed = what === 'type', picked = what === 'pick' ? ask.options.filter((x) => input.options.includes(x.name)) : what === 'press' ? [ask.go] : []
    s.chosen.push({ at: s.at, question: local(s, ask.question), answers: picked.map(({ name, ...x }) => ({ name, local: local(s, x).local })), typed, text: typed && ask.kind === 'mail' ? (input.value === 'account' ? MASKED : input.value.replace(/^(.{1,2})[^@]*/, '$1…')) : null, passed: what === 'skip', by })
    s.at = s.back ?? s.at + 1; s.back = null
    if (b && broke && b.again !== undefined) { s.chosen = s.chosen.filter((c) => c.at !== b.again); s.back = s.at; s.at = b.again }
    return answer(s, broke)
  }
  return { act, sites, shows, turned }
}
