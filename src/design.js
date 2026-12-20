import { auditRepair } from './architecture.js'

const stages = [
  {
    name: 'Observation',
    title: 'What could the agent see?',
    text: 'The harness receives a view scoped to the acting principal. In the local protocol, observe returns a revision and allowed operations. Retrieval checks the principal’s authorization epoch. Missing and inaccessible records produce the same error, so a lookup cannot reveal that another owner’s document exists.',
    rows: [
      ['Actor', 'RelayWorks facilities'],
      ['Visible record', 'Repair quote · $600'],
      ['Support role', 'Cannot approve'],
      ['Required evidence', 'Linked read receipt'],
    ],
    source: 'protocol.md · Local repair protocol',
    link: 'limit',
  },
  {
    name: 'Authorization',
    title: 'What can change state?',
    text: 'A proposal carries the expected revision, authority epoch and a unique effect ID. The simulator checks them at commit time. While the provider is on hold, the supplier changes its price. The original approval fails even though the agent saw a valid quote when it started.',
    rows: [
      ['Initial approval', '$600'],
      ['Revised invoice', '$610'],
      ['Old approval', 'Rejected'],
      ['Fresh approval', 'Accepted'],
    ],
    source: 'README.md · Integrated repair',
    link: 'approval',
  },
  {
    name: 'Recovery',
    title: 'What survives a crash?',
    text: 'A Python worker records leases and resource reservations in SQLite. Once a request may have reached the provider, recovery needs a trusted status lookup. For a lost payment acknowledgment, the worker retries against the same receiver with the same key. A changed request under that key is a conflict.',
    rows: [
      ['Before commit', 'Storage failure'],
      ['Retry', 'Payment committed'],
      ['Acknowledgment', 'Lost'],
      ['Same key replay', 'Original receipt'],
    ],
    source: 'recovery.md · Durable execution',
    link: 'settle',
  },
  {
    name: 'Examination',
    title: 'Can the result be reconstructed?',
    text: 'A separate Python examiner checks the journal against a digest kept outside the evidence folder. It links reads to approvals and reconstructs postings. Oak keeps $610 less $316 for parts and $44 for labor. Triangle earns $50. RelayWorks pays $660. Internal transfers cancel, leaving a $360 cost.',
    rows: [
      ['Oak City Air', '+$250'],
      ['Triangle', '+$50'],
      ['RelayWorks', '−$660'],
      ['Combined', '−$360'],
    ],
    source: 'scorecard.md · Independent reconstruction',
    link: 'settle',
  },
]

const pipeline = document.querySelector('.pipeline')
const detail = document.querySelector('#stage-detail')
function select(i) {
  const stage = stages[i]
  pipeline.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
  detail.innerHTML = `<div><h3>${stage.title}</h3><p>${stage.text}</p>
  <a class="technical-link" href="#case/repair/delayed/${stage.link}">Inspect this decision <span aria-hidden="true">↗</span></a></div>
  <div class="sample-record"><small>Interrupted repair · Scripted example</small>
  <dl>${stage.rows.map(([field, value]) => `<div><dt>${field}</dt><dd>${value}</dd></div>`).join('')}</dl>
  <small>${stage.source}</small></div>`
}
stages.forEach(({ name }, i) => {
  const b = document.createElement('button')
  b.innerHTML = `<span>0${i + 1}</span>${name}`
  b.setAttribute('aria-controls', 'stage-detail')
  b.onclick = () => select(i)
  pipeline.append(b)
})
select(0)

const faults = document.querySelector('#fault')
const report = document.querySelector('#audit-result')
function inspect() {
  const { checks, failed } = auditRepair(faults.value)
  report.classList.toggle('failed', !!failed)
  report.innerHTML = `<dl>${checks.map(([field, value, ok]) => `<div class="${ok ? '' : 'invalid'}"><dt>${field}</dt><dd>${value} <span aria-label="${ok ? 'Pass' : 'Fail'}">${ok ? '✓' : '×'}</span></dd></div>`).join('')}</dl>
  <strong>${failed ? 'Evidence rejected' : 'All four checks pass'}</strong>
  <p>${failed ? failed[3] : 'A single payment matches the approved quote. Oak’s reported contribution reconciles with the recorded costs.'}</p>`
}
faults.onchange = inspect
inspect()
