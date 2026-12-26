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

// Who came when, in the last two summers. guestId and pitchId count the lists above from 1.
const recent = [
  { arrives: '2025-07-19', nights: 3, guestId: 1, pitchId: 1 },
  { arrives: '2026-06-05', nights: 2, guestId: 2, pitchId: 3 },
  { arrives: '2026-08-14', nights: 7, guestId: 1, pitchId: 4 },
  { arrives: '2026-05-22', nights: 2, guestId: 1, pitchId: 7 },
  { arrives: '2026-08-21', nights: 4, guestId: 3, pitchId: 5 },
  { arrives: '2026-08-14', nights: 2, guestId: 2, pitchId: 3 },
  { arrives: '2026-08-14', nights: 1, guestId: 3, pitchId: 1 },
  { arrives: '2026-08-14', nights: 3, guestId: 4, pitchId: 5 }
]

// Three older summers, with somebody new on every pitch every other day.
const days = Array.from({ length: 46 }, (_, i) => new Date(Date.UTC(2022, 5, 1 + i * 2)))
const older = ['2022', '2023', '2024'].flatMap((year) =>
  days.flatMap((day, i) =>
    pitches.map((_, p) => ({
      arrives: `${year}${day.toISOString().slice(4, 10)}`,
      nights: 2,
      guestId: ((i + p) % guests.length) + 1,
      pitchId: p + 1
    }))
  )
)

export const stays = [...older, ...recent]
