# Step 5 — Geochron landing, round 3: the phone plays Claire's day (the order for the builder)

Source: `data/services/kub97/geochron-landing/SPEC.md`, section «Round 3» (Roma, Telegram 2369, 2375, 2376, 2382, 2383). Data: `scenes.ru.json` (v2, 25 scenes),
12 maps `maps/<HHMM>.jpg` (copied here: `app/[lang]/(publicLayer)/_widgets/static/widget-static-geochron/scenes-ru.json`, `public/geochron/maps/`), 25 covers in `data/.../covers`, `snippets`.
Hand over with `npm run projects -- build … --chat 9296863226` once the builder's door works. Pass: main.

## Substeps, one visible result each
1. **Data + types** — `scenes.ts` reads `scenes-ru.json` (the ONLY file of texts); pure `history(scenes, k)` → the feed in its end state before scene k (one matter = one card: a newer card of the same
   `card.matter` removes the older one from history); unit test of `history` (Albion Road once after 14:27). Check: node test green.
2. **The Личный Штаб chat** (client island, iOS light): header «Личный Штаб» + avatar, feed, input bar, bubbles with time `at`; the morning card of `events.ru.json` phone[0] at 06:00; only the last ~30 messages in the DOM.
   Check: screenshot at 1440 and 390.
3. **Cards** — the standard matter card as `lib/projects/feed-card.mjs` draws it (`fitPath` at 210 px, caption ABOVE the photo, snippet from the cover `snippets/mNN.webp` via the manifest, buttons «💬 В Проекты» · «📄 В артефакты»);
   the reminder bubble WITHOUT buttons. Check: the 13:50 card equals the Telegram look.
4. **The scene player** — steps in order; `reminder` slides up; `card` rises; the artifact button glows orange 1 s; the sheet (grabber, «Личный Штаб», ✕) slides up in 0.7 s inside the phone's screen;
   the document reads itself (pause ≈ 1.2–2.5 s by the words in view, scroll ≈ 60 % of the sheet; long documents 10–15 s), ☑ tick one by one, ☐ stay empty; the sheet goes down. Blocks: map (16:9 + caption, first), heading, facts, paragraph, list, ordered, table, quote, checklist.
5. **Sessions** — iOS keyboard rises, Claire's words type fast, send, the agent's dots, reply, next lines, keyboard down, then the resulting card from below.
6. **Wiring** — an event change stops the running scene (its end state goes into history) and starts the new one; returning to an event cuts the feed back to its history and replays; reduced motion → the end state at once;
   keeps the round-2 tilt and glare; at 390 the same player in the stacked layout; images lazy, no layout jump.
7. **Test** — Playwright (SPEC «When it is green»): at 13:50 the reminder, the card, the orange button, the open sheet with the map, scrollTop growing, ≥ 4 ticks, the sheet closed, three sessions typed with their cards, Albion Road once;
   ‹ back to 08:55 cuts the feed and replays; reduced motion shows the end state; no console errors. Screenshots 1440 and 390: 13:50 sheet on the map, a session typing, the end of 20:00.
8. **Close** — full prebuild, commit, `reply-core` with the hash, screenshots and what did not match. Not deployed.
