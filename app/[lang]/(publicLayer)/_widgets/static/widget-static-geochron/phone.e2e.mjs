// The browser proof of round 3 (SPEC «When it is green»): the phone plays Claire's day. A real Chrome (Playwright, the system channel) on this
// element's own server. Run: node "app/[lang]/(publicLayer)/_widgets/static/widget-static-geochron/phone.e2e.mjs" <base url> [<folder for the shots>]
import { createRequire } from "node:module"
import { mkdirSync } from "node:fs"
import { join } from "node:path"

const BASE = process.argv[2] ?? "http://localhost:25619"
const SHOTS = process.argv[3] ?? null
const URL = `${BASE}/ru/geochron`
const ALBION = "Дом›Покупка дома›Albion Road"
const { chromium } = createRequire(import.meta.url)("playwright")
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let failed = 0
const ok = (name, cond, extra = "") => { if (!cond) failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra !== "" ? ` — ${extra}` : ""}`) }
if (SHOTS) mkdirSync(SHOTS, { recursive: true })
const shot = async (page, name, el = null) => { if (!SHOTS) return; const f = join(SHOTS, name); await (el ? page.locator(el).screenshot({ path: f }) : page.screenshot({ path: f })); console.log(`      shot ${f}`) }

const browser = await chromium.launch({ channel: "chrome", headless: true }).catch(() => chromium.launch({ headless: true }))

async function open(viewport, extra = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, ...extra })
  const page = await ctx.newPage()
  const errors = []
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`))
  // the core's shell kit marks its header and footer live before hydration (data-shell-kit-live): the same warning stands on /ru, it is not this page's
  page.on("console", (m) => { if (m.type() === "error" && !/data-shell-kit-live/.test(m.text())) errors.push(`console: ${m.text().slice(0, 200)}`) })
  await page.goto(URL, { waitUntil: "load", timeout: 180000 })
  await page.waitForSelector("[data-gc-phone]", { timeout: 60000 })
  return { ctx, page, errors }
}
// the desktop film: put the page on event i (the centre of its span), as a scroll does
const toEvent = (page, i) => page.evaluate((i) => {
  const sec = document.querySelector("[data-block=gx020]")
  document.documentElement.style.scrollBehavior = "auto"
  scrollTo(0, sec.offsetTop + (sec.offsetHeight - innerHeight) * ((i + 0.5) / 25))
  document.documentElement.style.scrollBehavior = ""
}, i)
const state = (page) => page.evaluate((albion) => {
  const ph = document.querySelector("[data-gc-phone]")
  const doc = document.querySelector("[data-gc-doc]")
  const ids = [...document.querySelectorAll("[data-gc-phone] [data-gc-msg]")].map((m) => m.getAttribute("data-id"))
  return {
    scene: ph?.getAttribute("data-scene"), phase: ph?.getAttribute("data-phase"), kbd: ph?.getAttribute("data-kbd") === "1",
    sheet: document.querySelector("[data-gc-sheet]")?.getAttribute("data-open") === "1", ids,
    glow: [...document.querySelectorAll("[data-gc-art][data-glow='1']")].map((b) => b.closest("[data-gc-msg]")?.getAttribute("data-id")),
    scrollTop: doc ? Math.round(doc.scrollTop) : 0, ticks: doc ? doc.querySelectorAll("[data-tick]").length : 0,
    map: !!doc?.querySelector("img[src*='/geochron/maps/']"), input: document.querySelector("[data-gc-input]")?.textContent ?? "",
    albion: document.querySelectorAll(`[data-gc-phone] [data-gc-msg='card'][data-matter='${albion}']`).length,
    clock: document.querySelector("[data-block=gx049]")?.textContent,
  }
}, ALBION)
/** Follow the phone every 100 ms until `until(state)` or the time is up; the trace of every state is returned. */
async function watch(page, until, ms, each = null) {
  const trace = []
  const t0 = Date.now()
  while (Date.now() - t0 < ms) {
    const s = await state(page)
    trace.push({ t: Date.now() - t0, ...s })
    if (each) await each(s, trace)
    if (until(s, trace)) break
    await sleep(100)
  }
  return trace
}

