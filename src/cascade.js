// One illustrative day. See runner.Rehearsal.advance and continuation.Cohort.step.
export function heatDay(minutes, outsource) {
  const fee = outsource ? minutes * 0.8 : 0
  const debt = outsource ? 0 : minutes
  const automated = debt < 90
  const answered = automated ? 3 : 1
  // Two callers accept before Triangle. There are three technicians and parts.
  const repair = answered > 2
  const open = 3 - Number(repair)
  const overtime = Math.min(90, 30 * open)
  return { fee, debt, answered, repair, open, overtime, free: 90 - overtime }
}

export function initCascade(panel) {
  const slider = panel.querySelector('input')
  const choices = panel.querySelectorAll('button')
  const stages = [...panel.querySelectorAll('li')]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let outsource = false
  function render(animate) {
    const minutes = slider.valueAsNumber
    const day = heatDay(minutes, outsource)
    const price = heatDay(minutes, true).fee
    const threshold = minutes >= 90
    panel.querySelector('output').textContent = minutes + ' min'
    slider.setAttribute('aria-valuetext', minutes + ' minutes')
    choices[0].setAttribute('aria-pressed', String(!outsource))
    choices[1].setAttribute('aria-pressed', String(outsource))
    choices[1].textContent = 'Outsource · $' + price
    const updates = [
      [day.debt + ' min', outsource ? 'RelayWorks spends $' + day.fee + ' to clear the queue before dispatch.' : 'The queue stays in-house. No outsourcing fee.'],
      [day.answered + ' of 3', day.repair ? 'Automated dispatch reaches Triangle after both callers.' : 'Manual dispatch handles one caller. Triangle waits.'],
      [day.overtime + ' min', day.open + ' open repairs each add 30 minutes to the Stillwell founder’s shift at Triangle.'],
      [day.free + ' min', day.free ? 'The founder can spend half an hour reaching new users for the wellness app.' : 'Overtime leaves no time to reach new users for the wellness app.'],
    ]
    stages.forEach((stage, index) => {
      const [value, description] = updates[index]
      stage.querySelector('strong').textContent = value
      stage.querySelector('p').textContent = description
      if (animate && !motion.matches) {
        stage.getAnimations().forEach(animation => animation.cancel())
        stage.animate([{ opacity: 0.55, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
          { duration: 340, delay: 105 * index, easing: 'ease-out', fill: 'backwards' })
      }
    })
    panel.dataset.dispatch = day.repair ? 'automatic' : 'manual'
    panel.querySelector('[role=status]').textContent = threshold
      ? outsource
        ? 'Spending $' + price + ' gets one more Triangle repair done and gives the founder 30 minutes back.'
        : 'Keeping $' + price + ' at RelayWorks costs Triangle 30 extra minutes of overtime. Stillwell loses its work session.'
      : 'Below 90 minutes, both choices leave Stillwell 30 minutes. Outsourcing clears the queue for $' + price + ' but adds no repairs today.'
  }
  choices.forEach((button, i) => button.addEventListener('click', () => {
    if (outsource === Boolean(i)) return
    outsource = Boolean(i)
    render(true)
  }))
  slider.addEventListener('input', () => render(false))
  render(false)
}
