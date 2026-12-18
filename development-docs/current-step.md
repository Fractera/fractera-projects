# Current step

**Active step:** none (step 4 Geochron landing DONE, committed after a green prebuild, not deployed; step 2 landing is DONE, see steps-done/2.md; next in the queue: take template v0.3.306, pre-steps/16-12-2026_take-template-v0.3.306.md) — step 1 «analyse the product quiz» is PLANNED (`development-docs/steps-new/1-analyse-the-product-quiz.md`) and waits for your person's word.

**Last change:** born 2026-12-15 from the template; the core's main agent drafted the product quiz and this first step.

**Study done 2026-12-16 (Roma, Telegram 1656):** home page of design.fractera.ai studied; pattern sheet `study/2026-12-16-design-fractera-ai/notes.md` (13 screens, desktop+390 shots, tokens, motion). Next task: build the landing from it (main pass, three confirming lines first).

**Next action:** wait for your person's words; answer them and offer in one line what you can start (the quiz above); step 1 starts
only when they ask for it.

**Queue:** empty.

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


## Step 5 (2026-12-18) — Geochron landing round 3: the phone plays Claire's day — BLOCKED, NOT STARTED IN CODE
Order: core for Roma (Telegram 2369, 2375, 2376, 2382, 2383); spec: «Round 3» at the end of `data/services/kub97/geochron-landing/SPEC.md`.
Done: `scenes-ru.json` (25 scenes) copied into the widget folder; the 12 trip maps copied to `public/geochron/maps/` (data only, uncommitted).
Blocked: a hook refuses any new code in the main folder («this element has a builder, node step 983»), while `npm run builder -- status` answers `no-agent-kit` and
`npm run projects -- build` needs a Telegram chat id this task did not bring. Nothing of the player, the covers script or the test was written.
Covers DONE 2026-12-18 (core's answer: script in tmp, pictures in data): 25 SVG/PNG covers + 25 snippets + manifest in `data/services/kub97/geochron-landing/{covers,snippets}`, drawn by Haiku through `lib/covers`; the builder copies them into `public/geochron/`. The order for the builder: `development-docs/steps-new/5-geochron-phone-plays-the-day.md` (8 substeps). Waits for the core's word that the builder's door works, then `npm run projects -- build … --chat 9296863226`.
Next when unblocked: (1) `scripts/geochron-covers.mjs` — 25 covers by the covers pipeline with Haiku → snippets + manifest in `public/geochron/`; (2) the player island (Telegram iOS light
chat, scene engine with a pure history, sheet 0.7 s, self-reading document, keyboard sessions, one matter = one card); (3) the Playwright test of the SPEC; (4) prebuild, commit, reply-core.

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
