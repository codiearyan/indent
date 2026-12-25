// The helpers that wait, in TypeScript. Run them with: node src/later.ts
// Check their types with: npm run types
// Wystan's originals are in src/later.js. Run them with: node src/later.js
//
// 1. Wait for a while
// 2. Give up on slow work
// 3. Try again
// 4. Wait for all of them, failures included
//
// Each function below is empty. They all give back a promise, so say what each promise brings.
// Each of Wystan's four is quiet about something that goes wrong. Yours should not be.

// Task 1: Wait for a while
// A promise that is fulfilled after ms milliseconds. It brings nothing. The line below should print
// about 60.
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

const asked = Date.now()
await sleep(60)
console.log('Slept:', Date.now() - asked, 'ms')

// Task 2: Give up on slow work
// Brings what work brings. When ms milliseconds go by first, it fails with an Error that says how
// long it waited, like: Too late: 40 ms
export function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  const tooLate = sleep(ms).then(() => {
    throw new Error(`Too late: ${ms} ms`)
  })
  return Promise.race([work, tooLate])
}

console.log('Camera:', await withTimeout(Promise.resolve('Saturn, sharp'), 40))
try {
  console.log('Stuck camera:', await withTimeout(new Promise<string>(() => {}), 40))
} catch (error) {
  console.log('Stuck camera:', String(error))
}

// Task 3: Try again
// Calls work until it succeeds, at most tries times, one after the other. When every try fails, so
// does retry, with exactly what the last try threw. tries is at least 1.
export async function retry<T>(work: () => Promise<T>, tries: number): Promise<T> {
  let last: unknown
  for (let i = 0; i < tries; i++) {
    try {
      return await work()
    } catch (error) {
      last = error
    }
  }
  throw last
}

let looks = 0
const cloudy = async () => {
  looks = looks + 1
  if (looks % 3 !== 0) throw new Error(`Clouds on look ${looks}`)
  return 'Moon, clear'
}
console.log('Three tries:', await retry(cloudy, 3))
try {
  console.log('Two tries:', await retry(cloudy, 2))
} catch (error) {
  console.log('Two tries:', String(error))
}

// Task 4: Wait for all of them, failures included
// First write the type Settled<T>. It has one of two shapes: state 'done' with the value, or state
// 'failed' with a reason, which is text. settleAll then gives one Settled for each promise, in the
// order of the list.
export type Settled<T> = { state: 'done'; value: T } | { state: 'failed'; reason: string }

export function settleAll<T>(works: Promise<T>[]): Promise<Settled<T>[]> {
  return Promise.all(
    works.map((work) =>
      work.then(
        (value): Settled<T> => ({ state: 'done', value }),
        (error: unknown): Settled<T> => ({
          state: 'failed',
          reason: error instanceof Error ? error.message : String(error)
        })
      )
    )
  )
}

console.log('Tonight:', await settleAll([Promise.resolve('Saturn'), Promise.resolve('Moon')]))
// Node stops at a failure nobody deals with. Remove the // below once your settleAll does.
console.log('Last night:', await settleAll([Promise.resolve('Mars'), Promise.reject('No power')]))
