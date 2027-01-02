// YOUR PERSON'S BROWSER FROM TELEGRAM (core step 767). A wish inside your field: do it in the browser yourself (the Claude extension),
// then bring the tab before their eyes — only macOS can, so the core does it for every element, with no model:
//   npm run browser -- focus <https://… or a host>                     the tab with that address comes onto their screen
//   npm run browser -- open <https://…> [--profile <Chrome profile name>]  open a page before their eyes
//   npm run browser -- wish "<their words, whole>" --chat <chat id> --form '<JSON>' [--matter <matter id>]   core step 1043, part W2: «закажи столик в тестовом ресторане: …» — one of the two
//                          test sites, led in THEIR Chrome. You read the words, code does the rest: the person gets one message with one key, say nothing after it. The form, the
//                          days and what each answer means — skill `book-on-a-site`. `--matter` — a project asks and not the person: it is refused while they have not allowed it
// You get «found / opened» or the reason — never their other tabs. A wish OUTSIDE your field is not yours: `npm run tell-core` with
// their words, nothing else; the core's main agent decides who does it. The browser of the computer is the architect's: an element on
// its own person's subscription, or a node of several owners, is refused.
// 🔒 The core is reached on loopback, its port asked from the node (NODE_DOMAIN_FILE → logs/runtime.json), with the node key — as ask-core.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { linkLang } from '../lib/projects/telegram.mjs'

const root = process.cwd()
const fail = (msg) => { console.error(`===BROWSER_FAILED=== ${msg}`); process.exit(1) }

function envFile() {
  const out = {}
  try {
    for (const line of readFileSync(join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
      if (m) out[m[1]] = m[2].trim()
    }
  } catch { /* no file — the process environment only */ }
  return out
}
const env = { ...envFile(), ...process.env }

function ownId() {
  try {
    const id = JSON.parse(readFileSync(join(root, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8')).id
    if (typeof id === 'string' && id) return id
  } catch { /* no passport */ }
  return env.ITEM_ID?.trim() || null
}

function coreUrl() {
  const domainFile = env.NODE_DOMAIN_FILE?.trim()
  if (domainFile) {
    try {
      const rt = JSON.parse(readFileSync(join(dirname(dirname(domainFile)), 'logs', 'runtime.json'), 'utf8'))
      if (Number.isInteger(rt.port)) return `http://${typeof rt.hostname === 'string' && rt.hostname ? rt.hostname : 'localhost'}:${rt.port}`
    } catch { /* the node did not say its port */ }
  }
  const a = env.ARCHITECT_URL?.trim()
  return a && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(a) ? a.replace(/\/+$/, '') : null
}

const args = process.argv.slice(2)
if (args[0] === 'wish') await wish()
/** To this element's own server, with its own key: the road is led there, for a command ends and the road goes on. */
async function wish() {
  const chat = flag('--chat'), form = flag('--form'), matter = flag('--matter'), words = args[1], role = env.FRACTERA_RUN_ROLE, key = env.SETTINGS_SECRET?.trim()
  const use = `npm run browser -- wish "<their words>" --chat <chat id> --form '{"site":"restaurant"|"barbershop","said":[{"about":"…","words":"…","day":"…","time":"…"}]}' [--matter <matter id>]`
  // a run of a matter is a project, whatever it says of itself
  if (role === 'build' || (role === 'matter' && !matter)) fail(role === 'build' ? 'a builder asks for nothing in the person\'s name' : 'the run of a matter asks as a project: add --matter <its id>')
  let read = null
  try { read = JSON.parse(form ?? '') } catch { /* said below */ }
  if (!words || !chat || !read || !key) fail(use)
  try {
    const r = await fetch(`http://127.0.0.1:${env.PORT?.trim() || '3000'}/${linkLang(env)}/browser/api/wish`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-node-key': key }, body: JSON.stringify({ words, form: read, chat, ...(matter ? { matter } : {}) }), signal: AbortSignal.timeout(60_000) }), b = await r.json().catch(() => ({}))
    if (b.ok && b.sent) console.log(`===BROWSER_WISH=== ${b.kind} — the person has the message with its key: say nothing after it`)
    else { console.log(`===BROWSER_WISH_FAILED=== ${b.ok ? `${b.kind}, but the message was not sent: ${b.why}` : b.error === 'no-wish' ? 'the form names neither restaurant nor barbershop' : b.error === 'no-matter' ? 'there is no such matter' : b.error ?? r.status}`); process.exitCode = 1 }
  } catch (e) { fail(`this element's server did not answer — ${e instanceof Error ? e.message : e}`) }
  process.exit()
}
function flag(name) { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? null }
const id = ownId()
const core = coreUrl()
const key = env.SETTINGS_SECRET?.trim()
if (!id) fail('this element has no id (OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json → id)')
if (!core || !key) fail('the core is unknown here (NODE_DOMAIN_FILE → logs/runtime.json, SETTINGS_SECRET in .env.local)')

let body
if (args[0] === 'focus' && args[1]) body = { from: id, focus: args[1] }
else if (args[0] === 'open' && args[1]) { const profile = flag('--profile'); body = { from: id, open: args[1], ...(profile ? { profile } : {}) } }
else fail('npm run browser -- focus <https://… or a host> | open <https://…> [--profile <Chrome profile name>]')

const WHY = {
  'not-found': 'no open tab has that address — nothing was opened; open it: npm run browser -- open <https://…>',
  'own-subscription': 'this element runs on its own person\'s subscription: the browser on the node\’s machine is the architect\’s',
  // Core step 804: the node has no type; an app of its own (another owner's app) does not drive the architect's browser.
  'own-app': 'this element is an app of its own: the browser on the node\’s machine is the architect\’s — pass the wish by npm run tell-core',
  'not-mac': 'the computer of the node is not a Mac: the browser from Telegram is built for macOS so far',
  'automation-pending': 'macOS is asking on the screen whether the node may control Google Chrome — your person presses OK once (npm run ask-person with that hint), then again',
  'automation-denied': 'macOS refused the node control of Chrome — your person turns it on in System Settings → Privacy & Security → Automation (npm run ask-person)',
  'not-running': 'Google Chrome is not open on the computer',
}
try {
  const r = await fetch(`${core}/api/node/browser`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-node-key': key },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  })
  const b = await r.json().catch(() => ({}))
  if (!b.ok) {
    console.log(`===BROWSER_REFUSED=== ${b.reason ?? r.status}${WHY[b.reason] ? ` — ${WHY[b.reason]}` : ''}`)
    process.exitCode = 1
  } else if (body.focus) console.log('===BROWSER_FOCUSED=== the tab is before your person\'s eyes — ask them whether they see it')
  else console.log(`===BROWSER_OPENED=== ${b.host}${b.profile ? ` in the profile «${b.profile}»` : ''}${b.front === 'unconfirmed' ? ' — Chrome took it; ask your person whether they see it' : ' — before their eyes'}`)
} catch (e) {
  fail(`the core did not answer at ${core} — ${e instanceof Error ? e.message : e}`)
}
