// WHAT THE SCREENS SHOW OF THE BROWSER WHILE THE APP IS OPEN (core step 1043, order T; the architect, 1 January 2027, 6709: «при открытие Telegram мини приложение на какое-то время карточка принимала пульсирующую оранжевую рамку и
// проверяла браузеры только после этого показывал состояние»). One for the whole window, so a walk from the home to «Работа в браузере» goes on with what was known there. No React, no address of a door: they come from outside (`state.client.ts`).
//   open — the app was opened, come back to or refreshed: from this very moment «checking», then the answer. An answer less than a minute old is shown as it is
//   check — «Проверить сейчас» · tell — what is known has changed by a press of theirs
// 🔒 No state stands before the answer: what was kept in the phone is shown only while it is less than a minute old; an older one gives the hour alone, after a check that brought nothing.
// 🔒 Nothing by itself while the page lies open: no timer asks. The only clock here counts the twenty seconds of a check that runs, for its words.
import { holdsBack, isFresh, isOff, stateOf } from './home.mjs'

/** After so long the words of a check say that the Chrome is not seen yet · the server ends a check at two minutes, the phone waits a little longer · our own door is called so long before it is given up · between two questions. */
const SLOW = 20_000, LONGEST = 125_000, UNHEARD = 9000, PAUSE = 3000
/** One question is held for twenty-five seconds; a phone that slept in between has not waited longer than that. */
const STEP_MOST = 30_000

/** @typedef {import('./door.client').Last} Last */
/** @typedef {import('../browser/face').BrowserState} Gate */
/** @typedef {{ last: Last | null, gate: Gate | null | undefined, came: number }} Known `came` — this device's own moment when it came */
/** @typedef {Known & { is: import('./home.mjs').BrowserIs | null, slow: boolean, asked: boolean }} View */
/** @typedef {{ last: (fresh: boolean) => Promise<Last | null>, gate: (fresh: boolean) => Promise<Gate | null>, check: (how: { auto: boolean } | 'wait') => Promise<Last | null>, kept: () => Known | null, keep: (v: Known, is: View['is']) => void, pause?: number }} Doors */

/** The first frame, on the server too: a check is about to begin. @type {View} */
export const FIRST = { last: null, gate: undefined, came: 0, is: 'checking', slow: false, asked: false }

/** @param {Doors} doors */
export function watchOf(doors) {
  /** @type {View} */
  let view = FIRST
  /** @type {Known} */
  let known = { last: null, gate: undefined, came: 0 }
  let asking = true, lost = false, slow = false, asked = false, begun = false
  /** @type {Promise<void> | null} */
  let going = null
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer
  let held = false, missed = false
  const ears = new Set(), pause = (/** @type {number} */ ms) => new Promise((ok) => setTimeout(ok, doors.pause ?? ms))

  const draw = () => {
    const is = stateOf(known.last, known.gate, { asking, lost })
    view = { ...known, is, slow: slow && is === 'checking', asked }
    for (const f of [...ears]) f()
  }
  const take = (/** @type {Partial<Known>} */ more) => {
    known = { ...known, ...more, ...(more.last ? { came: Date.now() } : {}) }
    doors.keep(known, stateOf(known.last, known.gate))
  }
  /** Is what is known less than a minute old at this moment? By the server's count and this device's own, never by comparing two clocks. */
  const young = () => { const { last, came } = known, ran = Date.now() - came; return Boolean(last && !last.check && isFresh(last) && ran >= 0 && isFresh({ ...last, now: last.now + ran })) }
  const since = (/** @type {number} */ ran) => { clearTimeout(timer); slow = ran >= SLOW; if (!slow) timer = setTimeout(() => { slow = true; draw() }, SLOW - ran) }
  const settle = () => { clearTimeout(timer); asking = false; slow = false; asked = true; draw() }

  /** The one check: begun or joined, then waited for. @param {boolean} auto */
  async function ask(auto) {
    let l = null, heard = false
    for (let waited = 0; !l && waited <= (heard ? LONGEST : UNHEARD);) {
      const from = Date.now(), waits = heard
      // a press whose answer was lost may have begun it: the second question joins it or finds its answer
      const got = await doors.check(waits ? 'wait' : { auto: auto || waited > 0 })
      if (got?.check?.runs) { if (!heard) since(got.check.ran); take({ last: got }); draw() } else l = got
      heard ||= Boolean(got)
      if (!l && (waits || !got) && Date.now() - from < PAUSE) await pause(PAUSE)
      waited += Math.min(Date.now() - from, STEP_MOST) + (doors.pause === undefined ? 0 : PAUSE)
    }
    lost = !l
    if (l) take({ last: l })
    else if (known.last?.check?.runs) known = { ...known, last: { ...known.last, check: null } }
  }

  async function opened() {
    const fresh = begun
    begun = true
    const gate = doors.gate(fresh).then((g) => { take({ gate: g ?? known.gate ?? null }); draw() }), last = await doors.last(fresh)
    if (last) take({ last })
    draw()
    // whose the switch is, only the older element can say until it is moved here
    if (last && typeof last.allowed !== 'boolean') await gate
    if (last && (last.here === false || isOff(last.allowed, known.gate) || holdsBack(last, false) === 'fresh')) return
    asking = true
    draw()
    await ask(true)
  }
  const go = (/** @type {() => Promise<void>} */ work) => {
    going ??= work().catch(() => { lost = true }).finally(() => { going = null; settle() })
    return going
  }

  return {
    get: () => view,
    hear: (/** @type {() => void} */ f) => { ears.add(f); return () => { ears.delete(f) } },
    /** @returns {Promise<void>} */
    open() {
      if (held) { missed = true; return Promise.resolve() }
      // they come back while it is still waited for: the network may have been lost meanwhile, then it is asked once more
      if (going) return going.then(() => (lost ? this.open() : undefined))
      if (!begun) { const was = doors.kept(); if (was?.last) known = was }
      lost = false
      asking = !young()
      draw()
      return go(opened)
    },
    check: async () => {
      if (going) await going
      lost = false; asking = true
      since(0); draw()
      return go(() => ask(false))
    },
    /** @param {{ last?: Partial<Last>, gate?: Gate }} more */
    tell: (more) => { take({ ...(more.gate ? { gate: more.gate } : {}) }); if (more.last && known.last) known = { ...known, last: { ...known.last, ...more.last } }; doors.keep(known, stateOf(known.last, known.gate)); draw() },
    /** A page is being opened by their press: our own work holds the Chrome, so nobody asks about it until it is over. @template T @param {() => Promise<T>} work @returns {Promise<T>} */
    async during(work) {
      held = true
      try { return await work() } finally { held = false; if (missed) { missed = false; void this.open() } }
    },
    read: async () => { const l = await doors.last(true); if (l) { take({ last: l }); draw() } },
  }
}
