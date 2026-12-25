import { contactFor, type Visitor } from '../src/bookings.ts'

// A visitor may have an email and a phone number
const both: Visitor = { name: 'Mina Roe', contact: { email: 'mina@roe.example', phone: '01632 960771' } }
// A visitor may have a phone number alone
const phone: Visitor = { name: 'Cass Boon', contact: { phone: '01632 960305' } }
// A visitor may have an email alone
const email: Visitor = { name: 'Mina Roe', contact: { email: 'mina@roe.example' } }
// A visitor may have no contact details at all
const nothing: Visitor = { name: 'Rufus Hale' }
// Every visitor gives text
const reach: string[] = [both, phone, email, nothing].map((visitor) => contactFor(visitor))
