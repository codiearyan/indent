// The text helpers, by Wystan. Run them with: node src/text.js

// How long a star night takes, for the sign at the gate.
export function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  if (rest > 0) return `${hours} h ${rest} min`
}

console.log('Runs for:', formatMinutes(85))
console.log('Runs for:', formatMinutes(45))
console.log('Runs for:', formatMinutes(120))

// The title of a night, made fit for a web address.
export function slugify(title) {
  let slug = title.toLowerCase().replace(/[^a-z0-9 ]/g, '')
  slug = slug.trim().split(/ +/)
  return slug.join('-')
}

console.log('Address:', slugify('Saturn, up close'))
console.log('Address:', slugify('Comets & cocoa'))

// Keeps the tilt of a telescope between the lowest and the highest it can go.
// The desk once sent me the tilt as text, so make a number of it first.
export function clamp(value, low, high) {
  const number = parseInt(value, 10)
  if (number < low) return low
  if (number > high) return high
  return number
}

console.log('Tilt:', clamp(95, 10, 80))
console.log('Tilt:', clamp(42.5, 10, 80))

// Do we open the dome tonight? If not, it says why. You're welcome.
export function isClearEnough(cloudPercent, windKmh) {
  if (windKmh > 45) return 'too windy'
  const most = windKmh >= 15 ? 50 : 30
  if (cloudPercent > most) return 'too cloudy'
  return true
}

console.log('Dome:', isClearEnough(20, 10) ? 'open' : 'shut')
console.log('Dome:', isClearEnough(90, 10) ? 'open' : 'shut')
