import { overdue, phoneList, readHires, reminder } from '../src/hires.ts'
import type { Hire } from '../src/hires.ts'

// A hire with a phone number is a Hire
export const withPhone: Hire = {
  id: 'TH-201',
  customer: 'Brook Lane Choir',
  costume: 'red cloak',
  returnBy: '2027-05-01',
  phone: '01632 960 200'
}

// Not everybody leaves a number, so a hire without one is a Hire too
export const withoutPhone: Hire = {
  id: 'TH-202',
  customer: 'Brook Lane Choir',
  costume: 'straw hat',
  returnBy: '2027-05-01'
}

// Each function takes hires
export const used = [
  overdue([withPhone], '2027-05-02'),
  phoneList([withoutPhone]),
  reminder(withPhone)
]

// readHires gives back a list of hires
export const first: Hire | undefined = readHires('[]')[0]

// @ts-expect-error: a hire with no day to bring it back
export const noDay: Hire = { id: 'TH-203', customer: 'Brook Lane Choir', costume: 'wig' }

// @ts-expect-error: a phone number that is not text
export const oddPhone: Hire = { ...withPhone, phone: 1632 }

// @ts-expect-error: reading a field no hire has, on what readHires gives back
readHires('[]')[0].colour

// @ts-expect-error: reading the day by its old name, on what readHires gives back
readHires('[]')[0].dueBack

// @ts-expect-error: overdue called with a list of words
overdue(['TH-201'], '2027-05-02')

// @ts-expect-error: a reminder for something that is no hire
reminder({ costume: 'wig' })

// @ts-expect-error: phoneList called with a list of words
phoneList(['TH-201'])
