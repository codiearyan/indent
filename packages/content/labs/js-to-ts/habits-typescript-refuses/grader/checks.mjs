import { call, judge } from '../../grading.mjs'

const FILE = 'src/habits.ts'
const RUNNER = 'grader/run.mjs'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

const QUEUE = ['Rufus Hale', 'Mina Roe', 'Cass Boon']
const scope = (name, apertureMm) => ({ id: 'T-9', name, apertureMm })

export const checks = {
  'make-card'(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['makeCard'],
      ...types('make-card'),
      messages: {
        real: 'The lesson shows how to start an object so that its type is true from the first line.',
        uses: "Check's own code reads a title and a size as text from a Card, and a note that may be missing, and the compiler refuses it. The output says which use."
      },
      cases: [
        call(
          'makeCard',
          [scope('Little Owl', 90)],
          { title: 'Little Owl', size: '90 mm' },
          'This telescope is a small one. Its card has a title and a size, and no note. Compare the size with the example, space included.'
        ),
        call(
          'makeCard',
          [scope('Long Tom', 300)],
          { title: 'Long Tom', size: '300 mm', note: 'Bring the ladder' },
          'This telescope is right on the edge where cards start to have a note. Compare the note with the example too, letter by letter.'
        ),
        call(
          'makeCard',
          [scope('Tall Nell', 299)],
          { title: 'Tall Nell', size: '299 mm' },
          'This telescope is just under the edge where cards start to have a note.'
        )
      ]
    })
  },

  'find-row'(t) {
    return judge(t, {
      file: FILE,
      task: 2,
      runner: RUNNER,
      nonNull: true,
      results: ['findRow', 'rowSign'],
      ...types('find-row'),
      messages: {
        uses: "Check's own code keeps what findRow gives back as a number or undefined, and what rowSign gives back as text, and the compiler refuses one of them. The output says which."
      },
      cases: [
        call(
          'findRow',
          [QUEUE, 'Cass Boon'],
          2,
          'findRow should give the place of the name in the list, counting from 0.'
        ),
        {
          name: 'findRow gives undefined for a name that is not there',
          call: 'findRow',
          run: 'stranger',
          setup: "String(findRow(['Rufus Hale', 'Mina Roe', 'Cass Boon'], 'Olu Bright'))",
          expected: 'undefined',
          hint: 'This name is not in the list. The task says what findRow gives back then.'
        },
        {
          name: 'findRow gives undefined for an empty list',
          call: 'findRow',
          run: 'nobody',
          setup: "String(findRow([], 'Mina Roe'))",
          expected: 'undefined',
          hint: 'Nobody is in this list. The task says what findRow gives back then.'
        },
        call(
          'rowSign',
          [QUEUE, 'Mina Roe'],
          'Row 2',
          'rowSign counts from 1, and findRow counts from 0.'
        ),
        call(
          'rowSign',
          [QUEUE, 'Rufus Hale'],
          'Row 1',
          'This visitor is the first in the list, so findRow gives 0. A 0 is falsy, but it is a real row.'
        ),
        call(
          'rowSign',
          [QUEUE, 'Olu Bright'],
          'Ask at the desk',
          'This name is not in the list, so there is no row to print.'
        )
      ]
    })
  },

  async 'price-of'(t) {
    const spec = { file: FILE, task: 3, results: ['priceOf'] }
    const today = await judge(t, {
      ...spec,
      ...types('price-of'),
      messages: {
        misuse:
          "Check's own code uses the prices the wrong way, and the compiler lets it through. The output says which use. A ticket is one of the kinds in PRICES, not any text, and nothing may write to a price."
      },
      cases: [
        call(
          'priceOf',
          ['adult', 3],
          3600,
          'priceOf should give the price of one ticket of that kind, times the seats.'
        ),
        call(
          'priceOf',
          ['child', 1],
          600,
          'priceOf should give the price of one ticket of that kind, times the seats.'
        ),
        call('priceOf', ['member', 4], 0, 'Members get in free, and that is still a price.')
      ]
    })
    if (today.some((d) => !d.passed)) return today

    const more = await judge(t, {
      ...spec,
      given: { PRICES: { adult: 1100, child: 550, student: 850, member: 0, family: 2900 } },
      uses: 'grader/types/price-of.follow.ts',
      messages: {
        compiles:
          'Check added a kind of ticket to PRICES, and the compiler refuses a line of Task 3 that has not heard of it. The kinds or their prices are written in your code a second time. Read both from PRICES, so there is one list to keep.',
        uses: 'Check added a kind of ticket to PRICES, and the compiler refuses it in a call of priceOf. The kinds are written in your code a second time. Let the compiler read them from PRICES, so there is one list to keep.'
      },
      cases: [
        call(
          'priceOf',
          ['family', 2],
          5800,
          'Check changed the prices in PRICES, and priceOf did not follow. Look the price up there.'
        )
      ]
    })
    const name = 'A new kind in PRICES is a Ticket too'
    return [...today, more.find((d) => !d.passed) ?? { name, passed: true }]
  },

  'to-date-text'(t) {
    const number = 'This is a number of milliseconds. Every number is a date'
    return judge(t, {
      file: FILE,
      task: 4,
      runner: RUNNER,
      results: ['toDateText'],
      ...types('to-date-text'),
      cases: [
        call(
          'toDateText',
          ['2026-11-05T21:15'],
          '2026-11-05',
          'This is a date as text, with a time behind it. Only the day should come back.'
        ),
        {
          name: 'toDateText keeps the day of a text in every time zone',
          call: 'toDateText',
          run: 'morningText',
          setup: "toDateText('2026-11-05T08:15'), on a computer in New Zealand",
          expected: '2026-11-05',
          hint: 'The day is already in the text. Made into a Date, a text with a time is read in the time zone of the computer, and the day can move.'
        },
        call(
          'toDateText',
          ['2026-11-05 21:15'],
          '2026-11-05',
          'The text starts with the day, and what comes behind it is not the same every time.'
        ),
        call('toDateText', [1793912400000], '2026-11-05', `${number}, and its day should come back.`),
        call('toDateText', [0], '1970-01-01', `${number}, 0 included.`),
        call('toDateText', [-32227200000], '1968-12-24', `${number}, also below 0.`),
        {
          name: 'toDateText(new Date(...)) gives the right answer',
          call: 'toDateText',
          run: 'aDate',
          setup: "toDateText(new Date('2026-11-05T21:15:00Z')), on a computer in New Zealand",
          expected: '2026-11-05',
          hint: 'This is a Date. Its day should be the one in UTC, wherever the computer is.'
        },
        {
          name: 'toDateText of an old Date gives the right answer',
          call: 'toDateText',
          run: 'oldDate',
          setup: "toDateText(new Date('1968-12-24T00:00:00Z'))",
          expected: '1968-12-24',
          hint: 'This is a Date from before 1970, and it should work like any other.'
        }
      ]
    })
  }
}
