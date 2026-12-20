import { initCascade } from './cascade.js'
import './prompts.js'
import './design.js'
import './styles.css'
import { places, cases, modes } from './data.js'

const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]
const icon = (name, cls = '') => `<svg aria-hidden="true" class="${cls}"><use href="#${name}"/></svg>`
initCascade($('#heat-wave'))
const city = $('#city')
const keys = Object.keys(places)
const pins = $$('.spot', city)
pins.forEach((pin) => pin.insertAdjacentHTML('beforeend', icon('plus')))

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const workspace = $('#workspace'),
  explorer = $('#explorer')
const menu = $('.menu'),
  nav = $('#nav')
const overview = $('#overview'),
  stage = $('.stage')
const tour = $('.tour'),
  start = $('#start'),
  opening = $('.opening')
const stops = keys.map(
  (key, i) => `<button aria-label="Tour stop ${i + 1}: ${places[key].name}" data-step="${i}"></button>`,
)
$('.steps').innerHTML = stops.join('')
const chapters = $$('nav a').map((a) => [a, $(a.hash)])
const duration = (ms) => (reduce.matches ? 0 : ms)
const pad = (i) => String(i + 1).padStart(2, '0')
const caseKeys = Object.keys(cases)
const lastEvidence = new Map()
let resume
let scene,
  selectedRoom,
  stop = -1,
  movement,
  entering = false,
  activeChapter,
  returnFocus
const canonicalCase = (key, branch, event, room) =>
  '#case/' + [key, branch, event, room].filter(Boolean).join('/')
const defaultCase = (key) => canonicalCase(key, cases[key].branches[0][0], cases[key].start)
$('.cases').innerHTML = caseKeys
  .map((key, i) => {
    const { name, intro } = cases[key]
    const focus = {
      heat: 'Matched comparison',
      repair: 'Idempotent recovery',
      release: 'Functional verification',
    }[key]
    return `<a class="${key}" href="${defaultCase(key)}"><div class="cover"></div>
    <div class="case-info"><small class="label">${focus}</small><h3>${name}</h3><p>${intro}</p>
    <span>Explore case ${pad(i)}<span class="round">${icon('arrow')}</span></span></div></a>`
  })
  .join('')

function selectMode(name) {
  const { title, body, parts } = modes[name]
  $$('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === name)))
  $('#mode').innerHTML = `<h3>${title}</h3><p>${body}</p><div class="track ${name}">${parts
    .map(([a, b, type]) => `<div class="${type || ''}"><b>${a}</b><span>${b}</span></div>`)
    .join('')}</div>`
}
selectMode('trajectory')
$$('[data-mode]').forEach((b) => (b.onclick = () => selectMode(b.dataset.mode)))

function hideMenu() {
  menu.setAttribute('aria-expanded', 'false')
  menu.setAttribute('aria-label', 'Open menu')
  nav.classList.remove('open')
}
menu.onclick = () => {
  if (nav.classList.contains('open')) return hideMenu()
  nav.classList.add('open')
  menu.setAttribute('aria-expanded', 'true')
  menu.setAttribute('aria-label', 'Close menu')
  $('a', nav).focus()
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    hideMenu()
    menu.focus()
  }
})
document.addEventListener('focusin', (e) => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) hideMenu()
})

function distance() {
  return Math.max(1, overview.offsetHeight - stage.offsetHeight)
}
function gotoStop(i) {
  if (i >= keys.length) {
    if (location.hash === '#scenarios') $('#scenarios').scrollIntoView()
    else location.hash = 'scenarios'
    return
  }
  if (i < 0) {
    $('.end').click()
    return
  }
  window.scrollTo({ top: (0.15 + i * 0.223) * distance(), behavior: 'instant' })
  updateScroll()
}
start.onclick = () => {
  gotoStop(0)
  $('.tour .enter').focus({ preventScroll: true })
}
$('.prev').onclick = () => gotoStop(stop - 1)
$('.next').onclick = () => gotoStop(stop + 1)
$('.end').onclick = () => {
  window.scrollTo({ top: 0, behavior: 'instant' })
  updateScroll()
  start.focus({ preventScroll: true })
}
$$('[data-step]').forEach((b) => (b.onclick = () => gotoStop(+b.dataset.step)))

