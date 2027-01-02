# 18. The planner gets the browser when a matter needs it (core step 1043, the bridge) — APPROVED 2 January 2027; part 1 is BUILT, parts 2 to 5 are not begun
Order: data folder `1043/go-bridge.md` (it rules) and `1043/order-bridge-plan.md`; this text is the copy of `1043/plan-bridge.md`. What was not checked stands in section 6 under «Not checked»; nothing there is taken for granted.

## 0. What the go of the core added
- The architect's yes, verbatim: «я тебе даю разрешение на все то что ты считаешь нужным» (6984).
- First, a commit of its own: `momentOf` (`lib/engine/choices.mjs`) and `dayAround` (`lib/day/fit.mjs`) count by the person's confirmed clock, proven with a clock nine hours off.
- Part 1 alone: the common chat, free in both, the end in the matter (A, B, E, F). A taken hour (C) and a clash with the day (D) end for now in the plain question of the hour; nothing of the person's is moved.
- The pack `planner` of the core is ready and live only after the next core build; until then a stand-in of the head returns its shape. The input gets one line right before «The new fact:», only when this HQ has the browser connected: `The sites that book for them: restaurant — «Ресторан, тест», a table; barbershop — «Парикмахерская, тест», a haircut or styling`. No line, no site.
- It returns two events in either order: the thing itself (day, hour, `place`, `meal` or `visit`) and the booking, `what: "runs"`, with no day and no hour, `action: { goal, tool: "site", gives, site: { name, said: [{ about, words, day?, time? }] } }`. The booking is found by its tool, never by its place. Every pair whose words were not said is dropped. No day said: `ask` is «when». A restaurant with no name of its own: `ask` is «where», no site.
- Pictures: taken off by `1043/go-bridge-no-browser.md` (no browser by any road); in their place tests over the markup of every state. One prebuild, no deploy, no step in a real Chrome. The report says which lines under «Not checked» are checked now.

## 0a. Part 1, as it was built (2 January 2027)
- **The clock first**, commit 5235e18a: `wallZone()` of `lib/clock.mjs` is the clock the person confirmed; `momentOf` and `dayAround` count by it, and so does every caller of both: the calendar a day is read from, the key and its press, the proposal of a day, the minute to set off. Nobody confirmed a clock: no hour stands on a key, and words with an hour wait for it as before. Proof: `lib/day/their-clock.test.mjs`, nine hours both ways and over midnight.
- **The booking**: `lib/engine/sites.mjs` (the tool `site`), `lib/engine/site-cards.mjs` (its card, counted at every reading), `site-card.client.tsx` of the day's chat, `do: "site"` at the door `tg/api/plan`. `lib/chrome/show.mjs` knows the action it does and tells every end of it (`over`).
- **The cards**: A, B, E, F are one card of the same parts, the words of section 5. C and D end in B, «Ресторан спрашивает: …»: an hour that does not fit the day, or that nobody could check, is in no pair of what the site is told.
- **Proof**: `npm run test:sites`, over the stand-in of the head and of the engine; every rule taken out once, its test red. The screens were seen by nobody: the core looks at them itself after the deploy.
- **Decided by the builder**: the length is asked before the show opens, for the day is counted by it · the hour chosen on the site is where the visit stands then, for the table is there; no other matter moves · «connected» is a Chrome that was chosen and is switched on; one that is asleep ends as E with its reason · an hour that is not told is left out of every pair whose words name it, rather once too often · what is booked already is never booked again by the same words · a show that vanished with no trace is F, never E · a second booking waits with the line «Chrome занят другой бронью, начну после неё», and «День не проверил» stands beside the question of the site when Geochron was silent · the booked card stands under the talk until something newer is said there, then the matter's own card speaks for it · «Сделаю сам» leaves the visit in the day with no mark of a booking.
- **Mended after the review (2 January 2027, `1043/order-moved-visit.md`)**: the show keeps where its visit stood when the site was told (`stood`). The loop looks at it at the beginning of every turn, and the show itself asks before every move (`stands`), so nothing is sent for an hour the person has left, whichever hand moved the visit; its end is E, «Час этого дела уже другой», and «Ещё раз» tells the new hour.
  A button pressed already is not called back: the visit stays where the person put it, and the record names the day and the hour of the table. No hour told and none chosen on the site: a new hour ends nothing. A visit moved after it is booked stays as it is, the core is asked about it.
