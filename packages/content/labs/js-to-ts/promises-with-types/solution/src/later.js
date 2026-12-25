// The helpers that wait, by Wystan. Run them with: node src/later.js

// Waits. The dome motor needs a minute, the kettle needs four.
export function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve(), ms)
  })
}

const asked = Date.now()
await sleep(60)
console.log('Slept:', Date.now() - asked, 'ms')

// For things that may never finish. The camera, mostly.
export function withTimeout(work, ms) {
  return Promise.race([work, sleep(ms).then(() => 'too late')])
}

console.log('Camera:', await withTimeout(Promise.resolve('Saturn, sharp'), 40))
console.log('Stuck camera:', await withTimeout(new Promise(() => {}), 40))

// Clouds pass. Ask again.
export async function retry(work, tries) {
  for (let i = 0; i < tries; i++) {
    try {
      return await work()
    } catch (error) {
      // Clouds. Next try.
    }
  }
}

let looks = 0
const cloudy = async () => {
  looks = looks + 1
  if (looks % 3 !== 0) throw new Error(`Clouds on look ${looks}`)
  return 'Moon, clear'
}
console.log('Three tries:', await retry(cloudy, 3))
console.log('Two tries:', await retry(cloudy, 2))

// Waits for everything, whatever happens, and says how each one went.
export function settleAll(works) {
  return Promise.all(
    works.map((work) =>
      work.then(
        (value) => ({ state: 'done', value }),
        (error) => ({ state: 'failed', reason: error.message })
      )
    )
  )
}

console.log('Tonight:', await settleAll([Promise.resolve('Saturn'), Promise.resolve('Moon')]))
console.log('Last night:', await settleAll([Promise.resolve('Mars'), Promise.reject('No power')]))
