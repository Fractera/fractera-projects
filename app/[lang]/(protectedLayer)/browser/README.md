# browser — the node's browser, seen from this element (core step 1012-2)

Roma, the owner of the node, 2026-12-25: a branch of its own beside `tg/` and `design/`, never a tab inside the Mini App (Telegram 4615); its
screens open inside Telegram and nothing of them leads out of it (4664, 4667). The screens are agreed pictures: change a look only after his word.

| Route | What it shows | Agreed screen |
|---|---|---|
| `/<lang>/tg`, the card under «Сегодня» | it stands always (1043, part W). Order T: every opening, return and refresh asks the browser first — «Проверяю браузер…» in an orange frame that softly lights up and goes out, before any state; an answer less than a minute old stands as it is. Connected — a calm white card: the masked mail and the hour of this check, to `/browser`; no answer — grey, «Не получилось проверить» with the last known hour; another work holds the Chrome, or the plan is at 95 % — grey, «Был на связи…», and nobody is asked by itself; the switch «Мой браузер» off and the browser checked at least once — a calm grey one, «Включить можно в любой момент», to `/browser` (a switch nobody ever touched is no refusal); the chosen computer is not there and others are — «Вижу другие ваши компьютеры», to `/browser` (part V) <!-- @person — their own computers -->; else «Перейдите в браузер» with «Помочь», to the road. Nobody is signed in to Claude on the node — no card, and no plate of the mail either. On a node where nobody gives `chrome-open` — the former plate of the element «Браузер» | w-widget-always; 46; 25, 26, 27 |
| `/<lang>/tg/settings`, the row «Браузер» | the door to these screens that is always there, with the same state in two words (Roma, 4795: «настройки браузера должны жить внутри кнопки настройки») | — |
| `/<lang>/browser` | the switch «Мой браузер» — our own record where somebody gives `chrome-open`: it turns both ways at once, the older element is told and its refusal changes nothing; off, nothing is opened (1043); the journal of the older element; the line of the state and «Проверить сейчас» — by `chrome-open`: the check is one list, it opens nothing (1043, part W), it is seen to run and always ends with «Подключён», «Не подключён» or «Не получилось проверить» (order T); while it is connected, «Открыть браузер» opens our page `/chrome-page/hq` in the chosen Chrome and leads to the tab by words; the ways on («Подключить браузер заново» starts the road); part V: with the chosen computer away and others there — «Выбрать компьютер», and «Это не тот браузер» offers the others; the choice is `_tools/tool-computer-pick`, by the signs of each computer, and the button pressed ON the computer confirms it; the sheet «Сначала подключим браузер» | 4, 6, t-open-browser |
| `/<lang>/browser/why` | every reason of the older element, the one that holds now is marked; only a node without `chrome-open` leads here | 5 |
| `/<lang>/browser/connect` | the helper: one road for everybody, one screen at a time, from the welcome to «Браузер подключён»; a spent limit stops it and it goes on from its step. Core step 1043: after the avatar it asks whether the account stands among the profiles of this Chrome already, leads into it name by name. Part V: «Открывай» leads to the choice of the computer, the same piece as everywhere: open the house on all of them or on the chosen one, wait for its button, «Не вижу домик» — the list without it | 1042: 47–50, 52–73; 1043: r1, r2, signs-1, signs-2, signs-3 |
| …its end, where the node gives `chrome/show` (1043, in the place of 73) | a show on one of our two test sites, led move by move: the person chooses the site, it opens in the language of their profile, and each question of the page comes here as one screen (`question.client.tsx`) drawn from the answer of the engine: options, a field, a button that may send, with all the answers before it. No question of any page stands in our code. One press — one move, each signed by the core; a break keeps the step. The chosen computer away and others there — the same choice first, then the show begins by itself (part V). Its state is the server's, so the app closed and opened again stands on the same question. Without `chrome/show` the road ends with 73 | steps-1 (2 to 4), steps-2, s-show-1 (1), s-show-2 (5, 6) |
| `/<lang>/browser/sites`, `/<lang>/browser/sites/<restaurant or barbershop>` | the permissions of our two test sites (1043, part W2): the list, and one site with its three switches. They are kept by the engine, asked anew for every screen; on is a signed press for that very switch | sites-1 |
| …the show with what was said beforehand (part W2) | words typed into the connect window, or the key of the bot (`?wish=<id>`): every answer said already stands marked and one press confirms it; with «Проходить шаги самому» on the road goes by itself, led by the server, and the phone shows what is done now with «Не отправлять» in sight; the end marks what was done by itself | — |
| `/<lang>/browser/journal` | where the agent was in the person's Chrome and what it did | a row of 4 |

## Where the data lives

Nothing is kept here. The switch, the state, the journal and the helper's steps belong to the element that gives the word `browser-gate`
(«Браузер»); the door `api/browser` asks it through `lib/neighbour.mjs`. No such element on the node — the door says `here: false`, and there
is no plate and no screen.

The person's own Chrome (core step 1042, plan 12) comes by a second door, `api/chrome`: which are connected and under which mail, the limit of the subscription, our page with the house opened in the one tried now
(`(guestLayer)/chrome-page`). It asks the element that gives `chrome-open`; what the person's own presses leave — the chosen Chrome, the switch «Действовать самому», where the road stopped — is kept here, in `lib/chrome/`, and
«Напомни» is an entry of our calendar. The two doors know nothing of each other. A third, `api/show`, carries the show (`lib/chrome/show.mjs`), a press at a time; `api/sites` — the three switches of a site, `api/wish` — a wish said beforehand, out of the bot by this element's own key or typed here. How the browser stands is one word for the home, for `/browser` and for «Настройки»: `stateOf` of `lib/chrome/home.mjs`, by the hook `lib/chrome/state.client.ts`; one check at a time for the whole HQ, `lib/chrome/check.mjs`; of the older element it reads the switch alone, and only until the person has moved it here. What stands on the road and where a key leads: `lib/chrome/road.mjs`, pure; the pictures: `_libs/pictures.ts`, code and no files.
The connect window speaks with the second door alone; the older one answers there only typed words and photos up to the word hello.

## Who may press

Only the owner of the node, with a finger, from Telegram: the page sends the launch Telegram signed, the core checks it with this element's
bot and signs ONE press (`/api/node/press`), «Браузер» takes that signature once. An agent, a command or a page in an ordinary browser has no
launch — the press is refused. Never add a way round it.

## Speed

The Mini App pays for the browser with one small island (`widget-static-tg-home/browser-plate.client.tsx`) and one question asked with its
first frame; the branch's code loads when it is opened (Telegram 4630). What two branches share is `lib/browser/`.

«Действовать самому» is one value with screen 72 of the connection (`lib/chrome/store.mjs`, `self`): for now it is only remembered.

Build cost: five doors, three route files, five data folders, `revalidate = 30`; no page asks anything before hydration except the plate.
