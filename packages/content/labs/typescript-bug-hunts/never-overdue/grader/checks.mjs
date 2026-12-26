import { judge } from '../../grading.mjs'
import { good } from './run.mjs'

const FILE = 'src/hires.ts'

const out = [
  { id: 'TH-401', customer: 'Nettle Yard', costume: 'crown', returnBy: '2027-08-09' },
  {
    id: 'TH-402',
    customer: 'Brook Lane Choir',
    costume: 'red cloak',
    returnBy: '2027-08-10',
    phone: '01632 960 200'
  },
  {
    id: 'TH-403',
    customer: 'Marsh End Mummers',
    costume: 'wig',
    returnBy: '2026-12-31',
    phone: '01632 960 755'
  }
]

/** Stopped by an Error of the learner's own that says which hire it is about. */
const names = (place) => (r) =>
  r.kind === 'Error' && new RegExp(`(?<![\\w-])${place}(?![\\w-])`).test(r.threw)

export const checks = {
  'name-the-hire'(t) {
    return judge(t, {
      file: FILE,
      silencers: ['any', '!'],
      types: 'grader/hire.types.ts',
      messages: {
        silencers:
          'A value of type any is never checked, and neither is anything you read from it. That is how this bug stayed hidden. Put your own type in its place.',
        uses: 'Check makes hires like the ones in hires.json and gives them to your functions, and the compiler refuses one. The output shows which. Compare your type with every hire in the file, not only the first.',
        misuse:
          'Check does something that makes no sense for a hire, and the compiler allows it. The output says what. Look at the type of that field, or at where the function takes or gives back something wider than a hire.'
      }
    })
  },

  'fix-the-finds'(t) {
    return judge(t, {
      file: FILE,
      own: [FILE],
      silencers: ['any', '!'],
      messages: {
        silencers:
          'These lines tell the compiler to look away: any is never checked, and ! says a value is there without looking. Give the value its real type, or check it.'
      },
      cases: [
        {
          name: 'Finds what is overdue',
          fn: 'overdue',
          args: [out, '2027-08-10'],
          expected: ['TH-401', 'TH-403'],
          hint: 'Go through these three hires by hand. One of them is due on the very day of the check, and that is not late yet.'
        },
        {
          name: 'Finds nothing when nothing is late',
          fn: 'overdue',
          args: [out, '2026-12-31'],
          expected: [],
          hint: 'No hire in this list was due before this day.'
        },
        {
          name: 'The reminder has a name and a day in it',
          fn: 'reminder',
          args: [out[0]],
          expected: 'Dear Nettle Yard, your crown was due back on 2027-08-09.',
          hint: 'Every gap in the letter should be filled from the hire. Compare the letter with the example in the task.'
        },
        {
          name: 'The phone list skips who left no number',
          fn: 'phoneList',
          args: [out],
          expected: ['01632960200', '01632960755'],
          hint: 'The first of these hires has no phone number. The list should have a number for each of the others, and nothing else.'
        }
      ]
    })
  },

  'check-the-file'(t) {
    const which =
      'An error of your own should stop this, and its message should say which hire it is, counting from 1, so Petronella knows where to look.'
    const cases = [
      {
        name: 'A good file comes through as it is',
        run: 'right',
        shown: 'readHires(a file with three good hires)',
        expected: good,
        hint: 'Every hire in this file is right, with a phone number or without. They should all come back, unchanged.'
      },
      {
        name: 'A field the code does not know is no problem',
        run: 'extraField',
        shown: 'readHires(a good file, with one field more in hire 1).length',
        expected: 3,
        hint: 'This hire has everything a hire needs, and one thing more. That is no reason to refuse it.'
      },
      {
        name: 'A renamed field is noticed',
        run: 'renamed',
        shown: 'readHires(a file where returnBy has another name in hire 2)',
        judge: names(2),
        hint: `This is the bug of the ticket, happening again. ${which}`
      },
      {
        name: 'A field of the wrong kind is noticed',
        run: 'wrongKind',
        shown: 'readHires(a file where the customer of hire 3 is a number)',
        judge: names(3),
        hint: `The field is there, but it is not text. ${which}`
      },
      {
        name: 'A phone number of the wrong kind is noticed',
        run: 'badPhone',
        shown: 'readHires(a file where the phone of hire 1 is a number)',
        judge: names(1),
        hint: `A hire may come without a phone number, but when it has one it is text. ${which}`
      },
      {
        name: 'No field is forgotten',
        run: 'eachField',
        shown: 'what readHires let through, with one thing wrong in hire 2 each time',
        expected: [],
        hint: 'Check spoils one field at a time, and the output lists what came through anyway. The compiler believes your question about a hire, so it does not tell you what the question leaves out.'
      },
      {
        name: 'An empty entry is noticed',
        run: 'empty',
        shown: 'readHires(a file where hire 3 is null)',
        judge: names(3),
        hint: `There is nothing at all in this place. ${which}`
      },
      {
        name: 'A file that holds no list is noticed',
        run: 'noList',
        shown: 'readHires(a file with an object around the list)',
        judge: (r) => r.kind === 'Error',
        hint: 'What is in this file is not a list, so there are no hires to count. An error of your own should say so.'
      }
    ]
    return judge(t, {
      file: FILE,
      silencers: ['any'],
      messages: {
        silencers:
          'What comes out of the file could be anything, and any switches the checking off for all of it. There is a type for a value you know nothing about yet.'
      },
      cases
    })
  }
}
