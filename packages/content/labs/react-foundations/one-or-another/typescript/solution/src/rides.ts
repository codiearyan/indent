export type Ride = {
  id: string
  time: string
  tram: string
  seatsLeft: number
  stepFree: boolean
  wheelchairSpaces: number
}

// Wilf's notice for the day, or an empty string when there is nothing to say.
export const notice: string = 'The 14:00 ride runs on the short loop while the track at Market Cross is mended.'

// The rides still to come today, from the depot rota.
export const rides: Ride[] = [
  { id: 'r-1030', time: '10:30', tram: 'The Foundry Belle', seatsLeft: 0, stepFree: false, wheelchairSpaces: 0 },
  { id: 'r-1100', time: '11:00', tram: 'The Wenlow Open-top', seatsLeft: 14, stepFree: true, wheelchairSpaces: 2 },
  { id: 'r-1300', time: '13:00', tram: 'The Foundry Belle', seatsLeft: 9, stepFree: false, wheelchairSpaces: 0 },
  { id: 'r-1400', time: '14:00', tram: 'The Kettleby Car', seatsLeft: 22, stepFree: true, wheelchairSpaces: 1 }
]
