# Current step

**Step 1015 ACTIVE, the letters and the matters, part 2, the HQ's side (since 2026-12-27; part 1, commits 1-7, 7b and 9, is accepted by the core).** Roma's yes, card da1ac145: «Да но последовательно , Я думаю там будет медленнее и немножко дороже но зато качество будет
выше? Если ты тоже согласен то начинай что одну часть потом другую, Сначала фундамент потом разбор»; the drawings, card d29df406: «Да». The papers lie in this element's data folder `1015-mail/`, in this order of weight: `part-2-task.md`,
`part-6-examples.json` (version 4, by the name of an example), `CORE-ANSWERS.md`, `PLAN.md` section 5. Above them stands `part-2-screens.md` (27 December, 20:21). Commits 10-13c, 8a-8d (the drawings 1a-1c, 2a, 3a, 56) and the first half of 8e (lang-1…3 in the mail's own talk) are done; then the same card for a letter a MATTER writes (`permit`, the core's yes of 21:46), two mends of the core, the pictures (8f) of 8, a stop, and 14.

## Letter to my next session (step 1015, 2026-12-27, 21:50: the core said yes to the card of a letter a MATTER writes, with edges: build it now, then two mends, the pictures, the stop)
**The word of the core, 27 December, 20:21:** "Build process: AGREED PLAN (node step 999): build exactly it and nothing beside it; a step that turns out impossible, a screen left out or a new one: stop and tell the core before the code. Core step 1015, part 2 of the mail, the screens. Your commits
10-13b are ACCEPTED: checked by the core on its own copy and walked whole on the real bench of the mail. Read 1015-mail/part-2-screens.md in your data folder first: the answers to your four questions, the bench file, commit 13c (three small things), then commit 8 with its pictures drawn beside
built. Stop after 8: record, patches, a report of at most ten lines. In your copy, branch mail-foundation; no deploy, no merge, no next build. The person's language: Russian (ru)." The architect's word for these screens, card d29df406, 27 December, 09:59: «Да» to this question:
«Принимаем все восемь экранов: пять про письма, "Проверьте разбор" и два про браузер с его Gmail? … Потом строю».
**Where:** this copy, `.builder`, branch `mail-foundation`; never the live folder. Not yours: a deploy, a merge, a `next build`, a call of a model, a real mailbox, a word to Roma in Telegram. Answer in Russian, masculine; documents and commits in English. One patch a commit into `1015-mail/patches/`.
**Next action: build the card of a letter a MATTER writes (the question `permit`), 8e's second half, by the core's word of 27 December, 21:46** (the answer to `1015-mail/8e-questions.md`), verbatim: "yes to all four, with these edges. 1) Yes. «ответ» only when EVERYBODY it goes to has written in this matter before; one new address among them makes it «письмо». 2) Yes, one question a text, one yes sends one letter. «Нет» or a change of one ends no other; the order is the order they were written in; a power cut between two loses none and sends none twice (a sample for it). 3) Yes, I change the pack `planner`: `letter.meaning` is the whole text in the person's language, line by line, empty when it is in that language already. It goes live together with your code, never before it. A question that is already open that day holds a short sense: it stays the old question to its end, the head «перевод» never stands over a short sense. 4) Yes, with one step before it: the letter's own event when that has an hour ahead, else the matter's next one ahead, else no row. «Кому» as you say. Build `permit` by this. 8a-8d are looked at by the core: the samples are green, my own breaks red. Two mends, one small commit before your report: 5) `offersOver`: three letters offered, one finds another matter, the card says «Добавить 2 письма?», the row of «Ждут вас» and the text in the base still say 3. The text follows the number (`questionIs(q, { text })`). 6) `unsure` in `tools.mjs`: a quiet matter («не напоминай») uses up its fact `unsure:<hash>` without asking, so after it is brought back nobody is ever asked whether the letter went. See the quiet BEFORE the fact is taken; a sample: quiet, a look, brought back, a look, one question."
**The plan, by file and line:**
- 🔒 The head «перевод» never over a short sense: `soundAction` (`think.mjs:48`) marks the letter `whole: true`, for this code comes live with the new pack; `byInstrument` (`actions.mjs:70`) carries the mark into `input`, `tools.mjs:43` sends `a.input` whole to the mail, so the mark is taken out there. A draft without it was written before: it is asked as the old question, with no card. An old open question about several texts lives to its end.
- «Нет» to one ends no other: `loop.mjs:383-386` cancels the letter's whole event, and `settleActions` then every letter of it: only when no other live letter stands in that event. The order is the order they were written in. The sample: two texts, the power cut at every write, each goes once.
- Nobody tried a `meaning` over 400 characters at the mail's own door: a letter of 1500 with its translation in the walk on her real bench, before the stop; she refuses it: tell the core.
- `lib/engine/think.mjs:48`: `meaning: str(…, 400)` becomes `body(…, 4000)`: a translation keeps its lines. `mail-in.mjs:26` `wanted`: the goal first, for a whole translation is not «what our letter wanted». The bot's message stays as it is (`questions.mjs:260`, cut at 160), about one text.
- `hold` (`questions.mjs:249-263`): one question a text, the first of `drafts(…)`; line 255 (asked anew about all of them together) goes. `about = { actions: [{ id, hash }], card }`: the card keeps what was shown (whom, `text`, `meaning`, `language`, answer or letter, the plan, `was`), as 8b keeps its words; it cannot part from the hash, for a draft that changed ends its question (`settleQuestions`, 292). The others are named at the drawing, «Затем: …», out of `tg_actions` in `draft`.
- `was`: the latest earlier `permit` of the same action, its card's text and meaning. Their words under an open question end it as `answered` with those words (`loop.mjs:187`), not as `gone`: so «Ответ Педро / Изменён по вашим словам» is: no key was pressed and a later `permit` names the same action.
- «ответ» when everybody of `to` has a letter here (`tg_letters`: `mine = 0`, `state = 'here'`), «Кому» leads to the last of them; else «письмо». «План»: the letter's own event when it has an hour ahead, else the matter's next live one with an entry ahead, else no row; `planRow` and `onDay` of `lib/mail/beside.mjs`.
- `letter-cards.mjs`: `CARDED` and `askCard`; drawn by `partsOf` of `lib/mail/draft-face.mjs`, the one maker of the two parts, the key's word and `tongue`: give it the words for «письмо». Keys: send `act:<id>:0`; «Изменить» `act:<id>:2`, to which `answer.mjs:24` says `no-button` today: for a card it sets `about.change` (as `loop.mjs:146` rewrites `about`), then «Напишите внизу, что изменить» with send and «Не отправлять» (`act:<id>:1`), as the mail's card does. Thin after a key: `answeredAs`, as the other questions.
- The person's own address: `tools.own()` (`tools.mjs:47, 85`), never asked inside the hand; silent: «из вашей почты». Said aloud: `acts-read.mjs:106` takes «отправь на испанском» as `hearDraft` does.
- One text to two people is one action and one card (`acts.test.mjs:119-146`, `forks.test.mjs:150, 251` stand); look at what turns red when each text is asked by itself.
- **After it, one small commit, the core's two mends (5 and 6 of its word):** `offersOver` (`look-back.mjs:260`): the question's text in the base follows the number; `unsure` (`tools.mjs:164-172`): `about(…, 'unsure:<hash>')` takes the fact before the hand sees `isQuiet(file)` (169): the quiet is looked at before it.
- **8e, first half = 8aef90df, how it works:** the draft keeps `language` and, after a correction, `before` (the text and the translation that stood there); `drawDraft` gives the tool `heads` and `was`; `tongueIn` says «на испанском» and is silent about a language nobody can name; what is sent is the text alone, by its hash as before.
- **Decided in 8e, tell the core in the report:** the address stays in the quiet line under the question as on screen 11, the drawing has none: the yes is for these words to this address; a name that declines stands after a colon, «Ответ: Наталья», for «Ответ Наталья» is no Russian; «Ушёл ли ответ?» keeps its look, «Уйдёт этот ответ» would not be true there; «отправь на испанском» in words is the key, another language is not; the row «План» says «в четверг» as drawn, wherever the mail draws it.
- **Proofs of 8e, first half:** 23 samples of `reply.test.mjs`, 0 fail, six new, by the contract's own three replies; the types clean; 22 spoils of the code, 22 red; the whole prebuild over 8aef90df: 166 checks, 165 green, the one red was the word guard over a line of the record before this one, and `npm run check:words` is green over this one. Not checked: the look (8f), a press on a live screen, a live mail.
- **8d = 56ed75f9, how it works:** the mail says `maybe` → `tookIn` (`tools.mjs`) keeps beside each such address `since`; `unsure` asks at a later look, when `looked` is after `since` and the address is `maybe` still, one question an address (`about.address`, `about.card`), its id is kept in `asked`, so it is asked once for ever. `BESIDE` in `hand.mjs` = `letters`, `maybe`: they hold nothing and end nobody; `NOT_ITS_OWN` is the same for a query. `itWent` (`questions.mjs`) ends it with `sent` or `heard`, whatever was pressed before, and the card is the thin line. `resend` and `settled` of an action are lists of addresses now.
- **Decided in 8d, tell the core in the report:** it rings once in the bot, by day, as every question of the engine does, in the words «Басилио: не знаю, ушло ли письмо. …» with the button into the matter, and no check brings it again; the end «чтобы Басилио не получил два» stands only for a firm in quotes («не получила»), for nobody has told us of a person whether it is he or she, so under the picture 56 the built card says «чтобы не пришло два одинаковых»; two unknown are two cards; an answer that came proves that the letter went («Басилио: пришёл ответ»), though the box never shows it; the second letter broke off too: it is asked about anew.
  Found on the way and mended here: the planner was shown «Добавить 3 письма?» in the place of the matter's own question, when that one was asked earlier (`inputOf` in `loop.mjs`).
