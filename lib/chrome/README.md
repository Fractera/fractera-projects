# lib/chrome — the person's own Chrome, connected and tried out of the HQ (core step 1042, plan 12)

`road.mjs` — the one road, pure: the screens, the keys of each, where a key leads, what an answer or a refusal makes of it, what a spent limit keeps. `neighbour.mjs` — the way to the element that gives `chrome-open`:
`chrome/list`, `chrome/open`, the same request by its number. The number is made by the phone before the request goes, so a call cut in the middle is looked up and never sent twice.
`store.mjs` — the only hand of one table, `tg_chrome_last`: the last list (with `limitOf`, the one reader of the limit), where a page was opened last, the chosen Chrome, the switches «Мой браузер» and «Действовать самому», where the road stopped. The tables of the older road
(`tg_chromes`, `tg_chrome_codes`) stay unread. Not a word of an opened page is kept; of a show — what its screen says, until it is over. `remind.mjs` — «Напомни», an entry of our calendar; its event is `lib/cron/events/browser-reminder.ts`. `words.mjs` — one line for every word of refusal, Russian and English.
`home.mjs` — how the browser stands, one word for three screens (the home, «Работа в браузере», «Настройки»), pure; `state.client.ts` — the hook that gives it to them: the last known answer, kept in the phone, no timer, and the check by a press.
`show.mjs` — the show after the road (1043): its one line in the store, the work behind the request, one sending a show by `swapShow`; `show-words.mjs` — what is said of a refused one, always that nothing was sent; `show.client.ts` — its browser side, the door is `browser/api/show`.
`door.client.ts` — the browser side: a long answer is asked again by its number, a silence after a press is said as a cut one, never as a refusal.

The door: `app/[lang]/(protectedLayer)/browser/api/chrome`; its answers are written at its head. `lib/browser` is another thing: the older element that gives `browser-gate`.
Tests: `npm run test:chrome` (`chrome.test.mjs`, `show.test.mjs`), over a stand-in of the core and of the three tools; no Chrome and no model. The screens: `998-artifact/bench/look42.mjs`, `show43.mjs` in the data folder.
