# 15. Permissions for sites and their three switches (core step 1043, part W2) — BUILT 2 January 2027, waits for the deploy of the core together with the engine
Order: data folder `1043/order-sites.md`, drawing `drawings/sites-1.png`, `contract-steps.md`. Copy: data `1043/plan-sites.md`.
## 1. The goal, the person's words
«у нас есть список разрешенных действий на сайте в этом списке по дефолту без возможности удалить будут два этих сайта» (6812); «будем считать что они согласованы отправляй их в работу» (6820).
## 2. What they see and do
- S1 «Разрешения по сайтам», reached from `/browser` (the key is not on the drawing): «Ресторан, тест», «Парикмахерская, тест», «Ваши сайты: Пока пусто», «Чего агент не делает никогда».
- S2 a site, switches off: «Разрешено», three switches, «Попробуйте сказать», «удалить его нельзя»; the second switch is grey while the first is off.
- S3 the same screen with switches on, the words under each as drawn.
- The wish, said in the bot chat or in the field of the browser window. Switch 1 off: every question is a screen, what was said stands marked, one press confirms. On: the agent goes by the words; not said or not free → that one question screen, then it goes on. It never guesses.
- Switch 2 off: summary, one press sends. On: it sends and says what it did (the end screen that stands).
- Switch 3 off: a project's wish is refused and the person hears it. On: the same road under switches 1 and 2.
- Without a drawing: the key to S1, the marked answer, the third switch's refusal, a wish from the bot (one button that opens the show).
## 3. Reused
`question.client.tsx`, `show.mjs`, `question.mjs`, `site.mjs`, `press.ts`, `neighbour.mjs`, the computer pick, shadcn `switch`, `item`, `card`, the stand-in `show.stand.mjs`. New: `sites.mjs`, `wish.mjs` (words → site, what was said, dates), door `browser/api/sites`, widget `browser-sites`, a command for the bot.
## Who keeps a switch
The ENGINE keeps the one record, because the right is checked where the press happens. The HQ asks it (`list`, no press) and draws the answer; it keeps a copy for the first paint only, shown as «checking», and decides nothing by it. ON: a press signed by the core, its `what` naming site, switch and «on». OFF: no press. Switch 1 off drops switch 2. A forged «on» (no press, a used one, another site's) is refused.
## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| The wish | person | their message to the bot or in the window; a project's task |
| «в субботу», the hour | person | their phone's zone, else the zone they confirmed; not known → asked; never the machine's |
| Language, version of the page | person | their profile |
| The switches | person | their signed press, kept by the engine |
| Which computer, Chrome open | person | their chosen computer, `chrome/list` |
| Days and hours free | the test page in their Chrome | the engine's `options` |
| The mail | person | masked from the node, or typed |
## 5. What may be impossible — checked
- Moving without a press: today every move needs one (contract section 1); section 5: an answer said beforehand «nothing of it is built». Switch 1, switch 2, bot and project wishes need the engine.
- A press is signed only from a Mini App launch (`browser/api/browser/route.ts`). A wish in the bot has none: while the engine has no standing right, the bot answers with a button.
- The engine cannot tell who made a wish: switch 3 is held by the HQ code alone.
- The window's chat understands no words after the hello (`connect.client.tsx`, `onSend`): the wish needs one small model call.
- A project's wish with the computer asleep or Chrome closed cannot run; the person is told.
## Wishes to e7xco's contract
1. `chrome/sites` `list` and `set` (press for on, `what` written out). 2. Moves without a press under switch 1; the button that may send only under switch 2, else by press. 3. `open` takes `said` (words, dates as ISO); the answer marks the option it matched, or answers it itself under switch 1. 4. A miss or a taken value stops at the question. 5. Per site for all nine languages; the answer says which moves it made. 6. The act that lets a page go after «Не отправлять».
## Two small ones of V-2, riding here
- Let go: «Не отправлять» calls the engine's new act (its section to come); until then the Chrome is held to five minutes, as now.
- The mail: masked is true NOW (`question.client.tsx`, `masked`; commit 9c900053, 23:04 UTC). `end-held` and `end-unknown` were shot at 22:57, before it. Both shots are retaken, with a test that no whole mail is in the talk.
## 6. Order and proof
1. Engine contract agreed. 2. S1–S3 with the door: walks 390/320 ru/en beside the drawing; forged «on» red; switch 2 locked. 3. The wish and dates: a clock nine hours off, no zone → question. 4. The road: each switch on and off on both test pages by the stand-in; not said, not free, project refused. 5. Prebuild once, no deploy.
## 7. Price
Road under the switches ~30k written (heaviest), wish ~20k, screens ~20k, proofs ~15k; about 85k written, 1.5–2.5 million read. A run: the stand-in took `open` 11 s, a move 5 s, about 40–60 s and 1 cent of the plan a site; a real Chrome is slower; the wish under half a cent.
## 8. Not done
No other site, no adding or removing a site, no paying or accounts, no real Chrome, no deploy, no change of the engine, no screen beside the named ones.
## 9. What came of it
Built by `1043/go-sites.md` and `1043/contract-sites.md`, which correct this plan: the switches are kept by the engine alone, the road is led by our server, `stop` frees the Chrome. What was decided on the way and how it is proven — `current-step.md`, «Step 15». Left: the pack `wish` of the core (`backlog.md`).
