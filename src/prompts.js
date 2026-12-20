import { comparison } from './examples.js'
import { explain } from './guide.js'
const get = id => document.getElementById(id)
const revision = '553a99e7312cd06bd8a5eda5e1bf7e9671b87eef'
const repo = 'https://github.com/Kurult-ai/worlds-gen9/blob/' + revision + '/'
const pretty = data => JSON.stringify(data, null, 2)

async function loadManifest() {
  const response = await fetch('prompts.json')
  if (!response.ok) throw Error(response.status)
  const { prompts, tools, tool_registry, ...context } = await response.json()
  get('assembly').textContent = pretty(context)
  get('schemas').textContent = pretty({ tool_registry, tools })
  const group = get('group'), query = get('query'), entry = get('entry')
  const previous = get('previous'), next = get('next-entry')
  for (const name of new Set(prompts.map(p => p.group))) group.add(new Option(name, name))
  const guides = new Map(prompts.map(p => [p.id, explain(p)]))
  let matches
  function render() {
    const index = entry.selectedIndex
    previous.disabled = index <= 0
    next.disabled = index >= matches.length - 1
    entry.disabled = get('packet').hidden = index < 0
    if (index < 0) {
      get('position').textContent = 'No matches. Clear the search or change groups.'
      return
    }
    const { content, ...meta } = matches[index]
    get('position').textContent = [index + 1 + ' of ' + matches.length, meta.group, meta.role].join(' · ')
    const guide = guides.get(meta.id)
    get('guide-label').textContent = guide.label
    get('task').textContent = guide.task
    get('situation').textContent = guide.context || ''
    get('contract').textContent = guide.contract || ''
    const example = comparison(matches[index])
    for (const name of ['goodReason', 'badReason', 'rule']) {
      get(name).textContent = example[name]
    }
    for (const key of ['good', 'bad']) {
      const summary = example[key + 'Summary']
      get(key).textContent = summary || example[key]
      get(key + '-json').textContent = summary ? example[key] : ''
    }
    get('check-source').href = repo + example.source
    get('payload').textContent = content
    get('metadata').textContent = pretty(meta)
    const link = get('origin')
    link.textContent = meta.source + ' ↗'
    link.href = repo +
      meta.source + (meta.line ? '#L' + meta.line : '')
  }
  function filter() {
    const text = query.value.trim().toLowerCase()
    matches = prompts.filter(p => (!group.value || group.value === p.group) &&
      (p.content.toLowerCase().includes(text) || JSON.stringify([p, guides.get(p.id)]).toLowerCase().includes(text)))
    entry.replaceChildren(...matches.map(p => new Option(p.id + ' · ' + p.title, p.id)))
    render()
  }
  query.oninput = group.onchange = filter
  entry.onchange = render
  previous.onclick = () => { entry.selectedIndex--; render() }
  next.onclick = () => { entry.selectedIndex++; render() }
  filter()
  get('catalog').hidden = false
  get('load-status').hidden = true
}

const observer = new IntersectionObserver(([section]) => {
  if (!section.isIntersecting) return
  observer.disconnect()
  loadManifest().catch(() => {
    get('load-status').textContent = 'Could not load the explorer. Download the JSON above or retry by refreshing.'
  })
}, {rootMargin: '600px'})
observer.observe(get('prompts'))