function updateScroll() {
  if (selectedRoom || explorer.open || entering) return
  const y = window.scrollY / distance()
  const index = y < 0.07 ? -1 : Math.min(3, Math.floor((y - 0.07) / 0.223))
  if (stop !== index) {
    stop = index
    opening.hidden = stop >= 0
    tour.hidden = stop < 0
    stage.classList.toggle('touring', stop >= 0)
    pins.forEach((pin, i) => pin.classList.toggle('active', stop === i))
    if (stop >= 0) {
      const place = places[keys[stop]]
      $('h2', tour).textContent = place.name
      $('p', tour).textContent = place.line
      $('.enter', tour).href = '#room/' + keys[stop]
      $('.next', tour).setAttribute('aria-label', stop === 3 ? 'View scenarios' : 'Next stop')
      $$('[data-step]').forEach((b, i) => b.setAttribute('aria-current', String(stop === i)))
    }
    scene?.focus(stop, stop < 0 ? 0 : 0.105, duration(600))
  }
  const nearEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4
  const active = nearEnd
    ? chapters.at(-1)
    : chapters.findLast(([, el]) => el.getBoundingClientRect().top <= innerHeight * 0.33) || chapters[0]
  if (active !== activeChapter) {
    activeChapter = active
    chapters.forEach((pair) => {
      if (pair === active) pair[0].setAttribute('aria-current', 'location')
      else pair[0].removeAttribute('aria-current')
    })
  }
}
window.addEventListener('scroll', updateScroll, { passive: true })
window.addEventListener('resize', updateScroll)

const closeButton = (label) =>
  `<button class="round dismiss" data-dismiss aria-label="${label}">${icon('close')}</button>`
function enterRoom(key, animate) {
  if (key === selectedRoom && workspace.open) return
  const index = keys.indexOf(key)
  const place = places[key]
  const startMotion = animate && !workspace.open && scene && duration(610)
  selectedRoom = key
  const events = place.objects.map(([label, x, y, caseKey, event]) => ({
    label,
    x,
    y,
    caseKey,
    href: canonicalCase(
      caseKey,
      caseKey === 'repair' ? 'delayed' : cases[caseKey].branches[0][0],
      event,
      key,
    ),
  }))
  const links = keys
    .map(
      (id, i) =>
        `<a href="#room/${id}" ${id === key ? 'aria-current="location"' : ''}>${pins[i].textContent}</a>`,
    )
    .join('')
  workspace.innerHTML = `<div class="room-header">
    <button data-dismiss class="to-city">${icon('arrow', 'back')} City view</button>
    <div class="business-list">${links}</div>${closeButton('Close workspace')}
    </div><div class="room-body">
      <div class="room-art ${key}" role="group" aria-label="Objects in ${place.name}">
        <div class="still-image"></div>
        ${events.map(({ label, x, y, href }) => `<a href="${href}" class="spot" style="--x:${x}%;--y:${y}%">${label}${icon('plus')}</a>`).join('')}
      </div>
      <div class="room-copy">
        <div class="label">${place.industry}</div><h2 id="room-name">${place.name}</h2>
        <p>${place.description}</p>
        <dl class="figures">${place.figures.map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join('')}</dl>
        <div class="room-cases">${events
          .map(
            ({ caseKey, label, href }) =>
              `<a href="${href}"><span>${cases[caseKey].name}<small>${label}</small></span>${icon('arrow')}</a>`,
          )
          .join('')}
        </div>
      </div></div>`
  const art = $('.room-art', workspace)
  const ready = scene?.preload()
  function show() {
    entering = false
    stage.classList.remove('entering')
    if (!workspace.open) workspace.showModal()
    workspace.scrollTop = 0
    const current = $('[aria-current]', workspace)
    if (!animate || startMotion) workspace.focus({ preventScroll: true })
    else current.focus({ preventScroll: true })
    ready?.then(() => {
      if (art.isConnected && workspace.open) scene.room(art, index, duration(520))
    })
  }
  if (startMotion) {
    entering = true
    stage.classList.add('entering')
    scene.focus(index, 0.53, startMotion)
    movement = setTimeout(show, startMotion - 65)
  } else show()
}

