// THE MARKS AND THE LASTING NAMES OF A CHECKLIST'S LINES (step 8, part 2), pure. The text is the shape of Roma's tap, not his row. Every rule stands
// beside its negative control.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withoutAnswers, withoutMarks, wrongMarks } from './marks.mjs'
import { nameLines, printedAnswers } from './names.mjs'
import { foldAnswers, isLive, readBody, saidOf, tasksOf } from './tasks.mjs'
import { liveBody, plainText, shownBody } from './text.mjs'

const TITLE = 'Чек-лист крана'
const OLD = `## До магазина

- [ ] Сфотографировать старый кран
- [ ] Замерить резьбу. Обычно это 1/2", 3/4" или 1".

### Вариант 1

- [ ] Фото крана и ценника
- [ ] Цена

### Вариант 2

- [ ] Фото крана и ценника
- [ ] Цена
`
const THREAD = tasksOf(OLD)[1]
const given = [{ part: THREAD.key, line: THREAD.words, says: ['ticked', '«полдюйма»'], ticked: true }]
const old = { title: TITLE, body: OLD }
const named = (o) => { const r = nameLines({ title: TITLE, ...o }); assert.ok(r.body, JSON.stringify(r.errors)); return r }

test('a mark gives a line its field, wherever its name stands; the words are the words', () => {
  const t = tasksOf('- [ ] Фото {photo} {#k3f9}\n- [ ] Цена {#kaaa} {number: €}\n- [ ] Резьба {choice: 1/2 | 3/4 | 1}\n- [ ] Кран {text: бренд и модель}\n- [x] Просто\n  вторая строка {Photo}\n- [ ] Привет, {имя}')
  assert.deepEqual(t.map((x) => x.words), ['Фото', 'Цена', 'Резьба', 'Кран', 'Просто вторая строка', 'Привет, {имя}'])
  assert.deepEqual(t.map((x) => x.field), [{ kind: 'photo' }, { kind: 'number', unit: '€' }, { kind: 'choice', options: ['1/2', '3/4', '1'] }, { kind: 'text', label: 'бренд и модель' }, { kind: 'photo' }, null])
  assert.deepEqual([t[0].key, t[1].key], ['k3f9', 'kaaa'])
  assert.notEqual(t[2].key, t[2].written, 'a line with no name is known by its place')
})

