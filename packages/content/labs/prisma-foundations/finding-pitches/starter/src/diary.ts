// What there is to book. Prices are pence for one night, and power says whether there is a socket.
export const pitches = [
  { name: 'Oak', kind: 'tent', nightPence: 1800, power: false },
  { name: 'Hazel', kind: 'tent', nightPence: 1500, power: false },
  { name: 'Stream', kind: 'van', nightPence: 2600, power: true },
  { name: 'Fern', kind: 'cabin', nightPence: 6400, power: true },
  { name: 'Orchard', kind: 'van', nightPence: 2900, power: true },
  { name: 'Lookout', kind: 'cabin', nightPence: 7200, power: true },
  { name: 'Meadow', kind: 'tent', nightPence: 1300, power: false }
] as const