// ——— 1440: 13:50, the key moment of the lawyer ———
{
  const { ctx, page, errors } = await open({ width: 1440, height: 900 })
  await page.evaluate(() => document.querySelector("[data-block=gx020]").scrollIntoView())
  await page.waitForFunction(() => document.querySelector("[data-gc-phone]")?.getAttribute("data-phase") !== null && document.querySelector("[data-gc-phone]")?.getAttribute("data-phase") !== "still", null, { timeout: 60000 })
  await toEvent(page, 12)
  await page.waitForFunction(() => document.querySelector("[data-gc-phone]")?.getAttribute("data-scene") === "12", null, { timeout: 15000 })
  ok("the clock stands on 13:50", (await state(page)).clock === "13:50", (await state(page)).clock)
  let mapShot = false
  let typeShot = false
  const trace = await watch(page, (s) => s.phase === "done", 95000, async (s, tr) => {
    if (!mapShot && s.sheet && s.map && s.phase === "reading" && tr.filter((x) => x.phase === "reading").length > 8) { mapShot = true; await shot(page, "r3-1440-1350-sheet-map.png") }
    if (!typeShot && s.kbd && s.input.length > 24) { typeShot = true; await shot(page, "r3-1440-1350-session-typing.png") }
  })
  const first = (f) => trace.find(f)
  const reminder = first((s) => s.ids.includes("s12.0"))
  const card = first((s) => s.ids.includes("s12.1"))
  const glow = first((s) => s.glow.includes("s12.1"))
  const opened = first((s) => s.sheet)
  const reading = trace.filter((s) => s.phase === "reading")
  const tops = reading.map((s) => s.scrollTop)
  const rises = tops.filter((v, i) => i > 0 && v > tops[i - 1] + 4).length
  ok("the reminder slides in first", !!reminder && (!card || reminder.t < card.t), reminder && `at ${reminder.t} ms`)
  ok("the card rises after it", !!card, card && `at ${card.t} ms`)
  const lit = trace.filter((s) => s.glow.includes("s12.1"))
  ok("«📄 В артефакты» of that card glows orange for about 1 s", !!glow && glow.t > card.t && lit[lit.length - 1].t - lit[0].t >= 700 && lit[lit.length - 1].t - lit[0].t <= 1300, glow && `at ${glow.t} ms, for ~${lit[lit.length - 1].t - lit[0].t + 100} ms`)
  ok("the sheet slides up after the press, the map first in it", !!opened && opened.t > glow.t && trace.some((s) => s.sheet && s.map), opened && `at ${opened.t} ms`)
  ok("the document reads itself: its scrollTop grows step by step", rises >= 2 && Math.max(...tops) > 200, `${rises} moves, to ${Math.max(...tops)} px`)
  const readFor = reading.length ? (reading[reading.length - 1].t - reading[0].t) / 1000 : 0
  ok("a long document takes 10–15 s", readFor >= 9.5 && readFor <= 16, `${readFor.toFixed(1)} s`)
  ok("at least 4 ☑ ticked one by one", Math.max(...trace.map((s) => s.ticks)) >= 4 && new Set(trace.map((s) => s.ticks)).size >= 4, `max ${Math.max(...trace.map((s) => s.ticks))}`)
  const closed = trace.findIndex((s, i) => i > 0 && trace[i - 1].sheet && !s.sheet)
  ok("the sheet slides down after the reading", closed > 0, closed > 0 && `at ${trace[closed].t} ms`)
  for (const k of [2, 3, 4]) {
    // typed: the keyboard up and her words in the field before this session's first line was sent (and after the previous session's card)
    const typed = trace.some((s) => s.kbd && s.input.length > 5 && !s.ids.includes(`s12.${k}.0`) && (k === 2 || s.ids.includes(`s12.${k - 1}.card`)))
    const sent = first((s) => s.ids.includes(`s12.${k}.0`))
    const answered = first((s) => s.ids.includes(`s12.${k}.1`))
    const cardIn = first((s) => s.ids.includes(`s12.${k}.card`))
    ok(`session ${k - 1}: typed on the keyboard, sent, answered, its card rose`, typed && !!sent && !!answered && !!cardIn && sent.t < answered.t && answered.t < cardIn.t, cardIn && `card at ${cardIn.t} ms`)
  }
  const end = trace[trace.length - 1]
  ok("the scene ends («done») with the keyboard down and the sheet closed", end.phase === "done" && !end.kbd && !end.sheet, `${end.phase} at ${end.t} ms`)
  ok("Albion Road stands ONCE in the feed after 14:27", end.albion === 1 && end.ids.includes("s12.4.card") && !end.ids.includes("s12.1"), `${end.albion}`)
  ok("only the last ~30 messages stand in the DOM", end.ids.length <= 30, `${end.ids.length}`)

  // ‹‹ back to 08:55: the feed is cut back to its history and the scene plays again
  for (let n = 0; n < 2; n++) { await page.click("[data-block=gx047]"); await sleep(1300) }
  // the feed at the very moment the phone takes 08:55 (a mutation observer in the page: no sampling can miss it)
  await page.evaluate(() => {
    window.__cut = null
    const ph = document.querySelector("[data-gc-phone]")
    const mo = new MutationObserver(() => {
      if (window.__cut === null && ph.getAttribute("data-scene") === "4") { window.__cut = [...ph.querySelectorAll("[data-gc-msg]")].map((m) => m.getAttribute("data-id")); mo.disconnect() }
    })
    mo.observe(ph, { attributes: true, attributeFilter: ["data-scene"] })
  })
  await page.click("[data-block=gx047]")
  await page.waitForFunction(() => window.__cut !== null, null, { timeout: 10000 })
  const cut = { ids: await page.evaluate(() => window.__cut) }
  const back = (await watch(page, (s, t) => t.some((x) => x.scene === "4") && s.sheet, 20000)).filter((x) => x.scene === "4")
  ok("«‹‹» to 08:55: the clock says 08:55", (await state(page)).clock === "08:55", (await state(page)).clock)
  ok("…the feed is cut back: nothing of 08:55 or later stands in it", cut.ids.length > 0 && !cut.ids.some((id) => /^s(\d+)\./.test(id) && Number(id.match(/^s(\d+)\./)[1]) >= 4), cut.ids.slice(-3).join(" "))
  ok("…and 08:55 plays again: its reminder, its card, the sheet", back.some((s) => s.ids.includes("s4.0")) && back.some((s) => s.ids.includes("s4.1")) && back[back.length - 1].sheet)

  // 20:00 to its end
  await toEvent(page, 23)
  await page.waitForFunction(() => document.querySelector("[data-gc-phone]")?.getAttribute("data-scene") === "23", null, { timeout: 15000 })
  const t20 = await watch(page, (s) => s.phase === "done", 95000)
  ok("20:00 plays to its end", t20[t20.length - 1].phase === "done", `${(t20[t20.length - 1].t / 1000).toFixed(1)} s`)
  await sleep(600)
  await shot(page, "r3-1440-2000-end.png")
  ok("no errors in the console (1440)", errors.length === 0, errors.join(" | "))
  await ctx.close()
}

