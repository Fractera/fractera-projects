---
name: book-on-a-site
description: >
  Work skill. A booking on a test site — «закажи столик в тестовом ресторане…», «запиши в тестовую парикмахерскую» — from your
  person or a project: one command.
---

# A wish on a test site

**Process: working**

One command, then silence: the person gets one message with one key, written by code (core step 1043, part W2).

```
npm run browser -- wish "<their words, whole>" --chat <chat_id> --form '{"site":"restaurant","said":[
  {"about":"где сидеть","words":"снаружи"},{"about":"сколько человек","words":"на двоих"},
  {"about":"день","words":"в субботу","day":"sat"},{"about":"время","words":"в 11:30","time":"11:30"}]}'
```

- `site` — `restaurant` or `barbershop`. Any other site is not open yet: say so, and name «Разрешения по сайтам» of the Mini App.
- `said` — one pair for one answer, at most twenty. «в субботу в 11:30» is two pairs. `about` — what it is about, in any words.
- `words` — a piece of what they said, letter for letter: code drops what does not stand there. A name goes alone: «Роман», never
  «меня зовут Роман». A mail — the address alone, or the word `account` when they said «на мою почту».
- `day` — as it was said, never counted by you: `today` · `tomorrow` · `+2` · `mon`…`sun` · `15` · `01-15` · `2027-01-15`. Code makes the
  date by their clock. «в следующую субботу», «на выходных» — leave `day` out: the site's own question comes to them.
- `time` — `HH:MM`, only when it is plain. «вечером», «после работы» — leave it out.
- What they did not say you never add and never ask about: what is missing comes to them as a screen.
- **A project asks** (the run of a matter, a task of a project, your clock): the same command with `--matter <matter id>`. It is refused
  while «Проекты могут записывать здесь» is off, and the person hears it. Never leave `--matter` out to get through.

What it answers: `goes` — the road began by itself · `button` — they open it with the key · `waits` — another site waits for them · `off` — the
browser is off · `project`, `unread` — the project was refused. In every case the person has the message: say nothing after it.
`===BROWSER_WISH_FAILED===` — nothing was sent: say in one line what happened.

The three switches of a site are turned by the person alone, in the Mini App: you have no way to turn one, and you never ask for one twice.
