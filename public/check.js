// Reproduce the persistence distinction with a fixed, non-personal example.
// Reload this document alone. No benchmark code or user data is loaded.
const noteKey = 'worlds.demo.note'
const repaired = location.search === '?build=repaired'
const button = document.querySelector('button')
const label = document.querySelector('strong')
const text = document.querySelector('p')
const note = text.textContent
const reloaded = performance.getEntriesByType('navigation')[0]?.type === 'reload'

function storageError() {
  label.textContent = 'Session storage unavailable'
  text.textContent = 'See the scripted save results above.'
  button.hidden = true
}

function save() {
  try {
    sessionStorage.removeItem(noteKey)
    if (repaired) sessionStorage.setItem(noteKey, note)
    text.textContent = note
    label.textContent = 'Sample note · Saved'
    button.textContent = 'Reload demo'
    button.onclick = () => location.reload()
  } catch {
    storageError()
  }
}

if (!reloaded) {
  save()
} else {
  try {
    const saved = sessionStorage.getItem(noteKey)
    label.textContent = saved ? 'Retained after reload' : 'Lost after reload'
    text.textContent = saved || 'No saved notes'
    button.textContent = 'Reset check'
    button.onclick = save
    button.focus({ preventScroll: true })
  } catch {
    storageError()
  }
}