- **Not in it, for parts 2 to 5**: when the road stops at a question and the Mini App is closed, nobody tells the person within the five minutes the question lives; afterwards the bot says that it did not work out.

## 1. The goal, his words
- «планировщик должен получить доступ к инструменту управления браузером тогда когда он нужен» (6964)
- «если необходимо двигать расписание это нужно согласовывать. Только человек знает что ему важнее» (6967)
- «в каком браузере я сейчас работаю» (6937)

## 2. Why one phrase had three answers (read in the code, not in the records of that night)
- **Common chat.** Words go to `tg/api/plan` and the pack `planner`, never to the router. `soundAction` (`lib/engine/think.mjs`) knows five tools: person, mail, browser, secretary, builder. `browser` there is a search that brings a list. No tool books, so the booking stayed an event without an hour, and `askInOrder` asked «Когда?».
- **Bot.** The agent ran `npm run browser -- wish`: the road began, but no matter was born and his day was not looked at.
- **Window of the browser.** Words go to the pack `wish`, which the core does not have yet, so `typedLine` answers «Здесь отвечают кнопки».

## 3. What is there and is taken as it is
| File | What it gives | What is added |
|---|---|---|
| `lib/engine/loop.mjs`, `parted` | a letter is taken out of its visit: two events | the same rule for a booking |
| `lib/engine/actions.mjs`, `tools.mjs` | an action with its states, its failure, one key for one job | one tool, `site`, beside `secretary` |
| `lib/engine/questions.mjs` | «Сколько это продлится?»; no «Когда?» for what a tool does itself | nothing |
| `lib/chrome/show.mjs`, `wish.mjs` | the road, «Не отправлять», the check of every word he said | a show knows its action and tells it the end |
| `lib/chrome/sites.mjs` | the three switches, asked of the engine each time | nothing |
| `lib/day/fit.mjs` | does an hour fit, what stands against it, free hours | `other` gets the id of its entry |
| `lib/day/move.mjs`, `asks.mjs` | a move by his press, all or nothing, with the way back | nothing |
| `lib/chrome/which.mjs`, `_tools/tool-computer-pick` | the chosen computer, the window of the choice | a way in by a phrase |

## 4. The road, one for all three places
1. **Who decides that a browser is needed:** the planner's head, in one place. It names the tool `site` only for an act on a site from «Разрешения по сайтам». «Запиши встречу с партнёром» is an event with no action. Code then drops a site that is not in the list and every pair whose words he did not say (`soundWish`, as today).
2. Two events are born: the visit (Sunday 11:00) and the booking, which has no hour of its own. The action holds the site, the pairs and the id of the visit.
3. «Сколько это продлится?» is asked as today.
4. **His day is asked first** (`fitFor`): it costs no Chrome.
   - It fits: the show opens with everything he said, the hour too.
   - It does not: the show opens WITHOUT the hour, so the road stops at the question of the hour. 🔒 An hour that does not fit his day never goes into `said`: with the second switch on it would be sent.
5. **The free hours of the site are the `options` of that question**, each with `iso`. No new tool is needed. The asked hour is not among them: it is taken.
6. Three cases: free in both, the road goes on · taken on the site, its free hours nearest to his are asked of his day, up to six, and up to three that fit are shown · free on the site but he has a matter then, the question of section 5, D.
7. **A matter is moved only by his press, and only after the site has confirmed.** A booking that failed moves nothing.
8. The end goes into the matter as a record with the site's own words. The visit stays alive until its hour.

