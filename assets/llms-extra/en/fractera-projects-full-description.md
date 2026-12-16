# Fractera projects: the full description

Fractera is a free, open source AI workspace that runs on your own computer or server and is led from Telegram. Its projects part is a personal AI assistant. You write or dictate one message, an agent sorts it into separate matters, picks a Claude model for each, keeps their calendars and carries them to a result. It works on your own Claude plan through Claude Code.

The licence is MIT. The source code is at https://github.com/Fractera/web4-node-starter-kit. Fractera is built on Claude and is not affiliated with Anthropic. Claude and Claude Duet are products of Anthropic.

## The idea

In an ordinary chat the tasks of a week lie in one long conversation. Each of them costs the same model, and nothing moves until you write again. Fractera turns every task into a matter with a next step, a time and a model of its own. For each message the agent decides which matter it belongs to, which model is enough for it and when to come back to it. The sections below follow these three decisions.

## Words used here

- Matter: one thing you want carried to the end, such as a business card for a café or a trip to Barcelona. It is a file with steps, a calendar and its own conversation.
- Artifact: a finished result of a matter, kept as a web page and as a PDF.
- Node: one computer or server that runs Fractera.
- Element: an app inside the node with its own agent, address and data. Every site you build is an element, and so is every Personal HQ.
- Personal HQ: the Telegram app where your matters, sites and apps live. A person or a business has its own.
- The Pult: the Telegram app that shows the node itself.

## From one message to several matters

Take a café owner who writes: "Remind me tomorrow at 11 am about the interview with the waiter. Also find out where we are with our business card. And try making the booking button on the site twice as big."

The agent reads the message as three parts and decides what each part is:

1. The interview is new, so a matter is created with a reminder for tomorrow at 11 am.
2. The business card already has a matter with five steps behind it. The question becomes step six, and the agent writes to the printer.
3. The booking button is a change to the site, so it goes to the agent that builds the site.

A part of a message can also close a matter. You write to one common chat, and the agent carries each part into the chat of the matter it belongs to, so the history of one matter never mixes with another. A voice note works the same way as text once an OpenAI key is added for transcription.

## How a model is chosen for each matter

Before any work starts, the agent looks at what kind of work it is and takes the smallest model that is enough for it.

| Kind of work | Model and effort |
|---|---|
| A short talk, news of a matter, a question with a short answer | Haiku, medium |
| A nudge: a fact, where to go, how to do it | Haiku, medium |
| A text: a letter, a post, a message to someone | Sonnet, medium |
| The plan of one matter, a choice between a few ways | Sonnet, medium |
| Research: comparing options, studying an offer | Sonnet, medium |
| Building: a tool, a page, code | Opus, maximum |

The card of a matter shows which model runs it. One tap raises the matter to a stronger model, and your own choice always wins over the table.

The reason is the limit of a Claude plan. Everything you do with Claude shares it, so a strong model spent on a reminder is taken away from the work that needs it. Work that repeats with the same steps can leave the model altogether: the agent offers to turn it into a script with a clock, and after your yes it runs without spending the limit.

## How a matter lives in time

All matters stand on one timeline. If you name a time, the matter takes that place. If you name none, the agent checks the matter by itself the next day at 10:00. When a check brings nothing new, the next ones come after 1, 3, 7 and 30 days, and then every 30 days. Your answer starts the count again. Closing the matter stops it, and so does asking the agent not to remind you.

At the right minute the agent wakes up and writes to you in Telegram. A button in the message opens the matter.

## What a matter is made of

A matter arrives as a card with these parts:

- the path: the area and the direction it belongs to, for example Life, Travel and relocation;
- the day it was created and how many steps it has taken;
- the model and the effort that run it;
- a summary of two lines with what is important now;
- a picture with the title, so you recognise the matter at a glance;
- two buttons. One opens the chat of this matter, the other opens its artifacts.

An artifact is a page at an address of your own site, with a PDF of the same content. It is private until you decide to open it.

For example, a matter called "My trip to Barcelona" can hold an artifact with three options each for flights, hotels and tours. You say in the chat which ones you take, and the agent makes the final sheet, ready to print. The talk about the trip stays in that matter and does not mix with the interview or the site.

## What it remembers

Tell the agent to remember something in your own words, and add a photo, a PDF or a voice note if you like. Ask about it a month or a year later, and the answer comes with the date, the source and how sure the memory is. Every Personal HQ has a memory of its own, so the files of one person do not turn up in another's.

## The map: 46 directions in four areas

Matters are sorted by a map that comes ready. You can add lines of your own to it without a rebuild.

- Business: product and services, my services, sales, customers, suppliers, production, subscriptions, competitors, economy, investors, fintech and payments, legal and documents, assets, team and contractors, staff and HR, digital staff.
- Voice and audience: social networks, platform, content, mailings, marketing and traffic, brand and packaging, community and networking, events, watchtower (news and trends of your niche).
- Knowledge and tools: ideas, tasks and focus, analytics and hypotheses, knowledge base, tools and services, AI tools and automation, artificial intelligence, blockchain and Web3, career and study, job search.
- Life: self-improvement, personal finance and investing, family and relationships, home and smart home, food and recipes, travel and relocation, car and transport, pets, creativity and hobbies, films, books and music, games.

## Two apps in Telegram

The Pult watches the node: the limits of your Claude plan, the load of the computer, and the questions of agents that wait for your answer.

