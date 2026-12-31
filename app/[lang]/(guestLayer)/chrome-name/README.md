# chrome-name — «Чей это Chrome?» (core step 1042, part 2, plan 11, part C)

The page the agent opens in a Chrome of the person (`browser/api/chrome`, `what: "name"`). They type its Google mail; the connect window of the HQ sees the name and brings the list by itself.
The agreed drawing is `2-page.png` of the step.

- **Why here and not under `/browser`:** that branch is locked, and the Chrome being named is signed in to nothing here. So this is a branch of its own. It stands in the guest layer, the one closed to search and open to a person who is not signed in, beside `guest/` and without its lock: it makes nobody a guest. No file of the template changes.
- **The lock is the one-time code** in the address: one Chrome, ten minutes, one save, ten tries (`lib/chrome/store.mjs`). The door `api/name` checks it; the page is one static page for everybody.
- **In no search, no site map, no `llms.txt`:** `robots` in `page.tsx`; the maps list the public layer alone.
- **What it keeps:** the mail in this Chrome's own storage, after the HQ took it. The next time the page says it and asks nothing.
