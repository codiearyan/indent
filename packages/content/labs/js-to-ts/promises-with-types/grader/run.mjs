// Each export takes the learner's function and uses it with promises and callbacks of Check's own.
// Time here is a clock that jumps from one timer to the next, so nothing depends on how fast or how
// busy the computer is. Every case runs in a process of its own, so the clock is never put back.
import { syncBuiltinESMExports } from 'node:module'
import timers from 'node:timers'
import promises from 'node:timers/promises'
import { promisify } from 'node:util'

const unheard = []
process.on('unhandledRejection', (error) => unheard.push(textOf(error)))

const textOf = (error) => (error instanceof Error ? error.message : String(error))

// In ms of the clock: longer than any case needs. In real ms: how long a wait that does not use the
// clock may take, such as a setTimeout the learner's file kept in a const while it loaded.
const LONG = 1000
const REAL = 2000

const real = { setTimeout, now: Date.now }
const waiting = new Set()
const start = real.now()
let now = 0
let asked = 0
// Asking for the time a thousand times moves the clock too, so a loop that only waits comes to an end.
Date.now = () => start + (++asked % 1000 ? now : ++now)

const fakeTimeout = (fn, ms = 0, ...args) => {
  if (typeof fn !== 'function') {
    throw new TypeError(`setTimeout needs a function to call later, and got ${fn}`)
  }
  const timer = { at: now + Math.max(1, Number(ms) || 0), run: () => fn(...args) }
  timer.ref = timer.unref = () => timer
  waiting.add(timer)
  return timer
}
const fakeWait = (ms, value) => new Promise((resolve) => fakeTimeout(resolve, ms, value))
fakeTimeout[promisify.custom] = fakeWait
const fakeClear = (timer) => void waiting.delete(timer)
for (const target of [globalThis, timers]) {
  target.setTimeout = fakeTimeout
  target.clearTimeout = fakeClear
}
promises.setTimeout = fakeWait
syncBuiltinESMExports()

/** Lets everything that is ready run: what waits behind a promise, and unheard failures. */
const settleDown = () => new Promise((resolve) => setImmediate(resolve))

/** Runs the timers one by one, in the order they are due, until `over()` or until `end`. */
async function play(over, end = LONG) {
  const stop = real.now() + REAL
  await settleDown()
  while (!over() && real.now() < stop) {
    const [next] = [...waiting].filter((t) => t.at <= end).sort((a, b) => a.at - b.at)
    if (!next) return
    now = next.at
    waiting.delete(next)
    next.run()
    await settleDown()
  }
}

/** `play`, and then some real time for a promise that no timer of the clock belongs to. */
async function playOut(over, end) {
  await play(over, end)
  for (const stop = real.now() + REAL; !over() && waiting.size === 0 && real.now() < stop; ) {
    await new Promise((resolve) => real.setTimeout(resolve, 5))
  }
}

const after = fakeWait
const failAfter = (ms, error) => new Promise((_, reject) => fakeTimeout(() => reject(error), ms))

/** What a promise came to, in words the learner reads under "Gave". */
async function outcome(promise) {
  let result
  Promise.resolve(promise).then(
    (value) => (result = { brings: value === undefined ? 'undefined' : value }),
    (error) =>
      (result =
        error instanceof Error ? { failsWithError: error.message } : { failsWithText: String(error) })
  )
  await playOut(() => result)
  return result ?? { stillWaiting: true }
}

/** The outcome, and the failures nobody listened to by the time everything is over. */
async function settled(promise) {
  const result = await outcome(promise)
  await play(() => false)
  return unheard.length ? { ...result, nobodyListenedTo: unheard } : result
}

export const sleepsFirst = async (sleep) => {
  let over = false
  Promise.resolve(sleep(60)).then(() => (over = true))
  await play(() => over, 20)
  return over ? 'over at once' : 'still waiting'
}

export const sleepsEnough = async (sleep) => {
  let over = false
  Promise.resolve(sleep(40)).then(() => (over = true))
  await playOut(() => over)
  return over ? 'over' : 'still waiting'
}

export const sleepsInOrder = async (sleep) => {
  const over = []
  for (const ms of [90, 30, 60]) Promise.resolve(sleep(ms)).then(() => over.push(ms))
  await playOut(() => over.length === 3)
  return over
}

export const inTime = (withTimeout) => settled(withTimeout(after(10, 'Ring Nebula'), 60))
export const bringsNothing = (withTimeout) => settled(withTimeout(after(10), 60))
export const tooSlow = (withTimeout) => settled(withTimeout(new Promise(() => {}), 25))
export const failsInTime = (withTimeout) =>
  settled(withTimeout(failAfter(10, new Error('Shutter stuck')), 60))
export const failsTooLate = (withTimeout) =>
  settled(withTimeout(failAfter(60, new Error('Shutter stuck')), 15))

/** A piece of work that fails until its `good`th run, and counts its runs. */
const counted = async (retry, tries, good, failure, value) => {
  let runs = 0
  const work = async () => {
    runs = runs + 1
    if (runs > 20) return new Promise(() => {})
    await after(1)
    if (runs < good) throw failure(runs)
    return value ?? `Saturn on look ${runs}`
  }
  const result = await outcome(retry(work, tries))
  return { ...result, looks: runs }
}
const clouds = (run) => new Error(`Clouds on look ${run}`)

export const firstLook = (retry) => counted(retry, 4, 1, clouds)
export const zero = (retry) => counted(retry, 3, 1, clouds, 0)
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
