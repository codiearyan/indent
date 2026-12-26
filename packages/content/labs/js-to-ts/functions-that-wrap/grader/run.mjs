// Each export takes the learner's function and uses it the way Check's own code would.
import { syncBuiltinESMExports } from 'node:module'
import timerModule from 'node:timers'

// undefined in a list would come back to Check as null.
const said = (answers) => answers.map((a) => (a === undefined ? 'undefined' : a))

/** A function that counts how often it runs: `[run, runs]`. */
const counted = (fn) => {
  let count = 0
  const run = (...args) => {
    count++
    return fn(...args)
  }
  return [run, () => count]
}

export const halfAsText = (pipe) => {
  const label = pipe(
    (pence) => pence / 2,
    (pence) => `${pence}p`
  )
  return [label(900), label(50)]
}
export const inOrder = (pipe) =>
  pipe(
    (seats) => seats + 3,
    (seats) => seats * 10
  )(2)
export const pipedTwice = (pipe) =>
  pipe(
    pipe(
      (name) => name.trim(),
      (name) => name.length
    ),
    (length) => length > 4
  )('  Ada  ')

export const onceAnswer = (once) => {
  const [run, runs] = counted((gate, times) => `${gate} x${times}`)
  const ring = once(run)
  return said([ring('North', 2), ring('South', 5), `ran: ${runs()}`])
}
export const onceNothing = (once) => {
  const [run, runs] = counted(() => undefined)
  const close = once(run)
  close()
  close()
  close()
  return `ran: ${runs()}`
}
export const onceApart = (once) => {
  const lights = once(() => 'lights')
  const heating = once(() => 'heating')
  return said([lights(), heating(), lights()])
}
export const onceLazy = (once) => {
  const [run, runs] = counted(() => 'open')
  once(run)
  return `ran: ${runs()}`
}

export const memoSame = (memoize) => {
  const [run, runs] = counted((name) => name.length)
  const lengthOf = memoize(run)
  return said([lengthOf('Mars'), lengthOf('Neptune'), lengthOf('Mars'), `ran: ${runs()}`])
}
const runsFor = (answer) => (memoize) => {
  const [run, runs] = counted(() => answer)
  const look = memoize(run)
  look('T-9')
  look('T-9')
  return `ran: ${runs()}`
}
export const memoZero = runsFor(0)
export const memoFalse = runsFor(false)
export const memoNothing = runsFor(undefined)
export const memoObjects = (memoize) => {
  const nameOf = memoize((telescope) => telescope.name)
  return [nameOf({ id: 'T-1', name: 'Old Brass' }), nameOf({ id: 'T-2', name: 'Night Gull' })]
}
export const memoSets = (memoize) => {
  const sizeOf = memoize((seats) => seats.size)
  return said([sizeOf(new Set(['A1'])), sizeOf(new Set(['A1', 'A2']))])
}
export const memoApart = (memoize) => {
  const upper = memoize((text) => text.toUpperCase())
  const first = memoize((text) => text[0])
  return [upper('moon'), first('moon')]
}

/**
 * Runs `use` with a clock that moves only when `wait` moves it, so nothing depends on how fast the
 * computer is. `timed(name)` makes a function that writes down when it ran, and `heard(name)` one
 * that writes down with what, so a missing argument is only told where the arguments are looked at.
 */
async function withClock(use) {
  const real = { setTimeout, clearTimeout, now: Date.now }
  const start = real.now()
  const timers = new Set()
  const log = []
  let now = 0
  globalThis.setTimeout = (fn, ms = 0, ...args) => {
    if (typeof fn !== 'function') {
      throw new TypeError(`setTimeout needs a function to call later, and got ${fn}`)
    }
    const timer = {
      run: () => fn(...args),
      ref: () => timer,
      unref: () => timer,
      refresh() {
        timer.at = now + ms
        timers.add(timer)
        return timer
      }
    }
    return timer.refresh()
  }
  globalThis.clearTimeout = (timer) => void timers.delete(timer)
  Date.now = () => start + now
  // For a debounce that imports its timers from node:timers.
  const imported = { setTimeout: timerModule.setTimeout, clearTimeout: timerModule.clearTimeout }
  Object.assign(timerModule, { setTimeout, clearTimeout })
  syncBuiltinESMExports()
  // A timer may finish a promise, so what waits for it gets its turn before the clock moves on.
  const settle = () => new Promise((resolve) => setImmediate(resolve))
  const wait = async (ms) => {
    const end = now + ms
    for (;;) {
      await settle()
      const next = [...timers].filter((t) => t.at <= end).sort((a, b) => a.at - b.at)[0]
      if (!next) break
      now = next.at
      timers.delete(next)
      next.run()
    }
    now = end
  }
  const timed = (name) => () => void log.push(`${name} at ${now} ms`)
  const heard = (name) => (...args) => void log.push(`${name}(${args.join(', ')})`)
  try {
    await use({ wait, timed, heard })
    return log
  } finally {
    globalThis.setTimeout = real.setTimeout
    globalThis.clearTimeout = real.clearTimeout
    Date.now = real.now
    Object.assign(timerModule, imported)
    syncBuiltinESMExports()
  }
}

export const burst = (debounce) =>
  withClock(async ({ wait, timed }) => {
    const find = debounce(timed('find'), 300)
    find('mo')
    await wait(100)
    find('moo')
    await wait(250)
    find('moon')
    await wait(1000)
  })
export const pauses = (debounce) =>
  withClock(async ({ wait, timed }) => {
    const find = debounce(timed('find'), 300)
    find('moon')
    await wait(500)
    find('mars')
    await wait(1000)
  })
export const allArguments = (debounce) =>
  withClock(async ({ wait, heard }) => {
    const book = debounce(heard('book'), 50)
    book('Ada Fenn', 2)
    book('Ada Fenn', 4)
    await wait(1000)
  })
export const apart = (debounce) =>
  withClock(async ({ wait, timed }) => {
    const find = debounce(timed('find'), 300)
    const save = debounce(timed('save'), 100)
    find('moon')
    save('B-12')
    await wait(1000)
  })
