import type { NewTool } from './schema.ts'

// Everything on the shelves in May. Deposits are in pence.
export const cards: NewTool[] = [
  { name: 'Cordless drill', kind: 'power', depositPence: 3000, addedOn: '2026-04-14' },
  { name: 'Hedge trimmer', kind: 'garden', depositPence: 2500, addedOn: '2026-04-14' },
  { name: 'Step ladder', kind: 'hand', depositPence: 2000, addedOn: '2026-04-14' },
  { name: 'Wood plane', kind: 'hand', depositPence: 1000, addedOn: '2026-04-14' },
  { name: 'Circular saw', kind: 'power', depositPence: 4000, addedOn: '2026-04-14' },
  { name: 'Leaf blower', kind: 'garden', depositPence: 3500, addedOn: '2026-05-05' },
  { name: 'Bench vice', kind: 'hand', depositPence: 1500, note: 'Jaws stick a little', addedOn: '2026-05-05' },
  { name: 'Belt sander', kind: 'power', depositPence: 2800, working: false, note: 'Belt torn', addedOn: '2026-05-12' }
]
