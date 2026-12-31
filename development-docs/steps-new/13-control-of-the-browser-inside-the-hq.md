# Step 13 (core step 1043) — the control of the browser inside the HQ. PLAN, no code. Common paper: data folder `1043/common.md`
## 1. Goal, in the person's words
«Приступай к этому объёмному режиму работы»
## 2. What they see and do, screen by screen (words ru · en, for the core to draw)
- `/browser/subscription` — «Подписка» · "Subscription": «Сейчас Штаб работает под аккаунтом Claude {mail}.» · "The HQ works under the Claude account {mail} now."; before a first check «Аккаунт узнаю после первой проверки браузера.» · "I will know the account after the first check of the browser."; «Штаб видит только тот Chrome, где расширение Claude вошло в этот же аккаунт.» · "The HQ sees only the Chrome whose Claude extension is signed in to this same account."; «Входите только вы, в окне Anthropic. Пароль и коды агент не видит и не хранит.» · "Only you sign in, in Anthropic's window. The agent neither sees nor keeps a password or a code."; keys «Подписка Claude Code» · "Claude Code subscription", «Перейти на другую» · "Move to another".
- `/browser/subscription/change` — «Переход на другую подписку» · "Moving to another subscription": first «Выйдя из прежнего аккаунта, расширение потеряет свои ярлыки и задачи по расписанию.» · "Leaving the former account, the extension loses its shortcuts and scheduled tasks."; 1 «Войдите в новую подписку на странице „Подписка Claude Code“.» · "Sign in to the new one on the page “Claude Code subscription”."; 2 «В расширении нажмите „Switch account“ и войдите в тот же аккаунт.» · "In the extension press “Switch account” and sign in to the same account."; 3 key «Проверить» · "Check"; then «Вижу ваш Chrome под {mail}.» · "I see your Chrome under {mail}." or «Chrome пока не вижу. Подождите полминуты и проверьте ещё раз.» · "I do not see Chrome yet. Wait half a minute and check again."; «Разрешения по сайтам останутся: они хранятся в Штабе.» · "The leaves for sites stay: the HQ keeps them."
- `/browser/sites` — «Разрешения по сайтам» · "Leaves for sites": rows with «Разрешено» · "Allowed", «Запрещено» · "Refused", «Спрашивает» · "Asked"; empty «Пока ни одного сайта.» · "No site yet."; foot «Никогда, что бы вы ни разрешили: оплата, новые аккаунты, пароли и коды, страницы узла, claude.ai.» · "Never, whatever you allow: payments, new accounts, passwords and codes, the node's pages, claude.ai."
- `/browser/sites/[site]` — the name; «Разрешено: {acts}» · "Allowed: {acts}" (read «читать», fill «заполнять», send «отправлять»); «Вы согласились {date}: „{text}“» · "You agreed on {date}: “{text}”"; refused «Вы запретили {date}. Снова спрошу, только если вы сами назовёте этот сайт.» · "You refused on {date}. I ask again only if you name this site yourself."; keys «Запретить» · "Refuse", «Забыть» · "Forget".
- `/browser`: the row «Мои согласия по сайтам» loses «скоро», a row «Подписка» · "Subscription" joins. `/tg`: part 0. The road 47–73: unchanged.
## 3. What exists and is reused
The branch's look (`TgWay`, `TgStateLine`, cards), the signed press (`browser/_libs/press.ts`), `lib/chrome` whole (road, store, words, reminder), `ago.mjs`, the messages after a change of account (`lib/browser/moved.mjs`), `print` of `chrome/list` (not kept today: add).
## Two places
| What is needed | Whose it is | By which road it comes |
|---|---|---|
| The Chrome, its sign-ins to sites | the person's | the extension, by their Claude account |
| The Claude account, its `print` | the person's of this HQ (00: the node's) | `chrome/list`; their own sign-in in Anthropic's window |
| A leave for a site, its hour | the person's | their press signed by the core; shown by their clock |
| The language | the person's | the address of their window |
| Claude Code, its process, the data files | the machine's | this element's process and `SERVICE_DATA_DIR` |
## 5. In `common.md` and the order, what does not hold here (checked)
- **«No neighbour asked any more» breaks three things.** The older element gives the switch and its state, the journal, «why», typed words and photos, and **the guide to a Google key of the mail** (`mail-connect/agent.client.tsx`), which types in Chrome; the kit's closed list only lists and opens.
- **«Pages of the node are closed for good»** shuts the page with the house (71): it needs a named exception.
- **The kit is not there yet** (`1043/` holds `common.md` alone): sizes of C are a guess; a byte-for-byte file our guards refuse cannot be mended here. Claude Code here is 2.1.358 (floor 2.1.295).
- **The press** is asked of the core with no target (`press.ts`): it must sign for `kub97` once the HQ keeps the browser. Not tried.
- **The subscription page** is the core's, on the panel (`ARCHITECT_URL` is set): a key leads out of Telegram (against 4664) and a person who is not the architect may not get in (HQ 01).
- **Part 0's sign** parts «never asked» only: after any check a switch nobody touched reads «off» again.
- **Nothing today asks a leave** (the kit opens only): part D keeps and shows them; no sentence promises that the agent asks.
- The leaves agreed on 25 December: no drawing or words of them in this element.
## 6. Order, one commit each, with its proof
0. ~10k. `lib/chrome/home.mjs`: «Включить» only when `allowed: false` and `checkedAt` set; null → 46. Sample both ways.
A. ~10k. `browser/README.md`: starting point, purpose (which sites, the road, Jev — as a plan), against the template's base and Browser-use. Proof: `check:dev-docs`.
B. ~150k. The four screens and two rows (a new `sites/[site]` route). Proof: each beside its drawing at 390 and 320 px, `check:tree`, prebuild.
C. ~250k. `lib/browser/kit/` byte for byte with a sha256 check (spoiled once), our adapter, `lib/chrome` moved beside it, the same doors `browser/api`; out: `neighbour.ts`, `fresh.client.ts`, the neighbour half of `face.ts`; stay: `ago.mjs`, `moved.mjs` on our engine. Proof: the road's walks on the stand-in, the lock spoiled, no `chrome-open`/`browser-gate` asked.
D. ~90k. `sites/<site>/{site.json,leave.json,road.md,visits.jsonl}` in data; a refusal remembered; closed pages refused in code. Proof: samples.
## 7. Price
C, B, D, then 0 and A: **~510k** tokens. In use: a list $0.0013, an opening $0.006; leaves and roads cost no call.
## 8. Will not
Jev; forms, clicks, uploads; a second sign-in page; passwords or tokens; changes to the older element; a change of the road's screens; a real Chrome, a deploy.
## Questions
1. The journal, «why», the switch, typed words and the Google guide: keep asking the older element until the kit covers them, or drop? 2. The house page as an exception? 3. The drawing of 25 December: send it. 4. The exact address of the subscription page, and HQ 01?
