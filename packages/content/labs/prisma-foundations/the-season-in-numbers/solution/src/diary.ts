// What there is to book. Prices are pence for one night.
export const pitches = [
  { name: 'Oak', kind: 'tent', nightPence: 1800, power: false, ground: 'grass' },
  { name: 'Hazel', kind: 'tent', nightPence: 1500, power: false, ground: 'grass' },
  { name: 'Stream', kind: 'van', nightPence: 2600, power: true, ground: 'gravel' },
  { name: 'Fern', kind: 'cabin', nightPence: 6400, power: true, ground: 'wood' },
  { name: 'Orchard', kind: 'van', nightPence: 2900, power: true, ground: 'gravel' },
  { name: 'Lookout', kind: 'cabin', nightPence: 7200, power: true, ground: 'wood' },
  { name: 'Meadow', kind: 'tent', nightPence: 1300, power: false, ground: 'grass' }
] as const

export const guests = [
  { name: 'Mina Okoro', email: 'mina.okoro@example.com', phone: '07700 900142' },
  { name: 'Peter Lindqvist', email: 'peter@example.com' },
  { name: 'Asha Rao', email: 'asha.rao@example.com', phone: '07700 900318' },
  { name: 'Colm Brady', email: 'colm@example.com' }
]

// The middle of the diary: who came when. guestId and pitchId count the lists above from 1.
export const stays = [
  { arrives: '2026-05-01', nights: 3, guestId: 1, pitchId: 1 },
  { arrives: '2026-05-22', nights: 2, guestId: 3, pitchId: 7 },
  { arrives: '2026-06-05', nights: 2, guestId: 2, pitchId: 3 },
  { arrives: '2026-06-19', nights: 4, guestId: 1, pitchId: 5 },
  { arrives: '2026-07-10', nights: 1, guestId: 3, pitchId: 1 },
  { arrives: '2026-07-18', nights: 7, guestId: 4, pitchId: 4 },
  { arrives: '2026-08-14', nights: 7, guestId: 1, pitchId: 4 },
  { arrives: '2026-08-21', nights: 4, guestId: 3, pitchId: 5 },
  { arrives: '2026-08-28', nights: 2, guestId: 1, pitchId: 7 },
  { arrives: '2026-09-11', nights: 3, guestId: 2, pitchId: 1 }
]
