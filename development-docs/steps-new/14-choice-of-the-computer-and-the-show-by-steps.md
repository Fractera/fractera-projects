# 14. The choice of the computer and the show by steps (core step 1043, part V) — PLAN, waits for a yes
Order: data folder `1043/order-steps.md`, drawings `signs-1`, `signs-2`, `steps-1` (screens 2-4), `steps-2`; engine `1043/engine-plan-steps.md`.
## 1. The goal, the person's words
«хочу выбирать среди тех идентификаторов которые итак видны» (6799); «Весь этот новый кейс отправляй в работу» (6803).
## 2. What they see and do
- A1 «Вижу N ваших компьютера», «Открыть на всех»: the house opens on each, one after another, about 20 s each.
- A2 on the computer: «Это ваш компьютер», the signs, «Управлять этим компьютером»; the press there confirms, the phone goes on by itself.
- A3 later: the list of signs, «Открыть на выбранном». A4 «Не вижу домик»: the list without it, and «Открыть на всех». A5 unknown signs: system and the hour it connected.
- B2 «Ресторан открыт…», place; B3 guests; B4 day, then time the same way; B5 which mail; B6 «Другая почта»; B7 «Отправляй» / «Не отправлять». One press, one move.
- C «Вижу другие ваши компьютеры. Выберите свой», to A3. D «Chrome отключился, возвращаюсь на ваш шаг», the choices kept.
## 3. Reused
`chrome-page` and `chrome-page/hq`; `press.ts`; `check.mjs` (a check and an opening hold the Chrome, work goes on behind the request); `show.mjs` (state by number, one step by `swapShow`); `tg_chrome_last`; `stateOf` of `home.mjs`; the chat window and its stand-in walks.
## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| Which Chromes are connected, system, since when | person | `chrome/list` of the node's Claude account |
| Signs: system version, memory, screen, graphics card | person | read by the page in that computer's own Chrome, posted to this element |
| Which computer they sit at | person | their press of the button on that page |
| Hour of «connected» | person | instant in UTC from the list, shown by the phone's clock |
| Days and hours of the booking | the test page, in the person's Chrome | the engine's `options` |
| The account's mail / another mail | architect / person | masked from the node / typed on the phone, signed by the core |
| Language | person | the Mini App's `lang` |
## How the two hard points work
- Button: every opening gets its own secret in the address after `#k=` (not sent to servers). Server keeps `hash(secret) → chrome id`, 10 minutes, one press. The page posts the signs on load and the press with the secret. Without a live secret a stranger sees their own signs and no button, nothing is stored.
- The phone learns of the press by a held request (25 s), repeated only while the secret lives and the screen is open, and once on return. No endless timer.
- Kept in this element's database, never in git: id, account print, signs, last seen; forgotten after 90 days unseen. New account → new ids: a new id with identical signs takes the old choice, only if exactly one matches.
- The chosen Chrome stays chosen: openings go to `mine` when listed, never to the last joined.
- «Открыть на всех»: one loop on the server, a fresh signed press just before each opening; it stops at the first confirmation.
## 5. What may be impossible — checked
- Memory: sources say `deviceMemory` is capped at 8; this Mac's Chrome 150 returned 16 = real (`page-sees.mjs`, 1 January). An older Chrome may say 8: shown as read.
- Screen: headless gave a made 1280×720; real pixels are `screen × devicePixelRatio`, which page zoom may change — only their Chrome shows it. Twin computers (or two profiles of one) give equal signs and cannot be told apart.
- Not checked: whether the core signs several presses from one Telegram launch and how old it may be (`stale`); whether `chrome/open` keeps `#k=`.
- `options` are the page's words (English), the drawing shows «Суббота, 2 января»: the contract must give days as ISO dates and times as values.

## Needed from `contract-steps.md`
`chrome{name,system}`, `asks` keys, `options{value,label,date}`, what the page shows selected, `until`, masked mail, refusal words, a distinct word for a dropped connection, and whether after it the same show lives on (replaying choices by itself would break «one press, one move»).

## 6. Order, proof, price (estimates: written tokens)
1. B, the show by steps, heaviest (~40k, after the contract): `test:chrome` over a stand-in of 2.0.0: each screen, double tap, a drop, time over; walks 390/320 ru/en.
2. A, signs, button, list (~30k): a stranger, a used or old secret red; three stand-in computers; no Claude press.
3. C and the chosen Chrome (~8k): `stateOf` with a negative control. 4. Pictures beside the drawings, tsc, prebuild (~8k).
Total about 90k written, 1-2 million read by the builder. Only their Chrome shows: real signs on Windows and Mac, the press, seconds of a move, a drop.

## 8. Not done
No screen beside the named ones, no names or name field, no `Book` on a live page, no real Chrome, no change of the older element or the engine.

## Decided in this plan, for the core to confirm
«Открыть на всех» stops at the first confirmation; 90 days; C is shown also when nothing was ever chosen but Chromes are seen.
