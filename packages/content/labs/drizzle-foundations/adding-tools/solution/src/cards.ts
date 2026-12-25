// Odile's index cards, typed in on a quiet Tuesday. Deposits are in pence.
export const cards = [
  { name: 'Cordless drill', kind: 'power', depositPence: 3000 },
  { name: 'Hedge trimmer', kind: 'garden', depositPence: 2500 },
  { name: 'Step ladder', kind: 'hand', depositPence: 2000 },
  { name: 'Wood plane', kind: 'hand', depositPence: 1000 },
  { name: 'Circular saw', kind: 'power', depositPence: 4000 }
] as const

// The box of new cards on her desk.
export const box = [
  { name: 'Leaf blower', kind: 'garden', depositPence: 3500 },
  { name: 'Bench vice', kind: 'hand', depositPence: 1500, note: 'Jaws stick a little' },
  { name: 'Belt sander', kind: 'power', depositPence: 2800, working: false, note: 'Belt torn' }
] as const