«Предварительно» is counted, never kept: a visit whose booking is not over yet. So it cannot be left behind by a break.

## 5. What he sees (words; A, C and D are drawn in `drawings/bridge-2.png`, the rest before code)
- **Every card about a site, A to G, says WHICH site it is** (his word 6979): its sign, «Ресторан, тест», `fractera.ai`, and an ordinary key «Перейти на сайт ↗». It opens the page in the browser of his own phone, in the language of his profile (`addressOf`). It needs no Chrome, no signature and no limit, and never touches the tab the agent works in: what the agent has filled in is not seen there.
- **A. Free in both.** Card «Столик в ресторане», «воскресенье, 11:00–11:30», an orange dot «Предварительно, ресторан ещё не подтвердил», keys «Смотреть, как бронирую» (black), «Не отправлять». Then the same card with a green dot: «Забронировано», «Ответ ресторана записан в дело».
- **B. A switch is off.** First one: «Открыть ресторан», one key into the show that exists. Second one: «Всё выбрано, осталось отправить», key «Проверить и отправить». The site asks what he did not say: «Ресторан спрашивает: …», key «Ответить».
- **C. Taken.** «В 11:00 мест нет», «Подходит и ресторану, и твоему дню:», up to three hours in one row, «Другое время», «Не надо». Nothing in common: «В воскресенье общих часов нет», keys «Другой день», «Не надо».
- **D. He has a matter then.** «В 11:00 столик есть, но у тебя “Спортзал”, 10:30–12:00», keys «Перенести “Спортзал” на 13:00», «Столик на 12:30», «Оставить как есть». Under them: «Перенесу, когда ресторан подтвердит». A matter agreed with others (a doctor) has no key to move it.
- **E. «Не вышло».** The reason in words, «Столик не забронирован», keys «Ещё раз», «Сделаю сам», «Снять из дня». Until he presses, the visit stands as «не забронировано».
- **F. The end is not known.** «Кнопку нажал, ответа сайта не увидел. Посмотри вкладку и почту», keys «Пришло», «Не пришло». Nothing is pressed a second time by itself.
- **G. The third switch is off and a matter wishes by itself.** «Дело “…” хочет записаться в “Ресторан, тест”, а проектам это не разрешено», keys «Открыть разрешения», «Не надо».
- **H. The phrase about the browser.** «На связи: Mac, Windows. Открываю на Mac», key «Выбрать другой», then the window of the choice. Nobody there: «Ни одного Chrome на связи», key «Подключить».
- **I. Words typed in the window of the browser.** The show begins in that very window, with the line «Завёл дело «Столик в ресторане»».

## 6. What may be impossible, checked
- **Moving a repeated matter.** `moveAll` refuses everything that repeats. His own example, the gym, is often weekly. Until one day of a series can be moved, D offers only other hours of the table and says why.
- **Free hours without opening the site.** Not possible: they come only inside a show, after the questions before them (`contract-steps.md`, 2). The first switch off: he presses his way to the hour himself.
- **Five minutes.** A question of the site lives five minutes, a show twenty. He answers C or D later: his key begins a new show with the new hour, and it may be taken by then.
- **A press out of the chat.** A press is signed only from an open Mini App. In the bot a key always leads into the show.
- **One show at a time** for the whole HQ: a second booking waits, and he is told.
- **«В каком браузере я сейчас».** The list says which are connected and which is chosen. At which one he sits nobody can see: he shows it in the window of the choice.
- **A mail in his phrase.** The planner keeps his words whole, as for letters today; the road of a wish keeps no address. The action holds only `[mail 1]`, and the address is taken from his words when the site asks.
- **Geochron silent.** The hours of the site are shown with «День не проверил», never as fitting.
- **Not checked:** the text of the pack `planner` (only the router was given to me) · in which order the two pages ask · whether they name a city or a zone · whether `momentOf` (`choices.mjs`) and `dayAround` (`fit.mjs`), which count by the zone of the process, run on his zone · the seconds of one thought of the planner · a real Chrome.
- **Of these checked with part 1:** `momentOf` and `dayAround` alone: they did run by the zone of the process, and count by the person's clock now (`lib/day/their-clock.test.mjs`). The other five lines stand as not checked.
- **Open, for the core:** an unanswered question comes again at 10:00 the next day. For a table of that same morning this is late.

## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| The wish and its words | person | their message in the chat, the bot or the window |
| «В воскресенье», «в 11:00» | person | their confirmed clock; not confirmed: asked (`askClock`), the words wait |
| The hours on the page | the site, by the clock of its place | the `options` of the show; its place is known and has another clock: said beside the hour |
| Their day and matters | person | the calendar of the HQ, hours by their clock |
| The language of the page | person | their profile |
| The computer and Chrome | person | their choice, `chrome/list` |
| Where «Перейти на сайт» opens | person | the browser of the phone in their hand, by a plain link |
| The switches, the press | person | their signed press, kept by the engine |
| The hour of the server | machine | used only to measure how long an answer takes |

## 7. Wishes to others, with their shape
1. **Core, pack `planner`:** `action.tool` may be `site`, with `site: { name: "restaurant" | "barbershop", said: [{ about, words, day?, time? }] }` (the shape of `pack-wish.md`). In the text: when to name it, and that the booking and the visit are two events.
2. **Core, pack `wish`:** not needed then. One reader for three places, and the window sends its words to the planner.
3. **Core, router:** one booking on a site is `new`. Today the schema gives «driving the browser» to `element`. A new desk `browser` for the phrase about the browser; code answers it. `router.bench` gets both phrases and «запиши встречу с партнёром».
4. **Engine e7xco:** nothing. By the contract a taken hour comes back with `said: null` and the free `options`.
5. **Geochron:** nothing now. Later: several hours asked in one call.

A core build and a deploy are asked of him apart. He tries the restaurant first in the common chat, when part 1 stands, not in the window of the connection.

## 8. The parts, each shown to him alone
| Part | What he can try | Proof |
|---|---|---|
| 1 | common chat, free in both, the end in the matter (A, B, E, F) | `test:engine`, `test:chrome`; the partner's meeting opens no browser; a clock nine hours off; a break in the middle leaves no «предварительно» |
| 2 | taken: hours that fit both (C) | the stand-in with a taken hour; Geochron silent |
| 3 | moving by his press (D) | no press, nothing moved; a failed booking, nothing moved; a doctor and a weekly gym have no key |
| 4 | the same from the bot and the window (I) | one phrase in three places gives one and the same matter |
| 5 | the phrase about the browser, the third switch (H, G) | two computers, one, none; a matter's own wish refused |

Each rule is taken out once and its test must go red. Pictures at 390 and 320, ru and en, beside the drawings. Part 1 needs wish 1; until then it runs on a stand-in of the head. A booking in his real Chrome is the last proof, by his word.

## 9. Price
- **One booking:** 52 to 86 seconds and 1.6 to 2.2 cents of the plan (the engine's own measure), with one thought of the planner, not measured. A show begun anew adds 12 to 14 seconds.
- **The build, an estimate after step 15:** part 1 about 30 thousand tokens written, part 3 about 20, parts 2, 4 and 5 about 12 each, in all about 90 thousand and 2 to 3 million read. Writing alone is about 11 minutes; tests, pictures and the prebuild come on top and are not timed. In dollars I have not counted it.

## 10. Decided by me; one word of his changes it
- What he says himself is his own wish, though a matter is born of it: the third switch is not asked. It holds what a matter begins by itself: its clock, a step, a run of the secretary.
- The other matter moves after the site has confirmed, not before.
- The planner says «ты», the window of the browser «вы», as each does today.

Not in it: the search and the choice among restaurants, other sites, payment, moving one day of a series.
