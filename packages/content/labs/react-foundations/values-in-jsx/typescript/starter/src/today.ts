export type Tram = {
  number: number
  name: string
  built: number
  photo: string
  livery: string
}

export type DayPlan = {
  date: string
  tram: Tram
  firstRide: string
  lastRide: string
  ridesPerHour: number
  farePence: number
}

// Wilf updates this file from the depot rota before the museum opens.
export const today: DayPlan = {
  date: 'Saturday 14 June',
  tram: {
    number: 14,
    name: 'The Foundry Belle',
    built: 1911,
    photo: 'images/tram-14.svg',
    livery: '#7a2e2e'
  },
  firstRide: '10:30',
  lastRide: '15:30',
  ridesPerHour: 2,
  farePence: 350
}
