// Task 3: lines for the compiler about Status. npm run types reads them, and nobody runs them.
import type { Costume, Status } from './costumes.ts'

// The three words the shop uses all fit.
export const words: Status[] = ['on the rail', 'out', 'mending']

const cloak: Costume = { id: 'C-24', name: 'Red cloak', status: 'on the rail' }

// @ts-expect-error the spelling that lost eleven costumes
export const lost: Costume = { ...cloak, status: 'on rail' }

// @ts-expect-error the spelling of the mending list
export const forgotten: Status = 'to mend'
