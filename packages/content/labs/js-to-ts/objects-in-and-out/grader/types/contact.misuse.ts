import { contactFor, type Visitor } from '../src/bookings.ts'

// @ts-expect-error: a visitor always has a name
contactFor({ contact: { phone: '01632 960305' } })
// @ts-expect-error: a phone number is text, so it keeps the 0 in front
contactFor({ name: 'Cass Boon', contact: { phone: 1632960305 } })
// @ts-expect-error: contact holds an email and a phone number, it is not text by itself
contactFor({ name: 'Mina Roe', contact: 'mina@roe.example' })
declare const visitor: Visitor
// @ts-expect-error: the contact details may be missing, so they cannot be read without a check
visitor.contact.email
