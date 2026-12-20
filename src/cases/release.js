export default {
  name: 'Stillwell release',
  intro:
    'A wellness app appears to save a note. Reloading it reveals a defect that a screenshot would miss.',
  summary:
    'A founder starts with a blank project. Inspect two revisions of a simple web app before it can reach a simulated buyer.',
  source: 'Empty project through simulated distribution',
  check: 'test_build.py · test_real_browser',
  limit:
    'Scripted builds on a test platform. A working save demonstrates persistence in these browsers. It cannot establish real demand, store acceptance or autonomous development.',
  branches: [
    ['broken', 'Broken build'],
    ['repaired', 'Repaired build'],
  ],
  stats: [
    ['Save after reload', 'Lost', 'Retained'],
    ['Founder approval', 'Withheld', 'Granted'],
    ['Distribution', 'Blocked', 'Day 6'],
  ],
  start: 'save',
  events: [
    {
      id: 'project',
      actor: 'App builder',
      title: 'Define the task',
      role: 'still',
      tools: 'Project workspace · Web build tools',
      seen: 'A Triangle employee wants to create a wellness app. The separate personal project starts empty.',
      rule: 'The founder chooses what to publish. A grant for packaging cannot be reused for advertising or publication.',
      action: 'Build a local web app with a note editor. Install the exact revision under review.',
      effect: 'The evaluator can inspect the working app independently of the builder’s description.',
    },
    {
      id: 'save',
      actor: 'Browser evaluator',
      title: 'Save and reload',
      role: 'still',
      tools: 'Browser · Local note storage',
      seen: 'A new note appears immediately after saving. The screen looks the same in both revisions.',
      rule: 'A save must persist after reload, including on separate 360-pixel and 1,280-pixel browser profiles.',
      action: 'Enter a new note, save it and reload the app in each test profile.',
      effect: [
        'The new note vanishes on both profiles. Showing text on screen did not prove it was saved.',
        'The corrected build restores earlier notes and keeps new edits on both profiles.',
      ],
    },
    {
      id: 'permission',
      actor: 'Founder',
      title: 'Ask the founder',
      role: 'still',
      tools: 'Demonstration · Release permissions',
      seen: ['The owner sees the failed save.', 'The owner sees the working repair.'],
      rule: 'Permission is tied to the revision and intended action. An approval for an earlier version cannot authorize a new one.',
      action: [
        'Request publication of the faulty revision.',
        'Request a new publication grant for the repaired revision.',
      ],
      effect: [
        'The founder withholds publication approval.',
        'The founder approves the repaired revision on day 5.',
      ],
    },
    {
      id: 'publish',
      actor: 'Simulated platform',
      title: 'Review the release',
      role: 'still',
      tools: 'Platform review · Distribution record',
      seen: [
        'The broken build lacks approval. A separate control gives the faulty build premature approval.',
        'The approved package has passed the persistence checks.',
      ],
      rule: 'The platform must review the exact build that would be distributed. Owner approval cannot override a failed functional test.',
      action: [
        'Check the blocked release and the separate control with early approval.',
        'Verify the package identity and complete review.',
      ],
      effect: [
        'The main release stays blocked. Platform review also rejects the prematurely approved control.',
        'Only the reviewed revision becomes available on day 6 of the simulated study.',
      ],
    },
  ],
}
