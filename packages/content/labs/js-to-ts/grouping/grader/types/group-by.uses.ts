import { groupBy, screenLine } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]
declare const tonight: { id: string; object: string; kind: 'planet' | 'galaxy' | 'nebula' | 'cluster' }[]

// Bookings are grouped by their night
const groups = groupBy(bookings, (booking) => booking.night)
// After a check, the group is a list of bookings
if (groups.friday) groups.friday.map((booking) => booking.name.toUpperCase())
// With a stand-in for a missing group, there is always a list
const sunday: Booking[] = groups.sunday ?? []
// Keys that can be any text work too
const byLetter: string[] | undefined = groupBy(['Vega', 'Mira'], (name) => name.slice(0, 1))['V']
// A list of sightings and a kind give a line of text
const line: string = screenLine(tonight, 'cluster')
