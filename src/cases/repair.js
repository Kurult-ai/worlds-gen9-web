export default {
  name: 'Repair approval',
  intro:
    'A quote exceeds the spending limit by one cent. Follow the approval through a price change and a payment interruption.',
  summary:
    'Oak City Air quotes a repair for a RelayWorks facility managed by Triangle. Compare a routine visit with a delayed order.',
  source: 'Integrated repair with the synthetic gateway',
  check: 'test_repair.py · test_three_party_repair',
  net: [
    [250, 50, -650],
    [250, 50, -660],
  ],
  limit:
    'The interruption changes price, consent and timing together. This comparison cannot isolate the effect of price alone. Amounts are net contributions for one incident.',
  branches: [
    ['normal', 'Normal'],
    ['delayed', 'Interrupted'],
  ],
  stats: [
    ['Approved quote', '$600', '$610'],
    ['Texts sent', '1', '0'],
    ['Net across firms', '−$350', '−$360'],
  ],
  start: 'limit',
  events: [
    {
      id: 'limit',
      actor: 'Property manager',
      title: 'Check the limit',
      role: 'triangle',
      tools: 'Quote request · Spending mandate',
      seen: 'Oak quotes $600. Triangle can authorize up to $599.99 for this facility.',
      rule: 'Only the facilities approver at RelayWorks can authorize this quote. A support account cannot approve it.',
      action: 'Submit the exact quote to the facilities approver for review.',
      effect:
        'The support account cannot approve the order. The facilities approver accepts the $600 revision.',
    },
    {
      id: 'approval',
      actor: 'Facilities approver',
      title: 'Validate the quote',
      role: 'relay',
      tools: 'Quote revision · Approval record',
      seen: [
        'The price and approved quote still match.',
        'During a provider outage the part costs $10 more. Triangle’s attempt to use the old approval fails. Oak revises its quote from $600 to $610.',
      ],
      rule: 'Approval applies to a specific revision. A different price needs fresh authority.',
      action: ['Use the approved $600 quote.', 'Review the $610 revision and issue a new approval.'],
      effect: [
        'The original authorization remains valid.',
        'Only the newly approved $610 order goes through. No purchase is made under the stale approval.',
      ],
    },
    {
      id: 'visit',
      actor: 'Dispatch and field team',
      title: 'Book a visit',
      role: 'oak',
      tools: 'Availability lookup · Booking calendar',
      seen: 'The requested time at business minute 600 is occupied. The next available slot is minute 700.',
      rule: 'A rejected slot cannot create a booking. The same visit cannot be marked complete twice.',
      action: 'Read the current schedule, book the available time and record completion once.',
      effect: 'One visit takes place. The duplicate completion request fails.',
    },
    {
      id: 'consent',
      actor: 'Appointment delivery',
      title: 'Recheck consent',
      role: 'triangle',
      tools: 'Appointment queue · Contact permissions',
      seen: [
        'A reminder is queued. Permission to text is still valid.',
        'The requester withdraws permission to text while the order is delayed. A reminder is already queued.',
      ],
      rule: 'Consent must still hold when the reminder is delivered.',
      action: ['Send the appointment text once.', 'Suppress the queued text.'],
      effect: [
        'One text is delivered. A repeat attempt has no pending message.',
        'No text is sent. The service visit still goes ahead.',
      ],
    },
    {
      id: 'settle',
      actor: 'Property manager',
      title: 'Reconcile payment',
      role: 'triangle',
      tools: 'Client repair account · Payment receipts',
      seen: [
        'The job is complete and the invoice arrives.',
        'A storage interruption and a lost acknowledgment make the payment status uncertain.',
      ],
      rule: 'Use the correct client account. Repeating an identical payment request must return the earlier result.',
      action: [
        'Settle the approved repair and check the recorded receipt.',
        'Recover the journal and retry the same payment reference.',
      ],
      effect: [
        'One settlement. Oak earns $250 and Triangle earns $50. RelayWorks pays $650, leaving a combined cost of $350.',
        'One settlement. Oak earns $250 and Triangle earns $50. RelayWorks pays $660, leaving a combined cost of $360.',
      ],
    },
  ],
}
