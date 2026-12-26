// Task 3: the note that goes into the bag with a costume. Some kinds need none.
import type { Kind } from './kinds.ts'

export function noteFor(kind: Kind): string | undefined {
  switch (kind) {
    case 'dress':
      return 'Hang it up at once'
    case 'mask':
      return 'Keep it in its box'
    case 'coat':
    case 'hat':
      return undefined
    default: {
      const forgotten: never = kind
      return forgotten
    }
  }
}
