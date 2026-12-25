// The sign helpers, by Wystan. Run them with: node src/signs.js

// Cuts a title so it fits on the sign, which is 24 characters wide.
export function shorten(text, most) {
  most = most || 24
  if (text.length <= most) return text
  return text.slice(0, most - 3).trimEnd() + '...'
}

console.log('Sign:', shorten('The moons of Jupiter, all four'))
console.log('Sign:', shorten('The moons of Jupiter, all four', 12))

// For the board at the door. Always give it a title, or it falls over.
export function greeting(name, title) {
  return `Welcome, ${title.trim()} ${name}`
}

console.log(greeting('Ada Fenn', ' Dr '))

// How steady the sky was: as many readings as you like, each from 1 to 5.
export function average() {
  let sum = 0
  for (let i = 0; i < arguments.length; i++) {
    sum = sum + arguments[i]
  }
  return sum / arguments.length
}

console.log('Seeing:', average(3, 4, 5))
console.log('Seeing:', average())

// One line on a ticket. Tea is included. It has always been included.
export function ticketLine(name, options) {
  options = options || {}
  const seats = options.seats || 1
  const tea = options.tea || true
  const line = `${name}, ${seats} ${seats === 1 ? 'seat' : 'seats'}`
  if (tea === false) return `${line}, no tea`
  return line
}

console.log(ticketLine('Ada Fenn'))
console.log(ticketLine('Ada Fenn', { seats: 2 }))
console.log(ticketLine('Ada Fenn', { seats: 2, tea: false }))