// ——— reduced motion: the end state at once ———
{
  const { ctx, page, errors } = await open({ width: 1440, height: 900 }, { reducedMotion: "reduce" })
  await page.evaluate(() => document.querySelector("[data-block=gx020]").scrollIntoView())
  await page.waitForFunction(() => !!document.querySelector("[data-gc-phone]") && document.querySelector("[data-gc-phone]").getAttribute("data-phase") !== "still", null, { timeout: 60000 })
  await toEvent(page, 12)
  await page.waitForFunction(() => document.querySelector("[data-gc-phone]")?.getAttribute("data-scene") === "12", null, { timeout: 15000 })
  await sleep(300)
  const s = await state(page)
  ok("reduced motion: 13:50 stands in its end state at once", s.phase === "done" && s.ids.includes("s12.4.card") && s.albion === 1 && !s.sheet && !s.kbd, `${s.phase}, ${s.ids.length} messages`)
  await sleep(2500)
  ok("reduced motion: nothing moves afterwards", JSON.stringify((await state(page)).ids) === JSON.stringify(s.ids))
  ok("no errors in the console (reduced motion)", errors.length === 0, errors.join(" | "))
  await ctx.close()
}

// ——— 390: the same player in the stacked layout ———
{
  const { ctx, page, errors } = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true })
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  ok("390: no horizontal overflow", over <= 0, `${over}px`)
  await page.evaluate(() => document.querySelector("[data-block=gx040]").scrollIntoView())
  for (let n = 0; n < 4; n++) { await page.click("[data-block=gx051]"); await sleep(250) }
  ok("390: »» four times stands on 13:50", (await state(page)).clock === "13:50", (await state(page)).clock)
  await page.evaluate(() => document.querySelector("[data-block=gx100]").scrollIntoView({ block: "center" }))
  let mapShot = false
  let typeShot = false
  const tr = await watch(page, (s) => s.phase === "done", 95000, async (s, t) => {
    if (!mapShot && s.sheet && s.map && t.filter((x) => x.phase === "reading").length > 8) { mapShot = true; await shot(page, "r3-390-1350-sheet-map.png") }
    if (!typeShot && s.kbd && s.input.length > 24) { typeShot = true; await shot(page, "r3-390-1350-session-typing.png") }
  })
  ok("390: the scene plays to its end with the sheet and three sessions", tr.some((s) => s.sheet) && tr[tr.length - 1].phase === "done" && tr[tr.length - 1].albion === 1)
  const box = await page.locator("[data-block=gx102]").boundingBox()
  ok("390: the phone stands whole inside the screen's width", !!box && box.x >= 0 && box.x + box.width <= 390, box && `${Math.round(box.x)}…${Math.round(box.x + box.width)}`)
  for (let n = 0; n < 2; n++) { await page.click("[data-block=gx051]"); await sleep(250) }
  await page.evaluate(() => document.querySelector("[data-block=gx100]").scrollIntoView({ block: "center" }))
  await watch(page, (s) => s.phase === "done" && s.scene === "23", 95000)
  await sleep(600)
  await shot(page, "r3-390-2000-end.png")
  ok("no errors in the console (390)", errors.length === 0, errors.join(" | "))
  await ctx.close()
}

await browser.close()
console.log(failed ? `${failed} FAILED` : "ALL PASSED")
process.exit(failed ? 1 : 0)
