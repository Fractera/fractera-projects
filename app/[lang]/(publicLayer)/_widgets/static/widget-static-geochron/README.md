# widget-static-geochron — the Geochron landing (`/ru/geochron`)

Roma's landing of Geochron (core step 985; spec and data: `data/services/kub97/geochron-landing/SPEC.md`). Static on the server, islands over it,
no door of its own.

| File | What it is |
|---|---|
| `index.tsx` | the page: screen one (the README hero), screen two (the day engine), the interlude under it |
| `day-engine.client.tsx` · `day-engine.module.css` | screen two: the scale, the clock, «Описание · Карта», Claire's card, the gestures, the phone's frame with its tilt and glare |
| `day-map.client.tsx` | the whole day on one MapLibre map (loaded when the scene nears the viewport) |
| `day-ru.json` · `day.ts` | ALL words of screen two (events, places, trips, interface words, the phone's words) and their types: a new version of the texts is this file swapped |
| `scenes-ru.json` | the phone's 25 scenes (round 3): reminders, matter cards with their artifacts, sessions — the one file of the phone's texts. An artifact's document is the key `parts` (the core's file names it «blocks»: here «block» means only a container's address, `check:words`) — a new version of the texts is this file with that one key |
| `feed.ts` · `feed.test.mts` | pure: the chat's history before a scene (one matter = one card) and an artifact's parts as Markdown; `node feed.test.mts` |
| `phone.tsx` · `phone.module.css` | the drawing of Telegram (iOS, light): status bar, the bot's header, the feed, the matter card of `lib/projects/feed-card.mjs`, the input bar, the keyboard, the Mini App's sheet |
| `phone-player.client.tsx` | the player: the current event's scene plays (card rises, «📄 В артефакты» glows 1 s, the sheet 0.7 s, the kit's tool «Артефакт Markdown» reads itself, ☑ tick, sessions type); loaded near the viewport |
| `phone.e2e.mjs` | the browser proof of round 3 (Playwright, system Chrome): `node phone.e2e.mjs http://localhost:<port> [<folder for shots>]` |
| `snippets.json` | matter → its snippet `public/geochron/snippets/mNN.webp` (drawn by the covers pipeline: title 60 %, cover 40 %) |
| `markdown.ts` | the page for machines, the phone's messages under each event |
| `hero-film.tsx` · `hero-film.module.css` · `words-film.ts` · `plan-scene.client.tsx` | the old live-film hero, aside and unmounted (Roma: «не скоро») |

Pictures: `public/geochron/` (hero, Claire, the 12 trip maps `maps/<HHMM>.jpg`, the 25 snippets). The page is noindex and out of the sitemap.
