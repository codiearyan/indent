import { judge } from '../../grading.mjs'

const FILE = 'src/deposits.ts'
const shoes = {
  file: 'src/kinds.ts',
  find: "'mask'",
  put: "'mask' | 'shoes'"
}

export const checks = {
  'see-it'(t) {
    return judge(t, {
      file: FILE,
      silencers: ['any', 'as', '!'],
      results: ['depositFor'],
      types: 'grader/see-it.types.ts',
      messages: {
        uses: 'Check uses a deposit and a number of days as plain numbers, and the compiler refuses. The output shows which. A type here should promise what the till needs, not what the code happens to give today.',
        misuse:
          'Check looks up the cleaning days of any word at all, and the compiler allows it. The type of CLEANING_DAYS should only know the kinds in kinds.ts.'
      }
    })
  },

  'teach-masks'(t) {
    const list = 'Compare it with the price list in the task.'
    return judge(t, {
      file: FILE,
      own: [FILE],
      silencers: ['any', 'as', '!'],
      cases: [
        {
          name: 'The deposit for one mask',
          fn: 'depositFor',
          args: ['mask'],
          expected: 1200,
          hint: `This is what depositFor gives for a mask. ${list}`
        },
        {
          name: 'The deposit for a mixed booking',
          fn: 'depositTotal',
          args: [['mask', 'hat', 'mask', 'dress']],
          expected: 5200,
          hint: 'Add up the deposits of these four costumes yourself, then look at which one is off.'
        },
        {
          name: 'The other deposits are as they were',
          fn: 'depositTotal',
          args: [['coat', 'dress', 'hat']],
          expected: 6300,
          hint: 'There is no mask in this booking, so its deposit should not have changed.'
        },
        {
          name: 'The days for masks alone',
          fn: 'readyAfter',
          args: [['mask', 'mask']],
          expected: 1,
          hint: `This booking has only masks. ${list}`
        },
        {
          name: 'The days for a mask and a coat',
          fn: 'readyAfter',
          args: [['mask', 'coat']],
          expected: 5,
          hint: 'The slowest costume of the booking decides.'
        }
      ],
      grow: {
        ...shoes,
        least: 2,
        name: 'The next new kind is asked about too',
        message:
          'Check adds one more kind to kinds.ts, and the compiler should stop at both places that know nothing about it: the deposits and the cleaning days. At one of them, something answers for every kind, also for kinds nobody has thought of yet.'
      }
    })
  },

  'every-kind'(t) {
    const table = 'Compare it with the table in the task.'
    return judge(t, {
      file: 'src/notes.ts',
      own: ['src/notes.ts'],
      silencers: ['any', 'as', '!'],
      cases: [
        ['dress', 'Hang it up at once'],
        ['mask', 'Keep it in its box'],
        ['coat', { special: 'undefined' }],
        ['hat', { special: 'undefined' }]
      ].map(([kind, expected]) => ({
        name: `The note for a ${kind}`,
        fn: 'noteFor',
        args: [kind],
        expected,
        hint: `This is the note for a ${kind}. ${table}`
      })),
      grow: {
        ...shoes,
        name: 'A new kind cannot be forgotten',
        message:
          'Check adds one more kind to kinds.ts, and notes.ts still compiles. So the day the shop adds a kind, it silently goes out without a note, whether it needs one or not. The result type cannot help here, because undefined is a fair answer. Something else in the function has to stop.'
      }
    })
  }
}
