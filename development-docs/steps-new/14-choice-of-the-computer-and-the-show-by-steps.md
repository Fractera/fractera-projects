# 14. The choice of the computer and the show by steps (core step 1043, part V) — AGREED; part 1 (A, C, A6, one piece in every opening) BUILT 1 January 2027, part 2 (B, D) BUILT the same evening by `1043/contract-steps.md` and `1043/go-on-part2.md`, which beat this plan where they differ (one screen from the engine's answer, no question of a page in the code)
Order: data folder `1043/order-steps.md`, drawings `signs-1..3`, `steps-1` (screens 2-4), `steps-2`; engine `1043/engine-plan-steps.md`.
## 1. The goal, the person's words
«хочу выбирать среди тех идентификаторов которые итак видны» (6799); «Это должно касаться не только тестовых сайтов а любого управления любым сайтом верно?» (6807); «Весь этот новый кейс отправляй в работу» (6803).
## 2. What they see and do
- A1 «Вижу N ваших компьютера», «Открыть на всех»: the house opens on each, one after another, about 20 s each.
- A2 on the computer: «Это ваш компьютер», the signs, «Управлять этим компьютером»; the press there confirms, the phone goes on by itself. After the first confirmation the OTHERS ARE STILL opened: the phone shows the confirmed computer at once and how many are left to write down; the show begins after them, never in the middle.
- A3 later: the list of signs, «Открыть на выбранном». A4 «Не вижу домик»: the list without it, and «Открыть на всех». A5 unknown signs: system and the hour it connected.
- A6 (6805): three rows whole and the very start of the fourth, vertical scroll inside the list; three or fewer: no scroll, no edge. One row, one height: a long card name is cut by «…».
- B2 «Ресторан открыт…», place; B3 guests; B4 day, then time the same way; B5 which mail; B6 «Другая почта»; B7 «Отправляй» / «Не отправлять». One press, one move.
- C «Вижу другие ваши компьютеры. Выберите свой», to A3. D «Chrome отключился, возвращаюсь на ваш шаг», the choices kept.
- A, C and the words of D hold for EVERY opening from any place of the HQ: the road, «Открыть браузер», the show. B is drawn from the engine's answer and knows nothing of a restaurant.
## 3. Reused, and the one piece
`chrome-page`, `chrome-page/hq`, `press.ts`, `check.mjs`, `show.mjs`, `tg_chrome_last`, `stateOf`, shadcn `popover`, `command`, `scroll-area`, the stand-in walks. One tool `_tools/computer-pick` (list, signs, «Не вижу», «на всех») and one rule in `lib/chrome` for «which Chrome»; the three openings (`connect.client.tsx`, `open.client.tsx`, `show.mjs`) take both, no copy. Break words: `lib/chrome/words.mjs`.
## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| Connected Chromes, system, since when | person | `chrome/list` of the node's Claude account |
| Signs: system version, memory, screen, graphics card | person | read by the page in that computer's own Chrome, posted to this element |
| Which computer they sit at | person | their press of the button on that page |
| Hour of «connected» | person | UTC instant from the list, shown by the phone's clock |
| Days and hours of the booking | the test page, in the person's Chrome | the engine's `options` |
| The account's mail / another mail | architect / person | masked from the node / typed on the phone, signed by the core |
| Language | person | the Mini App's `lang` |
## How the two hard points work
- Button: each opening has its own secret after `#k=` (not sent to servers); the server keeps `hash(secret) → chrome id`, 10 minutes, one press. Without a live secret a stranger sees their own signs, no button, nothing is stored.
- The phone learns of the press by a held request (25 s), repeated only while the secret lives and the screen is open, and once on return.
- Kept in this element's database, never in git: id, account print, signs, last opening; forgotten after 90 days without an opening, each opening renews them. New account → new ids: identical signs take the old choice, only if exactly one matches.
- The chosen Chrome stays chosen: openings go to it when listed, never to the last joined. «Открыть на всех»: one fresh signed press before each opening (the core signs any number from one launch, good for 24 hours); the first confirmation is the choice and does not stop the loop.
## 5. What may be impossible — checked
- Memory: sources say `deviceMemory` is capped at 8; this Mac's Chrome 150 returned 16 = real (`page-sees.mjs`). An older Chrome may say 8.
- Screen: headless gave a made 1280×720; real pixels are `screen × devicePixelRatio`, which page zoom may change. Twin computers or two profiles of one give equal signs.
- Asked of the engine's contract: whether `chrome/open` keeps `#k=`, ISO days, the word of a break. Not checked: a scroll inside the chat's scroll on a real iPhone.
- `options` are the page's words (English), the drawing shows «Суббота, 2 января»: the contract must give ISO dates and time values.
## Needed from `contract-steps.md`
`chrome{name,system}`, `asks` keys, `options{value,label,date}`, what the page shows selected, `until`, masked mail, refusal words, a word for a dropped connection, and whether the same show lives on after it.
## 6. Order, proof, price (estimates: written tokens)
1. A with C, the one piece in all three openings (~45k, heaviest, needs no engine): three and five stand-in computers, a stranger, a used or old secret red; no second list anywhere.
2. B and D, the show by steps (~40k, after the contract): stand-in of 2.0.0, each screen, double tap, drop, time over. 3. Walks 390/320 ru/en beside the drawings, tsc, prebuild (~8k).
Total about 95k written, 1-2 million read. Only their Chrome shows: real signs on Windows and Mac, the press, seconds of a move, a drop.
## 8. Not done
No screen beside the named ones, no names, no `Book` on a live page, no real Chrome, no other site, no change of the older element or the engine. Decided here, for the core: a second press on another computer after the first changes nothing.
