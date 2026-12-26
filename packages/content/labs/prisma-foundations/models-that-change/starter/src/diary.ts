// The diary as it stands this morning, before anybody asked about the ground.
export const pitches = [
  { name: 'Oak', kind: 'tent', nightPence: 1800, power: false },
  { name: 'Hazel', kind: 'tent', nightPence: 1500, power: false },
  { name: 'Stream', kind: 'van', nightPence: 2600, power: true },
  { name: 'Fern', kind: 'cabin', nightPence: 6400, power: true },
  { name: 'Orchard', kind: 'van', nightPence: 2900, power: true },
  { name: 'Lookout', kind: 'cabin', nightPence: 7200, power: true },
  { name: 'Meadow', kind: 'tent', nightPence: 1300, power: false }
] as const

export const guests = [
  { name: 'Mina Okoro', email: 'mina.okoro@example.com', phone: '07700 900142' },
  { name: 'Peter Lindqvist', email: 'peter@example.com', phone: null },
  { name: 'Asha Rao', email: 'asha.rao@example.com', phone: '07700 900318' },
  { name: 'Colm Brady', email: 'colm@example.com', phone: null }
]
