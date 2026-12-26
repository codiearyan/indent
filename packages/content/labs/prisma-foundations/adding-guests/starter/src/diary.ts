// What there is to book. Prices are pence for one night.
export const pitches = [
  { name: 'Oak', kind: 'tent', nightPence: 1800 },
  { name: 'Hazel', kind: 'tent', nightPence: 1500 },
  { name: 'Stream', kind: 'van', nightPence: 2600 },
  { name: 'Fern', kind: 'cabin', nightPence: 6400 },
  { name: 'Orchard', kind: 'van', nightPence: 2900 },
  { name: 'Lookout', kind: 'cabin', nightPence: 7200 },
  { name: 'Meadow', kind: 'tent', nightPence: 1300 }
] as const

// The inside cover of the diary, copied as it is. Mina is on it twice, once for each summer.
export const cover = [
  { name: 'Mina Okoro', email: 'mina.okoro@example.com', phone: '07700 900142' },
  { name: 'Peter Lindqvist', email: 'peter@example.com' },
  { name: 'Asha Rao', email: 'asha.rao@example.com', phone: '07700 900318' },
  { name: 'Mina Okoro', email: 'mina.okoro@example.com', phone: '07700 900555' },
  { name: 'Colm Brady', email: 'colm@example.com' }
]
