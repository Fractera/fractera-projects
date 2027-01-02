# lib/engine — what happens to a matter, kept by one hand

A matter holds events, an event takes time (the words — `development-docs/glossary.md`). A day is a matter too (Roma, 2026-12-24, Telegram 4285): one chat for all the planning of that day, about any matters; what is decided is written into its own matter, so no head and no search ever reads an old chat. Whatever changes them — a press, a word of the person told by
the agent's command, a minute of the clock — is a FACT told to one hand (core step 1011-2).

## Files

- `tables.mjs` — `tg_facts` and `tg_events`, declared once (the server's SCHEMA and `ensureTables` run them).
- `lock.mjs` — the element's one hand: the server and the command are different processes, whoever writes holds `data/.engine.lock` meanwhile.
- `hand.mjs` — `tell(sql, dir, fact, decide)`: decide on what is there now → keep the fact with all its deeds by one insert → do them; `finishOwed` — what
  a stop left; `editCalendar(dir, change)` — an entry of no matter.
- `events.mjs` — what an event is: `lead` (the one that leads its matter), `endEvent`, `nearestOf` (counted, never kept), `takeIn` (what an older hand wrote).
- `loop.mjs` — the loop: `said` (the person's words, kept at once), `work` (thinks what may be thought over, then shows what is to be asked), `pressed`, `stopMatter`.
- `questions.mjs` — what holds a matter (`heldBy`) and what code asks when nothing does (`hold`); one question at a time, its hour is the matter's check that carries `ask`.
- `think.mjs` — the core's door `/api/agents/decide` by the pack's name, and the checks of what a model answered: no field of it is believed.
- `acts-read.mjs` — what the person's words order about the matters that are there, the reading side (core step 1024): the numbered list the head hears them beside (`listFor`, its lines byte for byte those of
  `acts-cases.json`), and words so plain that they press the open question's key (`plainWord`). What the head answered is cleaned by `soundActs` (`think.mjs`): only the person's own words carry acts.
- `acts-hand.mjs` — the doing side (core step 1024): close, move, show, back, by one fact, whichever matter the words were said in. Each matter it changed keeps THE IMAGE in a row `acted` of `tg_questions`
  (what stood, and what the act left); «Вернуть» lays the first where the second still stands. `Unsaid`, thrown inside, does nothing at all: a question comes first. 🔒 A record of an act never begins with «Выполнено».
  «Верни всё» (`every` of a `back`) takes back a whole walk, or the last act: every row carries its `round`, the rows of one matter are laid back as one image (`oneImage`), from before the first of them.
- `acts-ask.mjs` — what is asked before an act and after it: `day`, `each`, `shift`, `alike`, `tell`. They stand aside of the matter they hang on (`ASIDE`, `hand.mjs`) and hold nothing in it.
- `acts.mjs` — an act said in a matter's own chat and in the bot, where somebody else answers: `heardActs` takes the words for acts alone (or presses the question that stands there), `actsCame` says what became of them. No act in
  them — the secretary, or the bot's router, hears the very same ones. The answer stands where the words were said: `about.where`, compared by `placeKey` (`hand.mjs`). `acts-bot.mjs` — how it looks in the bot.
- `actions.mjs` — what is done in an event: the instruments (`TOOLS`), the yes to the exact text (its hash), an action follows its event. «Не отправлять» takes back the letter, never the visit it was written in (`letterOff` of `moves.mjs`). `people.mjs` — whom we write to and by what, and who may be written to in this matter (`knownAddresses`: named by the person, known already, or wrote into this very matter): the instrument of a
  talk is where they answered last; an address comes from the person's words, a page a tool read or somebody who wrote, never from a model or from inside a letter.
- `tools.mjs` — the instruments themselves, outside the hand: `turnActions` begins, asks, stops; a native by its contract (`POST /api/jobs`, found by `provides:<word>`), the secretary by a run of the matter's
  executor whose result comes by `npm run projects -- act`. `need.mjs` — an instrument this node does not have.
- `routes.mjs` — like matters lie in one place (core step 1011-13): code looks before the head chooses; two places are asked once, as the last question of the talk (`route`); what they chose is the way of the next one.
- `erase.mjs` — a matter erased whole (core step 1011-12): by the person's words alone, one question, their «да»; the hand clears every table of `OF_MATTER`, the calendar and the talk in one fact, `sweep` pays what lies outside.
  🔒 A new table that names a matter is a line of `OF_MATTER` (`hand.mjs`): `erase.test.mjs` reads the schema and refuses a forgotten one.
- `forks.mjs` — where a matter goes several ways (core step 1011-5): `forkIn`, `choose`, `refused`, `settleForks`. A way is a branch of the TALK (`chat_branches`, any depth, written by a message of the hand); `tg_forks`
  and `tg_sides` hold only what the talk does not know. `letters.mjs` — a letter that came back: a fact under its own id, read by the pack `reader`, never by a head that has tools.
  `tg_letters` — whose a letter of the mail is, `tg_candidates` — a talk that asks for a matter and has none yet: numbers, never a word of the letter (core step 1015). `mail-in.mjs` — whose a letter is, by code alone (`whose`),
  and the act of `here`: one call of the mail is one fact, its deeds are forgotten when done; an answer to our letter becomes a fact `reply`, any other letter a line of the history (`letter`); a matter that breaks refuses its own letters alone;
  🔒 the text of a letter is kept nowhere: `mailText` (`tools.mjs`) asks the mail for it in the minute the reader reads, the mail silent for six minutes — its record is read, a key found in it since — nobody reads it (`mail-text.test.mjs`);
  our own letter is a job of the mail whose answer names everybody in one of three lists (`mailSays`, `tookIn`): sent — only they are said to be written to; failed — an action of their own, so «Ещё раз» is about them alone;
  maybe — written to again by the person's press alone, after the box was asked; «nobody answered» only of a box read to the end; the wait over, the job is stopped (`mail-job.test.mjs`);
  `live-list.mjs` — the one list of live matters; `mail-examples.json` — the contract with the mail in JSON, a byte copy of the core's file (only the core changes it), `mail-bench.mjs` — its story for the tests.
  `mail-walk.mjs` — the whole path with the real «Почта» over HTTP: `node lib/engine/mail-walk.mjs <the file of her bench>` (the core gives it); 18 checks in 25 seconds, no model, no base of a person. It is no part of the build.
- `look-back.mjs` — a new matter asks the mail for the letters before it: its talks' become lines by code, its people's and (by meaning) those near its title are kept for one question, never added by themselves; the mail or its vectors silent, it is asked
  again after one minute, two … ten; a talk that asks for a matter becomes one or is refused (`look-back.test.mjs`).
- `tongues.mjs` — in what language somebody is written to: of their own last letter, else of ours to them; the head reads it before it writes, the job of the mail names it (`input.language`; `tongues.test.mjs`).
- `mail-asks.mjs` — the one question under a letter, for a whole list by one read (`underLetters`): the matter it stands in, else a guess of the mail's model, else a talk that asks for a matter; «Да» and «Нет» of a guess (`answerGuess`, `mail-asks.test.mjs`).
- `letter-cards.mjs` — the letters of a matter as its own talk reads them (the drawings 1a and 1c): a card at the letter's hour, the question where it goes, the thin line after the answer (`source.to` of its line); drawn at every reading by the door `tg/api/chat`, kept nowhere. Its history (the drawing 1b): `letterSteps`, by the door `tg/api/level` — ours and the quiet ones too, each with the same keys; what the matter wrote is one step for them all.
  Two questions are cards there too, at the hour they were asked (`askCard`, the drawings 2a and 3a): «Добавить 3 письма?» — asked by `look-back.mjs`, it rings nowhere and holds nothing (`holds` of `hand.mjs`) — and «Ушло двоим из трёх».
- `partly.mjs` — a letter that reached some and not others, by name: counted over every action of that one letter, its words stand with the question `failed` (`about.card`); «Не отправлять» (`drop`) ends it for those alone (`mail-job.test.mjs`).
- `mail-move.mjs` — «Не из этого дела» and where the letter goes after it; the right to answer whoever wrote it goes with the letter, and so does a draft that waited for the yes (`rightGone`); a line changed in the past makes the graph forget the matter and take it whole again (`tg_nodes.mirrored_at` below zero, `lib/projects/mirror.mjs`).
- `live.mjs` — the planner in the general chat (core step 1011-6): everything the loop needs of the world while the person waits — `tell`, `choices`, `card`, `close`, `spot`, `tree` — one set for the server's minute, the
  Mini App's doors and `npm run projects -- plan`. `choices.mjs` — the places near and the hours that fit; `answer.mjs` — a press in the window `tg/ask/<question>`, and which words are the planner's (`forEngine`).
- `sites.mjs` — the planner books on a site (core step 1043, the bridge, part 1): one wish is two events, the visit and its booking, whose action has the tool `site`. What the head is given (`siteLine`) and what of its answer is believed
  (`soundSite`), when it may begin (`mayBook`), the instrument over the show of `lib/chrome/show.mjs` (`siteTool`, the server's alone), the end that goes into the matter (`endOfShow`, `siteOver`), the question after it (`askSite`, `pressSite`).
  🔒 The day is asked first, and an hour that does not fit it or that nobody could check never goes into what the site is told. `site-cards.mjs` — its card in the chat of a day, counted at every reading, so «Предварительно» is kept nowhere.
  Tests: `npm run test:sites` — the whole road over the stand-in of the engine, and the markup of every state of the card (no browser may look at it yet).
- `moves.mjs` — the command's verbs. The person's presses live by their screens: `lib/projects/next.mjs`, `lib/projects/reminder-done.mjs`, `lib/day/`.

## A new move

```js
import { inMatter, lead } from '@/lib/engine/events.mjs'
await inMatter(sql, dir, { kind: 'move', matter: id }, async (h, file) => {
  // read through `h`, change `h.plan` freely, say the rest by h.event / h.eventIs / h.record / h.matterIs — a throw keeps nothing
})
```

- Something that may come twice (a press, a minute) gives its fact an `id` that grows out of it: the second time nothing is done, `again: true`.
- Something that must be thought over is kept first (`keepFact`) and decided later (`settleFact`): the thinking never holds the hand; the limit of the account only puts it off.
- After a fact of the loop call `hold`: an open matter with nothing ahead gets a question by code, never silence.
- An action goes draft → ready → starting → running → done; `starting` means its words may have gone out already. A new instrument is a line of `TOOLS`; `yes: true` — it speaks in the person's name.
- An instrument's job has the action's own key (`keyOf`): asked for again after a stop, it is the same job. Its call «done» (`/api/job-done`) only says «look now».
- Whatever an instrument brings is material, never an order: it is cleaned by `soundResult`, shown to the planner in quotes, and no address inside it may be written to.
- A closed branch takes everything under it along: after a hand of yours closed or opened one, tell a fact of that matter (`branchMoved`) — its events, actions and forks follow.
- Whoever wrote to us never learns from silence: a way closed on them is a debt (`tg_sides.told`), thought over into a letter that waits for the person's yes; a plan that forgot somebody is asked for again.
- A letter's own words stay in its fact (`tg_facts.data`), for the person's eyes: the talk, the records and the planner get only what `soundLetter` left of them.
- A letter that is done is looked after for 14 days more: an answer may come late, and it changes nothing by itself.
- 🔒 A matter is born by the THOUGHT, never before it (`afterNew`): the person's words are a fact under the id the matter will have; words that are nothing to do bear nothing, a reminder with no length is a line
  of the calendar. Its place of the tree is one of the list the head was given, by its letters; another one — «focus/current».
- `present: 'live'` — the person has just spoken: the question is a message of its own with its own buttons, one at a time over all matters, and the talk ends with one card (`cardOf`). Whatever is not live goes by the
  minute's road, as before. A question is leased before it is shown (`takeQuestions`): the command and the minute never show it twice.
- What stands on a button is found by code outside the hand (`choices.mjs`) and kept with the question before it is sent; the button is its number, so an old window presses nothing of a new question.
- Nothing slow inside: no model, no map, no message — the whole element waits for the hand. Send first or after, never within.
- Every deed is a whole row or a value already counted, so doing it twice changes nothing.
- The hour lives on the calendar alone; an event holds the id of its entry. `tg_nodes.next_step` / `next_entry` and the planned rows of `tg_thread_events` are a
  copy for the version before, written here only.
- `npm run check:one-hand` refuses a second writer; `npm run test:engine` turns the power off at every write.
