// npm run test:chrome — the permissions of sites, a wish and the road that goes by itself (core step 1043, part W2, `1043/contract-sites.md`), over the very doors and the stand-in engine of `show.world.mjs`.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { kindOf } from './neighbour.mjs'
import { no, world } from './show.world.mjs'
import { isSwitch, nameOf, PAGES, SWITCHES } from './site.mjs'
import { sitesIn, sitesLine } from './sites.mjs'

const OFF = { steps: false, send: false, projects: false }, calls = (w, name) => w.asked.filter((x) => x.call === name).map((x) => x.body)

test('🔒 both sites stand always, all off at first; on — signed for that switch of that site, off — by no press; the first off takes the second with it and never gives it back', async () => {
  const w = await world(); assert.deepEqual(await w.switches(), [200, { ok: true, sites: { restaurant: OFF, barbershop: OFF } }])
  assert.deepEqual((await w.turn({ page: 'restaurant', switch: 'steps', on: true }))[1].sites, { restaurant: { ...OFF, steps: true }, barbershop: OFF })
  const [press] = calls(w, 'node/press'), set = calls(w, 'chrome/sites').at(-1); assert.equal(press.what, createHash('sha256').update('chrome/sites set fractera.ai/test-restaurant steps on').digest('hex')); assert.deepEqual([set.input, kindOf(set.number)], [{ do: 'set', site: 'fractera.ai/test-restaurant', switch: 'steps', to: 'on', press: `press:${press.what}` }, 'p'])
  await w.turn({ page: 'restaurant', switch: 'send', on: true }); await w.turn({ page: 'restaurant', switch: 'projects', on: true }); assert.deepEqual((await w.switches())[1].sites.restaurant, { steps: true, send: true, projects: true })
  const signed = calls(w, 'node/press').length, off = (await w.turn({ page: 'restaurant', switch: 'steps', on: false }))[1]; assert.deepEqual([off.sites.restaurant, calls(w, 'node/press').length, 'press' in calls(w, 'chrome/sites').at(-1).input], [{ ...OFF, projects: true }, signed, false])
  assert.deepEqual((await w.turn({ page: 'restaurant', switch: 'steps', on: true }))[1].sites.restaurant, { steps: true, send: false, projects: true })
})
test('🔒 a forged «on» turns nothing: no launch, a launch of another bot, a press of another switch, a page that is not ours; the second before the first', async () => {
  for (const reason of ['no-data', 'stale', 'not-owner']) { const w = await world({ unsigned: reason }), r = await w.turn({ page: 'restaurant', switch: 'steps', on: true }); assert.equal(r[1].ok, false); assert.equal(calls(w, 'chrome/sites').length, 0, 'the engine is not even asked') }
  const w = await world(), permits = w.permits; w.permits = (i) => permits(i.press ? { ...i, press: `press:${createHash('sha256').update('chrome/sites set fractera.ai/test-restaurant projects on').digest('hex')}` } : i); assert.deepEqual([(await w.turn({ page: 'restaurant', switch: 'steps', on: true }))[1].error, (await w.switches())[1].sites.restaurant.steps], ['press_foreign', false]); w.permits = permits
  assert.equal((await w.turn({ page: 'barbershop', switch: 'send', on: true }))[1].error, 'steps_first')
  const asked = w.asked.length; w.own = false; assert.equal((await w.turn({ page: 'restaurant', switch: 'steps', on: true }))[0], 403); w.own = true; w.admin = 403; assert.equal((await w.switches())[0], 403); w.admin = 200
  for (const b of [{ page: 'bank', switch: 'steps', on: true }, { page: 'restaurant', switch: 'pay', on: true }, { page: 'restaurant', switch: 'steps', on: 'true' }]) assert.equal((await w.turn(b))[0], 400); assert.equal(w.asked.length, asked)
})
test('🔒 nothing of the switches is kept here: every look asks the engine, and what cannot be read is off', async () => {
  const w = await world(); await w.switches(); await w.switches(); assert.equal(calls(w, 'chrome/sites').length, 2); assert.equal((await w.sql("SELECT what FROM tg_chrome_last WHERE data LIKE '%projects%' OR data LIKE '%\"steps\"%'")).length, 0)
  assert.deepEqual(sitesIn({ sites: [{ site: nameOf('restaurant'), steps: 'true', send: true, projects: 1 }] }), { restaurant: OFF, barbershop: OFF }); assert.deepEqual([PAGES, SWITCHES.every(isSwitch), isSwitch('pay')], [['restaurant', 'barbershop'], true, false])
  w.permits = () => no('x', 'no_tool'); const [status, r] = await w.switches(); assert.deepEqual([status, r.error, r.sites], [502, 'none', undefined])
  for (const word of ['none', 'silent', 'broken', 'steps_first', 'press_late', 'no_press', 'stale', 'not_owner', 'chair_taken', 'asker_unknown']) for (const l of ['ru', 'en']) { const line = sitesLine(word, l, 30); assert.ok(line.length > 10 && !line.includes('{') && !line.includes(word), line) }
})
