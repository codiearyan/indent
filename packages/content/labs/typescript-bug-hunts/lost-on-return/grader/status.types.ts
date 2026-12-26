import type { Costume, Status } from '../src/costumes.ts'

// Each word of the shop is a Status
export const words: Status[] = ['on the rail', 'out', 'mending']

declare const word: Status

// A Status fits in a costume
export const costume: Costume = { id: 'C-70', name: 'Green tights', status: word }

// @ts-expect-error: a costume whose status is a word the shop does not use
export const lost: Costume = { id: 'C-71', name: 'Green tights', status: 'lost' }

// @ts-expect-error: a spelling that is almost right
export const short: Status = 'on rail'

// @ts-expect-error: another way to say mending
export const other: Status = 'to mend'

declare const anyText: string

// @ts-expect-error: a costume whose status is any text at all
export const open: Costume = { id: 'C-72', name: 'Green tights', status: anyText }
