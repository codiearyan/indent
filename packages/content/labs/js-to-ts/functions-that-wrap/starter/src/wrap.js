// Functions that wrap functions, by Wystan. Run them with: node src/wrap.js
// You hand one a function, and you get a better function back. My best work. W.

// Two functions, one after the other, as one.
export function pipe(first, second) {
  return (value) => second(first(value))
}

const sum = (minutes) => minutes.reduce((total, each) => total + each, 0)
const asText = (minutes) => `${minutes} min of sky`

console.log('Tonight:', pipe(sum, asText)([25, 40, 10]))

// However often you call it, fn runs only the first time.
export function once(fn) {
  let result
  return (...args) => {
    if (result === undefined) result = fn(...args)
    return result
  }
}

const ringBell = once(() => {
  console.log('The bell rings')
  return 'rung'
})
ringBell()
ringBell()

const openRoof = once((who) => {
  console.log(`${who} opens the roof`)
})
openRoof('Nerys')
openRoof('Wystan')

// Remembers every answer, because the weather station is slow and charges by the call.
export function memoize(fn) {
  const seen = {}
  return (value) => {
    if (!seen[value]) seen[value] = fn(value)
    return seen[value]
  }
}

const cloudsOn = memoize((night) => {
  console.log('Calling the weather station about', night)
  return night === '2027-03-14' ? 0 : 60
})
console.log('Clouds:', cloudsOn('2027-03-13'), cloudsOn('2027-03-13'))
console.log('Clouds:', cloudsOn('2027-03-14'), cloudsOn('2027-03-14'))

// Waits until the calls stop, then runs fn. Made for the sign, which takes a while to redraw.
export function debounce(fn, waitMs) {
  let timer
  return () => {
    clearTimeout(timer)
    timer = setTimeout(fn, waitMs)
  }
}

const redrawSign = debounce(() => console.log('The sign is redrawn'), 200)
redrawSign()
redrawSign()

// Nerys uses it for the search box too, and says it is broken. It is not. It works for the sign.
const search = debounce((text) => console.log('Searching for', text), 200)
search('sat')
search('satu')
search('saturn')
