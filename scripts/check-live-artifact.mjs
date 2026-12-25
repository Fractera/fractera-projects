// GUARD OF THE LIVING ARTIFACT (step 8, parts 1 and 2): a stranger reads the text alone. The person's answers live in `tg_artifact_answers`; this
// guard walks the imports of everything a stranger can open — the artifact's page, its list, its Markdown, its PDF and pictures, the maps — and
// refuses a build where one of them reaches the answers, their door, a living field or the text with its marks (`liveBody`). A photo given as an
// answer lives in the closed register `tg_answer_photos`: both roads to the storage's files must ask it before they fetch. And the person never meets a
// mark: a screen gets the text with the marks only when it asks for the living lines by name (`live=1`) — ✗ template v0.3.328: the new «План» of the
// day drew the checklist as «Цена {number: €} {#kjpl}», with every square empty.
//   node scripts/check-live-artifact.mjs            the element's code
//   node scripts/check-live-artifact.mjs --spoil    the negative control: each rule is broken in memory and must be caught
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = 'app/[lang]/(publicLayer)'
const PAGE = `${PUBLIC}/artifacts/[id]/page.tsx`
/** The one gate from the public folder to the owner's side: drawn by the page only for a PRIVATE artifact, behind the sign-in. */
const GATE = `${PUBLIC}/artifacts/_components/artifact-private-lazy.client.tsx`
const OWNER = `${PUBLIC}/artifacts/_components/artifact-private.client.tsx`
const SCREEN = 'app/[lang]/(protectedLayer)/tg/_widgets/dynamic/widget-dynamic-tg-projects/artifact.client.tsx'
const LIVE = 'components/artifacts/artifact-live.client.tsx'
const HOOK = 'components/artifacts/use-live-answers.client.ts'
const STORE = 'lib/projects/answers.mjs'
const DOOR = 'app/[lang]/(protectedLayer)/tg/api/answers/route.ts'
const FIELD = 'components/artifacts/live-field.client.ts'
const FIELDS = 'components/artifacts/live-fields.client.tsx'
const QUEUE = 'components/artifacts/photo-queue.client.ts'
const LIB = 'app/[lang]/(protectedLayer)/tg/_libs/threads.ts'
/** The two doors that give an artifact to its owner's screens. */
const GIVERS = ['app/[lang]/(protectedLayer)/tg/api/level/route.ts', 'app/[lang]/(protectedLayer)/tg/api/artifact/route.ts']
const CLOSED = [LIVE, FIELD, FIELDS, HOOK, QUEUE, STORE, DOOR]
/** Who may import what: the living field — the owner's two screens; the store — its door, the owner's library, the agent's command and their tests. */
const MAY = { [LIVE]: [SCREEN, OWNER], [FIELD]: [LIVE, FIELDS], [FIELDS]: [LIVE], [HOOK]: [LIVE, FIELD, FIELDS], [QUEUE]: [HOOK],
  [STORE]: [DOOR, LIB, 'scripts/projects.mjs', 'lib/projects/answers.test.mjs', 'lib/projects/erase-answers.test.mjs', 'lib/projects/living-cli.test.mjs'] }
/** Who may read the text with its marks — the names and the fields of its lines. */
const MARKED = ['lib/artifacts/text.mjs', STORE, LIB, 'scripts/projects.mjs', 'lib/artifacts/names.test.mjs', 'lib/projects/living-cli.test.mjs']
/** The closed register of the answers' photos, and the two roads from the open side to a file of the storage. */
const PHOTOS = 'tg_answer_photos'
const ROADS = ['app/api/media/[id]/file/route.ts', 'app/api/media-proxy/[...path]/route.ts']
/** Who may name the table: its declaration, its store and its test, and the one line that drops an artifact with its answers. */
const TABLE = 'tg_artifact_answers'
const NAMES = ['lib/projects/threads.mjs', STORE, 'lib/projects/answers.test.mjs', 'lib/projects/erase-answers.test.mjs', 'lib/projects/artifacts.mjs']

