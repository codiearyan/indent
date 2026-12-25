// The tools on Odile's cards. Deposits are in pence.
export const cards = [
  { name: 'Cordless drill', kind: 'power', depositPence: 3000, shelf: 'P', addedOn: '2026-05-02' },
  { name: 'Hedge trimmer', kind: 'garden', depositPence: 2500, shelf: 'G', addedOn: '2026-05-02' },
  { name: 'Step ladder', kind: 'hand', depositPence: 2000, addedOn: '2026-05-02' },
  { name: 'Wood plane', kind: 'hand', depositPence: 1000, addedOn: '2026-05-02' },
  { name: 'Circular saw', kind: 'power', depositPence: 4000, shelf: 'P', addedOn: '2026-05-02' },
  { name: 'Leaf blower', kind: 'garden', depositPence: 3500, shelf: 'G', addedOn: '2026-05-02' },
  { name: 'Bench vice', kind: 'hand', depositPence: 1500, addedOn: '2026-05-02' },
  { name: 'Belt sander', kind: 'power', depositPence: 2800, shelf: 'B', addedOn: '2026-05-02' }
] as const

export const people = [
  { name: 'Ines Farrow', email: 'ines@larkrise.example', joinedOn: '2025-09-13' },
  { name: 'Tom Achebe', email: 'tom@larkrise.example', joinedOn: '2025-11-02' },
  { name: 'Wren Castell', email: 'wren@larkrise.example', joinedOn: '2026-01-18' },
  { name: 'Yusuf Dell', email: 'yusuf@larkrise.example', joinedOn: '2026-04-27' }
] as const

// The loan book: which tool, who took it, when, when it is due back and when it came back.
export const loanBook = [
  [3, 1, '2026-05-03', '2026-05-10', '2026-05-09'],
  [1, 2, '2026-05-04', '2026-05-11', '2026-05-11'],
  [5, 3, '2026-05-05', '2026-05-12', '2026-05-08'],
  [2, 1, '2026-05-14', '2026-05-28', null],
  [1, 3, '2026-05-12', '2026-05-19', null],
  [3, 2, '2026-05-15', '2026-05-22', null]
] as const
