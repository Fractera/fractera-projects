# Step 1 — Analyse the product quiz

Asked: the core's main agent created this element for the architect's request (`development-docs/pre-steps/15-12-2026_23-52-19.md`) and drafted
its product quiz from everything it knew (`development-docs/product/quiz.json`). Development starts here (node step 736).

Serves: none

## Substeps

0. Readiness — before anything else, each check once, no build: **skills** — the tool `skills_find` answers one query about your
   request; **memory** — `npm run memory -- recall "<your request in a few words>"` answers (off or silent → red, with its line);
   **browser** — the Claude in Chrome tool `list_connected_browsers` names a browser (none or no tool → red, and your person gets
   the onboarding of `act-for-the-person/references/browser-first-experience.md`); **marketplace** — `npm run a2a -- card market`
   answers. Your first message to whoever leads you starts with four lines, 🟢 or 🔴 each, a red one with what to do. Pass: main.
1. Read the quiz and the request in `development-docs/pre-steps/` — nothing else yet: no code, guards or scripts. The quiz is
   a short draft: read it whole this once, then by slices (`npm run quiz:tree -- …`, skill `product-quiz`). Pass: main.
2. Enough to build its first version → plan step 2 by the skill `use-development-docs` (the items of the first version, its
   `Serves:` and `Stage:` lines) and give whoever leads you the three confirming lines; the plan waits for the «yes». Pass: main.
3. Not enough → every question into the quiz's `openQuestions` (`Q-NN`), then ONE message to the core's main agent:
   `npm run tell-core -- "<the questions, numbered>"` — it answers with the architect's words or passes them to the architect; stop
   until the answer comes. Pass: main.
4. Close: `steps-done/1.md` and `current-step.md` in one commit. Pass: main.

## Done when

- the four readiness lines were said (substep 0);
- step 2 is planned and waits for the «yes», or the questions are with the main agent;
- `npm run check:product` and `npm run check:dev-docs` are green.