test('a stranger, a machine and the clipboard read no mark; code keeps what is written in it', () => {
  const body = '- [ ] Цена {number: €} {#k3f9}\n- [ ] Два\n  слова {photo}\n\n```\n- [ ] код {photo}\n```\n\nЗаказ {number}'
  const a = { tool: 'artifact-markdown', title: 'x', body }
  assert.equal(shownBody(a), '- [ ] Цена\n- [ ] Два\n  слова\n\n```\n- [ ] код {photo}\n```\n\nЗаказ {number}')
  assert.match(liveBody(a), /\{number: €\} \{#k3f9\}/, 'negative control: the owner\'s screen does get them')
  assert.equal(plainText(body).split('\n')[0], '☐ Цена')
  assert.equal(isLive({ tool: a.tool, body }), true)
})

test('every line gets a name of its own; the same words get the same name; the text for a stranger is what it was', () => {
  const r = named({ body: OLD })
  const t = tasksOf(r.body)
  assert.equal(new Set(t.map((x) => x.written)).size, 6)
  assert.ok(t.every((x) => /^k[0-9a-z]{3,}$/.test(x.written)))
  assert.equal(withoutMarks(r.body), OLD)
  assert.equal(named({ body: r.body, prior: { title: TITLE, body: r.body } }).body, r.body, 'written again — not a letter moves')
  assert.equal(named({ body: OLD, prior: { title: TITLE, body: r.body } }).body, r.body, 'the names forgotten, the words the same — the same names')
})

test('an old line with an answer is named by the key the table knows; reworded and moved, the answer stands at it', () => {
  const kept = named({ body: `## Резьба\n\n- [ ] Какая резьба у трубы? {choice: 1/2 | 3/4 | 1} {#${THREAD.key}}\n- [ ] Цена {number: €}\n`, prior: old, answered: given })
  assert.equal(kept.kept, 1)
  const rows = [{ n: 1, id: 'a', artifact: 'x', part: THREAD.key, field: 'words', value: 'полдюйма', line: THREAD.words, base: 0, device: 'd', author: 'p', at: 5 }]
  const [line] = tasksOf(kept.body)
  const s = foldAnswers(kept.body, rows)
  assert.deepEqual(saidOf(s.parts[line.key], line.field), ['«полдюйма»'])
  const lost = foldAnswers(withoutMarks(kept.body), rows)
  assert.deepEqual([Object.keys(lost.parts).length, lost.old.map((o) => o.text)], [0, ['полдюйма']], 'negative control: without its name the answer falls off the line')
})

test('a body that lost an answered line is refused with the answer and the line to keep; --drop lets it go on the person\'s word', () => {
  const without = OLD.replace(/- \[ \] Замерить.*\n/, '')
  const r = nameLines({ body: without, title: TITLE, prior: old, answered: given })
  assert.equal(r.errors.length, 1)
  assert.match(r.errors[0], /«полдюйма»/)
  assert.ok(r.errors[0].includes(`- [ ] ${THREAD.words} {#${THREAD.key}}`), r.errors[0])
  assert.match(r.errors[0], new RegExp(`--drop ${THREAD.key}`))
  assert.ok(named({ body: OLD, prior: old, answered: given }).body, 'negative control: the same body with the line goes in')
  assert.ok(named({ body: without, prior: old, answered: given, drop: [THREAD.key] }).body)
  assert.ok(named({ body: without, prior: old, answered: [] }).body, 'nobody answered it — it may go')
  assert.match(nameLines({ body: OLD, title: TITLE, prior: old, answered: given, drop: ['kzzz'] }).errors[0], /no answered line has this name/)
})

test('a line copied with its name: the one that asks the same keeps it; reworded both — refused', () => {
  const first = named({ body: OLD, prior: old, answered: given }).body
  const answered = [{ ...given[0] }]
  const line = first.split('\n').find((l) => l.includes(THREAD.key))
  const copied = named({ body: `- [ ] Замерить вторую резьбу {#${THREAD.key}}\n${first}`, prior: { title: TITLE, body: first }, answered })
  assert.ok(copied.body.includes(line), 'the first of the two is a new line')
  assert.equal(new Set(tasksOf(copied.body).map((t) => t.key)).size, 7)
  const both = `- [ ] Одна {#${THREAD.key}}\n- [ ] Другая {#${THREAD.key}}\n`
  assert.match(nameLines({ body: both, title: TITLE, prior: { title: TITLE, body: first }, answered })?.errors[0], /stands on 2 lines/)
})

test('a square the person ticked by hand is not printed ticked; one the secretary ticks is', () => {
  const body = OLD.replaceAll('- [ ]', '- [x]')
  const squares = tasksOf(named({ body, prior: old, answered: given }).body).map((t) => t.on)
  assert.deepEqual(squares, [true, false, true, true, true, true])
})

test('a mark written wrong is named with its line and written right; plain words are left alone', () => {
  const says = (line) => wrongMarks(line).map((x) => x.fix)
  assert.deepEqual(says('- [ ] Резьба {select: 1/2, 3/4, 1}'), ['- [ ] Резьба {choice: 1/2 | 3/4 | 1}'])
  assert.deepEqual(says('- [ ] Резьба {choice: 1/2, 3/4}'), ['- [ ] Резьба {choice: 1/2 | 3/4}'])
  assert.deepEqual(says('- [ ] Снимок {фото}'), ['- [ ] Снимок {photo}'])
  assert.deepEqual(says('- [ ] Дата {date: дд.мм}'), ['- [ ] Дата {text: дд.мм}'])
  assert.deepEqual(says('- [ ] {photo} Снимок'), ['- [ ] Снимок {photo}'])
  assert.deepEqual(says('- [ ] Цена и фото {number: €} {photo}'), ['- [ ] Цена и фото {number: €}\n- [ ] Цена и фото {photo}'])
  assert.deepEqual(says('- Цена {number: €}'), ['- [ ] Цена {number: €}'])
  assert.deepEqual(says(`- [ ] Кран {choice: ${'слово '.repeat(20)}| шаровой}`), [`- [ ] Кран {choice: ${'слово '.repeat(13).trim()} | шаровой}`])
  assert.equal(wrongMarks('Первая\n\n- [ ] Цена {цена: €}')[0].line, 3)
  for (const fine of ['- [ ] Цена {number: €}', '- [ ] Письмо {имя}', 'Заказ {number}', '```\n- Цена {photo}\n```', '- [ ] Метка `{photo}` в тексте', '- Просто пункт']) assert.deepEqual(says(fine), [], fine)
})

test('the answers shown between the lines never enter a text; a public text that would print them is seen', () => {
  const back = withoutAnswers(`- [ ] Цена {number: €} {#k3f9}\n  ⟦12,90 € · 23 Dec 10:40⟧\n- [ ] Кран {#kaaa} ⟦«Бугатти»⟧\nТекст`)
  assert.deepEqual(back, { body: '- [ ] Цена {number: €} {#k3f9}\n- [ ] Кран {#kaaa}\nТекст', dropped: 2 })
  assert.deepEqual(printedAnswers('- [ ] Резьба (труба полдюйма, пластик)', '- [ ] Резьба', ['Труба полдюйма, пластик.', '12,90']), ['Труба полдюйма, пластик.'])
  assert.deepEqual(printedAnswers('- [ ] Труба полдюйма', '- [ ] Труба полдюйма', ['труба полдюйма']), [], 'negative control: it stood there before')
})

test('the text its owner reads where the lines do not live: their ticks and answers stand in it, no mark, no name; the signs in their words draw nothing', () => {
  const body = '## Магазин\n\n- [ ] Фото {photo} {#k001}\n- [ ] Цена {number: €} {#k002}\n- [x] Кран\n  шаровой {text: модель} {#k003}\n- [ ] Резьба {choice: 1/2 | 3/4} {#k004}\n- [ ] Пусто {#k005}\n\n```\n- [ ] код {photo}\n```\n'
  let n = 0
  const row = (part, field, value) => ({ n: ++n, id: `r${n}`, artifact: 'a', part, field, value, line: '', base: 0, device: 'd', author: 'p', at: 1 })
  const state = foldAnswers(body, [row('k001', 'tick', '1'), row('k001', 'photo', 'media-0001'), row('k001', 'photo', 'media-0002'), row('k002', 'number', '12,90'),
    row('k003', 'tick', '0'), row('k003', 'words', 'модель *X_1* [новая]\nhttps://shop.es/a_b_c'), row('k004', 'choice', '3/4')])
  const read = readBody(body, state, (k) => `${k} фото`)
  assert.equal(read, '## Магазин\n\n- [x] Фото — 2 фото\n- [ ] Цена — 12,90 €\n- [ ] Кран\n  шаровой — «модель \\*X\\_1\\* \\[новая\\] / <https://shop.es/a_b_c>»\n- [ ] Резьба — 3/4\n- [ ] Пусто\n\n```\n- [ ] код {photo}\n```\n')
  assert.equal(readBody(body.replaceAll('\n', '\r\n'), state, (k) => `${k} фото`), read, 'a file written with other line ends reads the same')
  assert.equal(readBody(body, foldAnswers(body, [])), withoutMarks(body), 'negative control: nothing given — the text a stranger reads')
  assert.equal(readBody('Просто текст', foldAnswers('Просто текст', [])), 'Просто текст')
})
