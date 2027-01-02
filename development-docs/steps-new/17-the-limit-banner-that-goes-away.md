# 17. The limit banner that goes away by itself (core step 1043) — APPROVED 2 January 2027, 10:25; parts 1 and 2 are in main since 11:50 (0fd8e086, 6f9358ef), not deployed, seen by nobody
Order: data folder `1043/go-banner.md` (it rules) and `1043/order-limit-banner.md`; this text is the copy of `1043/plan-limit-banner.md`. The architect, verbatim (6984): «продолжай всё … я тебе даю разрешение на все то что ты считаешь нужным»; (6981): «Решать её нужно на максимальном усилий … боюсь что ты начнёшь делать одно сломаешь другое»; (6983): «я уже лимит обновил но избавиться от этого баннера не могу». W is the connection window, `widget-dynamic-browser-connect/connect.client.tsx`.

## 0. What the go of the core added
- Parts 1 and 2, each its own commit, one prebuild for both. Part 3 waits for two fields of the browser element, the core brings them: not begun.
- The open question of section 2 is answered: a new account starts the queue of the secretary and the builder by itself (core step 1007). Nothing is owed there.
- Section 5 is the list to hold; each rule is taken out once and its test is red.
- Pictures at 390 and 320, ru and en, beside the card of today: «Проверяю…», room again, still spent, the hour not known.
- No deploy, no message to the architect, no step in the real Chrome of the architect. Part 1 of the bridge is the next work and is not begun before its word.

## 1. The cause, seen in the code and in our own table at 04:20
The hour lives in a copy of its own, and no good answer touches that copy.
- **Written** at 04:06:10: row `stop` of `tg_chrome_last`, `{ at: welcome, until: 06:30:00 }`. The phone counts the hour from `retryAfter` (`road.mjs:72`) and sends it (W:70), `store.mjs:75` keeps it.
- **Read** at every opening: `store.mjs:136` gives it out, W:97 calls `returned` (`road.mjs:99`), which asks one thing only: has the hour passed.
- **Why three good answers changed nothing:** they went into the rows `list` and `check` (`check.mjs:27`; the last at 04:12:14, 36 %, another `print`). Nobody compares them with `stop`. It is deleted only when the road goes on from another screen (W:71, W:186).
- **«несколько раз сбрасываю его»:** the card has one key, «Напомни в 06:30». It takes the card off this one opening (W:169), writes the reminder (last time at 04:09:18) and leaves `stop`. The next opening draws the card again.
- **«сообщения в чате видны как отвечены»:** a model answered his words at 04:11, so the limit was there, and W:253 only prints the answer.
- **By itself** the card goes at 06:30. 🔔 His reminder rings in the bot at 06:31, while he sleeps. I left it: it is his own press. The core decides.

## 2. Where else the HQ keeps the end of a limit
| Place | How | Verdict |
|---|---|---|
| The show and the choice of the computer, refused at the opening | into the same `stop` | cured by the same mend |
| A question in the middle of a show; the sites; the mail | the keys stay alive, or it is asked anew each time | healthy |
| Home, «Работа в браузере», «Настройки» | `home.mjs:32`: after a refusal nobody asks by himself until the old hour, but the card is a key | same illness, one press cures it |
| The planner | `loop.mjs:668`: his words wait in `tg_facts` until the old hour, and nothing frees them | same illness, and silent; none waits now |
| The secretary and the builder | the queue and its hour are the core's, we draw them | the core's answer is needed: does a new account start the queue? |
| The older element «Браузер» | closed to me | not checked |

## 3. The rule
**A refusal holds only until something newer is known.** A card lifted too early costs one refused press; a card held too long costs an evening like this one.
1. A good answer of `chrome/list` or `chrome/open` newer than `stop` deletes it, in one server function called where both are written (`check.mjs:27`, `route.ts:86`, `:90`). Two moments of the server are compared, never the phone's.
2. The core's word about a new account (`POST /api/hq { do: "account" }`, it exists) deletes it at once. Whether it came tonight I cannot see.
3. W asks once by itself before it draws the card: when opened, when he comes back to the app, after an answer by a model. It is the one check of the whole HQ, at most once a minute, no timer.
4. The reminder goes when he went on with the road or his Chrome is connected. Otherwise it stays: it was promised, and its words are still true.
5. Your leaning holds, and it is simpler: `print` and the per cent need no rule of their own: a refusal carries neither, and any good answer already proves that there is room.

## 4. What he sees (nothing else changes)
- **Opening:** «Проверяю, не обновился ли лимит, до 20 секунд». **There is room:** no card, the step where he stopped, one line «Лимит снова есть, продолжаем».
- **Still spent:** the card with the new hour, keys «Проверить сейчас» (black) and «Напомни в 06:30»; the hour is not known: «Вернуться в «Личный Штаб»» in the place of the second. After «Проверить сейчас» the same check goes, and a refusal is said: «Пока нет, обновится в …».

