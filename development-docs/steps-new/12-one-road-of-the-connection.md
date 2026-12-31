# Step 12 (core step 1042) — the connection of the browser anew: one road for everybody. PLAN, waits for the core

Takes the place of plan 11 (parts A-C are in main; its D is absorbed by screen 46, its E is question 5). Stands on f761f528: the phone's own number and the look by it stay. Papers: data folder `1042/road/` (`road.md`, `screens.ru.md`, `drawings/`).

## Goal, in the person's words
«Экран согласован приступать к строительству этого шага все разрешения даю заранее поэтому можешь продолжать пока всё не закончишь»

## The parts, one commit each
1. **Drawings and words as code** (ru, en): the pictures of screens 46-50 and 52-73, HTML of `still-chrome.mjs`/`still-why.mjs` redrawn as SVG by the way of `browser/_libs/drawings.ts`, the masked mail put in; words of screens and keys in dictionaries. Files: `browser/_libs/{drawings,road-drawings}.ts`, the connect widget's `ui.i18n.ts`. Proof: each picture beside its drawing at 390 px.
2. **The road** in the connect window: welcome → why (48-50) → limit (52, 53) → 54-57 → 58-67 → 68, 69 → 70 → 71 → 72 → 73; the page with the orange house. Files: `widget-dynamic-browser-connect/*`, `browser/api/chrome`, `lib/chrome/{neighbour,store,words,door.client}`, `(guestLayer)/chrome-page/` (public, `noindex`, no data, no code in its address), `_pages/connect` (the instruction: screen 54 alone), `scripts/check-routes.mjs`, `lib/parts/PARTS.json`, the tests.
3. **Outside the window**: the plate 46 and the mail plate on the home, the value of screen 72 on `/browser`, the press of 73. Files: `widget-static-tg-home/{browser-plate,mail-plate}.client.tsx`, `widget-dynamic-browser-work`, the READMEs.

## Reused, and what goes out
- Reused: the chat tool (its `bottom` slot holds the switch of 72 and the tasks of 73), `askChromes`, `openIn`, `pictureOf`, the signed press, `whole()` of `door.client.ts`, the lines of refusals, `newEntry` of `lib/cron/pen.mjs` for «Напомни», the old door's `link` for «open it on the computer».
- Out: the choice by mails, `chrome-name` with its door and codes, `lib/chrome/mail.mjs`, the ladder of marks (`top.client.tsx`), naming waits, keys naming a Chrome. The two old tables are no longer read and are left as they are.

## How the forks go
- The list is asked as the window opens only for the limit and the mail; no step is skipped by it. «Начать подключение» never waits: no limit yet, or its `resetsAt` passed → the road begins. 95 % or more → 52; spent or `plan_limit` → 53; the per cent at the start is kept.
- A typed question: as today on the first three steps (the new step is mapped to the old element's number), a fixed line from the tab step on.
- 71 «Нет»: the same Chrome once more, then the next by `since`, the newest first (`since` may be null: then last), each by its own press; none left → back to step 1.

## Screen 72, what the switch really does on the day it is live
**Nothing.** No code reads it: `/browser` has the row «Действовать самому в делах» disabled with «скоро». It is kept as one value, shown in both places, and the screen adds «Пока выбор только запоминается: предлагать это я ещё не умею.»

## Screen 73, where a press lands
`https://t.me/<bot>?text=<the task>` by `openTelegramLink`, then the app closes: the words stand in the field of the HQ's chat and the person sends them, so they are truly theirs (core.telegram.org/api/links, `draft_text`). Not tried on a phone from a Mini App to its own bot. Fallback: wake this agent as `tg/api/search` does, the bot writing the line.
What the HQ can do with it today: keep it as a matter and search the web for salons and tables. It runs with `--no-chrome`, and `chrome/open` only opens a page: it cannot see free hours in the person's Chrome, fill or book. The screen says so in one line.

## Of road.md, what cannot be done as written (checked)
| Where | Why |
|---|---|
| The limit and `not_signed_in` on the day | `chrome/list` has no `limit` yet (contract); until it has, unknown |
| Step 1 names the mail | it comes with the list: ~6 s with a Chrome, up to 50 s without. Kept from the last list; the first time the step waits with words |
| 48, 49: the agent fills a form, «Отправляй» | no clicks or typing exist on this road (contract, «Not in it») |
| 71, the last paragraph of `screens.ru.md` (Connect) | `switch_browser` is not built by road.md itself: the paragraph goes |
| 53 «к тому же шагу», «Пройденное сохранится» | law 1: always from the welcome. The law holds, these words go |
| 46 by the last known answer | a success look would be old news (the person, 26 December: white means «answered just now»): only the trouble plate is drawn from it, with its hour |
| A Chrome chosen at 71 | its number changes with every new sign-in of the extension: the plate returns, the road is walked again |

## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| Connected Chromes, the masked mail, the limit | the person's | `chrome/list` under the node's Claude account |
| Which Chrome is theirs | the person's | their «Да, вижу её», kept by us |
| Leave to open the page | the person's | their press in Telegram, signed by the core |
| The page on their screen | the person's device | `chrome/open`, the picture shown in the chat |
| The hour of «Напомни», the hour of a renewal on the screen | the person's | `resetsAt` as a moment, turned by their clock; no clock kept → the screen says so |
| The language | the person's | the address of their window |
| What Chrome, the account and the extension show | the person's | their own press of a key |

## Proof
Each built screen beside its drawing at 390 px. All forks walked on the stand-in (`998-artifact/bench/chrome.mjs`, given a `limit`): 95 % and spent, unknown and old limit, empty list at 68, «Нет» twice and through two Chromes, no address, every refusal, a cut network. Tests of the door and store, `check:routes`, the whole prebuild. No real Chrome, no deploy.

## Price (estimates, builder's tokens) and will not
Part 1 ~250k, part 2 ~180k, part 3 ~70k: ~500k. In use: a list $0.0013, an opening $0.006 (measured). Will not: Jev (51, 74), `switch_browser`, forms or clicks, the older element, a timer or polling, a merge or deploy unless the core orders it.

## Questions to the core
1. `limit`: is `used` 0-100, `resetsAt` ISO or unix, which `window` words; is it there in a `plan_limit` refusal?
2. 73 by the prefilled draft (one press of «send» more): yes? 3. 72 and 73 with the honest lines above: yes? 4. 48, 49: keep the drawings and add «скоро», or wait for forms? 5. Plan 11's part E (Safari 15.6): still wanted?
