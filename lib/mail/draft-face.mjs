// HOW A REPLY THAT WAITS FOR THE PERSON'S «ДА» LOOKS (core step 1015, part 3; the agreed screens 11, 13, 14; Roma, 2026-12-26, Telegram 4776, 4778). What is kept is the fact (`metadata.draft`, `reply.mjs`), its words are made at
// every reading: a card with its own keys while it waits (the chat tool's `form`), one thin card when it was dealt with. Pure and without node's own modules: the browser draws by it, the bot and the tests read it.
// The text stands in two parts (Roma, 2026-12-26, Telegram 5122; the drawings lang-1…3 he agreed to on 27 December): above what goes, in the language of the other side, and only it is sent; under it the same in the person's own words.
// A text a MATTER wrote is drawn here too (`lib/engine/letter-cards.mjs`): one look for both. It is not always an answer: `what: 'letter'` — somebody it goes to never wrote in that matter, and the words say «письмо».
import { smallCard, stampOf } from '../chat/small-card.mjs'

/** A name whose ending never changes in Russian: «Ответ Педро», but «Ответ: Наталья». */
const still = (who) => who.split(/\s+/).every((x) => !/\p{Script=Cyrillic}/u.test(x) || /[оеуюэ]$/iu.test(x))
const WORDS = {
  ru: {
    mail: 'почта', ask: 'Отправить этот ответ?', to: 'Кому', matter: 'Дело', plan: 'План', send: 'Отправить', change: 'Изменить', no: 'Не отправлять', changing: 'Напишите внизу, что изменить', connect: 'Ввести пароль',
    going: 'Отправляю ответ…', maybe: 'Ушёл ли ответ?', maybeWhy: 'Связь прервалась на середине. Посмотрите папку «Отправленные» в Gmail: сам я второй раз не отправлю.', went: 'Ушёл', notWent: 'Не ушёл',
    whom: 'Кому ответить?', both: 'Обоим', all: 'Всем', next: (names) => `Затем: ${names}`,
    goes: 'Уйдёт этот ответ', mine: 'Только для вас: перевод, он не будет отправлен',
    sent: 'Ответ ушёл', sentAt: 'Отправлено {at}', gone: 'Ответ не отправлен', goneAt: 'Вы отменили его {at}', changed: (who) => `Ответ${still(who) ? '' : ':'} ${who}`, changedAt: 'Изменён по вашим словам', replaced: 'Заменён новым', picked: 'Кому ответить', what: (who) => `Что ответить? ${who}`, didSend: 'Отправил ✅', didNot: 'Хорошо, не отправляю.', shut: 'В этом письме данные для входа: я его не читаю и ответ не готовлю. Целиком оно лежит в Gmail.',
    letter: { ask: 'Отправить это письмо?', goes: 'Уйдёт это письмо', changedAt: 'Изменено по вашим словам', replaced: 'Заменено новым' },
  },
  en: {
    mail: 'mail', ask: 'Send this answer?', to: 'To', matter: 'Matter', plan: 'Plan', send: 'Send', change: 'Change', no: 'Do not send', changing: 'Write below what to change', connect: 'Enter the password',
    going: 'Sending the answer…', maybe: 'Did the answer go?', maybeWhy: 'The connection broke halfway. Look into “Sent” in Gmail: I never send it twice by myself.', went: 'It went', notWent: 'It did not',
    whom: 'Whom to answer?', both: 'Both', all: 'All of them', next: (names) => `Then: ${names}`,
    goes: 'This answer goes', mine: 'For you alone: a translation, it is not sent',
    sent: 'The answer went', sentAt: 'Sent {at}', gone: 'The answer was not sent', goneAt: 'You cancelled it {at}', changed: (who) => `The answer to ${who}`, changedAt: 'Changed by your words', replaced: 'Replaced by a new one', picked: 'Whom to answer', what: (who) => `What to answer? ${who}`, didSend: 'Sent ✅', didNot: 'All right, I do not send it.', shut: 'There is sign-in data in this letter: I do not read it and prepare no answer. The whole letter is in Gmail.',
    letter: { ask: 'Send this letter?', goes: 'This letter goes' },
  },
}
const own = (lang) => String(lang ?? '').split('-')[0]
export const draftWords = (lang) => WORDS[own(lang)] ?? WORDS.en
/** The same for this very text: an answer, or a letter to somebody who has not written yet. Pure. @param {{ what?: string | null } | null | undefined} d @param {string} lang */
export const wordsAs = (d, lang) => { const w = draftWords(lang); return d?.what === 'letter' ? { ...w, ...w.letter } : w }

