// Functions that wrap functions. Run it with: node src/wrap.ts
// Check its types with: npm run types
// Wystan's JavaScript, to read and to run: node src/wrap.js
//
// 1. One function after the other
// 2. Only the first time
// 3. Remember every answer
// 4. Wait until the calls stop
//
// Bring each function over from wrap.js with its types. Each takes a function and gives a function
// back, and the types of the first must come out in the second. The lines that call what comes back
// would crash today: remove the // in front of them once your function is written.

// Task 1: One function after the other
// What pipe gives back takes a value, runs first on it, and runs second on what first gave.
export function pipe() {}

const sum = (minutes: number[]): number => minutes.reduce((total, each) => total + each, 0)
const asText = (minutes: number): string => `${minutes} min of sky`

const skyTime = pipe(sum, asText)
// console.log('Tonight:', skyTime([25, 40, 10]))

// Task 2: Only the first time
// The first call runs fn. Every later call gives back that first answer and does not run fn, also
// when the first answer was undefined.
export function once() {}

const openRoof = once((who: string) => console.log(`${who} opens the roof`))
// openRoof('Nerys')
// openRoof('Wystan')

// Task 3: Remember every answer
// fn takes one value, of any type. It runs once for each value, whatever its answer was: 0, false
// and undefined are answers too.
export function memoize() {}

const cloudsOn = memoize((night: string) => {
  console.log('Calling the weather station about', night)
  return night === '2027-03-14' ? 0 : 60
})
// console.log('Clouds:', cloudsOn('2027-03-13'), cloudsOn('2027-03-13'))
// console.log('Clouds:', cloudsOn('2027-03-14'), cloudsOn('2027-03-14'))

// Task 4: Wait until the calls stop
// Every call starts the wait again. Once waitMs milliseconds pass without a call, fn runs, one
// time, with the arguments of the last call. The function you give back returns nothing.
export function debounce() {}

const search = debounce((text: string) => console.log('Searching for', text), 200)
// search('sat')
// search('satu')
// search('saturn')
