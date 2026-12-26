// Task 3: lines for the compiler about findCostume and Costume. npm run types reads them, and
// nobody runs them.
import { findCostume } from './costumes.ts'

const found = findCostume([], 'C-99')

// @ts-expect-error nobody asked whether the costume was found
found.name

if (found) {
  // Once somebody asked, it is a costume like any other.
  found.name.toUpperCase()

  // @ts-expect-error a cape has no size
  found.size.toUpperCase()
}
