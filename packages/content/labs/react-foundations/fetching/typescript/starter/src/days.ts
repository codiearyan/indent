// The days a visitor can pick. Elspeth writes each day's rides to timetable/<id>.json once Wilf
// has done the rota, so a day without a file has no timetable yet.
export type Day = {
  id: string
  name: string
}

// One ride in a day's file.
export type Ride = {
  id: string
  time: string
  tram: string
}

export const days: Day[] = [
  { id: 'fri', name: 'Friday' },
  { id: 'sat', name: 'Saturday' },
  { id: 'sun', name: 'Sunday' },
  { id: 'mon', name: 'Monday' }
]
