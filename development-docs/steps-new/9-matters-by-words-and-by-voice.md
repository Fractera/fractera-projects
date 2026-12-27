# Step 9 — Matters are closed, moved, shown and brought back by words and by voice (core step 1024)
Planned 2026-12-27, agreed the same day for commits a and b. The whole plan: `1024/PLAN.md` in this element's data folder; the contract: `1024/task.md` beside it. Serves: none. Pass: main.
## 1. The goal, in his words
«Взаимодействие с делами и в основном чате и в чате дела должно происходить при помощи голосовых в том числе … управление делами это не должно превращаться в рутину» (Telegram 5164). On the drawings: «Да подобное решение выглядит потрясающе, главное чтобы работал также».
## 2. What he will see, by the six drawings
- `own`: a matter closed by words, a small card with «Вернуть»; a closed one named again; the list of the day.
- `ill`: the day falls through, one question, the names of the matters, three ways.
- `moved`: all moved by one word, the taken hour said, «Вернуть всё»; one question about the people who wait.
- `each`: one by one, «3 из 3», four keys or words.
- `matter`: the same in a matter's own chat, about another matter too, and taken back.
- `bot`: the same in the bot by voice.
## 3. What exists and is reused
The head `planner` (live, gives `acts`), the engine's hand, `tg_questions`, `fit.mjs`, `sameName`, the small card, the waiting card `ChatFormView`, `sendWithButtons`, the window `tg/ask`.
## 4. What today's code makes impossible (probed on a throwaway database)
- An image of events and entries alone: a closed event ends again at the next fact (`takeIn`); the planned rows and whole entries are kept too.
- A row `acted` in state `news`: showing turns it into `said`, a press is refused.
- Words in a closed matter: the head is never asked (`loop.mjs:484`).
- A question about the day beside another open one: silent up to 15 minutes.
- One image for several matters: erasing one of them empties it; so one row a matter.
- «Every matter of today» by `cardsOn`: takes drafts and matters late since other days.
## 5. The order, each part with its proof
a. pure code: 87 of 87 answers by value · b. acts, image, back: the power cut at every write · c. `day`, `each`, `tell` and the mover · d. a matter's chat, the bot, the command `acts` · e. the screens at 390 px beside the drawings · f. his ten phrases in three chats with the real head.
Branch `w-1024-acts` from `main`; three windows, ending after b, d, f. `mail-foundation` rests.
## 6. The price
About 150 thousand tokens of writing (b, the heaviest, 40), about 180 calls, about an hour of my work without the node's builds; the head 20 cents a walk, 60 at most.
## 7. What will not be done
Letters, a shift of the whole day by an hour, a new head, erasing by an act, a change of «стоп», a deploy.
## 8. Agreed
2026-12-27, 13:46: the core judged the plan, commits a and b may be built (`1024/ANSWERS-1.md`). Commits c to f wait for Roma's word on (a) to (h) of the whole plan; the chat tool 1.15.0 comes from the core before e.
