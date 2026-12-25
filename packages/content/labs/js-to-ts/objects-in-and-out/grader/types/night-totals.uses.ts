import { nightTotals, type NightTotals } from '../src/bookings.ts'

const april = [{ id: 'B-41', name: 'Rufus Hale', seats: 6, night: '2027-04-02' }]
// A list of bookings and a night give the totals
const totals: NightTotals = nightTotals(april, '2027-04-02')
// The three totals are numbers, read without a check
const free: number = totals.free
const taken: number = totals.seats + totals.bookings
// What comes back is always an object with the three totals
const same: { bookings: number; seats: number; free: number } = nightTotals([], '2027-04-02')