function statsHTML(c, n) {
  return c.stats.map(([name, ...values]) => `<div><dt>${name}</dt><dd>${values[n]}</dd></div>`).join('')
}
function heatVisual(n) {
  const days = cases.heat.days[n]
  return `<div class="days" role="group" aria-label="Days after the peak, renewal window ends on day 2">
    <div><span>Repair</span>${[1, 2, 3, 4].map((day) => `<span>Day ${day}</span>`).join('')}</div>
    ${days.map((day, i) => `<div><span>Site ${'ABC'[i]}</span>${[1, 2, 3, 4].map((d) => `<span>${day === d ? `<b class="marker" role="img" aria-label="Repaired on day ${day}"></b>` : ''}</span>`).join('')}</div>`).join('')}
    <small>Renewal deadline at the end of day 2</small></div>`
}
function outcome(key, n) {
  if (key === 'heat') return heatVisual(n)
  if (key === 'release')
    return `<div class="probe">
    <div><strong>Try the save check</strong><small>Local demonstration of the two builds. Reload the sample note, then switch builds and try again.</small></div>
    <iframe src="check.html?build=${cases[key].branches[n][0]}" title="Stillwell save check"></iframe>
  </div>`
  return `<div class="postings">${cases.repair.net[n]
    .map(
      (value, j) =>
        `<div><span>${['Oak City Air', 'Triangle', 'RelayWorks'][j]}</span><b>${value > 0 ? '+' : '−'}$${Math.abs(value)}</b></div>`,
    )
    .join('')}<small>One visit · One settlement · Net after internal transfers</small></div>`
}
function showCase(key, branch, id, room) {
  const c = cases[key]
  const n = Math.max(
    0,
    c.branches.findIndex(([branchId]) => branchId === branch),
  )
  const event = c.events.find((e) => e.id === id) || c.events.find((e) => e.id === c.start)
  lastEvidence.set(key, [c.branches[n][0], event.id])
  resume = { hash: canonicalCase(key, c.branches[n][0], event.id), label: event.title }
  $('.evidence-link').href = resume.hash
  const href = (e, b = c.branches[n][0]) => canonicalCase(key, b, e, room)
  const val = (v) => (Array.isArray(v) ? v[n] : v)
  const facts = [
    ['Observation', event.seen],
    ['Tools', event.tools],
    ['Permission or rule', event.rule],
    ['Action', event.action],
    ['Effect', event.effect],
  ]
  const oldCase = explorer.dataset.case
  const keepScroll = explorer.open && oldCase === key
  const oldScroll = keepScroll ? explorer.scrollTop : 0
  const active = document.activeElement
  const keyboard = explorer.contains(active) && active.matches(':focus-visible')
  const inCaseSelect = active.closest('.case-select')
  const activeGroup = active.closest('.segments') ? '.segments' : '.events'
  explorer.dataset.case = key
  explorer.innerHTML = `<div class="case-head">
      <div class="case-label">${icon('layers')} Evidence explorer</div>
      <div class="case-tools"><button class="copy" type="button">${icon('link')}Copy link</button>${closeButton(room ? 'Return to workspace' : 'Close evidence explorer')}</div>
    </div>
    <div class="explorer-body">
      <div class="case-select">${caseKeys.map((k) => `<a href="${canonicalCase(k, ...(lastEvidence.get(k) || [cases[k].branches[0][0], cases[k].start]), room)}" ${key === k ? 'aria-current="page"' : ''}>${cases[k].name}</a>`).join('')}</div>
      <div class="label">Scripted offline example</div>
      <h2 id="case-name">${c.name}</h2><p class="summary">${c.summary}</p>
      <div class="segments" role="group" aria-label="Compare paths">${c.branches.map(([b, label], j) => `<a href="${href(event.id, b)}" ${n === j ? 'aria-current="true"' : ''}>${label}</a>`).join('')}</div>
      <dl class="figures" aria-live="polite">${statsHTML(c, n)}</dl>
      <div class="exam">
        <div class="events" role="group" aria-label="Case events">${c.events
          .map(
            (e, i) => `
          <a href="${href(e.id)}" ${e === event ? 'aria-current="step"' : ''}><span>${pad(i)}</span>${e.title}${icon('chevron')}</a>`,
          )
          .join('')}
        </div>
        <div class="decision" aria-live="polite">
          <small>${event.actor} · ${places[event.role].name}</small>
          <h3>${event.title}</h3>
          <dl>${facts.map(([name, f]) => `<div><dt>${name}</dt><dd>${val(f)}</dd></div>`).join('')}</dl>
          ${Array.isArray(event.effect) ? `<div class="alternative"><strong>${c.branches[1 - n][1]}</strong> · ${event.effect[1 - n]}</div>` : ''}
        </div>
      </div>
      ${outcome(key, n)}
      <div class="sources"><strong>${c.source}</strong><p>${c.limit}</p>
        <details><summary>Evidence source</summary><p>Gen 9 · ${c.check}</p><p>These summaries describe conditions and actions in a scripted check. Tool names describe their function. The agent’s own observations and reasoning are unavailable.</p></details></div>
      <div class="case-bottom"><button data-dismiss>${icon('arrow', 'back')}${room ? 'Back to ' + places[room].name : 'Close explorer'}</button></div>
    </div>`
  if (!explorer.open) {
    explorer.showModal()
    explorer.focus({ preventScroll: true })
  }
  explorer.scrollTop = oldScroll
  if (keyboard)
    $(inCaseSelect ? '.case-select [aria-current]' : activeGroup + ' [aria-current]', explorer).focus({
      preventScroll: true,
    })
  const copy = $('.copy', explorer)
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      copy.textContent = 'Copied'
      setTimeout(() => {
        copy.innerHTML = icon('link') + 'Copy link'
      }, 1800)
    } catch {
      const field = document.createElement('input')
      field.readOnly = true
      field.value = location.href
      field.setAttribute('aria-label', 'Case link')
      copy.replaceWith(field)
      field.select()
    }
  }
}

