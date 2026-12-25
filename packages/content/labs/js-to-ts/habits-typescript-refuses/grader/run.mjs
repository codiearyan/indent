// Each export takes the learner's function and uses it the way Check's own code would.
const QUEUE = ['Rufus Hale', 'Mina Roe', 'Cass Boon']

export const stranger = (findRow) => String(findRow(QUEUE, 'Olu Bright'))
export const nobody = (findRow) => String(findRow([], 'Mina Roe'))

// Far ahead of UTC, so code that uses the time of this computer gives a wrong day on every computer.
const inAuckland = (run) => {
  process.env.TZ = 'Pacific/Auckland'
  return run()
}
export const morningText = (toDateText) => inAuckland(() => toDateText('2026-11-05T08:15'))
export const aDate = (toDateText) =>
  inAuckland(() => toDateText(new Date('2026-11-05T21:15:00Z')))
export const oldDate = (toDateText) => toDateText(new Date('1968-12-24T00:00:00Z'))