## 5. What may break, and how it is proven unharmed
| What leans on it | Proof |
|---|---|
| The step he comes back to: welcome, hello, 70, the show; the screen of 95–99 % | `chrome.test.mjs:276–284`, `:261–262` pass untouched; walk `look42 limits spent` |
| A show that has just ended is drawn only without `stop` (W:104); a wish from the bot | new sample for both; `show43`, `wish43 waits` |
| The reminder, its event and its key | `:94–104` untouched; new: it stays while the limit is spent |
| Home, «Работа в браузере», «Настройки»: they never read `stop` (searched) | `truth43`, `widget43` untouched in part 1 |

New: tonight itself, a refusal for 8630 s, then a good answer of another account: no card, no row. Controls: a good answer older than the refusal, a second refusal, no hour: the card stands. The comparison taken out: red. One old line changes in part 1, `:263` (the keys of the card), and one in part 2, `:210`.

## 6. «Done, check it»
The answer is written by a model of «Браузер». W:250 sends it the words and a step number, never the screen or its keys; for this card the number falls back to 1 (W:237), so it spoke of the first step. That name was our own key until 31 December (dee94c3a); no screen has it now in any language.
**The rule:** the question carries the title of the screen and the labels of its keys, from the same function that draws them. The model names only these, letter for letter, or none. So all nine languages need no table: the window speaks Russian or English, and a German answer names the key as it is drawn. «Браузер» must take two fields, `screen` and `keys`: a wish to it through the core. Until then no model is asked while this card stands, the check answers. Proof: sent labels equal drawn labels on every screen, ru and en; then 18 real questions, two a language.

## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| The end of the limit, the account that answers | the node's Claude account, changed by him | the engine's refusal or good answer, the core's word |
| The hour on the card and in the reminder | person | their confirmed clock; not known: the note «по часам узла», as today |
| Which Chrome is his and connected | person | the computer he chose, `chrome/list` |
| That he is looking | person | the window is opened or come back to |
| The language, the names of the keys | person | the language of the window, the label as drawn |
| Which came later, the refusal or the answer | machine | the server's clock, for our two records alone |

## 7. Parts, price, limits
**1.** The card (sections 3, 4), about 10 thousand tokens written. **2.** The home and the planner, about 6. **3.** The names of the keys, about 4 and the wish. Each has its own commit and is shown alone; one prebuild, one deploy by the core. Reading: about 1 million in all. These are estimates; tests and pictures are not timed. **Not checked:** what a refused list costs, a real spent limit after the mend, the text of «Браузер». **Not done:** no new record of the limit for all tools, no change of the show, the sites or the engine.

## 8. Built: parts 1 and 2, 2 January 2027 (in main without the walks, on the core's word of 11:40, data `1043/go-banner-merge.md`; the report: data `1043/banner-report.md`)
**Where.** `lib/chrome/room.mjs` (the one function the news comes to: `roomCame`, and `forgetRoad` for the reminder), `liftStop` in `store.mjs`, `heldBy` and `renewed` in `road.mjs`, the window `connect.client.tsx`, `freed` in `app/api/hq/hq.mjs`, `holdsBack` in `home.mjs`. No timer, no new record of the limit, the show, the sites and the engine are untouched.
**Two places where the plan was read by the builder, to be confirmed by the core:**
- Rule 1 says that a good answer deletes `stop`. So it does for a road stopped at the welcome, as on that night. For a later step the row loses its hour and keeps the step (`free: true`) until the next press: else a check by the home would throw away the step, and the card promises «Продолжим с этого же шага».
- Section 6 says that no model is asked while the card stands, rule 3 says that the window asks after an answer by a model. The order names sections 3 and 4, so rule 3 is built: a model is asked as before, and the check goes after its answer. Until part 3 it can name a wrong key again.
**Smaller:** a refusal of this very minute is not asked anew by itself, by the server's moment; with no hour known and nobody able to say, the step stands, as before. A letter that waits for its text and for the limit at once (`text N; limit`) is not set free: it is no word of the person.
**Proven:** `npm run test:chrome` (41, 20, 18, 18), `test:hq` (5), `loop.test.mjs` (15), `clock-ask.test.mjs` (17), the types. The window itself runs in `chrome.test.mjs` over the real door, with a small stand-in of React's hooks. Twenty-five rules taken out one at a time, each red; a changed comment alone stays green. Old lines changed: `:263`, `:210`, and the base of the tests has the table `tg_facts` now.
The whole prebuild and a real build by `builder -- merge`: RC=0, 787 s; it holds no walk.
**Not proven:** the look of every screen of the two parts, any walk, a real Chrome, a real spent limit, a real change of the account.
