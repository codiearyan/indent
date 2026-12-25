import { nightTotals, type NightTotals } from '../src/bookings.ts'

const april = [{ id: 'B-41', name: 'Rufus Hale', seats: 6, night: '2027-04-02' }]
// @ts-expect-error: a call must say which night
nightTotals(april)
// @ts-expect-error: one booking is not a list of bookings
nightTotals(april[0], '2027-04-02')
// @ts-expect-error: totals without the free seats are not totals
const half: NightTotals = { bookings: 1, seats: 6 }
// @ts-expect-error: the totals have no property called guests
nightTotals(april, '2027-04-02').guests
