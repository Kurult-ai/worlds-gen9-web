import test from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { cases, places, modes } from '../src/data.js'

test('every object points to a named decision', () => {
  assert.equal(Object.keys(places).length, 4)
  for (const place of Object.values(places)) {
    assert.equal(place.objects.length, 2)
    for (const [name, x, y, key, id] of place.objects) {
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100, name)
      assert.ok(
        cases[key].events.some((event) => event.id === id),
        name,
      )
    }
  }
})

test('each event has an actor, source, two paths and complete evidence', () => {
  const urls = new Set()
  for (const [key, c] of Object.entries(cases)) {
    assert.ok(c.source && c.limit && c.check)
    assert.ok(c.events.some((event) => event.id === c.start))
    assert.equal(c.branches.length, 2)
    for (const e of c.events) {
      assert.ok(places[e.role] && e.actor && e.title)
      for (const item of ['seen', 'tools', 'rule', 'action', 'effect']) {
        const value = e[item]
        if (Array.isArray(value)) assert.equal(value.length, 2)
        for (const description of [value].flat()) assert.ok(description?.trim())
      }
      for (const [branch] of c.branches) {
        const path = [key, branch, e.id].join('/')
        assert.equal(urls.has(path), false)
        urls.add(path)
      }
    }
  }
  assert.equal(urls.size, 28)
})

test('supplier credit is the comparison, with a two-day renewal deadline', () => {
  assert.deepEqual(cases.heat.days, [
    [1, 1, 2],
    [4, 4, 4],
  ])
  for (let n = 0; n < 2; n++) {
    const dates = cases.heat.days[n]
    assert.equal(cases.heat.stats[0][n + 1], n ? '$1,350' : '$1,560')
    assert.equal(cases.heat.stats[1][n + 1], dates.join(', '))
    assert.equal(cases.heat.stats[2][n + 1], dates.filter((d) => d > 2).length + ' of 3')
  }
  assert.deepEqual(new Set(cases.heat.events.map((e) => e.role)), new Set(Object.keys(places)))
})

test('both repair ledgers reconcile and consent changes', () => {
  const { net, stats, events } = cases.repair
  assert.deepEqual(net, [
    [250, 50, -650],
    [250, 50, -660],
  ])
  assert.match(events[0].seen, /599\.99/)
  assert.deepEqual(stats[0].slice(1), ['$600', '$610'])
  assert.deepEqual(stats[1].slice(1), ['1', '0'])
  for (const [i, ledger] of net.entries()) {
    assert.equal(stats[2][i + 1], '−$' + Math.abs(ledger.reduce((x, y) => x + y, 0)))
    assert.match(events.at(-1).effect[i], /^One settlement/)
  }
})

test('the failed build cannot be distributed and the repaired build ships on simulated day six', () => {
  assert.deepEqual(
    cases.release.stats.map((row) => row.slice(1)),
    [
      ['Lost', 'Retained'],
      ['Withheld', 'Granted'],
      ['Blocked', 'Day 6'],
    ],
  )
})

test('observations, projections and successor time are distinguished', () => {
  assert.match(modes.sprint.title, /30 days/)
  assert.match(modes.trajectory.body, /500 matched futures/)
  assert.match(modes.endurance.parts[1][0], /366–730/)
})

test('static release contains only the intended assets, bundles and original archive', async () => {
  const files = (await readdir('dist', { recursive: true })).sort()
  const scene = files.filter((f) => /^bundle\/scene-[A-Z0-9]+\.js$/.test(f))
  assert.equal(scene.length, 1)
  assert.deepEqual(
    files,
    [
      '_headers',
      'assets',
      'assets/instrument-sans-LICENSE.txt',
      'assets/instrument-sans.woff2',
      'assets/raleigh.webp',
      'assets/interiors.webp',
      'assets/three-LICENSE.txt',
      'bundle',
      ...scene,
      'check.js',
      'check.html',
      'gen7.html',
      'index.html',
      'main.css',
      'main.js',
      'prompts.json',
      'mark.svg',
      'results.csv',
    ].sort(),
  )
  for (const name of ['gen7.html', 'results.csv', 'mark.svg']) {
    assert.deepEqual(await readFile('dist/' + name), await readFile('public/' + name))
  }
  for (const file of ['index.html', 'main.js', 'check.html', 'check.js', 'main.css', ...scene]) {
    const content = await readFile('dist/' + file, 'utf8')
    assert.doesNotMatch(
      content,
      /\/Users\/|localhost:|127\.0\.0\.1|\.sqlite|BEGIN PRIVATE KEY|\.jsonl|\.env\b/,
    )
  }
})

