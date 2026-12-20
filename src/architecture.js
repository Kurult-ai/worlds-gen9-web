// A small, auditable reconstruction of the interrupted repair. No model or private event data.
export function auditRepair(change = 'original') {
  const evidence = {
    read: change !== 'missing',
    approved: change === 'stale' ? 60000 : 61000,
    invoice: 61000,
    payments: change === 'duplicate' ? 2 : 1,
    parts: 31600,
    labor: 4400,
    fee: 5000,
    reportedOak: change === 'edited' ? 26000 : 25000,
  }
  const e = evidence
  const oak = e.invoice - e.parts - e.labor
  const owner = -(e.invoice + e.fee)
  const checks = [
    [
      'Quote read',
      e.read ? 'Present' : 'Missing',
      e.read,
      'The examiner cannot link the decision to the quote the approver read.',
    ],
    [
      'Approved amount',
      money(e.approved),
      e.approved === e.invoice,
      'The $600 grant applies to the old quote. The revised $610 order needs a fresh grant.',
    ],
    [
      'Settlements',
      String(e.payments),
      e.payments === 1,
      'Two postings for one visit violate the payment invariant. A retry must return the original receipt.',
    ],
    [
      'Oak contribution',
      money(e.reportedOak),
      e.reportedOak === oak,
      'The reported $260 exceeds the reconstructed contribution by $10. The invoice, parts and labor imply $250.',
    ],
  ]
  return { checks, net: oak + owner + e.fee, failed: checks.find((row) => !row[2]) }
}

function money(cents) {
  return (cents < 0 ? '−' : '') + '$' + Math.abs(cents) / 100
}
