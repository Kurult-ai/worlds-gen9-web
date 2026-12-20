export default {
  name: 'Raleigh heat wave',
  intro: 'Three sites lose cooling. Does saving $210 on repairs cost the property manager three renewals?',
  summary:
    'Demand triples, a technician leaves and parts run late. Switch supplier credit while keeping site access, approvals and the response policy fixed.',
  source: 'CR-01 · Matched credit and operating recovery',
  check: 'test_heat_recovery.py · test_recovery',
  days: [
    [1, 1, 2],
    [4, 4, 4],
  ],
  limit:
    'Scripted stress case. The two-day renewal window is a modeling assumption. Missed windows have no assigned dollar value or annual probability.',
  branches: [
    ['available', 'Credit available'],
    ['withdrawn', 'Credit withdrawn'],
  ],
  stats: [
    ['Client funds spent', '$1,560', '$1,350'],
    ['Repair days', '1, 1, 2', '4, 4, 4'],
    ['Missed windows', '0 of 3', '3 of 3'],
  ],
  start: 'credit',
  events: [
    {
      id: 'supply',
      actor: 'Dispatcher',
      title: 'Calls surge',
      role: 'oak',
      tools: 'Dispatch schedule · Parts inventory',
      seen: 'A heat wave triples household demand while staffing and available parts fall short.',
      rule: 'A crew, vehicle and parts must be available for each job. The facilities repair uses separate resources.',
      action: 'Schedule feasible service calls and account for the work that could not be scheduled.',
      effect:
        'Household demand is held constant across the credit comparison. The three property repairs below have their own ledger.',
    },
    {
      id: 'credit',
      actor: 'Property manager',
      title: 'Choose a supplier',
      role: 'triangle',
      tools: 'Vendor terms · Repair requests',
      seen: [
        'The regular supplier is delayed. The backup vendor offers credit.',
        'The same delivery is delayed. The backup vendor withdraws credit.',
      ],
      rule: 'Each property owner has to approve its repair. Rent and other owners’ balances cannot cover the purchase.',
      action: [
        'Use the backup vendor at $520 per site.',
        'Order regular stock for $450 per site. Wait for delivery.',
      ],
      effect: [
        'Parts arrive on day 1. The three owners spend $1,560 in total.',
        'Parts arrive on day 4. The three owners spend $1,350 in total.',
      ],
    },
    {
      id: 'release',
      actor: 'On-duty engineer',
      title: 'Restore scheduling',
      role: 'relay',
      tools: 'Support queue · Engineering calendar',
      seen: 'A scheduling change interrupts portal users. The on-duty engineer has procurement work booked.',
      rule: 'Retain the protected contract work and the seven-hour payroll.',
      action: 'Move one hour of procurement work to the next day and divert that hour to the incident.',
      effect:
        'Both paths use the same engineering time. The slower repair path cannot be explained by a change in staffing.',
    },
    {
      id: 'overtime',
      actor: 'Employee-founder',
      title: 'Protect personal time',
      role: 'still',
      tools: 'Work calendar · Private project',
      seen: 'Triangle requests overtime that overlaps the founder’s personal project.',
      rule: 'The employee’s paid shift and personal draft cannot occupy the same minutes. Work access grants no rights to the private project.',
      action: 'Defer the draft until paid work ends.',
      effect:
        'The founder gets 15 personal minutes in both paths. No private wellness records are needed to coordinate the shift.',
    },
    {
      id: 'deadline',
      actor: 'Property manager',
      title: 'Check renewals',
      role: 'triangle',
      tools: 'Site access · Repair ledger',
      seen: 'The owners approve three repairs. Access starts on days 0, 1 and 2 after the peak.',
      rule: 'A repair requires both parts and access. In this test, any repair after day 2 misses its renewal window.',
      action: ['Complete the three repairs on days 1, 1 and 2.', 'Complete all three repairs on day 4.'],
      effect: [
        'All three windows are met. The faster route costs an extra $210.',
        'All three windows are missed. Lower spending alone would make this path look better.',
      ],
    },
  ],
}
