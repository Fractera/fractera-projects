# Step 11 (core step 1042, part 2) — the first launch of the browser out of the Personal HQ. PLAN, agreed (31 December 2026, «Разрешаю» 01:40; the core's answers 01:58, `1042/answers.md` in the data folder, hold wherever another paper differs)

## Goal, in the person's words
«сейчас мне интересует только сам процесс запуска … пока делаем только это». They press in the HQ, see their Chromes with a green point where work is
possible now, choose one, a page opens in it, the HQ says what stands on it, with the picture. No mail, forms, documents or settings.

## What they see, screen by screen (drawings in the data folder `1042/drawings`)
1. The connect window asks `chrome/list` by itself as it opens, while the greeting stands: a Chrome in the answer → drawing 1 at once (being in the list proves steps 1-3). Empty → steps 1-4 as today's instructions; «Сделал, проверь» asks again («Проверяю браузер», up to 50 s and more). An empty list is step 4 with the masked account, paints nothing green (marks 1-3 stay as walked), one line names both causes: the window of that profile is closed (open it, wait half a minute), or its extension is signed in to another Claude account.
2. Drawing 1: keys 🟢 «mail» · 🟢 «Новый Chrome, ещё без имени» · ⚪ «mail · нет связи» (a press says how to bring it back) · «Не знаю, покажи мне их». One Chrome is a list of one. The mail alone everywhere: no profile name, nothing about it from the older element. Marks: 1-3 done, 4 now.
3. Drawing 2, in the chosen Chrome: «Чей это Chrome?», the field, «Сохранить»; a Chrome that remembers its name says it and asks nothing. Then the list again, one press being one opening, with «Записал: <mail>. Какой открыть?» above the keys.
4. Drawing 3: site, whose Chrome, picture, sentence, «Вернуться к делу» (`/tg`), «Управление браузером» (`/browser`); only now all five marks are green.
5. «Не знаю, покажи мне их»: drawing 2 in every green Chrome, one by one, one signature each. Refusals: one line per steady word of the contract, today's look. Keys of a finished step close.
6. Words or a photo typed into the window: on steps 1-3 as today while `browser-gate` is there; from the list on, a fixed line without a model: which Chromes the last check saw and when, that here the keys answer, and a question in words goes to the chat of the HQ.

## Reused
The connect window (chat tool, marks, drawings, `oneKeyboard`), the signed press of the core (`browser/api/browser`, `signed`), `neighbourFetch("provides:chrome-open")` (pair key by the word `chrome-open`), own database, the look of today's refusals.

## Files and parts, one commit each, in the order A → B → C → D → E
A part that goes a third over its price, or a thing that does not go → stop and say so. Pictures are put beside their drawings once, at the end of a part. After A, B and C one line to the core each; after C stop: the core walks the whole road before D and E.
- A. `lib/chrome/{neighbour,store,words}`, door `browser/api/chrome` (list, open, `look` polled so no request of the phone lasts over 90 s; the picture passed through: `files[].url` of `chrome/open` is a path on that element's port, taken with the same pair key, lives a day, 1440×778 jpg; the phone sees neither the key nor the port), tables: names by Chrome number, one-time codes (hashed). Proof: tests on a stand-in of the two doors by the contract (empty, one, three, every refusal word, `working`, busy).
- B. `widget-dynamic-browser-connect`: screens 1 and 3 above; the calls to `browser-gate` leave this window. Proof: each built screen beside its drawing, phones equally wide; presses walked on the stand-in.
- C. A branch of its own, not locked by the gate, so no file of the template changes: public page `/<lang>/chrome-name` and door `/<lang>/chrome-name/api/name`, which guards itself. Its lock is the code: bound to the Chrome number, 10 minutes, one save, a limit of tries; shows and takes a name only. Not indexed, not in the site map, not in `llms.txt`. One name is one line: a name already kept under another number drops the old number (no grey twin; three sign-ins of the extension gave three numbers, a restart of Chrome is not measured). Proof: beside drawing 2; a stranger without a code, a late and a used code are refused; every `/browser` path stays locked.
- D. The contradictions below, by the looks of `drawings/4-home.png` and `5-work.png` (without the profile). Proof: the home, settings and `/browser` with the new element present and absent.
- E. Safari 15.6. Begins with the trial build: does `browserslist` safari 15.6 lower Next's chunk; it does not → stop there and say so. Then `overrides` `mdast-util-gfm-autolink-literal` 2.0.0 (2.0.1 carries a lookbehind); rewrite the lookbehinds of my `lib/` that reach a screen; `chat` and `thread-timeline` come from the core as new versions when it says, by `npm run tool:take`, never edited; `scripts/check-old-safari.mjs` after the build, red on `(?<=`, `(?<!`, `static{` in built chunks, spoiled once on purpose.

## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| Which Chromes can be worked in now | the person's | their extension, asked by `chrome/list` under the node's Claude account |
| The Google mail of a Chrome | the person's | they type it on the page opened in that Chrome; its own storage remembers it |
| Leave to open a page | the person's | their press in Telegram, signed by the core, one per opening |
| What stands on the page, the picture | the person's device | `chrome/open`, from the answers of the browser tools |
| The language | the person's | the address of their window (`/<lang>/`) |
| The Claude account shown in step 4 | the machine's sign-in, the same one the extension must hold | `account` of `chrome/list`, masked |

## May be impossible (checked here)
- Lookbehind in built chunks: found in 3 (chat markdown, `lib/artifacts/text.mjs`, gfm autolink 2.0.1); `static{`: 1 chunk of Next. Sources also in `_tools/chat` (chat-bubbles:91) and `_tools/thread-timeline` (:86): the core's tools, I ask for new versions, not edit them.
- Next 16.2.0 targets safari 16.4 (its doc `supported-browsers.md`); whether 15.6 lowers Next's chunk only a trial build says. Tailwind v4 is made for Safari 16.4+: built CSS holds 134 `color-mix(in oklab` — on macOS 12 windows will fill, some colours may be off.
- A new connection gives a new number (contract): after it a named Chrome shows as new until it is opened and reports its name again; then the old number goes.
- A node with no public address cannot open the name page: `chrome/open` refuses private addresses. One line says so.

## Contradictions with the old element (stays as it is), smallest remedy
Nothing vanishes from the home (the person, 26 December, of a plate that went away: «всё исчезло»). The home plate and the settings row keep their places and today's looks, both lead to the connect window, their words come from our own record of the last answer: nothing opened yet → today's look of a browser not connected; opened → «Браузер на связи», the mail, when it was checked.
«Управление браузером» leads to `/browser`, whose part about the state speaks from the same record; «Проверить сейчас» asks `chrome/list`.
The switch «Мой браузер», `/browser/why`, `/browser/journal` and the bot's word after a change of account stay untouched.

## Price and limits
Heaviest first: B with its pictures (~120k tokens), C (~70k), E with trial builds (~60k), A (~60k), D (~20k). One use: a list $0.0013 (measured), an opening not measured (12 Haiku steps); naming adds one opening. The week's limit may hold the builder.

## Will not
No mail, forms, clicks, documents, settings or switches; nothing of the older element changed; no real Chrome opened in proof; no merge or deploy of mine.
