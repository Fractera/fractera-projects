# lib/chrome — the person's own Chromes, opened out of the HQ (core step 1042, part 2, plan 11)

`neighbour.mjs` — the road to the element that gives `chrome-open`: `chrome/list`, `chrome/open`, the same request by its number, the picture. The number is made here before the
request goes, so a call cut in the middle is looked up and never sent twice. `words.mjs` — one line for every word of refusal and the keys of the list, Russian and English.
`store.mjs` — the only hand of three tables: `tg_chromes` (the mail of a Chrome by its number; one mail is one line), `tg_chrome_codes` (the lock of the page `/<lang>/chrome-name`:
one Chrome, ten minutes, one save, ten tries, a hash) and `tg_chrome_last` (what the last check saw, where a page was opened last). Not a word of a page is kept.

`mail.mjs` — what is a mail, pure: the page of a name asks it before it spends a try of its code.
`door.client.ts` — the browser side: a long answer is asked again by its number, a silence after a press is said as a cut one, never as a refusal.

The doors: `app/[lang]/(protectedLayer)/browser/api/chrome` for the phone, `app/[lang]/(guestLayer)/chrome-name/api/name` for the page of a name; their answers are written at their heads. `lib/browser` is another thing: the older element that gives `browser-gate`.
Tests: `npm run test:chrome`, over a stand-in of the core and of the two tools; no Chrome and no model.
