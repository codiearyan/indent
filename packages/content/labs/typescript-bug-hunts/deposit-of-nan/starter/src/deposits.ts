// Ticket: The Attic Company was asked for a deposit of £NaN.
//
// Task 1: make the compiler see it. Write what depositFor gives back, and a real type for
//         CLEANING_DAYS.
// Task 2: teach both about masks.
// Task 3 is in notes.ts.
import type { Kind } from './kinds.ts'

// In pence. The group gets it back with the costume.
export function depositFor(kind: Kind) {
  switch (kind) {
    case 'dress':
      return 2000
    case 'coat':
      return 3500
    case 'hat':
      return 800
  }
}

// The compiler did not like this line, so I put Number() around it and now it does. Lionel
export function depositTotal(kinds: Kind[]): number {
  let total = 0
  for (const kind of kinds) total += Number(depositFor(kind))
  return total
}

// Days in the wash and on the line.
export const CLEANING_DAYS: { [kind: string]: number } = {
  dress: 3,
  coat: 5,
  hat: 1
}

// A booking can go out again when its slowest costume is clean.
export function readyAfter(kinds: Kind[]): number {
  return Math.max(...kinds.map((kind) => CLEANING_DAYS[kind]))
}
