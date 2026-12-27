// WHAT AN ACT AND ITS QUESTIONS LOOK LIKE IN THE BOT (core step 1024; the drawing `bot.png` Roma agreed to on 27 December 2026). One message for each: a bold line, the matters by their hours, the hour that gave way in
// a quote, the reason written down, two keys in one row that open the Mini App. The question about a whole day has no keys there: words and voice answer it. Pure: `live.mjs` sends it, the samples read it.
import { textOf } from './desk.mjs'

const esc = (s) => String(s).replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c])
const WORDS = {
  ru: { what: 'И что случилось?', why: (w) => `Причину записал: ${w}.`, plan: 'Открыть план' },
  en: { what: 'And what happened?', why: (w) => `The reason is written down: ${w}.`, plan: 'Open the plan' },
}
/** So long a message of the bot may be, with room for its marks. */
const LONG = 3600
const cut = (s) => (s.length > LONG ? `${s.slice(0, LONG - 1)}…` : s)

/** @param {{ id: string, kind: string, text: string, about: any, buttons: [string, string][] }} q @param {{ lang: string, href: string }} at `href` — the language of the links → { text, html, buttons } `text` — the same in plain words */
export function botMessage(q, { lang, href }) {
  const w = WORDS[String(lang).startsWith('ru') ? 'ru' : 'en'], a = q.about ?? {}, plan = { label: w.plan, href: `/${href}/tg/plan`, row: 1 }, keys = (one = false) => q.buttons.map(([, label], v) => ({ label, href: `/${href}/tg/ask/${q.id}?v=${v}`, row: one ? 1 : v + 1 }))
  if (q.kind === 'acted') {
    const { head = [q.text], notes = [], why = null } = a.told ?? {}, [title, ...rows] = head.join('\n').split('\n'), done = q.buttons.length > 0, list = done && rows.length > 0 && head[0].includes('\n')
    const top = cut(list ? `${title}\n\n${rows.join('\n')}` : [title, ...rows].join('\n')), quote = notes.length ? cut(notes.join('\n')) : null, tail = why ? w.why(String(why).replace(/[.!\s]+$/, '')) : null
    const html = `${done ? '✅ ' : ''}${list ? `<b>${esc(title)}</b>${esc(top.slice(title.length))}` : esc(top)}`
    return { text: [top, quote, tail].filter(Boolean).join('\n'), html: [html, quote && `<blockquote>${esc(quote)}</blockquote>`, tail && esc(tail)].filter(Boolean).join('\n'), buttons: [...keys(true), plan] }
  }
  if (q.kind === 'day') {
    const [head, what = ''] = String(a.title ?? q.text).split('\n'), line = `${what}${a.sub ? `\n${a.sub}` : ` ${w.what}`}`
    return { text: `${head} ${line}`, html: `🗓 <b>${esc(head)}</b> ${esc(line)}`, buttons: [] }
  }
  // a step of the walk: which one it is and of how many, its hour under it — the words of its keys are the question
  const [first, ...rest] = q.kind === 'each' ? [`${a.strip} · ${a.title}`, a.sub].filter(Boolean) : cut(textOf(q, lang)).split('\n')
  return { text: [first, ...rest].join('\n'), html: [`<b>${esc(first)}</b>`, ...rest.map(esc)].join('\n'), buttons: keys() }
}
/** Words with no key of their own: the list of a day, «closed already». */
export const botLine = (text, { lang, href }) => ({ text, html: esc(cut(text)), buttons: [{ label: WORDS[String(lang).startsWith('ru') ? 'ru' : 'en'].plan, href: `/${href}/tg/plan` }] })