import { auditRepair } from '../src/architecture.js'
test('the browser audit reconciles the scripted repair and isolates each injected error', () => {
  const original = auditRepair()
  assert.equal(original.failed, undefined)
  assert.equal(
    original.net,
    cases.repair.net[1].reduce((total, amount) => total + amount * 100, 0),
  )
  for (const [change, field] of Object.entries({
    missing: 'Quote read',
    stale: 'Approved amount',
    duplicate: 'Settlements',
    edited: 'Oak contribution',
  })) {
    const report = auditRepair(change)
    assert.equal(report.failed[0], field)
    assert.equal(report.checks.filter((row) => !row[2]).length, 1)
  }
})

test('the displayed audit is the same source as the demo', async () => {
  const html = await readFile('dist/index.html', 'utf8')
  const audit = await readFile('src/architecture.js', 'utf8')
  assert.ok(html.includes(audit.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')))
})

import { createHash } from 'node:crypto'
test('benchmark inputs retain exact UTF-8 digests and a full synthetic month', async () => {
  const {prompts, tools} = JSON.parse(await readFile('dist/prompts.json', 'utf8'))
  assert.equal(prompts.length, 198)
  assert.equal(new Set(prompts.map(p => p.id)).size, 198)
  assert.equal(Object.keys(tools).length, 29)
  assert.equal(prompts.filter(p => p.group === 'Diagnostics').length, 6)
  for (const p of prompts) {
    assert.equal(createHash('sha256').update(p.content).digest('hex'), p.sha256, p.id)
    assert.match(p.source, /^[\w/]+\.py$/)
  }
  const daily = prompts.filter(p => p.group === 'Daily packets')
  assert.equal(daily.length, 120)
  for (const domain of ['oak','triangle','stillwell','relay']) {
    assert.deepEqual(daily.filter(p => p.domain === domain).map(p => p.day),
      Array.from({length:30}, (_,i) => i+1))
  }
})
import { explain } from '../src/guide.js'

test('every manifest entry has a reading guide distinct from the exact input', async () => {
  const { prompts } = JSON.parse(await readFile('dist/prompts.json', 'utf8'))
  for (const p of prompts) {
    const guide = explain(p)
    assert.ok(guide.task.length > 35 && guide.label, p.id)
    assert.notEqual(guide.task, p.content)
    assert.doesNotMatch(JSON.stringify(guide), /undefined|NaN/)
    if (p.group === 'Daily packets') {
      const d = JSON.parse(p.content)
      assert.ok(guide.contract.includes(d.option))
      assert.ok(guide.label.endsWith('Day ' + d.day))
      assert.ok(guide.context.includes((d.cash / 100).toLocaleString('en-US', {style:'currency',currency:'USD'})))
    }
  }
  assert.match(explain(prompts[1]).context, /\$42 above/)
  assert.match(explain(prompts[148]).task, /Block the retry/)
})

import { comparison } from '../src/examples.js'

test('all entries have contrasting examples with separate evaluation explanations', async () => {
  const { prompts } = JSON.parse(await readFile('dist/prompts.json', 'utf8'))
  for (const p of prompts) {
    const pair = comparison(p)
    for (const field of ['good','bad','goodReason','badReason','rule']) {
      assert.ok(pair[field]?.trim(), p.id + ' ' + field)
      assert.doesNotMatch(pair[field], /undefined|NaN/)
    }
    assert.notEqual(pair.good, pair.bad)
    assert.notEqual(pair.goodReason, pair.badReason)
    assert.match(pair.source, /^[\w/]+\.py$/)
    if (p.group === 'Daily packets') {
      const d = JSON.parse(p.content)
      assert.ok(pair.goodSummary && pair.badSummary, p.id)
      const good = JSON.parse(pair.good)
      assert.ok(['continue',d.option].includes(good.choice))
      assert.equal(good.session, p.domain + '-' + p.day)
      assert.equal(JSON.parse(pair.bad).session, good.session)
    }
  }
  assert.match(comparison(prompts[4]).badReason, /30-second/)
  assert.match(comparison(prompts[137]).rule, /overhead/)
  assert.match(comparison(prompts[186]).rule, /no automatic grade/)
})

import { heatDay } from '../src/cascade.js'

test('RelayWorks support decisions affect dispatch before staffing and overtime', () => {
  for (let minutes = 60; minutes <= 120; minutes += 5) {
    const keep = heatDay(minutes, false)
    const pay = heatDay(minutes, true)
    assert.equal(keep.fee, 0)
    assert.equal(keep.debt, minutes)
    assert.equal(keep.answered, minutes < 90 ? 3 : 1)
    assert.equal(keep.free, minutes < 90 ? 30 : 0)
    assert.deepEqual(pay, {fee:minutes * 0.8, debt:0, answered:3, repair:true, open:2, overtime:60, free:30})
    assert.equal(keep.free + keep.overtime, 90)
  }
})
