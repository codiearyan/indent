import { countBy } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]

const counts = countBy(bookings, (booking) => booking.night)
// The count of a night is a number, or not there
const friday: number | undefined = counts.friday
// With a stand-in for a missing count, it is a number
const total: number = (counts.friday ?? 0) + (counts.sunday ?? 0)
// Keys that can be any text work too
const byName: number | undefined = countBy(bookings, (booking) => booking.name)['Bram Holt']
// Things that are not bookings can be counted by a word of their own
const sizes = countBy([80, 300], (aperture): 'small' | 'large' =>
  aperture > 150 ? 'large' : 'small'
)
const large: number | undefined = sizes.large