- **Proofs of 8d:** 15 samples of `mail-job.test.mjs`, 0 fail, five of them new: the words of the drawing, both keys to their end, found later, found on the second look and nobody asked, an answer, two at once beside «Ушло …», the night; the power cut at every write of the whole way, the asking included; the types clean; 22 spoils of the code, 21 red and one green, for that rule is watched twice (asked once: by the look and again inside the hand). The whole prebuild over 56ed75f9: **read its end first**, `/tmp/kub97-snap/56ed75f9.txt` must say `red 0`. The 33 runs beside the prebuild (`rest.sh`) are due once, over the last commit of 8. Not checked: the look (8f), a press on a live screen, the bot's message.
- **8c = 0d729e04, how it works:** `letterSteps` (`letter-cards.mjs`) → by the event's id what its step says, laid over the steps by `fileOf` (`tg/_libs/threads.ts`); null — the step is not drawn. The keys under an opened step: `letter-keys.client.tsx`, pressed by `useActs`; the step is read anew and stays open. `besideOf` reads for the talk and for the history alike.
- **Decided in 8c, tell the core in the report:** what this matter wrote is one step, as the drawing has it: «Письмо троим: Педро, Басилио, «Мебель Юг»» in the place of «Отправлено: <the aim> → <addresses>» (the aim stands under the opened step), and the lines «Вы для Педро…» of the same letters are not drawn beside it; until that line stands the letter itself says it, with «Открыть письмо» alone, for what this matter wrote is of no other one. Taken out, a step keeps who wrote and where it went, none of its words. A closed one says «В письме ключ или код, поэтому здесь его слов нет.» and has «Не из этого дела» alone. «Отметить место здесь» is not offered under a letter: the drawing has none.
- **Proofs of 8c:** the drawing held word for word in `letter-cards.test.mjs` (15 samples, 0 fail); the types clean; 22 spoils, 21 red and one green, for that rule is watched twice (a guess has no words of its own, so it is not drawn whatever its state is); the whole prebuild over 0d729e04, 166 checks, red 0. Not checked: the look (8f), a press on a live screen.
- **8b = eb4ae9be, how it works:** a question of a matter that is a card of its talk is made by `askCard` (`letter-cards.mjs`) for the talk (`drawLetters`, id `asks-<question>`, at `created_at`) and for whoever came by `?ask=` (`tg/api/ask` gives `card`, `asked.client.ts` puts it at the end of the talk instead of its hour, once). `partly.mjs` counts one letter over all its actions; its words stand in `about.card`.
- **Decided in 8b, tell the core in the report:** «Добавить 3 письма?» stands beside the matter's own question (`holds` in `hand.mjs`): it rings nowhere (no drawing shows a message of the bot), holds nothing, no other question ends it, no words in the talk answer it, more letters found change its number, it is over by itself when each letter found a matter or the matter is closed, and in «Ждут вас» it never hides the matter's own question; three letters are named, then «и ещё 4».
  «письмо не получила» is said only of a firm, whose name stands in quotes of its own; of a person nobody told us he or she, so it is «Педро: письмо не дошло, …». «Не отправлять» (`drop`) writes to nobody, leaves the line «Не отправлять: …», and a letter that waits for no answer is over with it. The bot's words of a failed letter are as before, only the two keys are new. The person's own address is asked of the mail once, at the first failure, and
  kept in `result.from`; the mail silent: «из вашей почты».
