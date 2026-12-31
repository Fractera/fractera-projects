# Step 12 (core step 1042) — the browser connection anew, one road for everybody. PLAN with the core's answers, no code yet
Takes the place of plan 11; stands on f761f528. Papers: data folder `1042/road/`.
## 1. Goal, in the person's words
«Экран согласован приступать к строительству этого шага все разрешения даю заранее поэтому можешь продолжать пока всё не закончишь»
## 2. What they see and do, screen by screen (51 and 74, Jev, are not built)
- 46 home: the trouble plate with the hour of the last answer, «Помочь» → 47. Not signed in to Claude: neither it nor the mail plate.
- 47 welcome: «Начать подключение» → limit; «Зачем…» → 48 the request (with «скоро») → 49 the phone («скоро») → 50 what stays theirs → start.
- 52 limit 95 % or more: bar, «Продолжаем», «Напомни» (leads to 47). 53 spent: «Напомни»; the one exception to «from the welcome»: the step and the per cent at the start are kept, the reminder and a return go on from that step.
- 54 avatar: «Выполнено» / «Не понимаю…» → 55 the mail of the profile → 56 new profile → 57 sign-in.
- 58 extension: «Чат открылся» → 68; «Просит войти» → 64; «Значка нигде нет» → 59 three dots (with the store link: send or copy) → 60 the menu → 61 search → 62 its page → 63 Chrome asks → 64 which subscription → 65 the warning → 66 Claude's tabs → 67 «Let's go».
- 68 «Напишите hello»: «Ответил» → the list is asked (up to 50 s, said); none → 64, 55, then 68 again. «Пишет про лимит» → 69, only while the node's limit is not spent.
- 70 two marks and «Открывай» (their press). 71 «Видите картинку?»: «Да» → 72; «Нет» → once more, then the next Chrome, newest first; none left → 54. No Connect paragraph.
- 72 the switch, off, «Дальше». 73 «Браузер подключён», two tasks, «Вернуться в „Личный Штаб“».
## 3. What already exists and is reused
- The chat tool (its `bottom` slot holds the current card), `askChromes`/`openIn`/`pictureOf`, the signed press, the lines of refusals, `newEntry` of `lib/cron/pen.mjs`, the old door's `link`.
- **73 uses a door that exists** (no draft): `POST tg/api/plan {do:"write"}` (`tg/api/plan/route.ts:78-79`) → `write()` (`lib/engine/desk-door.mjs:41`): the text stands as the person's own words in the HQ's chat of the day (screen «План») and, with no open question, bears a matter (`:56`). Added: a flag so a task is never read as the answer to an open question (`:46`), and one `research` run of the born matter (`lib/matters/dispatch.mjs`), since the day chat itself does not search.
- Goes out: the choice by mails, `chrome-name` with its door and codes, `lib/chrome/mail.mjs`, the ladder of marks. The page with the house is `(guestLayer)/chrome-page`: public, `noindex`, no data. Old tables are left unread.
- The limit is read in one function of `lib/chrome/store.mjs`: null or `{used 0-100, resetsAt ISO UTC, window}`; null or a passed `resetsAt` claims nothing. The start never waits for it.
## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| Connected Chromes, the masked mail, the limit, signed in or not | the person's account | `chrome/list` |
| The step where the limit stopped them | the person's | their own presses, kept by us |
| Which Chrome is theirs; the switch | the person's | their «Да, вижу её»; their press |
| Leave to open a page; the page on their screen | the person's | their press signed by the core; `chrome/open` |
| The hour and day of a renewal and of «Напомни» | the person's | `resetsAt` turned by their clock; no clock kept → said so |
| The country and language | the person's | the address of their window; the search reads what they said, else asks |
| Their computer, Chrome, extension, files | the person's device | only what they press and what the tools answer |
## 5. May be impossible (checked)
- No clicks or typing: the contract's «Not in it» (`1042/contract.md`). Hence the sentences below.
- The day chat thinks by `/api/agents/decide` (`lib/engine/think.mjs:23`), a form, no search. A `research` run of a matter born a second ago is not tried: proven on the stand-in first; else 73 says only «Пока я только заведу дело. Свободные часы в Chrome и запись — позже.»
- `limit` is not in `chrome/list` yet. The first-ever empty list brings the mail only after up to 50 s: step 54 waits with words. A new sign-in of the extension changes a Chrome's number: the plate returns. iPhone not tried: no WebKit on this machine.
## Sentences changed (old → new); the words inside the drawings of 46, 52-71 are checked while building, any change is reported
- 48: «Теперь достаточно попросить в Telegram.» → «Скоро будет достаточно попросить в Telegram.»
- 48: «Агент сам ведёт курсор и заполняет поля» → «Скоро: агент сам поведёт курсор и заполнит поля»
- 49: «…а вам присылает снимок и спрашивает перед важным шагом.» → «…и присылает вам снимок. Заполнять и отправлять формы он будет позже.»; «Отправляй», «Исправить» carry «скоро».
- 50: «Агент остановится, позовёт вас и продолжит после вашего шага.» → «Когда агент научится нажимать на сайтах, здесь он будет звать вас.»
- 72: «Включено: в каждом деле агент сначала спросит, можно ли ему отвечать самому.» → «Включено: пока выбор только запоминается.»; the example of the haircut carries «скоро».
- 73: «Агент покажет варианты. Записать или забронировать он сможет только после вашего „Отправляй“.» → «Пока я поищу в интернете и заведу дело. Свободные часы в Chrome и сама запись — позже.»
- 71: the paragraph «Тогда во всех ваших подключённых Chrome появится вопрос с кнопкой Connect…» is removed.
## 6. Order, one commit each, with its proof
1. Drawings and words: the markup of `still-chrome.mjs`/`still-why.mjs` moved as it is, one frame of a Chrome window and one of a phone, scaled to the card, words in ru/en. Proof: common sheets at 390 px beside the drawings.
2. The road 47-73, the list, the limit, the reminder, the page with the house. Proof: all forks on the stand-in (limit 95/spent/unknown/old, empty list, «Нет» twice and two Chromes, refusals, cut network), tests, `check:routes`.
3. Plate 46, the mail plate, the switch on `/browser`, the press of 73. Proof: each on the stand-in, an open question beside a task, the whole prebuild.
## 7. Price, heaviest first
The road ~180k, the outside ~90k, the drawings ~80k: **~350k** of the builder (was ~500k). In use: a list $0.0013, an opening $0.006, per task of 73 one thought and one Sonnet run (not measured).
## 8. Will not
Jev, `switch_browser`, forms or clicks, Safari 15.6, changes to the older element, timers or polling, a real Chrome, a deploy.
