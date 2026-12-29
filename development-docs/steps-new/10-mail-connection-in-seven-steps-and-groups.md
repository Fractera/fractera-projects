# Step 10 (core step 1033): the mail's connection in seven steps and the groups. ACCEPTED WHOLE by the core, 2026-12-28, 18:13; its answers to section 3 stand at the foot of `1033/contract.md`

Pass: main. Branch `mail-foundation` (it already holds `main`). Sources: the data folder `1033/` (screens.md, contract.md, drawings). Goal, the person's words: «Жду результат».

**What is seen:** 05–09 (count «из 7») → 83 folders → 84/85/86 Gmail's rules → step 7 = rules (10) with the lock card 87, question 88, red 89 → 94 done → 95 groups in 200 letters; 90–93 a group by hand and by voice; 96–99 a letter's group.

## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| The day under a letter, a folder's last letter, «сегодня» | the person's | the zone they confirmed, `useClock()` in a page, `personZone` in the engine |
| Gmail's file of rules | the person's device | the file picker of a page they opened, or a file sent to the chat |
| The voice of a command | the person's device | the microphone of the Mini App, the transcription of the node |
| The letters, the groups, the lock | the node | the mail's doors, by the element's key |

## 1. Where each screen lives (all under `app/[lang]/(protectedLayer)/mail/`, no new route file)
- 05–09: `widget-dynamic-mail-connect` (`connect`, `steps`), only the count. 83–86, 94: the same widget, new `folders`, `filters`, `done`.
- 10, 87–89: `widget-dynamic-mail-rules/rules.client` + new `lock.client`. 92, 93: `new-rule.client`. 95: new `sort.client` there, `?sort=1`; its way in is the card «Подобрать правила» and 94.
- 90, 93, 98 are shared: `_components/new-group.client`, `_components/group-pick.client`. 91 and the mic: `_components/voice-command.client` (the existing voice tool and transcription).
- 96: `_components/letter-rows` + `label.client` (with «Без группы»). 97–99: `widget-dynamic-mail-letter`, new `group.client`.
- Shared: `api/mail/route.ts` (the doors), `lib/mail/face.ts` (types), `_libs/*.i18n.ts` (words), `styles/globals.css` + `groups.mjs` (colours teal, pink).

## 2. Parts, one commit each, each on the stand-in (the bench's `post.mjs` learns contract.md)
- **A** connection: drop the trial (uncommitted 14c/14d and 13's screens, door, `lib/mail/trial.mjs`, walk section 6); «из 7»; 83–86; 94; `npm run mail -- filters <file>` for a file sent to the chat.
- **B** the lock, 87–89. **C** groups by hand and voice, 90–93. **D** 95. **E** 96–99, and no link with an empty address in `letter-ask.client`.
- The questions under the letters (0022–0025) stay as they are.
## 3. What contract.md lacks (for the core and the mail)
1. 86: no `GET /api/mail-filters`; a file sent to the chat cannot «appear here» without it.
2. 94: after a reload the counts of folders and rules moved are nowhere (`moved` in `GET /api/mailbox`).
3. 93: how the mail learns the caller's matters. Proposed: `rule-try` carries `matters[{id,title}]`, the draft picks one.
4. 90, 93, 98: no door gives the list of groups, the colours or the next free colour (`groups[]` in `GET /api/mail-rules`).
5. 90 draws 7 colours, contract.md says 12: which twelve, and how many in the picker?
6. 91: `did` needs the group (name, colour); the lock by voice needs a shape (`confirm: "lock_off"`); which door takes `{undo}` (99 too)?
7. 83: `list[]` draws colours, so `color` is needed.
8. 95: the states «running» and «failed» are not drawn. Proposed: the progress bar the trial had.

## 4. May be impossible here
- Nothing found. File input and voice stand in this element already (`live-fields.client`, `voice-control.client`); neither is checked on a phone. Gmail's export file is taken on the contract's word; its reading is the mail's.
- Colours teal and pink: the chat tool reads `--chat-label-<tone>`, so two tokens do; its type may want a new version from the core.
- On the person's own phone only after a merge and a deploy (the core's) and with the mail's real doors.

## 5. Proofs
Per screen a 390 px shot beside its drawing (`1033/built/`), refusals and empty states on the stand-in, types clean, one whole prebuild at the end. No new test machinery.

## 6. Price (calls / hours of this agent; rough)
A 50 / 2.2 · C 40 / 1.6 · E 30 / 1.2 · D 20 / 0.8 · B 15 / 0.6 · end (prebuild, report) 10 / 0.6. Total about 165 calls, 7 hours; about 25 million tokens, mostly cache reads. The 5-hour limit may cut it once.
## 7. Not done
No deploy, merge, `next build`, real mailbox or model call; nothing of the mail's side; no new screens.
A wish, one line: show which part is already live in the report to the person after each deploy.
