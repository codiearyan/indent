import { groupBy, screenLine } from '../src/groups.ts'

type Night = 'friday' | 'saturday' | 'sunday'
type Booking = { id: string; name: string; night: Night; seats: number }
declare const bookings: Booking[]

const groups = groupBy(bookings, (booking) => booking.night)

// @ts-expect-error: there may be no booking on a saturday, so the group may be missing
groups.saturday.length
// @ts-expect-error: monday is not one of the nights toKey can give
groups.monday
// @ts-expect-error: the groups hold bookings, not their names
const names: string[] | undefined = groups.friday
// @ts-expect-error: a comet is not one of the four kinds
screenLine([], 'comet')