/** «норвежский букмол» → «норвежском букмоле»: every adjective of the name and the noun that ends it; what stands in brackets («сербский (латиница)») stays as it is. */
const inRussian = (name) => { const [, words, rest = ''] = /^([^(]*?)(\s*\(.*)?$/s.exec(name), all = words.split(' '); return all.map((x, i) => (/[иы]й$/.test(x) ? x.replace(/..$/, 'ом') : i === all.length - 1 && /[бвгджзклмнпрстфхцчшщ]$/.test(x) ? `${x}е` : x)).join(' ') + rest }
/** «на испанском», «in Spanish»; null — a language nobody here can name. Pure. @param {string | null | undefined} code two or three small letters, as the mail says it @param {string} lang the person's own */
export function tongueIn(code, lang) {
  const ru = own(lang) === 'ru'
  let name = null
  try { name = code ? new Intl.DisplayNames([ru ? 'ru' : 'en'], { type: 'language', fallback: 'none' }).of(code) : null } catch { /* no code at all, or a browser that names none */ }
  if (!name || /язык|language|linguistic/i.test(name)) return null
  return ru ? `на ${inRussian(name)}` : `in ${name}`
}
/** Their words without the tongue of this very text: «отправь на испанском» is the word of the key itself, no new wish. Pure. @param {string} said @param {string | null} tongue as `tongueIn` says it */
export const sansTongue = (said, tongue) => (tongue ? said.replace(new RegExp(`\\s*(?<!\\p{L})${tongue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'giu'), '') : said)
/**
 * The two parts of a text that waits for «да»: `body` under `heads.goes` is what is sent, `meaning` under `heads.mine` is for the person alone. The text is in their own language, or nobody said it in it — one part. `was` — the text before their
 * correction: the tool makes the new words bold in both. `send` — the word of the key. Pure.
 * @param {{ text: string, meaning?: string | null, language?: string | null, before?: { text: string, meaning?: string | null } | null, what?: string | null }} d @param {string} lang
 */
export function partsOf(d, lang) {
  const w = wordsAs(d, lang), meaning = d.meaning && d.language !== own(lang) ? d.meaning : null, tongue = meaning ? tongueIn(d.language, lang) : null
  return { send: [w.send, tongue].filter(Boolean).join(' '), tongue, parts: { body: d.text, meaning, heads: { goes: [w.goes, tongue].filter(Boolean).join(', '), mine: w.mine }, ...(d.before ? { was: { body: d.before.text, meaning: d.before.meaning ?? null } } : {}) } }
}

/** States of it that still ask the person something. */
export const LIVE = ['waits', 'change', 'asks', 'pick', 'maybe']
const short = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trim()}…` : t }

/**
 * What the chat tool draws of a kept draft: `form`, `small`, or nothing — then its words stand as an ordinary message (`asks`).
 * @param {any} d `metadata.draft` @param {{ lang: string, zone?: string, base: string }} how `base` — the branch of the mail with its language
 * @returns {{ form?: import('../../_tools/chat/types/chat').ChatForm, small?: import('../../_tools/chat/types/chat').ChatSmall }}
 */
export function drawDraft(d, { lang, zone, base }) {
  const w = wordsAs(d, lang), at = (ms) => stampOf(ms, { lang, zone }), who = d?.who || d?.to || '', href = d?.thread ? `${base}/letters/${d.letter ?? d.thread}` : null
  const thin = (title, line) => ({ small: smallCard({ title: who ? `${title} · ${who}` : title, line, sign: '✉️', href }, { lang, zone }) })
  if (d?.state === 'sent') return thin(w.sent, w.sentAt.replace('{at}', () => at(d.at)))
  if (d?.state === 'gone') return thin(w.gone, w.goneAt.replace('{at}', () => at(d.at)))
  if (d?.state === 'changed') return { small: smallCard({ title: w.changed(who), line: w.changedAt, sign: '✉️' }, { lang, zone }) }
  if (d?.state === 'picked') return { small: smallCard({ title: w.picked, line: d.names ?? '', sign: '✉️' }, { lang, zone }) }
  if (d?.state === 'pick') {
    const list = d.of ?? []
    return { form: { from: w.mail, title: w.whom, sub: d.why || null, keys: [...list.map((c) => ({ label: short(c.line ? `${c.who}: ${c.line}` : c.who, 60), press: `to:${c.id}`, main: true })), { label: list.length > 2 ? w.all : w.both, press: 'to:all' }] } }
  }
  if (!['waits', 'change', 'going', 'maybe'].includes(d?.state)) return {}
  const rows = [{ label: w.to, value: short(d.who ? d.who : d.to, 60), href }, ...(d.rows ?? []).map((r) => ({ label: r.kind === 'plan' ? w.plan : w.matter, value: short(r.title, 60), href: r.href }))]
  // the address itself is seen when it is not the name already: what goes and where is what they allow
  const card = { from: d.box || w.mail, rows }, { send: go, parts } = partsOf(d, lang), next = d.then?.length ? w.next(d.then.flatMap((q) => q.names ?? []).join(', ')) : null
  if (d.state === 'going') return { form: { ...card, ...parts, title: w.going, keys: [] } }
  // «Уйдёт этот ответ» is no word for one that may have gone: its text stands as it was
  if (d.state === 'maybe') return { form: { ...card, body: `«${d.text}»`, meaning: d.meaning || null, title: w.maybe, note: d.note || w.maybeWhy, keys: [{ label: w.went, press: 'went', main: true }, { label: w.notWent, press: 'notwent' }] } }
  const change = d.state === 'change', send = { label: go, press: 'send', main: !change && d.needs !== 'box' }
  return { form: { ...card, ...parts, title: w.ask, sub: change ? w.changing : [d.who && d.to ? d.to : null, next].filter(Boolean).join(' · ') || null, note: d.note || null,
    keys: change ? [send, { label: w.no, press: 'no' }] : [...(d.needs === 'box' ? [{ label: w.connect, href: `${base}/connect`, main: true }] : []), send, { label: w.change, press: 'change' }] } }
}
