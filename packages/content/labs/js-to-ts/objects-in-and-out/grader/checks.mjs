import { call, code, judge } from '../../grading.mjs'

const FILE = 'src/bookings.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

const booking = (id, name, seats, night) => ({ id, name, seats, night })

const APRIL = [
  booking('B-41', 'Rufus Hale', 6, '2027-04-02'),
  booking('B-42', 'Mina Roe', 2, '2027-04-03'),
  booking('B-43', 'Cass Boon', 5, '2027-04-02'),
  booking('B-44', 'Olu Bright', 1, '2027-04-02')
]

// The list is written out once, a booking to a line, so the call and what it gave stand out.
const totals = (night, expected, hint) => ({
  ...call('nightTotals', [APRIL, night], expected, hint),
  name: `nightTotals(april, '${night}') gives the right answer`,
  setup: `const april = [\n${APRIL.map((b) => `  ${code(b)}`).join(',\n')}\n]\nnightTotals(april, '${night}')`
})

export const checks = {
  'booking-line'(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['bookingLine'],
      ...types('booking-line'),
      messages: {
        misuse:
          "Check's own code uses a Booking the wrong way, and the compiler lets it through. The output says which use. A booking has all of its properties, each with its own type, and one of them is given once and never written again."
      },
      cases: [
        call(
          'bookingLine',
          [booking('B-41', 'Rufus Hale', 6, '2027-04-02')],
          'B-41 Rufus Hale, 6 seats, 2027-04-02',
          'Compare the line with the example in the task: the order of the parts, the commas and the spaces. If you see undefined, the function reads a property a booking does not have.'
        ),
        call(
          'bookingLine',
          [booking('B-44', 'Olu Bright', 1, '2027-04-02')],
          'B-44 Olu Bright, 1 seat, 2027-04-02',
          'Look at the word after the number when a booking is for one person.'
        )
      ]
    })
  },

  'add-seats'(t) {
    return judge(t, {
      file: FILE,
      task: 2,
      after: [1],
      runner: 'grader/run.mjs',
      results: ['addSeats'],
      ...types('add-seats'),
      cases: [
        {
          name: 'addSeats gives back a booking with more seats',
          call: 'addSeats',
          run: 'givesNew',
          setup:
            "addSeats({ id: 'B-31', name: 'Rufus Hale', seats: 3, night: '2027-04-02' }, 2)",
          expected: { id: 'B-31', name: 'Rufus Hale', seats: 5, night: '2027-04-02' },
          hint: 'addSeats should give back a whole booking: the seats grow by the extra ones, and everything else is as it was, the id included.'
        },
        call(
          'addSeats',
          [booking('B-41', 'Rufus Hale', 6, '2027-04-02'), 5],
          booking('B-41', 'Rufus Hale', 8, '2027-04-02'),
          'These extra seats take the booking over the most one booking may hold. Look at MOST_SEATS above Task 1.'
        ),
        {
          name: 'the booking passed in stays as it was',
          call: 'addSeats',
          run: 'keepsOld',
          setup:
            "const old = { id: 'B-31', name: 'Rufus Hale', seats: 3, night: '2027-04-02' }; addSeats(old, 2); old",
          expected: { id: 'B-31', name: 'Rufus Hale', seats: 3, night: '2027-04-02' },
          hint: 'Check looked at the old booking after the call, and it had changed. Writing to a property of the booking you were given changes it for everybody who holds it.'
        }
      ]
    })
  },

  contact(t) {
    return judge(t, {
      file: FILE,
      task: 3,
      nonNull: true,
      results: ['contactFor'],
      ...types('contact'),
      messages: {
        uses: "Check's own code makes visitors with an email, with a phone number, with both, and with no contact details at all, and the compiler refuses one of them. The output says which. A property that may be left out has to say so in the type."
      },
      // The one without details comes first: a body that cannot take it already stops on the starter's
      // line for Ivo Marsh, when the file loads, and judge shows the first case with that error.
      cases: [
        call(
          'contactFor',
          [{ name: 'Rufus Hale' }],
          'Leave a note for Rufus Hale',
          'This visitor has no contact details at all.'
        ),
        call(
          'contactFor',
          [{ name: 'Mina Roe', contact: { email: 'mina@roe.example', phone: '01632 960771' } }],
          'mina@roe.example',
          'This visitor left an email and a phone number. The email comes first.'
        ),
        call(
          'contactFor',
          [{ name: 'Cass Boon', contact: { phone: '01632 960305' } }],
          '01632 960305',
          'This visitor left a phone number and no email.'
        ),
        call(
          'contactFor',
          [{ name: 'Olu Bright', contact: {} }],
          'Leave a note for Olu Bright',
          'This visitor has contact details with nothing in them, so a note is all that is left. If you see undefined, nothing stands in for the missing phone number.'
        )
      ]
    })
  },

  'night-totals'(t) {
    return judge(t, {
      file: FILE,
      task: 4,
      after: [1],
      results: ['nightTotals'],
      ...types('night-totals'),
      messages: {
        uses: "Check's own code reads bookings, seats and free as numbers from what nightTotals gives back, and the compiler refuses it. NightTotals should have those three, and be the only thing nightTotals gives back. The output says which use."
      },
      cases: [
        totals(
          '2027-04-02',
          { bookings: 3, seats: 12, free: 28 },
          'Only the bookings of the night you ask for count. bookings is how many there are, seats is their seats added up, and free is what is left on the hill.'
        ),
        totals(
          '2027-04-03',
          { bookings: 1, seats: 2, free: 38 },
          'This night has one booking. Look at how the seats left on the hill are worked out.'
        ),
        totals(
          '2027-04-09',
          { bookings: 0, seats: 0, free: 40 },
          'Nobody booked this night. It still has totals, and the whole hill is free.'
        )
      ]
    })
  }
}
