import { partition } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]

// Bookings split into two lists of bookings
const [large, small] = partition(bookings, (booking) => booking.seats > 4)
const names: string[] = [...large, ...small].map((booking) => booking.name)
// Numbers split into two lists of numbers
const [long, short] = partition([12, 45], (minutes) => minutes > 20)
const minutes: number[] = [...long, ...short]
