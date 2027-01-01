# chrome-page — the page with the orange house (core step 1042, plan 12)

The page the agent opens in the person's Chrome by their press (`browser/api/chrome`, `do: "open"`). They look for its picture on their own screen and say in the connect window «Да, вижу её» or «Нет, не вижу»: so the HQ knows that the Chrome it leads is the one they sit at. The agreed drawing is the tab of `chrome-18-page.png`; the same picture stands in the window (`house` of `browser/_libs/pictures.ts`).

- **It names itself in the strip of tabs** (core step 1043): its title is «Нажмите сюда», «Click here» in English, its icon is the orange house. The tab may open behind another one, and the window then shows this very tab (`beside` of `browser/_libs/pictures.ts`): change the title and the picture together.
- **Its second page, `/<lang>/chrome-page/hq`** (core step 1043, T3): «Ваш Личный Штаб будет работать с этим браузером», the title «Личный Штаб», the same house in the strip (`_libs/tab.ts`, one for both). «Открыть браузер» of «Работа в браузере» opens it. 🔒 No mail, no name: the address is public.
- **Open to everybody:** the Chrome it opens in is signed in to nothing here. It stands in the guest layer, beside `guest/` and without its lock: it makes nobody a guest.
- **Nothing on them:** no data, no code in the address, no door, no script of ours. Two static pages for all, so there is nothing to guard.
- **In no search, no site map, no `llms.txt`:** `robots` in `page.tsx`; the maps list the public layer alone.