- **Proofs of 8b:** the whole prebuild over its snapshot, 166 checks, red 0; the types clean; 20 spoils of the code, each red; both drawings held word for word in `letter-cards.test.mjs` and `mail-job.test.mjs`; the 33 runs beside the prebuild over `/tmp/kub97-snap/eb4ae9be`: all `exit 0`, read at 21:12. Not checked: the look of the cards (the pictures are 8f), `?ask=` on a live screen.
- **The tools are here, 8f1fb03f** (the core's patch, chat 1.16.0 and thread-timeline 1.5.0): `strip: 'came' | 'fail'`, `rows[].failed` (then `label` is what a screen reader says, `aside` the quiet word; never with `done`), `step.sign: 'letter'`, `step.why`. The core drew 1a, 1b, 3a with them at 390 and 320 points and they agree. Never a hand in `_tools/`, never `tool:take` from here (it writes into the live folder).
- **The pictures, all by one script,** `1015-mail/built/<name>.png`, the drawing on the left: a bench (`<data>/998-artifact/bench/`: `setup.mjs`, `stand.mjs`, `post.mjs`, `dev.sh`; `/tmp/kub97-bench10` is the last one, its server is down), a matter «Ремонт комода» with the lines of the drawing (10:05 «Узнай у мастеров, сколько стоит починить», 10:12 «Написал троим: …»), the letter of «Педро» at 12:31 (`pedro@muebles.example`, «Педро. 60 €, в четверг в 10:00. Направляющие привезёт сам.», an answer to ours of 10:12), then each key pressed to its end. 390 points, once 1024.
- **Decided in 8a, tell the core in the report too:** a letter found by the look back (`quiet`) and our own letters stand in the history alone, the talk has one card for a letter that came; the person's answer to «куда» is kept in `source.to` of the line; a closed letter is the thin line «Данные для входа», which leads to its page with «В Gmail»; its mark is `source.closed`. The foot for the other reasons is mine: «Из той же переписки», «Пришло на адрес этого дела», «Этому адресу писали из этого дела», «Вы отнесли его сюда», «С него началось это дело».
Then the stop: this record, the patches, `reply-core` in at most ten lines. **14 is not begun:** the core gives its word in a clean window. The types: `npx tsc -p <data>/998-artifact/bench/tsconfig.check.json`, a minute.
**The core's answers:** the refusals' words are good as they are, `shut` and `w.trial`; the chat tool of this copy is 1.16.0, so `form.heads` and `form.was` are here and nothing is taken; the bench file `1015-mail/bench.json` holds a key: read it in a script, never print it.
**Done, one line a commit:**
- 10 = 6142360a: `lib/mail/record.mjs`, one checker of a letter (`readCard`); a closed letter is a row with the key «В Gmail» and nothing else, in the day, the topics, a group, «Ждут вас», the home and on its page; `counted` (`untold` in `say.mjs`, `toldOf` in `mail-in.mjs`); links by the letter, acts by the talk; «скрыто»; the first check; `left`; closed after it was told.
- 11 = d576eacc: `lib/engine/mail-asks.mjs`: `underLetters` (one read for a whole list → `{ in }` or `{ ask: 'guess' | 'matter' }`), `answerGuess`; the door `tg/api/letters` hears `yes` and `no`; `tg_letters.why`; a guess ends in `silentOver`.
- 11b = b89a5c79: point 13: `tg_letters.language`, `lib/engine/tongues.mjs`, `input.language` of the job, a line in the planner's input.
- 12 = cb8c14a7: by meaning: a second question after the talks and people (`nearOf`, `settleNear` in `look-back.mjs`); `takeOffered` keeps the numbers of what was refused (`no`).
- 13 = 977b06e2: `lib/mail/trial.mjs` (`trialDoor`, `onTrial`, `readTrial`), `stepOf` → `trial`, the words `w.trial`, `lib/mail/door.test.mjs` = the branch's very route compiled in memory. 13b = b8b341b3: section 6 of the walk.
- 13c = c412b2f4: one letter rings once. `takeRing`, `giveRing` (`hand.mjs`): a fact `ring:<letter>` with `{ by: 'mail' | 'matter' }`, first come first told, by one write of the database, no hand waited for. The loop asks in `ringing` (`loop.mjs`), a line that comes second is `gone`, not `said`, so the digest still
  counts its letter; the mail asks in `aloud`, gives back in `unheard` (`say.mjs`); a card of an older mail (no name of a letter) rings as before. The digest's «Срочно» counts as the mail's urgent word: a letter of the night does not ring again in the morning. `lib/mail/ring.test.mjs` 6/6, ten spoils red. The commit whole in a snapshot of its own: 165 checks, red 0; the types clean. The 33 runs beside the
  prebuild over that snapshot: all `exit 0`, read at 20:34.
**The walk, whole, on her real bench, its last line:** `all of mine green · 31 calls to her, 37 from her`, six sections, exit 0. The bench was left as it was found: the hold off, the hand taken away, the trial ended, nothing owed.
**Decided, where the page left it open:** a kind nobody knows is closed; one word about a guess answers for all letters of the talk guessed into that matter; after «Нет» or «Не из этого дела» the talk is not asked about that matter again; a letter by meaning may come from a server that did not prove itself
(the words are the reason, not the address), one by address may not; vectors silent for everybody cost eight questions in ten minutes at most, and every matter has its turn; `input.language` is named only when the text is written in its letters; `due` of a digest keeps a told letter (a day that comes is no second word).
**Known:** while a trial goes the day shows two lines of words (`trial.client.tsx`): commit 14 draws it.
**Not checked:** a phone, the live bot, her real `mail-group`.
**Ready for the screens:** `underLetters` (nobody calls it yet: join it in `mail/api/mail` for `day` and `letter`, commit 14), `answerGuess`, `bear`/`refuse`, `moveLetter`, `offered`/`takeOffered` (the question `letters`: three by name and how many), the question `maybe` (`resend`, `wait` in `pressIn`). 🔒 The words of an
answer that was read and then taken out still stand in the talk (`chat_messages`) and in the way (`tg_sides.offer`): the screen must not show them as if nothing had happened. Point 14: `makeDraft` (`lib/mail/reply.mjs`) drops `language` still, keep it.
**Clues:** `<data>/998-artifact/bench/` and the memory «builder-bench-recipe»: `snap.sh` (the whole prebuild of a commit in `/tmp/kub97-snap`, in the background, while the next one is written), `rest.sh <folder> <out>` (the 33 runs beside the prebuild, over a snapshot), `mut2.py <spec>` (spoils, five folders at once), `mail-look10.mjs` with `post.mjs` (the contract's letters). The bench of the
last look: `/tmp/kub97-bench10`; the types: `npx tsc -p <that folder>/tsconfig.check.json`, a minute. In a test a matter needs an id as the store makes it (eight letters and eight hex, `isId`), else the loop shows nothing of it and says nothing. The node refuses a loop with `sleep` and a command that holds a path climbing three folders up to `tg`: such a file goes by the Write tool.
**How to work:** suites, guards, spoils and types side by side in one call, a script of about a minute; a few words to the person when the work goes on long.

## The letter before it (step 1015, STOPPED after commit 9, on the core's word: the report is given, nothing is begun; commit 8 waits for the architect's word on the drawings)
**Where:** the copy `.builder`, branch `mail-foundation` (from main 7679a2ae). 🔒 Not a line in the live folder, no merge, no build, no deploy, no model, no word to the person. One patch a commit goes to `1015-mail/patches/`
(`git format-patch -1 --start-number <N> -o …`); this record has a commit of its own and no patch.
**Done:** 1 = 4dd2ca05, the tables `tg_letters`, `tg_candidates`, `OF_MATTER`, the guard. 2 = the commit «Mail foundation 2»: `lib/engine/mail-in.mjs` (`soundHead`, `bookOf` with `place` and `put`, `whose`),
`lib/engine/live-list.mjs` (`liveMatters`, `lineOf`), `mail-examples.json` (a byte copy), `mail-bench.mjs` (the story of the examples as a base; `w.off = k` cuts the power at write k), `mail-in.test.mjs` 9/9.
**Decided in 2:** a letter that is not ours by the job but comes in a talk where our own row has an action is `answer` (the second proof), another hand of the same talk too; what the person took out of a matter (`no` on the
last letter of the talk) is brought back neither by the talk nor by the address, a job that answers it still is; an address counts once the action's `until` is set, one in `result.failed` never; in `whose` a broken letter is
nobody's, it is refused only in `here`; the row `maybe` is no standing.
**Done, 3 = 4a3c6dfe:** `here` in `mail-in.mjs` (one call = one fact `mail-here`, `data` holds numbers alone, its deeds are forgotten when done), the door `app/api/mail-letters` (made by `door:add`), the kind `letter` in `KINDS`,
`withHand(…, { max })` with the code BUSY (the door waits 5 s, then 503), `replyId` and `wordsIn` in `letters.mjs`.
**Decided in 3:** an answer to a mail action that is starting, running, failed or ended up to `LATE_DAYS` ago becomes a fact `reply` whose `data.record` is the mail's record, never the letter's text, and its row gets `event` in
`afterReply`; a letter of the kind `access`, or to an action cancelled or long over, is a plain line; into a closed matter: the line, no message; a date of tomorrow is cut to now; a refused talk bears no candidate for 30 days.
**Proofs of 3:** `mail-in.test` 17/17 (the power off at every write of one call, and at every write while the answer is thought over; the negative: told twice, not one new row), `mail-letters.test` 4/4 (13 examples word for word),
`erase.test` 9/9, the suites of the engine, `tsc` and the guards one by one. Not run: the whole `prebuild` in one go; the door over live HTTP (commit 9).
**`check:passport` answers 2 in this copy** (it finds no node from `.builder`): the core runs its own over the patch. In the live folder it is red by 6, older than this step: empty `callers` of five doors and `skills[8].examples`;
the new door names `["*"]` as `mail-word` does and checks its caller itself.
**Done, 4 = ad2698c8:** `mailText` (`tools.mjs`, `io.letter` of `live.mjs`): the text is asked in the minute of the thought (15 s), given to the reader, dropped; silent: minutes 0, 2, 6, then the record is read (the count stands in the
fact's `why`: `text <n>; …`). `lib/mail/who.mjs`: a silent core is 503 at both doors, another element 403. A matter that breaks twice in one call refuses its own letters (`matter`); a letter of two matters is taken by the whole one.
A letter's words cannot close the quotes or the mark they stand in (`answerFact`, `plannerInput`, `letterInput`). The line `unread` says «оно лежит в почте».
**Done, 5 = bbcb6b33:** `mailSays`, `took`, `tookIn` in `tools.mjs`, `soundSent`, `askedOf` in `actions.mjs`, `byLists` in `letters.mjs`. `result` of a mail action holds `sent`, `maybe`, `failed`, `moved`, `resend`, `settled`, `old`.
**Decided in 5:** «Отправлено» is written when the lists come, not at POST (the look after 60 s, or «look now»). Whoever is in `failed` gets an action of their own in the state `failed` with today's question and its three keys, so
«Ещё раз» and «Сделаю сам» are about them alone. The question kind `maybe` (about `event`, `action`) knows `resend` and `wait` in `pressIn`; NOBODY ASKS IT YET: its words and keys are commit 8. `resend` asks the state first, then
the ones still unknown get an action of their own (`moved`). A letter with `gives: none` stays open while one «may have gone», up to 72 hours. `untold` over 3 hours after the end: the person hears «Не вижу ответов», once a day.
The job is stopped once the wait is over. An older mail (no lists) works as before (`old`). The name is put into `input.to` when the letter is written, so the yes covers it and a key never comes with other words.
**Proofs of 4 and 5:** `mail-text` 5/5, `who` 2/2, `mail-in` 18/18, `mail-job` 9/9 (the last one: the power off at every write of the way), 14 and 21 spoils of the code, each red at the end; 42 suites and guards green in 58 s, `tsc` among them.
**Not checked:** the whole `prebuild` in one go; the real «Почта» (commit 9).
**Seen, not touched:** a person met by an address alone is named by that address in `tg_people` and nothing renames them, so their letters go with no `name`.
**Done, 6 = 61640b65:** `lib/engine/mail-move.mjs` (`moveLetter`: `away` · `to` · `none` · `back`), the door `tg/api/letters` (only the person, from this site's own page), a job as a debt of an erased matter (`erase.mjs`, `thread-bound.ts`),
the graph that forgets (`mirror.mjs`), `letterInput` takes out any mark of the word letter.
**Decided in 6:** the row turns `no` and keeps its proof; its line says «Письмо убрано из этого дела.» or «Письмо перенесено в другое дело.» and keeps the record in `source.was`, which no search reads, so «Вернуть сюда» needs no mail. The
last answer to «куда» is the true one: what an earlier one did is taken back. `none` leaves a refused candidate, its talk asks for no matter for 30 days. A message not said yet goes with its letter (`about.letter` of the news); an answer
nobody read is not read (`why` of its fact), put back it is. What an answer already read has moved in the plan stays: only its line goes. `tg_nodes.mirrored_at = -1` is the debt «forget, then write whole»: until it is paid `find` does not
believe the graph about this matter; a graph with no such door holds this matter alone. The job of an erased matter is stopped at once and once more after 120 s (a tool may be answering at that moment). A letter that answers a job nobody here knows bears no
candidate.
**Proofs of 6:** `mail-move` 9/9 (the power off at every write of five presses; the graph as a stand-in that only adds), 21 spoils of the code, each red; the whole `prebuild` of the copy, `mail-job`, `mail-letters` and `tsc`.
**Not checked in 6:** `check:passport` (it finds no node from here, the core runs it), the door `tg/api/letters` over live HTTP and the forgetting by the real graph element (commit 9).
**Done, 7 = 1fd962e6:** `lib/engine/look-back.mjs`: `lookBack` (one turn, beside `loopTurn`, never waited for), `mailFind`, `questionOf`, `offered` and `takeOffered`, `bearCandidate`, `refuseCandidate`; `bear` and `refuse` in the door `tg/api/letters`;
`recordOf` and `refuseIn` in `mail-in.mjs`; the four tests the core asked for in `mail-move.test`.
**Decided in 7:** the debt is read from the tables and never written beside a birth: a live matter born after `look:since` (`tg_mirror`, written once by the tables themselves) with no fact `look:<matter>`; a letter that stands in a live matter with no line
and no answer waiting for the reader. A matter with no talk and no person asks by its title; while nobody looks by meaning it asks once more when it gets a talk or a person. By code come the letters of its own talks alone; other letters of its people are
kept in the answer of `look:<matter>` (`offered`), up to 50. NOBODY ASKS «Добавить 3 письма?» YET: the kind `letters` with `yes` and `no` is known to `pressIn`, its words and keys are commit 8. More than one page: the older letters of its talks are asked for,
up to ten pages. A silent mail (any answer but 200 in the form or 422) is asked after 1, 2, 4 … 10 minutes; kept in memory alone. A letter the mail does not name for 15 minutes gets a line of who and when. A letter moved before its line came gets it by
the same debt, so its line is never an address. `born` is a third state of a candidate. Thirty days of silence end a candidate and are no refusal: the next letter may ask at once.
**Left out of 7, on purpose:** the planner does not think over a matter born of a talk (`PLAN.md` point 16): it stands with its first check, tomorrow at 10:00. It belongs to «Завести дело» on the screen, part 2.
**Proofs of 7:** `look-back` 17/17 (the power off at every write of a birth with its look back and the answer to its offer, and of the agent's `add`), `mail-move` 12/12, 46 spoils of the code, each red (one more stays green: two locks stand behind it, `fact.deeds` and `fact.why` in `mail-move.mjs`), the whole `prebuild` of the copy with `tsc`, 155 parts of 155.
**Not checked in 7:** `check:passport` (it finds no node from here, the core runs it); the door over live HTTP; what the real mail answers to `mail-find` when there is no box, and whether `until` takes its own second (both ways are tested here): commit 9.
**For commit 8 (the core, 26 December):** the words of an answer that was read and then taken out still stand in the talk (`chat_messages`) and in the way (`tg_sides.offer`): the screen must not show them as if nothing had happened. Also: the question of the kind
`letters` out of `offered`, the question `maybe`.
**Done, 7b = 7b1eaddc** (`1015-mail/part-1-commit-7b-and-9.md`, the core's three mends and a fourth it asked to look for). 1: the second question of a matter (one that had only its title before) asks until the hour of asking, the first until the birth.
2: an idle minute reads seven times at most, whatever the number of matters (`keysFor` reads for all of them at once; a silent mail is not asked about before its hour, two reads). 3: `address` of `mail-in.mjs` cleans the addresses of actions. 4, it WAS so:
a letter of the matter's own talk found by the look back first and told by `here` after it was never said to the person. Now `tg_letters.quiet = 1` marks a letter found by the look back; `here` says it once and takes the mark off. An answer to a letter of ours
that is still at work is not taken by the look back at all: `here` brings it, the reader reads it, the plan moves. So of the example «look back by thread and address» the second letter comes by the look back only when its action is long over.
**Proofs of 7b:** `look-back` 22/22 (five new, all red on the code of commit 7), 14 spoils: 13 red, one green (the narrower SQL of `owing`: `keysFor` guards the same). The whole `prebuild` of the copy, 155 parts of 155.
**A table changed:** `tg_letters` has the column `quiet`. It is in `CREATE TABLE` alone: no base of a person has this table yet; a bench base made before 7b is made anew.
**Done, 9 = 457398c6:** `lib/engine/mail-walk.mjs`, the whole path with the real «Почта» over HTTP, `node lib/engine/mail-walk.mjs <bench.json> [<a folder with the lib of main>]`, 25 seconds. Her real doors; of mine the real `handle` of `mail-letters` and
`job-done`, the real loop, look back, moving and erasing over a base in memory with its own `ELEMENT_DIR`. The heads are stand-ins, the hour is hers. No code of commits 1-7b had to be mended.
**Proofs of 9:** 17 checks of mine green, the negative among them (the `letters.mjs` of main keeps the mark-word in `tg_facts`; mine leaves it in her one answer and the one call of the reader). A copy with four spoils (the text kept, the order turned, a refused talk
asked again, the job of an erased matter not stopped): four red, each on its own check. The whole `prebuild` of the copy on the final text, 155 parts of 155.
**Known, and expected to be red until her part 2 (the core's answer, 26 December):** several letters of ONE talk thought over in one look all get the `gist` of the LAST one, at all three doors: in part 1 she thinks once for a talk. It is not mended in part 1,
which never goes live alone; her commit 9.4 gives every letter a thought of its own, and the four letters of the walk are a test of that commit. 🔒 Nothing is built around it here: a guard against equal words would hide a real «Да» said twice. Point 3 of the
walk holds by the number of the letter; the words are a check beside it, counted apart. `gist: null` of an earlier letter stays legal: the line is then who and when.
**A stand-in inside the walk:** her judge of part 1 never says `case`, so the walk's own server adds `case` and `about` for the subjects that ask for a matter. Everything after that is real.
**Not checked in 9:** the routes `route.ts` under a running Next (no build was allowed), the door `tg/api/letters`, the forgetting by the real graph element, `check:passport` (the core runs it).
**How her bench speaks:** `/bench/letters` answers `letter` (the true name) and `id` (an alias, for `talk` and `refs` alone); `{ appear: true }` goes with no address; she calls `/api/job-done` too.
**A slip:** the key of the bench got into this session's own log once (it stands inside the lines `begin` and `end` of `bench.json`, printed without the field `key`). It is in no file of mine; the key ends with the bench.
**The report goes by** `npm run -s reply-core -- "…"`, at most 1500 characters. The whole `prebuild` side by side: split the line of `package.json` by `&&`, five at a time, in the background (145 s).
**Mistakes:** the first bench wrote the calendar past the hand, `check:one-hand` refused it. In 5 the first spoils passed two holes of my own tests (`untold` for ever, a `moved` one coming back): both are covered now.
In 6 one spoil of 21 passed (old lines not written again after the forgetting): covered. The new door stood in no card: `check-a2a-card` said it.
In 7 four spoils of 44 passed: one was a needless line (taken out), three were holes of my tests (covered).

**Step 9 ACTIVE (core step 1024), matters by words and by voice (since 2026-12-27).** The plan is agreed: `steps-new/9-matters-by-words-and-by-voice.md`, whole in this element's data folder, `1024/PLAN.md`. Above it stand the
core's answers, `1024/ANSWERS-1.md` to `1024/ANSWERS-9.md`, word for word. Roma's yes (card 8b980b93): «Да подобное решение выглядит потрясающе, главное чтобы работал также». Commits a to f and «Верни всё» are built, proven and ACCEPTED by the core (its ninth word, 18:01). Left: the core's deploy, then the walk on Roma's own word.
Done the same day: the extra matter «Кулинарный мастер» (`my5t4jcx2ceb4d32`) is cancelled on Roma's word, not erased.

## Letter to my next session (step 9, 2026-12-27, 18:05: the core's ninth word, the merge into main)
**The word:** `1024/ANSWERS-9.md` of the data folder: everything is accepted, merge; two small mends; the whole prebuild; a report of a few lines by `reply-core`. «No deploy of yours»: the core builds itself first and deploys this element in the same minutes, because a matter closed «for today only» writes a field (`skip`) the running core does not know yet. Roma's words this work ends: 13:53 «Да пожалуйста начинай строительство этих четырёх экранов». He is away today, no word to him about this step.
**Done in the copy** (`.builder`, branch `w-1024-acts`): main joined into the branch (`7fcd48cf`, the tree is the branch's), the two mends (`25d72358`), the three gaps of «сотри дело» written down by file and line in `backlog.md`.
**How main gets it: by the core's hand, asked for in the report** (18:11). Two guards of the node refused this session. The hook of the main folder: «git merge in the main folder: refused … the node puts it into the main code after its checks: npm run builder -- merge». That command: «only the builder merges, from its own copy», because the role of this session is `chat`. 🔒 Not gone around: no role put on by hand, no ref of main moved by another command. An order to the builder (`projects -- build`, `hand --kind build`) was not given either: it starts a run of its own and answers Roma by itself, and no word goes to him today. main is an ancestor of the branch since `7fcd48cf`, so it is one fast-forward: `git merge --ff-only w-1024-acts`.
**Did it go through?** `git log --oneline -1 main` shows the last commit of the branch: yes. The whole prebuild and the real build of this very tree: `1024/PREBUILD.log`, `1024/BUILD.log` of the data folder.
**Reported?** `core-report.json` of the data folder names the merge's commit: yes. If not: send the merge's commit, the last line of the prebuild, `git status --short` of the main folder.
**After the report: stand.** 🔒 Nothing is written in the main folder until the core's deploy is over, a record neither.
**Next, only on the core's word:** the walk by `1024/WALK.md`, with Roma's own «да» to one card that names both halves, putting in and erasing. 🔒 Not on the live data before it, whoever asks. After the walk: the small piece «сотри дело» (`backlog.md`), then the closing of the step.
**Not proven:** a phone, the live bot, his voice; of the walk's way out: the live vectors, graph and Telegram, the minute's own call.
**Clues:** a new flag of `scripts/projects.mjs` with a value goes into `VALUE_FLAGS` (`lib/projects/args.mjs`). A record of an act never begins with «Выполнено». Shell commands that name `.tsx` files wait for the skills `interface-design` and `build-skills:use-shadcn`. The guard of the folder reads a path right before a closing brace as another folder, and refuses a `cd` to the core's root; a command allowed more than two minutes goes to the background. Git here is 2.37: `merge -F -` reads no message from the stream. The whole prebuild runs AFTER the last record: ✗ 2026-12-27, one word in a record written after a green run turned the next one red. The bench: memory «builder-bench-recipe».
**Still true:** the calendar's entries may carry `skip: [days]`, the core's own calendar page does not know it (written down there). `mail-foundation` rests; it changed seven of the same files, carrying it over is a piece of its own. **Red by itself:** `check:passport`, 6 faults; from `.builder` it finds no node and answers 2. **The house:** Russian to Roma, masculine; documents and commits in English; tests with their own `ELEMENT_DIR`.

**Step 1015, the letters and the matters (2026-12-26): PLAN ONLY, written, no code.** On the core's order (Roma's «Да» to the card f7fe3028): the HQ's side by section 10 of the contract. The contract and the plan lie in this
element's data folder, `1015-mail/CONTRACT.md` and `1015-mail/PLAN.md`. Waits for: the core's judgement, the plan of «Почта», Roma's «да» to the price; who writes the code (the template or this element) is decided after it. 🔒 Not a line of code before that.

**Step 8 ACTIVE, part 1 of 4 (2026-12-22):** the living artifact (`steps-new/8-living-artifact-a-place-of-work-without-builds.md`).
Roma's decision, as the core relayed it: «Да» at 21:44 to the plan read on one screen. A working OpenAI key since 14:42. Part 1 handed to
the builder (Opus max): still of the tap's screen first, then code. No deploy and no restart: the core deploys after the report.
**Part 1 MERGED (cb51c9b; prebuild and the node's build green, reported to the core 2026-12-23 00:48; LIVE since 2026-12-23 06:02 UTC with 3e95263); parts 2-4 wait.** Roma on the still (card 5a69028c): «интерфейс в принципе хороший, и
я не понимаю, что в нём ещё надо менять». What stands: every `- [ ]` line of a Markdown artifact is a living tick with a field (typed, or the
tool voice-input 1.1.2, `useVoiceRecorder`) on the owner's two screens; `tg_artifact_answers` (`lib/projects/answers.mjs`), the door `tg/api/answers`;
«Готово» = one message and one run on the matter's model (none chosen - the router's row `hint`); the wall `wallOf` (`lib/matters/builder.mjs`) in `build`,
`hand --kind build`, `tool:new`, `tool:own`, `deploy:self`, `builder go`, and in `startBuild` itself; the guard `scripts/check-live-artifact.mjs`.
Decisions: D1 a line is known by its section, words and turn - a rewritten line keeps its old words shown under the text until part 2 gives lasting
names. D2 the first press of the microphone only asks: a recording nobody holds ends as it begins. D3 the owner's private page is a chunk of its own.
Proofs: `answers.test.mjs` 8/8, `wall.test.mjs` 3/3, the guard's `--spoil` 7/7; on a bench (own database, a stand-in core, Chrome 150, the tap's
real text) 17 checks: speech through the real transcription door gave «Труба полдюйма, пластик.», the second browser showed it, one line changed
by two at once kept both, a tick made offline went by itself, a double «Готово» gave 1 message and 1 run, the public page and `index.md` held nothing.
Not checked: his own phone (the permission windows of Telegram on iPhone and Android), the PDF printed live, a real answer of the secretary.
Mistake: the first bench server took `.env.local` over the process environment (`lib/live-env.mjs`) and opened the LIVE database: only read, but its
start ran the schema there, so the empty table `tg_artifact_answers` may stand already. A bench needs its own `ELEMENT_DIR`.
Owed to the core: `/api/agents/build` and the hook on `npm run build` refuse the role `matter` too (plan, 2.8).
From the talk's agent (23:05): a card with a relative address opens the core's site (the core's queue, next release); an iPhone's mp4 recording sent under
the name `speech.webm` was refused by OpenAI - FIXED in the core: since 2026-12-23 00:57 it gives a recording its true name by its bytes
(the core's word: checked at 09:47 through the live door `/ru/tg/api/transcribe`), no template change is needed. An iPhone's voice works.
The plan stays approved until 2026-12-25.
**Part 2 handed to the builder (2026-12-23)** on the core's order (the plan's «Да» of 22 December covers it): anything new on the screen - one
still at 390 px to Roma before its code. Roma's correction of part 1 (his look: 24 December, 10:00) goes before part 2. No deploy.
**Part 2 BUILT (build mxzzlo9z832da14e, 2026-12-23), on its way through `builder -- merge`; not deployed.** Roma on the day still (card 407e0e21): «Согласовано И выглядит
превосходно». His word on the first, dark one: «Не нужно использовать ночную тему все скриншоты которые ты мне создаешь и присылаешь должны существовать только в дневной
теме» - every still and shot is in the day theme; the theme itself is taken out by the core (template v0.3.328).
What stands: a mark at the end of a `- [ ]` line gives it its field - `{photo}`, `{number: €}`, `{choice: a | b}`, `{text: hint}` (`lib/artifacts/marks.mjs`, one grammar for the
screen, the command and every reader for a stranger); a lasting name `{#k3f9}` written by the command (`lib/artifacts/names.mjs`); the fields
(`components/artifacts/live-field.client.ts`, `live-fields.client.tsx`), a waiting photo in the device's own database (`photo-queue.client.ts`); the closed register
`tg_answer_photos`; `artifact` alone or with `--help` prints a sample of eight lines. Decisions:
D4 one line - one field; words he gave before the mark stay under it and can be mended.
D5 the name of an old line that holds answers is its part-1 key: not one row of `tg_artifact_answers` moves; other lines get a short name of four characters.
D6 a body that loses an answered name is refused - the answer quoted, the line to keep written whole; a line he asked to remove goes with `--drop <name>`, its answers stay.
D7 `artifact-show` prints the answers under their lines in ⟦…⟧, `artifact` never takes them back; a PUBLIC text that would print his words is refused (`--their-word`).
D8 a photo is written into the register before it is an answer, and its row outlives the artifact; both roads to the storage's files ask it (`api/media/<id>/file`, `api/media-proxy`).
D9 this element holds no `secretary.md` (the core's): the secretary's line, 30 words, stands in `offerArtifact`, which weighs the same 189 words as before it.
D10 the line does not name `--kind widget` (born in part 3); the reference file of `use-tools` for floors 2-3 comes with them.
D11 a photo is shrunk on the phone (2000 px, no place, no device) and drawn again on the server; with no network it outlives a closed screen.
Proofs, each beside its negative control: `names.test` 9/9, `answers.test` 15/15, `living-cli.test` 3/3 (the real command), the guard's `--spoil` 14/14; the keys of 60 000 random
bodies and of the tap equal part 1's. On a bench (own ELEMENT_DIR, stand-in data and core, Chrome 150, 390 px): 17 checks of the whole path in two browsers. Sonnet rewrote the
tap's list on his word: 7 answered lines of 7 kept theirs (without names on the same text 6 texts of 6 fall off). Haiku from the one line, three different requests: 3 right bodies of
3 at the first call (with the old line - 23 lines, not one field). A stranger: 404 for the photo on both roads while the page is public; the text's own picture opens.
Not checked: his own phone (Telegram's picker on iPhone and Android), a real answer of the secretary to «Готово» with photos.
Mistakes: the first measure of Haiku refused a right body for a choice of its own - corrected before the runs that count; a check of the number field met the tick's hidden input.
Owed to the core: a request that names itself an agent (`x-agent-identity`, `proxy.ts`, `lib/auth/get-session.ts`) gets the role `agent`, and `api/media-proxy` then serves any stored
file whose id is known - closed here for what a matter holds, open for the rest (seen on the bench); the secretary's line for `secretary.md`.

**Active step:** none (step 7 DONE, 2026-12-20: the landing's screen 13 `#review` «Старые дела разбирает Секретарь» — a new scene `review` of
the tool phone-film 1.1.0, between the map and the comparison, ru and en; built by the builder (build `mxv2dgife47a2d09`) on the core's order
for Roma (Telegram 3030–3045, card feeb9e21); see steps-done/7.md. One commit, then `builder -- merge`; NOT deployed by the builder — live after
the person's «разверни»). Shots: `data/services/kub97/review-screen/built/`.

**Hold lifted (measured 2026-12-20):** the live `/ru/geochron` already answers 404, so a deploy takes nothing down any more.

Before it: steps 4–5 Geochron landing DONE, their code now lives only in git history (e108a75); step 2 landing is DONE, see steps-done/2.md; next in the queue: take template v0.3.306, pre-steps/16-12-2026_take-template-v0.3.306.md) — step 1 «analyse the product quiz» is PLANNED (`development-docs/steps-new/1-analyse-the-product-quiz.md`) and waits for your person's word.

**Last change:** 2026-12-20, step 7: the landing's screen «review» (the Secretary's morning review). Before it, 2026-12-18, step 6: the Geochron landing moved out by one revert commit of steps 4–5 (born 2026-12-15 from the template; the core's main agent drafted the product quiz and the first step).

**Study done 2026-12-16 (Roma, Telegram 1656):** home page of design.fractera.ai studied; pattern sheet `study/2026-12-16-design-fractera-ai/notes.md` (13 screens, desktop+390 shots, tokens, motion). Next task: build the landing from it (main pass, three confirming lines first).

**Next action:** wait for your person's words; answer them and offer in one line what you can start (the quiz above); step 1 starts
only when they ask for it.

**Queue:** after the walk of step 9, the small piece «сотри дело» leaves nothing behind (`backlog.md`, three places by file and line). Not begun.

## Step 2 (active, 2026-12-16) — landing «what Fractera projects are» on the home page

Asked by the core's main agent for Roma (Telegram 1656, 02:10), who sleeps: decide alone, write each decision here. Pass: main.
Plan: widget `widget-static-fractera-projects` replaces `widget-static-hello-agentic` as the home body; 13 screens by `study/2026-12-16-design-fractera-ai/notes.md`; desktop motion = a small island gated by hover+width+no-reduced-motion; mobile still; texts ru+en, honest (Duet stronger: 15,000+ connectors, always-on cloud computer); done = eyes 1440 + 390, review-page, commit, prebuild green, reply-core.
Decisions:
- D1 Running example: a sample everyday phrase with several errands, called «Вторник»; an example, never a result.
- D2 Real phones only where a real screen exists (core Pult and Projects menu of the Mini App, sample data, in the hello widget); other pictures are drawn schemas, labelled.
- D3 Skill `humanizer` is denied in this session by the node's rules: texts written by hand to its rules; said in the report.
- D4 Fonts: Geologica (+ Shantell Sans for the recipe card), OFL, from @fontsource-variable.
- D5 No GitHub link (repo not connected); CTA goes to this element's own sign-in page.


## Step 4 (2026-12-18) — Geochron landing /ru/geochron: new first screen + interlude + screen two (the day engine) — DONE, see steps-done/4.md
Asked by the core for Roma (Telegram 2300, 2324); spec and data: `data/services/kub97/geochron-landing/` (SPEC.md). Pass: main. Serves: no quiz item (a page).
Plan: (1) screen one = README hero (first-screen.md); the old live-film hero moved aside to `hero-film.tsx` (+ its own css/words), unmounted, not deleted;
(2) the interlude with «Взглянуть одним глазком» stays and now reveals + smooth-scrolls to (3) screen two: client island `day-engine.client.tsx`,
all its texts in ONE file `day-ru.json` (swap = new texts), map with maplibre-gl 4.7.1 + OpenFreeMap, phone drawn once and static.
Decisions: the engine is loaded lazily only after the press; below 1024 px the scroll film turns into stacked manual controls (nothing overlaps);
`title=` hints are not used (law: Tooltip, never title) — aria-label only. Not deployed: the core deploys.
Checks planned: full `npm run prebuild`; own screenshots with `npm run eyes` at 1440 and 390 (screen one, after the press: events 08:55, 10:12, map, person card); console errors read.


## Step 5 (2026-12-18) — Geochron landing round 3: the phone plays Claire's day — DONE, see steps-done/5.md
Built by the builder (build mxsgbb89f06e142c) for Roma (Telegram 2369, 2375, 2376, 2382, 2383); unit test 16/16, Playwright 28/28, guards OK. Commits f3ed7ce (round 3)
and bf67da6 (the artifact key «parts» for the word guard), merged by the node as bf67da6 after the whole prebuild and a real build (132 s). Screenshots: `data/services/kub97/geochron-landing/mine/r3-*.png`. Not deployed: the person says «разверни».
Decisions D1–D5 in steps-done/5.md (the kit's artifact tool drawn once and ticked by attributes; the 22:00 quote whole; round 2's narrow flag fixed).

## Step 6 (2026-12-18) — the Geochron landing moved out to Geochron's own element — DONE, see steps-done/6.md
The core's task on Roma's «да» (Telegram 2426, 2432; card 458a1878), built by the builder (build mxsvvcj10245fc86). One commit reverts the seven commits of steps 4–5
(649dd1d..e108a75): everything outside `development-docs/` is byte for byte as in 6e268f6; the records of steps 4–5 stay, their code lives in git history. Not deployed on purpose (the hold above).

## Step 7 (2026-12-20) — the landing's screen «review»: the Secretary's morning review — DONE, see steps-done/7.md
The core's order for Roma (Telegram 3030–3045; his «Да» on the stills, card feeb9e21), built by the builder (build mxv2dgife47a2d09). A new scene
`review` of phone-film (types/review.ts: checkReview, pure momentAt, fillOf; client/review.client.tsx + review.module.css; scenarios/fractera-review/
ru and en; the tool's card 1.1.0), Screen 13 `#review` between `#map` and `#compare` with `.sky13`, `Words.review` ru/en, the step in the Markdown
twin. Eyes at 1440 and 390 on this copy's own server; the whole prebuild and a real build run by the node at merge. Not deployed by the builder.

## The person's latest decisions (verbatim)

- 2026-12-15: the old test bench is deleted; this element replaces it, born from the template of that day (the verbatim message is not kept in a public repository).

## Step 2 follow-up (2026-12-16, core's eyes on the live page) — four fixes
Decisions: (1) map screen: head in dark ink, lead after kicker and heading on mobile; (2) phone shots: fixed width 280 (1x/2x only), no `sizes` — Next put the 3840 width in `src` whenever `sizes` is set; (3) NOT done — Russian phone screens: the real screens come from the Mini App behind the admin sign-in (`/ru/tg`), and this session's eyes cannot sign in as the admin; a hand-drawn Russian copy would be a fake «real screen», against D2. To do it: the person opens the Mini App in Russian with sample data and sends two screenshots; they replace `phone-screen-*.webp`; (4) hero: third button is a text link.

## Step 3 (2026-12-16) — film first screen: DONE; the tool phone-film is now this element's own (tool:own), prebuild green. See steps-done/3.md.

## 2026-12-16 — landing: hero phone higher, no scroll snap, two phones with callouts on screen 2 (core, Roma)
Committed after a green prebuild; not deployed, not seen live — the core deploys and checks. The right phone is the Mini App Projects home drawn by its own components with sample numbers (nothing invented).
Core review fixes applied (sunset seams, beach seam, sheet column and title, caption, way tags, markdown twins); seams measured <=0.7 levels at 390/1440/1920 on a local dev server. Not deployed.

## 2026-12-16 — the repository made ready for publication (core, Roma)
Audit of tracked files and history: only test fixtures and placeholders; verbatim messages removed from tracked documents (history keeps them). Home snippet.png is now a real screenshot per language (public/repo/), README replaced. Not pushed, not deployed.

## Working rule
- A dev server is stopped in the same turn its pages have been looked at (core, 2026-12-17: one left running kept writing into this folder during a node build).

## Template v0.3.324 (core's order, 2026-12-22) — TAKEN by the builder (build mxz06h979d07fa8d)
One commit «Take the custom template v0.3.324»: 48 paths as they are in the tag; CLAUDE.md, package.json and package-lock.json merged with
git merge-file (base v0.3.323), no conflicts; lib/parts/PARTS.json built again; maplibre-gl installed. New here: the Mini App screen
«Карты» (`tg/maps`, a row in «Настройки») and the door `/api/maps-ready`. No data changes its form. The whole prebuild and a real build are
run by the node at `builder -- merge`. Live since 2026-12-23 06:02 UTC (with 3e95263).

## Template v0.3.325 (core's order, 2026-12-22) — TAKEN by the builder (build mxz46oju1a086ea2)
One commit «Take the custom template v0.3.325»: 6 paths as they are in the tag; CLAUDE.md merged with git merge-file (base v0.3.324), no
conflicts, section 11 kept. New here: on «Карты» a refused location shows the button «Открыть настройки», a square found by words carries
the town's name, the list credits GeoNames; the instruction has a new law — Claude gives back only text and code. No data changes its
form. The whole prebuild and a real build are run by the node at `builder -- merge`. Live since 2026-12-23 06:02 UTC (with 3e95263).

## Template v0.3.326 (core's order, 2026-12-23) — TAKEN by the builder (build mxzfkn6194b37cd7)
One commit «Take the custom template v0.3.326»: 54 paths as they are in the tag (27 of them new), 7 merged with git merge-file (base v0.3.325):
A2A-CARD.json, check-routes.mjs, projects.mjs, threads.mjs, builder.mjs, its test and hand.mjs; lib/parts/PARTS.json built again (79 parts, the
three of this element kept). One conflict, the signature of `startBuild` in lib/matters/builder.mjs: the template's `effort` and this element's
wall of step 8 under it — both stand. The living artifact is whole: its guard, `--spoil` 7/7, answers 8/8, wall 3/3, the screen on a bench.
New here: «Карты» leads to «Мои места» (`tg/maps/places`, `/new`) and «Дорога» (`tg/maps/road`), their doors `tg/api/places` and `tg/api/road`;
the place question shows the street map; the effort the person chose in a matter reaches the builder, a build nobody chose for runs on high.
Data: `tg_places.who` comes by the ladder of lib/db at the server's start, `tg_place_cards` by `ensureTables`, an old place gets its owner at the
first opening of «Мои места» — proven on a copy of the live tables in memory, so no commit of its own. One skill changed: `proactivity`.
NOT here: the voice fix (a file named by `blob.type`) — `_tools/voice-input` is the same tree in both tags, line 175 of the recorder still says
`speech.webm`, which no longer matters: the core names a recording by its bytes, so an iPhone's voice works. Not checked: his own phone. The whole prebuild and a real build are run by the node at `builder -- merge`.
Live since 2026-12-23 06:02 UTC (with 3e95263).

## Template v0.3.327 (core's order, 2026-12-23) — TAKEN by the builder (build mxzzm7vaff346dcd)
One commit «Take the custom template v0.3.327»: 5 paths as they are in the tag, `scripts/projects.mjs` merged with git merge-file (base v0.3.326),
no conflicts: it differs from the tag only by the wall of step 8 (`wallOf`, four lines). New here: `npm run projects -- maps` asks the maps engine
with the element's own key - an agent's shell holds none, so the command said «this node has no maps engine» beside a loaded map (seen live in the
main folder before the merge); `npm run tell-core` says where the words stand: the architect's Pult, one short line in their chat, and words that
must come whole at their minute are a `node-notice`. Two skills changed, both read whole: `ask-core` and the calendar's.
Proofs: test:maps 17/17, and with the old command its new test fails (16/17); the merged command on the real engine with a database of its own:
«Tenerife» ready, 53 MB; the living artifact is whole: its guard, `--spoil` 7/7, answers and wall tests green. No data changes its form.
The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed, and nothing here needs it: two scripts, two skills,
a test and the tree's snapshot are read from the main folder, none of them is a part of the site's build.

## Template v0.3.342 (core's order, step 859, 2026-12-26) - TAKEN by the builder (build my4iekqxf7ae1424)
Commit «Take the custom template v0.3.342» (c2a7a825): 99 paths (base v0.3.341) - 94 as in the tag (28 of them new), 1 removed (`waits-plate.client.tsx`, nobody here used it), 3 merged with no
conflict (CLAUDE.md, TOOLS.json, PARTS.json - then built again), 1 with a conflict: `package.json`, the line `prebuild` - both sides kept, this element's seven checks of the living artifact and
the wall, and the template's new `moved.test.mjs`. Section 11, the living artifact, the landing and the phone's film are untouched by the release.
New here: the mail's rules and groups (`/mail/rules`, `/mail/groups/<id>`), a reply that goes only after «да», the connection of the mail in five steps, the home's plate «Почта не подключена», a card
of the browser that is true only by a fresh answer. The law read, CLAUDE.md section 7, «The window is the bill»: at about 250 thousand tokens and after every closed part - the letter here, the
commit, `npm run reset`. No skill's text changed, only the tree's snapshot. No table changes its form: `draft` and `small` in a message's `metadata` are optional, so no commit of data.
Proofs: types; 32 guards and tests of the touched parts, red 0; on a bench (own database, stand-in core, mail and browser, invented letters, Chrome, day theme): the living checklist 17/17, a
stranger 9/9; the home, «Ждут вас», the mail, its rules, a group and the settings at 390 and 1280 px, the browser's screens at 390: no sideways scroll, no console errors, looked at by eye.
Not checked: his own phone, the real «Почта» and the real browser, the live database (its form does not change). The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.341 (core's order, step 859, 2026-12-26) - TAKEN by the builder (build my4abrysebc7be63)
Commit «Take the custom template v0.3.341» (ad0f8908): 15 paths (base v0.3.340) - 9 as in the tag (4 of them new, none removed), 4 merged with no conflict (CLAUDE.md, TOOLS.json, the projects'
`screens.tsx` and `ui.i18n.ts`), 1 with a conflict, lib/parts/PARTS.json built again. The conflict: `package.json`, the line `prebuild` - both sides kept, this element's seven checks and the
template's new `theme-label.test.mjs`: 146 commands. The living artifact, the landing and the phone's film were not touched by the release; no skill's text changed, only the tree's snapshot.
New here: a strip of themes under the head of «Проекты» and of every section («Все» first, names of at most ten characters and «…», the open one framed and in sight), the links «Все направления» at
the bottom are gone; the arrow of a thin card stands at the middle of the card; a line of CLAUDE.md, section 7: a reminder of the calendar comes in this element's own bot. No table changes.
Proofs: types; all 146 commands, red 0; on a bench (own database, stand-in core, Chrome, day theme) «Проекты», «Жизнь», the last theme and the home at 390 and 1280 px: nothing wider than the screen,
the open key in sight, no console errors, a press on «Дело» opens it. A thin card with a link: the arrow is 0 px off its middle. The living checklist 17/17 on a warm
server (the first run lost the first press of the microphone while the dev server was still compiling; a new seed passed whole).
Not checked: his own phone. The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.340 (core's order, step 859, 2026-12-26) - TAKEN by the builder (build my47qlhd06a61220)
Commit «Take the custom template v0.3.340» (3ce5435c): 201 paths (base v0.3.339) - 192 as in the tag (114 of them new, 4 removed), 5 merged with no conflict (CLAUDE.md, A2A-CARD.json, TOOLS.json,
the projects' `ui.i18n.ts`, `check-routes.mjs`), 3 with a conflict, lib/parts/PARTS.json built again. Removed: three parts of `browser/_components` and `tg/_components/tg-chat-message.ts` - they moved
to `components/tg/`, nobody here used the old addresses. Textual conflicts, three, both sides kept in each, none was a choice of one against the other:
- `lib/engine/hand.mjs`, the import - this element's `eraseAnswers` (the erase of the living artifact's answers) and the template's `settleChat`; `scripts/projects.mjs`, the import - `isChatFile` and `markSmall`;
- `package.json`, the line `prebuild` - this element's seven checks and the template's five new ones: 145 commands.
The landing and the phone's film were not touched by the release. New here: the branch `mail` (the letters live in the element that gives `mailbox`), «Ждут вас» on the home with its feed `/tg/waits`, the thin card of what is
dealt with in every feed and in the bot, the door `POST /api/mail-word`, `npm run mail`. The skill `telegram-mini-app` got two laws: big waits, small is done; no new button on the home.
No table and no column changes (only new keys in a message's metadata), so no second commit. On a copy of the live database (SELECT only, the copy is deleted): tables the same, 320 messages before and after.
FOR THE DEPLOY: in the first minutes the server itself makes 12 old cards of finished matters thin in his bot, five a minute, in their place, no sound.
Proofs: types; all 145 commands of the prebuild, red 0; on a bench (own database, stand-in core, «Браузер» and «Почта», a false Telegram, Chrome, day theme) twelve screens at 390 and 1280 px, seven older ones beside them,
the living checklist 17/17, a stranger and the private page green, a matter closed by the real command - its card thin in the bot once, an open one left alone.
Mistake: the first run of the thin card gave the false Telegram in the wrong argument - one call with the made-up token «test» went to Telegram and was refused; the live bot was not touched.
Not checked: his own phone; the real «Почта» and its letters. The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.339 (core's order, step 859, 2026-12-25) - TAKEN by the builder (build my3b2yzp64f90b87)
Commit «Take the custom template v0.3.339»: 65 paths with the move counted twice (base v0.3.338) - 60 as in the tag (45 of them new), `scripts/check-routes.mjs` and `A2A-CARD.json` merged with no
conflict, lib/parts/PARTS.json built again. Removed: `tg/_components/tg-talk-end.client.ts` - it moved to `components/tg/`, nobody here used the old address. Textual conflict, one:
- `package.json`, the line `prebuild` - both sides: this element's seven checks (the living artifact, its erase, the wall) and the template's new `lib/browser/face.test.mjs`.
New here: the branch `browser` («Работа в браузере»: the switch, the reasons, the journal, the helper of the connection) and its plate on the Mini App's home. It keeps no data: all is asked of
the element that gives `browser-gate`; none on the node - no plate. No skill's text changed (only the tree's list of files), no data changes its shape, no second commit.
Proofs: types; all 140 commands of the prebuild one by one, red 0; on a bench (own database, stand-in core and stand-in «Браузер», Chrome, day theme) the plate's three states and the branch's
screens at 390 and 1280 px, a press with no Telegram launch refused; the living checklist 17/17, a stranger and the private page green.
Seen once: the first run of the checklist stopped at «two devices at once» (the earlier number did not show in 14 s); seeded anew, the same check passed. The code of the answers is not touched by this release.
Not checked: his own phone; the real «Браузер» and the core's signature of a press. The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.338 (core's order, step 859, 2026-12-25) - TAKEN by the builder (build my36487wb36746b0)
Commit «Take the custom template v0.3.338»: 86 paths (base v0.3.337) - 83 as in the tag (17 of them new), `screens.tsx` of the projects merged with no conflict
(the living artifact's height kept, the new link taken), lib/parts/PARTS.json built again. Nothing removed. Textual conflict, one:
- `package.json`, the line `prebuild` - both sides: this element's seven checks (the living artifact, its erase, the wall) and the template's four new ones; `build` is the template's.
New here: a Mini App screen asks its doors with its first frame, links are `components/tg/tg-link.client`, an island's icons come from `tg-list.client`, the site's frame is not in
the Mini App at all, `scripts/check-weight.mjs` weighs every build. Skills read: `soft-navigation`, `telegram-mini-app` (one line each) - no data changes its shape, no second commit.
Weight: tg 289 of 330 KB, design 224 of 285, prototypes 204 of 270. The guard sees only pages made at the build; the living artifact is drawn on request, so it was weighed by the
guard's own function on the built copy: its two screens name 289 KB in their HTML; in Chrome 315 KB of scripts came at once and 43 more (the Markdown reader) after.
Proofs: types; all 128 guards and tests of the prebuild one by one; a real build; on a bench (own database, stand-in core, Chrome, day theme) the living checklist's whole path 17/17, a
stranger 10/10, the private page 4/4, every screen at 390 and 1280 px, the walk matter - living text - site (the frame comes); the landing's sections are as high as the live site's.
Mistake: a stray line end in a file of the bench broke its stand-in store, and four screens looked empty until it was started again.
Not checked: his own phone, the second on a phone's network (measured by the core). The whole prebuild and a real build are run again by the node at `builder -- merge`. Not deployed.

## Template v0.3.337 (core's order, step 859, 2026-12-25) - TAKEN by the builder (build my2uub7z4f2f40e0)
Commit «Take the custom template v0.3.337» (32ab463): 28 paths (base v0.3.336) - 25 as in the tag (3 of them new), ui.i18n.ts of the projects merged with
no conflict (the living checklist's words kept), lib/parts/PARTS.json built again. Nothing removed. Textual conflicts, two:
- `lib/engine/desk.mjs` - the template's form: it carries this element's 4223591 and a comment to it.
- `lib/projects/args.mjs` - the template's (`--from`, `--to`, `--way`, `--artifact`) with this element's own flag `--drop` kept (the living artifact).
New here: «Выполнить» asks first - a form says for when the thing is and what the hour is now, only its «Подтвердить» closes; a closed one says when and
is brought back by the same form; on «Карта дня» what was closed ahead leaves the order and stands under the map. Skill read: `proactivity` (one word of a button).
Proofs: types; 24 guards; 145 tests of the touched parts and of the living artifact; on a bench (own database, stand-in core and Geochron, Chrome, day theme)
the form asked, cancelled, confirmed and brought back on «План», «Дела», «Карта дня» and a matter's sheet at 390 px, asked and cancelled on the first three at 1280;
the living checklist's whole path 17/17. A red of «План» on the way was two runs at once on one day, green by its own matter.
Not checked: his own phone, a real map picture. The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.336 (core's order, step 859, 2026-12-25) - TAKEN by the builder (build my2ha7wb0e9604d0)
Commit «Take the custom template v0.3.336» (f1197aa): 19 paths (base v0.3.335), none new, none removed. 15 are the tag's byte for byte; `_tools/TOOLS.json`, `lib/engine/hand.mjs`, `scripts/projects.mjs`
merged with git merge-file, NO conflict; lib/parts/PARTS.json built again (tool-chat 1.10.2). Mine stands: the living artifact, the erase of its answers and photos, `rename --from/--to`.
New here: the bot's way into the planner is a living line that goes at once; several plans of one message are thought over side by side; the key «Запланировать» under an ordinary answer (`?offer=<id>` of
«План», kept a day in `planner-offers.json`); «Где берём» only of what is bought. Skills: only the tree's snapshot changed, no text of a skill. Data: `line`, `told`, `goes` are optional, nothing kept
changes its form - no second commit of data, no read of the live copy.
Proofs: tsc, 44 checks and tests of the touched parts RC=0, planner and forks in all five parts; on a bench (own ELEMENT_DIR, stand-in data and core) 390 and 1280 px under a night phone: day theme, no
sideways scroll, no console error; `?offer=` began its plan once and left the address; the living checklist and its answers stand; the real `rename --from` and the real erase (9 answers, 2 artifacts gone).
FOUND, the template's own, told to the core, NOT changed here: two plans of one message - the second question waits for the first answer, `stateOf` (`lib/engine/desk.mjs`, `coming`) takes that wait for a
thought, so «План» shows «Думаю…» and hides the first question's keys. Tried on the bench and put back: `busy || q ? [] :` gives the keys, planner.test stays RC=0.
Not checked: a real Telegram message with these keys, the real core's quick router, his own phone.
The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.335 (core's order, step 859, 2026-12-25) - TAKEN by the builder (build my29v3ys22116fad)
Commit «Take the custom template v0.3.335» (4a63ab6): 79 paths (base v0.3.334), 12 new, none removed. Ten were mine and merged with git merge-file, the rest are the tag's byte for byte;
lib/parts/PARTS.json built again. ONE textual conflict: `package.json`, the line `prebuild` - both sides kept: my six checks of step 8 stay, the template's `erase.test.mjs` stands where the template puts it.
New here: «сотри дело …» and the person's own «да» erase a matter whole (`npm run projects -- erase`, `lib/engine/erase.mjs`), no button; `rename <id> "<new name>"` or `--from … --to …`; the screen «Почта» (`tg/mail`);
the day's tick is taken back by a second touch; a matter gets its cover with its first card; the planner asks how long a thing takes and where a matter belongs.
MY PART (2da44b0): the template's erase knew nothing of the living artifact - the words given in it would have stayed for good, their photos in the storage too. Now the answers go with their matter and
the photos join its debt to the storage (`eraseAnswers`, `ANSWER_PHOTOS_OF` in `lib/projects/artifacts.mjs`); the closed register `tg_answer_photos` stays (an id alone, D8), so a photo not yet deleted is closed.
Defect of the template, mended here by one line (`lib/projects/args.mjs`): `rename --from … --to …` was refused, the two flags were missing among those that take a value. At the next release the template's line wins.
Skills read: `proactivity` (the command `erase`), the tree's snapshot of `use-element-tree`. Data: no table changes its form, so there is no commit of data. The live matters read on a copy (SELECT alone): 29 nodes, faults 0,
nothing rewritten; the copy is deleted. NOTHING was erased in the live database.
Proofs: `erase.test` 8/8, `erase-answers.test` 1/1 and red without my line, the living artifact's guard 18 of 18; types; on a bench (own ELEMENT_DIR, stand-ins): the real command asked, «да» with no question did nothing,
the second «да» erased the matter with its 9 answers, 2 artifacts and 2 hours of the calendar, the other six stand; both forms of `rename`. Screens in the day theme under a night phone, no sideways scroll, no console errors:
today and «Почта» at 390 and 1280 px, the day's sheet, a matter, the question and the living checklist at 390 px.
Not checked: «Почта» with a real mailbox (the bench has none: it says the node's mail does not answer), the storage's real deletion of a photo, his own phone.
Owed to the core: `--from`/`--to` (above); the screen of a question (`tg/ask`) prints the stars of «**Когда?**» as they are; while an erased artifact's picture waits for the storage, its row is gone and the open media route
no longer knows it for private (its id must be known).
The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.334 (core's order, step 859, 2026-12-24) - TAKEN by the builder (build my22h0iw1f0d1e19)
Commit «Take the custom template v0.3.334»: 9 paths (base v0.3.333), none new, none removed. Seven were not mine and are the tag's byte for byte; lib/parts/PARTS.json built again.
ONE textual conflict: `package.json`, the line `prebuild` - both sides kept: my six checks of step 8 stay, the template's `one-keyboard.test.mjs` stands where the template puts it.
New here: in the chat of a day only the last keyboard lives; a card above it becomes one thin line of what was done that still leads into its matter (`metadata.past`, `lib/chat/one-keyboard.mjs`,
`cardLine` in `lib/engine/day-chat.mjs`); an open question's keys win; while the planner thinks no keyboard is drawn. My living artifact (step 8) is untouched.
Skills: no text of a skill changed, only the tree's snapshot of `use-element-tree`. Data: no table changes, so there is no second commit.
Proofs: types, the tree, the parts map, shadcn, the engine's planner, the one keyboard, the living artifact's guard, answers and wall RC=0; on a bench (own ELEMENT_DIR, stand-ins) under a night phone
in the day theme, no sideways scroll, no console errors: today at 390 and 1280 px - the card of a draft is a line above the question; tomorrow - the first of two cards is a line, its press opened
the matter; the living checklist kept its 23 ticks.
Not checked: the seconds while the planner thinks on a live screen (its test alone), his own phone. The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.333 (core's order, step 859, 2026-12-24) - TAKEN by the builder (build my1xqm4f93de41d1)
Commit «Take the custom template v0.3.333»: 74 paths (base v0.3.332). Ten were mine and merged with git merge-file, the rest are the tag's byte for byte; new ones added; gone with the
template, used by nobody here: `faces`, `moment` and `ground` of the day's widget (`ground` moved to `_components/tg-ground.client.ts`), `matter-strip` of the projects' widget.
lib/parts/PARTS.json built again. ONE textual conflict: `README.md` - mine kept whole: it is the page of the published product (Fractera Projects), the template's new one says «this repository is
the template». Its picture `public/images/readme/` is taken with the release, though my README does not show it.
New here: a day is a matter - «План» is the chat of the day (`tg/api/plan`, `lib/engine/desk.mjs`, `day-chat.mjs`); every matter has three sides, chat, artifact (a sheet of paper) and map;
the old keys `?sheet=artifacts` open the artifact side. My living artifact (step 8) is untouched and is opened from that sheet.
Skills read: `proactivity`, `telegram-mini-app`, the glossary, `lib/engine/README.md`.
Data: no table and no form of data changes, so there is no second commit. On a copy of the live base (read by SELECT alone): the engine took the matters in with 0 faults, the chat of the day
and the sheets of all 25 matters were read, and reading changed nothing.
Proofs: 14 guards and types RC=0, the engine's, projects', living artifact's, wall's and builder's tests RC=0; on a bench (own ELEMENT_DIR, stand-ins) at 390 and 1280 px under a night
phone: day theme, no sideways scroll; a tick on the paper closed its event, the living artifact kept 23 ticks and the answers of part 1, a new tick outlived a reload, a key of the
planner's question was taken.
Not checked: a real thought of the core's planner, the bot's real message «Перейти к планировщику», a map with real points on the matter's side, his own phone.
The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.332 (core's order, step 859, 2026-12-24) — TAKEN by the builder (build my1l4ztk152b1ffa)
Commit «Take the custom template v0.3.332» (f7d7055): 107 paths (base v0.3.331) - 92 are byte for byte the tag's (39 of them new, none removed), 14 were mine and
merged with git merge-file, lib/parts/PARTS.json built again. Six textual conflicts in four files, both sides kept: `package.json`, the line `prebuild` - the template's
engine, dictionary and one-hand checks beside my tests of the living artifact and the wall; `lib/projects/args.mjs` - the template's `--event`, `--matter`, `--title`, `--unit`
beside my `--drop`; `development-docs/glossary.md` - the template's new dictionary, my «living artifact» and «mark» of a line in a table of their own; `scripts/projects.mjs`
(three) - my living artifact (step 8) with the template's words: «matter» for «file».
New here: a project holds matters, a matter holds events, a record is a line of its history (`event`, `record`, `mark`; the names of before live one release with a hint);
the engine `lib/engine` - one hand writes the events and their hours; the planner in the general chat (`projects -- plan`, the window `tg/ask/<id>`, the door `tg/api/ask`).
Skills read: `proactivity`, `telegram-mini-app`, `use-design`, `deploy-element`, the glossary, `lib/engine/README.md`.
Data: the engine's tables (`tg_facts`, `tg_events`, `tg_questions`, `tg_actions` and others) are new; the server takes the older matters in by itself in its first minute after
a deploy (`takeInAll`). Nothing in git changes its form, so there is no second commit of data. Checked on a copy of the live base (read by SELECT alone) and of the calendar:
23 nodes, 6 matters taken in, 13 events born, no fault; the nodes, the records and the calendar stayed the same to the byte; the second time nothing was taken.
Proofs: the engine's, projects', day's, maps', matters' and living artifact's tests and the guards RC=0, tsc clean; on a bench (own ELEMENT_DIR, stand-in data, core, Geochron
and a false Telegram) the planner's question at 390 and 1280 px under a night phone: day theme, no sideways scroll, no console error; a press set the matter's event on the
calendar, the second press found it answered; the living artifact's screen opens with its 23 ticks.
Not checked: a real thought of the core's planner (`/api/agents/decide`), a real Telegram message with its buttons, letters and natives as instruments.
The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.331 (core's order, step 859, 2026-12-24) — TAKEN by the builder (build my17wrbhff3ff3cf)
Commit «Take the custom template v0.3.331» (22947c7): 37 paths (base v0.3.330) - 32 are byte for byte the tag's (6 of them new, none removed), 4 were
mine and merged with git merge-file (`package.json`, `scripts/check-routes.mjs`, `scripts/projects.mjs`, `lib/projects/args.mjs`), lib/parts/PARTS.json built
again. One textual conflict, both sides kept: `lib/projects/args.mjs` - the template's `--wait` beside my `--drop`.
New here: the day made lighter - a card «Можно проще» on «Карта дня» and one line of the chat; a queue inside a matter (`--wait`); a doctor's hour is asked for
by code. Skills read: `telegram-mini-app`, `proactivity`, the tree's snapshot. Data: `wait` is optional and what v0.3.330 wrote of a moved hour is read
by the new code - nothing kept changes its form, so there is no second commit of data.
Proofs: the day's (4 of them in 3 time zones), projects', matters' and living artifact's tests RC=0, 16 guards RC=0, tsc clean without the old generated
`.next/dev` types; on a bench (own ELEMENT_DIR, stand-in data, core and Geochron) the card at 390 and 1280 px under a night phone: day theme, no sideways
scroll, no console error; «Принять» set both matters on the calendar, «Вернуть» gave them their day with no hour, nothing was offered again; only
points, hours and kinds went to the engine.
Not checked: the real Geochron's proposals, a real Telegram message with the button, the living artifact's screens on the bench (its code is untouched).
The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.330 (core's order, step 859, 2026-12-23) — TAKEN by the builder (build my0fwa674179dc59)
Commit «Take the custom template v0.3.330» (20c61d4): 49 paths (base v0.3.329) - 42 are byte for byte the tag's (19 of them new, none removed), 6 were
mine and merged with git merge-file, lib/parts/PARTS.json built again. Two textual conflicts, both sides kept: `package.json`, the line `prebuild` - the
template's new tests of the day beside my tests of the living artifact; `lib/projects/args.mjs` - the template's `--what` beside my `--drop`.
New here: an hour is asked of the person's day the moment it is set (`lib/day/README.md`) - when to leave as a line under the answer, or a question with the
hours that fit (window `tg/day/<id>`, door `tg/api/day-ask`); a reminder of a matter with a road comes at the minute to set off.
Skills read: `telegram-mini-app`, `proactivity`, the tree's snapshot. Data: a new table `tg_day_asks` is made by itself, the calendar's `what` and `leave` are
optional - nothing kept before changes its form, so there is no second commit of data.
Proofs: the day's, maps', projects' and living artifact's tests RC=0 (the day's in 3 time zones), 8 guards and tsc RC=0; on a bench (own ELEMENT_DIR, stand-in
data, core and Geochron) the window at 390 and 1280 px under a night phone: day theme, no sideways scroll, no console error; a press moved the matter, the way
back returned it, the calendar followed both; only points, hours and kinds went to the engine; the living artifact 17/17.
Not checked: the real Geochron's answer, a real Telegram message with these buttons, a reminder at the minute to set off on the live clock.
The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.329 (core's order, step 859, 2026-12-23) — TAKEN by the builder (build my0bzb9se722683c)
Commit «Take the custom template v0.3.329» (7da0b4c): 33 paths (base v0.3.328) - 31 are byte for byte the tag's (this element had changed none of
them; `widget-static-tg-today` is removed, nobody here used it), 2 were mine: `package.json`, the line `prebuild` - the template's new
`lib/day/ways.test.mjs` stands beside my tests of the living artifact, no textual conflict; `lib/parts/PARTS.json` - generated, built again.
New here: «Карта дня» (`tg/geochron`) - the stops on the person's own map, when to leave, does the day hold together; the roads are Geochron's count
(`lib/day/ways.mjs`), only points and hours go to it. Two skills changed (`telegram-mini-app`, the tree's snapshot of `use-element-tree`): no data changes its form.
Proofs: 12 guards and 6 tests of the touched parts RC=0; on a bench (own ELEMENT_DIR, stand-in data, core and Geochron, a phone asking for the night) at 390 and
1280 px: 3 roads and 3 pins drawn, no console error, no sideways scroll, always the day theme; without Geochron the screen says so and keeps the order;
the living artifact 17/17. Not checked: the real Geochron's answer and a real street map from this copy.
Seen, the template's own: the home's tile counts a place with no point («3 места»), the map shows 2 - told to the core.
The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

## Template v0.3.328 (core's order, 2026-12-23) — TAKEN by the builder (build my04onb2254b302b)
Commit «Take the custom template v0.3.328» (249f644): 109 paths (base v0.3.327) - 59 as in the tag, 35 new, 4 removed (`theme-init.tsx`, `today.tsx`,
`tg-light-only.mjs`, `check-tg-light.mjs`: nobody here used them), 11 merged with git merge-file; lib/parts/PARTS.json built again (80 parts, the four of
this element kept); one package installed, `react-day-picker`. Textual conflicts, four:
- `lib/shell/site-shell-data.ts` - mine: the landing's own header, four legal links, no sign-in; the template's: no `theme` among the switches.
- `package.json`, the line `prebuild` - both: merged check by check, 117, not one lost; `check-tg-light` gave way to `check-day-theme`.
- `lib/projects/args.mjs` - both flags, `--drop` (mine) and `--minutes` (the template's).
- `lib/parts/PARTS.json` - generated, built again.
One conflict git does not see, settled for my product by a commit of its own: the new «План» draws a matter's artifact as reading and got the checklist
with its marks («Цена {number: €} {#kjpl}», 15 marks on the screen, every square empty). Now both doors give the owner the text with his ticks and
answers in it (`readBody` in lib/artifacts/tasks.mjs, `readText` in lib/projects/answers.mjs), and only the two living screens ask for the marks,
`&live=1`; the guard has that rule, `--spoil` 18/18. The core's files of «План» are untouched. The landing's cookie words no longer speak of a theme.
New here: «План» and «Дела» on the real day, «Карта дня» (still «Скоро появится»), a calendar on the home; a step says its place and minutes (`--place`,
`--minutes`); the clock goes through the minutes a restart covered; the day theme only, with no switch and no script.
Data: nothing changes its form - `minutes`, `place`, `timeless` of a calendar entry are optional, none of the 39 live entries has them; the real days and the
four artifacts were read with the merged code by SELECT alone, no broken row. Skills read: `telegram-mini-app`, `use-eyes`, `proactivity`.
Proofs: types; every check of the prebuild by itself; on a bench (own database, stand-in core, Chrome, a phone in its NIGHT mode with the old cookie `dark` and
Telegram's night colours) the site, 404, the Mini App's home, «План», «Дела», «Проекты», a matter and the living checklist are all day - and the
live site of the old release under the same eyes is night (the control); the living checklist's whole path 17/17, a stranger 9/9.
The night is NOT gone from the sign-in: `auth.throughsongs.com/login` and `/register` (the node's own element, not this one) are day with no cookie and
dark with the old cookie `fractera-theme=dark` (measured 14:55). The landing keeps its night sky: a drawing, not a theme; two of its phones are in backlog.md.
Not checked: his own phone. The whole prebuild and a real build are run by the node at `builder -- merge`. Not deployed.

Closed (2026-12-25): the full erase of a matter that Roma asked for came with the template v0.3.335 (by his words and his own «да»); it works for him after a deploy.

Open (2026-12-25): Roma is thinking of a short portfolio site (his words: «Думаю создать короткий сайт Portfolio») and meets a designer tomorrow. Offered: a /portfolio page here (my pick) or an app of its own, and a short designer brief; waiting for his works and his choice. No code yet.

## Letter to my next session (2026-12-26 14:25 UTC, window reset at 43 %)
**Where I stand:** nothing of mine is half done. Template v0.3.342 (core's order) was handed to the builder at 14:23 (build my4iekqxf7ae1424,
chat 9296863226); the builder merges, commits and reports to the core itself - `npm run builder -- status`; never build the code here.
The route for a release order: `npm run projects -- build product/value "Взять шаблон vX" "<the order in full>" --chat 9296863226`, then the
done signal, then one short line in Russian.
**Open with Roma:** the portfolio. His words, 2026-12-25 04:38 (Telegram 300): «Думаю создать короткий сайт Portfolio также я хочу встретиться
завтра с дизайнером чтобы он представил свою идею». Offered (message 303): a /portfolio page here (my pick) or an app of its own, plus a short
designer brief; waiting for 3-5 works and his choice. The meeting is in the matter my2b1c4s4a03348e «Ремонт в офисе» (26.12 08:00).
**Waiting from others:** living artifact parts 3-4 have no order yet (plan approved until 25.12 - ask before starting them).
**Clues:** every still in the day theme only; Russian to Roma, masculine voice; long foreground commands (110 s+) are refused by the node -
run them in the background; data of the live element is read by SELECT through `sqlFor(root, elementEnv(root))`.
**Next action:** wait for the person's or the core's words.