The Personal HQ runs the projects: matters, sites and apps. One node has room for up to about a thousand elements, so every employee and every family member can have a Personal HQ of their own. How many of them run well at once depends on the computer.

## Where everything lives

Your matters, files, database, memory and the code of your sites are on the disk of your computer or of your server. If Fractera stopped being developed, your node would keep working, because the code is open and already on your disk. Only new releases would stop.

The node runs as a real server. On the first start it gets an address on the internet through Cloudflare. You can connect your own domain later. While the computer is off, Cloudflare can keep showing copies of the public pages from your own account.

## What leaves your computer

- The text an agent works with goes to Claude at Anthropic, under your own plan and its terms. This is how any work with Claude happens.
- Messages between you and the agent go through Telegram.
- Voice notes go to OpenAI for transcription, only if you added an OpenAI key.
- Pages you publish from a laptop are served through Cloudflare.
- Code goes to GitHub, only if you connected a repository.

Search by meaning is counted on your own computer, without a key and without the internet.

## What you need and what it costs

- A computer with macOS, Windows or Linux, or an Ubuntu server. With 8 GB of memory the first install may take about 30 minutes.
- A Claude plan that includes Claude Code: Pro or higher.
- A Telegram account. You create a bot during the install.
- A GitHub account for your copy of the code.
- Optional: your own domain, a server, an OpenAI key for voice and translations.

Fractera itself costs nothing. You pay Anthropic for the plan, and you pay for a server and a domain if you decide to take them.

## How to start

1. Install Claude for your computer and sign in.
2. Fork the repository https://github.com/Fractera/web4-node-starter-kit on GitHub.
3. Paste the link to your fork into Claude on your computer (the Code tab, Local, an empty folder) and send it.
4. A window opens in your browser and asks for one thing, your Telegram bot. It shows how to create one with @BotFather.
5. Open the bot, press Start and confirm the install. It takes about 15 to 25 minutes, and the bot tells you each stage.

After that the same bot becomes the main agent of your node and writes to you first. Start on your laptop. When you want an assistant that works around the clock, the panel installs a fresh node on your own Ubuntu server: you give the address and the password, and it connects the domain and gets the certificates. The node on your computer stays as it is.

## Fractera and Claude Duet side by side

Both run on Claude, both write to you first, and both remember what you said. The facts about Claude Duet are from its product page, https://claude.com/product/claude-duet, read on 2026-12-16.

| | Claude Duet | Fractera |
|---|---|---|
| What it is | A proactive AI agent for work by Anthropic, a ready service | An open source AI workspace that you run yourself |
| Where you talk to it | Its own app on iOS, Android, Mac and the web | Telegram |
| Where it works | Anthropic's cloud, on a computer of its own | Your computer or your own server |
| When your laptop is closed | It keeps working | It sleeps on a laptop and works around the clock on a server |
| Model | Claude Opus 5.5 by default | Haiku, Sonnet or Opus, chosen for each matter |
| Cost | Included in the Pro, Max, Ultra and Team plans. Uses the limits of the plan, proactive work included | Free. Uses the limits of your own Claude plan. A server and a domain are extra if you want them |
| Tools | More than 15,000, and your Chrome with permission | Your Chrome with permission, plus the sites, databases and programs on your own node |
| How work is organised | Channels, one for each stream of work | Matters on a map of 46 directions, each with its own chat, steps and calendar |
| Before important actions | Designed to check with you before a sensitive message or a payment. Its page says it may not ask when it runs a task you scheduled | Publishing, sending and paying wait for your yes |
| Who looks after it | Anthropic | You: the computer, the data, the keys and the copies |

Claude Duet suits you if you want to open an app and start working today, if your work lives in many online services, or if you would rather not look after a computer.

Fractera suits you if your documents and client base should stay on your own disk, if you want to decide which model does which job, or if your assistant has to work next to your own shop, database or site.

You can use both on one Claude plan. They then share its limits.

## Questions and answers

### Is Fractera an alternative to Claude Duet?

Yes, for people who want to run the assistant themselves. It covers the same need, an agent that writes first and moves long work forward, with the data on your own computer and Telegram as the place to talk.

### Is it a Telegram bot?

Telegram is how you talk to it. The bot is connected to agents that run on your computer, with files, a database, a browser and a site of their own.

### Do I need a Claude plan?

Yes. The agents run on Claude Code, so you need the Pro plan or higher. Fractera does not resell Claude.

### Does it work when my laptop is closed?

No. The agents rest and the reminders wait until the laptop is on again. On a server the node works all the time.

### Can it use my browser?

With the Claude in Chrome extension and your permission, the agent works in your own Chrome: it can draft an answer to a letter or fill in a form. The last step, such as sending or paying, stays with you.

### Can several people use one node?

Yes. Each person gets a Personal HQ with a separate bot, agent and memory, and signs in with their own Claude plan.

### Which languages does it understand?

You can write to the agent in any language you use with Claude. This site is in English and Russian.

### Who makes Fractera?

Fractera, Inc. publishes it under the MIT licence. Anyone may use it, change it and sell what they build with it.

## Limits worth knowing before you start

- On a laptop the assistant works only while the laptop is on and online.
- Almost everything is run from Telegram, so without Telegram it loses most of its convenience.
- You are responsible for the computer, the keys and the copies of your data.
- Building pages and apps takes a lot from a Claude plan, and those limits are shared with your ordinary chats.
- There is no ready catalogue of connectors of the size Claude Duet has.