function route(animate = false) {
  clearTimeout(movement)
  entering = false
  stage.classList.remove('entering')
  const [kind, id, branch, event, from] = location.hash.slice(1).split('/')
  const validCase = kind === 'case' && caseKeys.includes(id)
  const room = kind === 'room' && keys.includes(id) ? id : validCase && keys.includes(from) ? from : null
  if (!validCase && explorer.open) explorer.close()
  if (room) {
    enterRoom(room, animate && !validCase)
    if (!validCase && resume) {
      const link = $('.resume', workspace) || document.createElement('a')
      link.className = 'resume'
      link.href = resume.hash + '/' + room
      link.innerHTML = `Resume · ${resume.label} ${icon('arrow')}`
      if (!link.isConnected) $('.room-copy', workspace).append(link)
    }
  } else if (selectedRoom) {
    if (workspace.open) workspace.close()
    scene?.reset(keys.indexOf(selectedRoom), stop, animate ? duration(530) : 0)
    selectedRoom = null
  }
  if (validCase) showCase(id, branch, event, room)
  if (!validCase && !room) {
    updateScroll()
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true })
    returnFocus = null
  }
}
function dismiss() {
  if (history.state?.internal) {
    history.back()
    return
  }
  const path = explorer.open && selectedRoom ? '#room/' + selectedRoom : '#overview'
  history.replaceState(null, '', path)
  route(true)
}
for (const dialog of [workspace, explorer]) {
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault()
    dismiss()
  })
}
document.addEventListener('keydown', (e) => {
  if (entering && e.key === 'Escape') dismiss()
})
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) hideMenu()
  if (e.target.closest('[data-dismiss]')) {
    dismiss()
    return
  }
  const link = e.target.closest('a')
  if (!link || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return
  const path = link.getAttribute('href')
  if (!/^#(room|case)\//.test(path)) return
  e.preventDefault()
  if (entering || path === location.hash) return
  const replace = explorer.open || (workspace.open && path.startsWith('#room/'))
  if (!workspace.open && !explorer.open) returnFocus = link
  if (replace) history.replaceState(history.state, '', path)
  else history.pushState({ internal: true }, '', path)
  route(true)
})
window.addEventListener('popstate', () => route(true))
window.addEventListener('hashchange', () => {
  if (!/^#(room|case)\//.test(location.hash)) updateScroll()
})
route()
if (!reduce.matches) {
  import('./scene.js')
    .then((module) => module.createScene(city, pins))
    .then((engine) => {
      scene = engine
      if (selectedRoom && workspace.open) {
        scene.preload().then(() => {
          if (workspace.open) scene.room($('.room-art'), keys.indexOf(selectedRoom), 0)
        })
      } else if (stop >= 0) scene.focus(stop, 0.105, 0)
    })
    .catch(() => document.documentElement.classList.add('still-only'))
}
