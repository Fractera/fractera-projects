# chrome-page — the page with the orange house (core step 1042, plan 12)

<!-- @person — the computer of this page is the person's own -->
The page the agent opens in the person's Chrome by their press (`browser/api/chrome`, `do: "open"`). Part V of 1043 (the agreed drawing `signs-1.png`): it reads the signs of its computer by itself, shows them, and its button «Управлять этим компьютером» chooses this computer; the phone goes on by itself. The same page stands in small in the choice on the phone (`_tools/tool-computer-pick`): change the title, the button and that picture together.

- **It names itself in the strip of tabs** (core step 1043): its title is «Нажмите сюда», «Click here» in English, its icon is the orange house. The tab may open behind another one, so the phone names it by this very word.
- **Its second page, `/<lang>/chrome-page/hq`** (core step 1043, T3): «Ваш Личный Штаб будет работать с этим браузером», the title «Личный Штаб», the same house in the strip (`_libs/tab.ts`, one for both). «Открыть браузер» of «Работа в браузере» opens it. 🔒 No mail, no name: the address is public.
- **Open to everybody:** the Chrome it opens in is signed in to nothing here. It stands in the guest layer, beside `guest/` and without its lock: it makes nobody a guest.
- **The button is the right of one opening** (`api/computer`, `lib/chrome/computers.mjs`): the address carries a secret after `#k=`, ten minutes and one press; a browser sends what stands after `#` to no server, and only its hash is kept. Whoever comes by the bare address sees their own signs, no button, and nothing of them leaves the page. The second page, `hq`, has no script at all.
- **In no search, no site map, no `llms.txt`:** `robots` in `page.tsx`; the maps list the public layer alone.
