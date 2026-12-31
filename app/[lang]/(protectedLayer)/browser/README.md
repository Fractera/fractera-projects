# browser — the node's browser, seen from this element (core step 1012-2)

Roma, the owner of the node, 2026-12-25: a branch of its own beside `tg/` and `design/`, never a tab inside the Mini App (Telegram 4615); its
screens open inside Telegram and nothing of them leads out of it (4664, 4667). The screens are agreed pictures: change a look only after his word.

| Route | What it shows | Agreed screen |
|---|---|---|
| `/<lang>/tg`, the plate under «Сегодня» | the switch «Мой браузер» is off and the browser was checked at least once — «Включить», before everything else (a switch nobody ever touched is no refusal, 1043); else «Перейдите в браузер» with the masked mail of the subscription and «Помочь», two lines, while no Chrome the person has chosen is seen; nothing when it is, and nothing when nobody is signed in to Claude on the node (then the plate of the mail is not shown either). It asks no Chrome and no Claude: it speaks by the last answer. On a node where nobody gives `chrome-open` — the former plate of the element «Браузер» | 46; 25, 26, 27 |
| `/<lang>/tg/settings`, the row «Браузер» | the door to these screens that is always there: is it on, since when, why not (Roma, 4795: «настройки браузера должны жить внутри кнопки настройки») | — |
| `/<lang>/browser` | the switch «Мой браузер», the live state, the ways on («Подключить браузер заново» starts the road: there is no choice of browsers, 1043); the sheet «Сначала подключим браузер» | 4, 6 |
| `/<lang>/browser/why` | every reason, the one that holds now is marked | 5 |
| `/<lang>/browser/connect` | the helper: one road for everybody, one screen at a time, from the welcome to «Браузер подключён»; a spent limit stops it and it goes on from its step. Core step 1043: after the avatar it asks whether the account stands among the profiles of this Chrome already, leads into it name by name, and «Нет, не вижу» shows where the opened tab stands and opens nothing | 1042: 47–50, 52–73; 1043: r1, r2, r3 |
| `/<lang>/browser/journal` | where the agent was in the person's Chrome and what it did | a row of 4 |

## Where the data lives

Nothing is kept here. The switch, the state, the journal and the helper's steps belong to the element that gives the word `browser-gate`
(«Браузер»); the door `api/browser` asks it through `lib/neighbour.mjs`. No such element on the node — the door says `here: false`, and there
is no plate and no screen.

The person's own Chrome (core step 1042, plan 12) comes by a second door, `api/chrome`: which are connected and under which mail, the limit of the subscription, our page with the house opened in the one tried now
(`(guestLayer)/chrome-page`). It asks the element that gives `chrome-open`; what the person's own presses leave — the chosen Chrome, the switch «Действовать самому», where the road stopped — is kept here, in `lib/chrome/`, and
«Напомни» is an entry of our calendar. The two doors know nothing of each other. What stands on the road and where a key leads: `lib/chrome/road.mjs`, pure; the pictures: `_libs/pictures.ts`, code and no files.
The connect window speaks with the second door alone; the older one answers there only typed words and photos up to the word hello.

## Who may press

Only the owner of the node, with a finger, from Telegram: the page sends the launch Telegram signed, the core checks it with this element's
bot and signs ONE press (`/api/node/press`), «Браузер» takes that signature once. An agent, a command or a page in an ordinary browser has no
launch — the press is refused. Never add a way round it.

## Speed

The Mini App pays for the browser with one small island (`widget-static-tg-home/browser-plate.client.tsx`) and one question asked with its
first frame; the branch's code loads when it is opened (Telegram 4630). What two branches share is `lib/browser/`.

A row with no code behind it yet carries «скоро»: «Мои согласия по сайтам». «Действовать самому» is one value with screen 72 of the connection (`lib/chrome/store.mjs`, `self`): for now it is only remembered.

Build cost: three route files, four data folders, `revalidate = 30`; no page asks anything before hydration except the plate.
