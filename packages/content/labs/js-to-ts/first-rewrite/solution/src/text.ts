// The text helpers, in TypeScript. Run them with: node src/text.ts
// Check their types with: npm run types
// Wystan's originals are in src/text.js. Run them with: node src/text.js
//
// 1. How long a night takes
// 2. A title for a web address
// 3. The tilt of a telescope
// 4. Whether the dome opens
//
// Each function below is empty. Put the one from src/text.js in its place, give it its types, and
// deal with what the compiler finds. Until you do, it refuses the lines that call the function.

// Task 1: How long a night takes
// Hours and minutes, like: 1 h 25 min. Leave out the part that is 0: 45 min, 2 h.
export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  if (rest > 0) return `${hours} h ${rest} min`
  return `${hours} h`
}

console.log('Runs for:', formatMinutes(85))
console.log('Runs for:', formatMinutes(45))
console.log('Runs for:', formatMinutes(120))

// Task 2: A title for a web address
// Small letters and digits, with one hyphen between two words and every other sign gone.
export function slugify(title: string): string {
  const clean = title.toLowerCase().replace(/[^a-z0-9 ]/g, '')
  const words = clean.trim().split(/ +/)
  return words.join('-')
}

console.log('Address:', slugify('Saturn, up close'))
console.log('Address:', slugify('Comets & cocoa'))

// Task 3: The tilt of a telescope
// The value itself, or the nearest end when it lies outside. Half a degree counts.
export function clamp(value: number, low: number, high: number): number {
  if (value < low) return low
  if (value > high) return high
  return value
}

console.log('Tilt:', clamp(95, 10, 80))
console.log('Tilt:', clamp(42.5, 10, 80))

// Task 4: Whether the dome opens
// Never above 45 km/h of wind. From 15 km/h the wind makes gaps, so up to 50 percent cloud is fine.
// With less wind than that, up to 30 percent. The answer is yes or no.
export function isClearEnough(cloudPercent: number, windKmh: number): boolean {
  if (windKmh > 45) return false
  const most = windKmh >= 15 ? 50 : 30
  return cloudPercent <= most
}

console.log('Dome:', isClearEnough(20, 10) ? 'open' : 'shut')
console.log('Dome:', isClearEnough(90, 10) ? 'open' : 'shut')
