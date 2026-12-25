// Each export takes the learner's function and uses it with promises and callbacks of Check's own.
// The times only set an order: Node runs timers in the order they are due, so of two started at
// the same moment the short one is over first, however slow the computer is.
const unheard = []
process.on('unhandledRejection', (error) => unheard.push(textOf(error)))

const textOf = (error) => (error instanceof Error ? error.message : String(error))
const after = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value))
const failAfter = (ms, error) =>
  new Promise((_, reject) => setTimeout(() => reject(error), ms))

const LONG = 3000

/** What a promise came to, in words the learner reads under "Gave". */
const outcome = (promise) =>
  Promise.race([
    Promise.resolve(promise).then(
      (value) => ({ brings: value === undefined ? 'undefined' : value }),
      (error) =>
        error instanceof Error ? { failsWithError: error.message } : { failsWithText: String(error) }
    ),
    after(LONG, { stillWaiting: true })
  ])

/** The outcome, and the failures nobody listened to by the time everything is over. */
const settled = async (promise, ms = 150) => {
  const over = after(ms)
  const result = await outcome(promise)
  await over
  return unheard.length ? { ...result, nobodyListenedTo: unheard } : result
}

export const sleepsFirst = (sleep) =>
  Promise.race([Promise.resolve(sleep(60)).then(() => 'over at once'), after(20, 'still waiting')])

export const sleepsEnough = (sleep) =>
  Promise.race([Promise.resolve(sleep(40)).then(() => 'over'), after(LONG, 'still waiting')])

export const sleepsInOrder = async (sleep) => {
  const over = []
  await Promise.race([
    Promise.all([90, 30, 60].map((ms) => Promise.resolve(sleep(ms)).then(() => over.push(ms)))),
    after(LONG)
  ])
  return over
}

export const inTime = (withTimeout) => settled(withTimeout(after(10, 'Ring Nebula'), 60))
export const tooSlow = (withTimeout) => settled(withTimeout(new Promise(() => {}), 25))
export const failsInTime = (withTimeout) =>
  settled(withTimeout(failAfter(10, new Error('Shutter stuck')), 60))
export const failsTooLate = (withTimeout) =>
  settled(withTimeout(failAfter(60, new Error('Shutter stuck')), 15))

/** A piece of work that fails until its `good`th run, and counts its runs. */
const counted = async (retry, tries, good, failure) => {
  let runs = 0
  const work = async () => {
    runs = runs + 1
    if (runs > 20) return new Promise(() => {})
    await after(1)
    if (runs < good) throw failure(runs)
    return `Saturn on look ${runs}`
  }
  const result = await outcome(retry(work, tries))
  return { ...result, looks: runs }
}
const clouds = (run) => new Error(`Clouds on look ${run}`)

export const firstLook = (retry) => counted(retry, 4, 1, clouds)
export const lastLook = (retry) => counted(retry, 3, 3, clouds)
export const noLook = (retry) => counted(retry, 2, 9, clouds)
export const plainText = (retry) => counted(retry, 1, 9, () => 'Fog')

export const allDone = (settleAll) => settled(settleAll([after(30, 'Venus'), after(5, 'Pluto')]))
export const oneFails = (settleAll) =>
  settled(settleAll([after(5, 12), failAfter(5, new Error('Shutter stuck')), after(20, 0)]))
export const failsWithText = (settleAll) => settled(settleAll([failAfter(5, 'Battery flat')]))
export const failsEarly = (settleAll) =>
  settled(settleAll([after(40, 'Venus'), failAfter(5, new Error('Fog'))]))
export const nothing = (settleAll) => settled(settleAll([]))
