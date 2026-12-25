export type Lane = {
  number: number
  speed: string
  closed: boolean
  swimmers: string[]
}

// The lane bookings for the morning session, as the booking sheet had them when the desk opened.
// New session puts the board back to these.
export const bookedLanes: Lane[] = [
  { number: 1, speed: 'Slow', closed: false, swimmers: ['Hettie', 'Jonah'] },
  { number: 2, speed: 'Medium', closed: false, swimmers: ['Delphine'] },
  { number: 3, speed: 'Fast', closed: false, swimmers: ['Ifeoma', 'Kenji', 'Mateo'] },
  { number: 4, speed: 'Fast', closed: true, swimmers: [] }
]
