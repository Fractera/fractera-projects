# Current step

**Active step:** none (step 2 landing is DONE, see steps-done/2.md; next in the queue: take template v0.3.306, pre-steps/16-12-2026_take-template-v0.3.306.md) — step 1 «analyse the product quiz» is PLANNED (`development-docs/steps-new/1-analyse-the-product-quiz.md`) and waits for your person's word.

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
