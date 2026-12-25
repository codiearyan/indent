import { call, judge } from '../../grading.mjs'

const FILE = 'src/signs.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

const LEFT_OUT =
  'The compiler refuses one of the calls Check makes, and the output shows which. A value may only be left out of a call when the function says so.'

export const checks = {
  shorten(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['shorten'],
      ...types('shorten'),
      messages: { uses: LEFT_OUT },
      cases: [
        call(
          'shorten',
          ['Telescope night for all ages'],
          'Telescope night for a...',
          'Called without a width, shorten should cut the title to the usual width of the sign, with the three dots counted in it.'
        ),
        call(
          'shorten',
          ['Comets for early risers', 14],
          'Comets for...',
          'The cut falls right after a space here. The dots follow the last letter, with no space in front of them.'
        ),
        call(
          'shorten',
          ['Saturn', 6],
          'Saturn',
          'This title is exactly as long as the width, so it fits and should stay whole.'
        ),
        call(
          'shorten',
          ['Open night for everyone!'],
          'Open night for everyone!',
          'This title just fits the usual width of the sign, so it should stay whole.'
        )
      ]
    })
  },

  greeting(t) {
    const blank =
      'This visitor left the box for the title blank. Look at what is left of the title once its spaces are gone, and how many spaces end up before the name.'
    return judge(t, {
      file: FILE,
      task: 2,
      results: ['greeting'],
      ...types('greeting'),
      messages: { uses: LEFT_OUT },
      cases: [
        call(
          'greeting',
          ['Ivo Marsh'],
          'Welcome, Ivo Marsh',
          'Without a title, the greeting has only the name. If you see undefined, the missing title still ends up in the text: the compiler lets a template literal print it.'
        ),
        call(
          'greeting',
          ['Ivo Marsh', '  Captain '],
          'Welcome, Captain Ivo Marsh',
          'With a title, the greeting has the title and then the name. The spaces typed around the title go.'
        ),
        call('greeting', ['Ivo Marsh', ''], 'Welcome, Ivo Marsh', blank),
        call('greeting', ['Ivo Marsh', '  '], 'Welcome, Ivo Marsh', blank)
      ]
    })
  },

  average(t) {
    return judge(t, {
      file: FILE,
      task: 3,
      results: ['average'],
      runner: 'grader/run.mjs',
      ...types('average'),
      messages: {
        uses: 'Check gives average three readings, one reading, a whole list spread out, and none at all, and the compiler refuses one of them. The output shows which. The parameter has to take any number of readings, and the result type has to be what the task says, for a night without readings too.',
        misuse:
          'The compiler lets through something it should refuse, and the output shows what. Two things to look at: every reading is a number, and the result type has to say that the average can be missing.'
      },
      cases: [
        call(
          'average',
          [2, 5, 4, 1],
          3,
          'The average is all the readings added up, divided by how many there are.'
        ),
        call('average', [2.5], 2.5, 'One reading is its own average.'),
        {
          name: 'average() has no average to give',
          call: 'average',
          run: 'none',
          expected: 'undefined',
          setup: 'average()',
          hint: 'A night without readings has no average, and the task says what to give back then. NaN is what comes of dividing by how many there are when there are none, and any number would be a reading nobody took.'
        }
      ]
    })
  },

  'ticket-line'(t) {
    return judge(t, {
      file: FILE,
      task: 4,
      results: ['ticketLine'],
      ...types('ticket-line'),
      messages: { uses: LEFT_OUT },
      cases: [
        call(
          'ticketLine',
          ['Ivo Marsh'],
          'Ivo Marsh, 1 seat',
          'No options at all means the usual ticket.'
        ),
        call(
          'ticketLine',
          ['Ivo Marsh', { seats: 3, tea: false }],
          'Ivo Marsh, 3 seats, no tea',
          'Both options are given here, and one of them is false. Look at what your code does with an option that is there and false.'
        ),
        call(
          'ticketLine',
          ['Ivo Marsh', { tea: false }],
          'Ivo Marsh, 1 seat, no tea',
          'Only the tea is given here, and it is false. That has to be kept, while the seats come from the usual ticket.'
        ),
        call(
          'ticketLine',
          ['Ivo Marsh', { seats: 4, tea: true }],
          'Ivo Marsh, 4 seats',
          'A ticket with tea has nothing after the seats.'
        ),
        call(
          'ticketLine',
          ['Ivo Marsh', {}],
          'Ivo Marsh, 1 seat',
          'The options are there but empty, so both come from the usual ticket.'
        )
      ]
    })
  }
}