const slash = (p) => p.split(sep).join('/')
const CODE = /\.(tsx?|mjs|jsx?)$/
function walk(dir, out = []) {
  if (!existsSync(join(ROOT, dir))) return out
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue
    const p = `${dir}/${e.name}`
    if (e.isDirectory()) walk(p, out)
    else if (CODE.test(e.name)) out.push(p)
  }
  return out
}
/** A type alone is erased by the build: it carries nothing of its file to a page. */
const TYPES = /^[ \t]*(?:import|export)\s+type\s+(?:\{[^}]*\}|\*(?:\s+as\s+\w+)?|\w+)\s+from\s*["'][^"']+["']/gm
const FROM = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)["']([^"']+)["']/g

function check(read) {
  const bad = []
  // this guard holds samples of the very imports it refuses
  const files = ['app', 'components', 'lib', '_tools', 'scripts'].flatMap((d) => walk(d)).filter((f) => f !== 'scripts/check-live-artifact.mjs')
  const isFile = (p) => existsSync(join(ROOT, p)) && statSync(join(ROOT, p)).isFile()
  const target = (from, spec) => {
    const base = spec.startsWith('@/') ? spec.slice(2) : spec.startsWith('.') ? slash(relative(ROOT, join(ROOT, dirname(from), spec))) : null
    if (!base) return null
    return [base, ...['.ts', '.tsx', '.mjs', '.js', '/index.ts', '/index.tsx', '/index.mjs'].map((x) => base + x)].find(isFile) ?? null
  }
  const importsOf = new Map()
  const imports = (f) => {
    if (!importsOf.has(f)) importsOf.set(f, [...read(f).replace(TYPES, '').matchAll(FROM)].map((m) => target(f, m[1])).filter(Boolean))
    return importsOf.get(f)
  }

  for (const f of [...CLOSED, ...ROADS, ...GIVERS, LIB, PAGE, GATE, OWNER, SCREEN]) if (!isFile(f)) bad.push(`${f} is gone — this guard would watch nothing; correct its list with the move`)
  if (bad.length) return { bad, seen: 0 }

  // 1. nothing a stranger opens reaches the answers
  const open = [...walk(PUBLIC).filter((f) => f !== GATE && f !== OWNER), ...walk('app').filter((f) => !f.startsWith('app/[lang]/(p') && !f.startsWith('app/api/')), 'lib/artifacts/public.ts']
  const from = new Map(open.map((f) => [f, null]))
  const queue = [...open]
  while (queue.length) {
    const f = queue.shift()
    if (CLOSED.includes(f)) {
      const road = []
      for (let x = f; x; x = from.get(x)) road.unshift(x)
      bad.push(`a stranger's file reaches the answers: ${road.join(' → ')}`)
      continue
    }
    for (const t of imports(f)) if (t !== GATE && !from.has(t)) { from.set(t, f); queue.push(t) }
  }
  // 2. the gate is opened by the artifact's page alone, and only for a private artifact
  for (const f of files) if (f !== PAGE && imports(f).includes(GATE)) bad.push(`${f} opens the owner's side (${GATE}) — only the artifact's page may`)
  const page = read(PAGE)
  const closed = page.slice(page.indexOf('if (!page.open)'), page.indexOf('const a = page.artifact', page.indexOf('if (!page.open)')))
  const drawn = (s) => s.split('<ArtifactPrivateLazy').length - 1
  if (!page.includes('if (!page.open)') || drawn(closed) !== 1 || drawn(page) !== 1) bad.push(`${PAGE}: <ArtifactPrivateLazy> is drawn once, inside «if (!page.open)» — never for an artifact opened to everybody`)
  if (!/<AccessGate[\s\S]*<ArtifactPrivateLazy/.test(closed)) bad.push(`${PAGE}: the owner's side stands behind the sign-in (AccessGate)`)
  // 3. who imports the living parts
  for (const f of files) for (const t of imports(f)) if (MAY[t] && !MAY[t].includes(f)) bad.push(`${f} imports ${t} — only ${MAY[t].join(', ')}`)
  // 4. the table has one store
  for (const f of files) if (!NAMES.includes(f) && read(f).includes(TABLE)) bad.push(`${f} names ${TABLE} — the answers are read and written by ${STORE} alone`)
  if (/\b(?:SELECT|JOIN|FROM)\b[^'"`]*\btg_artifact_answers\b/i.test(read('lib/projects/artifacts.mjs').replace(/DELETE FROM tg_artifact_answers/g, ''))) bad.push('lib/projects/artifacts.mjs reads the answers — the public page reads through this file')
  // 5. the text with its marks is the owner's
  for (const f of files) if (!MARKED.includes(f) && /\bliveBody\b/.test(read(f))) bad.push(`${f} reads the text with its marks (liveBody) — a page of the site prints shownBody`)
  if (!/export const shownBody = [^\n]*withoutMarks\(/.test(read('lib/artifacts/text.mjs'))) bad.push('lib/artifacts/text.mjs: shownBody gives a stranger the marks and the names of the lines')
  // 6. a photo given as an answer is closed on every road, before the file is fetched
  for (const f of files) if (!NAMES.includes(f) && read(f).includes(PHOTOS)) bad.push(`${f} names ${PHOTOS} — the register is written by ${STORE} and read by lib/projects/artifacts.mjs`)
  const access = /export async function mediaAccess[\s\S]*?\n}\n/.exec(read('lib/projects/artifacts.mjs'))?.[0] ?? ''
  if (!(access.indexOf(PHOTOS) > 0 && access.indexOf(PHOTOS) < access.indexOf('public_at'))) bad.push(`lib/projects/artifacts.mjs: mediaAccess asks whether the page is public before the register ${PHOTOS}`)
  for (const f of ROADS) {
    const s = read(f)
    const asks = s.search(/mediaAccess\(chatSql/)
    if (asks < 0 || asks > s.search(/fetch\(`\$\{DATA_URL\}\/media/) || !/=== "private"[\s\S]{0,260}status: 404/.test(s)) bad.push(`${f} fetches a file of the storage without asking whose it is — a photo of an answer would go to a stranger`)
  }
  if (/DELETE FROM tg_answer_photos/.test(read('lib/projects/artifacts.mjs'))) bad.push(`lib/projects/artifacts.mjs opens a photo's id again: the rows of ${PHOTOS} stay for good`)
  // 7. the door is locked
  const door = read(DOOR)
  if (!/function GET[\s\S]{0,200}adminOfMiniApp/.test(door) || !/function POST[\s\S]{0,200}adminSessionOfMiniApp/.test(door) || !door.includes('fromOwnPage(req)')) bad.push(`${DOOR}: a reader or a writer without the Mini App's lock`)
  // 8. the marks go to a screen that draws the lines living and asks for them by name; every other one reads the text with the answers in it
  for (const f of files) if (![SCREEN, OWNER, ...GIVERS].includes(f) && /[?&]live=1/.test(read(f))) bad.push(`${f} asks for the text with its marks (live=1) — the owner's two living screens alone may; without it the door gives the text with the answers in it`)
  const lib = read(LIB)
  if (lib.split('liveBody(').length !== 2 || !lib.includes('{ live = false,') || !/body: live \? liveBody\(a\) : await readText\(/.test(lib)) bad.push(`${LIB}: an artifact leaves with its marks unasked — a screen that only reads would print {photo} and {#k3f9} to the person`)
  for (const f of GIVERS) if (!read(f).includes('live: req.nextUrl.searchParams.get("live") === "1"')) bad.push(`${f} gives the text with its marks unasked (live=1 is the one way to ask)`)
  return { bad, seen: from.size }
}

const cache = new Map()
const disk = (f) => { if (!cache.has(f)) cache.set(f, readFileSync(join(ROOT, f), 'utf8')); return cache.get(f) }

if (process.argv.includes('--spoil')) {
  const swap = (file, a, b) => (f) => {
    if (f !== file) return disk(f)
    const s = disk(f)
    if (!s.includes(a)) throw new Error(`the control has nothing to spoil in ${file}: «${a}»`)
    return s.replace(a, b)
  }
  const add = (file, text) => (f) => (f === file ? `${text}\n${disk(f)}` : disk(f))
  const SPOILS = [
    ['the page imports the living field', add(PAGE, "import { ArtifactLive } from '@/components/artifacts/artifact-live.client'"), /stranger's file reaches/],
    ['the Markdown copy reads the store', add(`${PUBLIC}/artifacts/[id]/index.md/route.ts`, "import { answersOf } from '@/lib/projects/answers.mjs'"), /stranger's file reaches/],
    ['a part of the public page reaches it two steps away', add('components/artifacts/artifact-cover.tsx', 'import "./use-live-answers.client"'), /stranger's file reaches/],
    ['the public article draws the owner\'s side', swap(PAGE, 'const a = page.artifact', 'const extra = <ArtifactPrivateLazy />\n  const a = page.artifact\n  void (<ArtifactPrivateLazy />)'), /drawn once/],
    ['the public reader joins the table', add('lib/projects/artifacts.mjs', "const x = 'SELECT * FROM tg_artifact_answers'"), /reads the answers/],
    ['another file names the table', add('lib/artifacts/public.ts', '// tg_artifact_answers'), /names tg_artifact_answers/],
    ['the door loses its lock', swap(DOOR, 'await adminOfMiniApp(req)', '200'), /without the Mini App's lock/],
    ['the public reader takes the text with its marks', swap('lib/artifacts/public.ts', 'import { shownBody } from', 'import { liveBody as shownBody } from'), /with its marks/],
    ['the text for a stranger keeps its marks', swap('lib/artifacts/text.mjs', "withoutMarks(liveBody(a))", 'liveBody(a)'), /gives a stranger the marks/],
    ['a photo follows its public page', swap('lib/projects/artifacts.mjs', "if ((await sql('SELECT 1 AS held FROM tg_answer_photos WHERE media = ?', [media])).length) return 'private'", ''), /before the register/],
    ['the open media route forgets to ask', swap(ROADS[0], 'await mediaAccess(chatSql, id)', 'null'), /without asking whose/],
    ['the media proxy forgets to ask', swap(ROADS[1], '(await mediaAccess(chatSql, id)) === "private" || ', ''), /without asking whose/],
    ['a dropped artifact opens its photos', add('lib/projects/artifacts.mjs', "const y = 'DELETE FROM tg_answer_photos'"), /opens a photo's id again/],
    ['the page takes a value from the owner\'s library, its types beside it', add(PAGE, "import type { OwnArtifact } from '@/app/[lang]/(protectedLayer)/tg/_libs/threads'\nimport { ownArtifact } from '@/app/[lang]/(protectedLayer)/tg/_libs/threads'"), /stranger's file reaches/],
    ['every screen gets the marks', swap(LIB, 'live ? liveBody(a) :', 'liveBody(a) ? liveBody(a) :'), /leaves with its marks unasked/],
    ['a door gives the marks unasked', swap(GIVERS[0], 'req.nextUrl.searchParams.get("live") === "1"', 'true'), /gives the text with its marks unasked/],
    ['a screen that only reads asks for the marks', add('components/artifacts/artifact-card.client.tsx', "const at = '/ru/tg/api/level?at=x&live=1'"), /asks for the text with its marks/],
    ['a public widget draws a field', add('components/artifacts/artifact-cover.tsx', 'import { PhotoField } from "./live-fields.client"'), /stranger's file reaches/],
  ]
  let missed = 0
  for (const [name, read, want] of SPOILS) {
    const caught = check(read).bad.some((b) => want.test(b))
    if (!caught) { missed++; console.error(`  ✗ not caught: ${name}`) }
  }
  console.log(missed ? `===LIVE_ARTIFACT_SPOIL_FAILED=== ${missed}` : `===LIVE_ARTIFACT_SPOIL_OK=== ${SPOILS.length} of ${SPOILS.length} broken rules caught`)
  process.exit(missed ? 1 : 0)
}
const { bad, seen } = check(disk)
for (const b of bad) console.error(`  ✗ ${b}`)
console.log(bad.length ? `===LIVE_ARTIFACT_FAILED=== ${bad.length}` : `===LIVE_ARTIFACT_OK=== ${seen} files a stranger opens, none reaches the answers`)
process.exit(bad.length ? 1 : 0)
