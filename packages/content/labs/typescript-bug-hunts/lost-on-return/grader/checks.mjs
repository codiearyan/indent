import { guard, judge } from '../../grading.mjs'

const FILE = 'src/costumes.ts'
const c = (id, status) => ({ id, name: 'Green tights', status })

export const checks = {
  'three-words'(t) {
    return judge(t, {
      file: FILE,
      types: 'grader/status.types.ts',
      messages: {
        uses: 'Check uses each of the three words of the shop, and the compiler refuses one of them. The output shows which. Compare your words with the task, letter by letter, spaces included.',
        misuse:
          'Check gives a costume a status the shop does not have, and the compiler allows it. The output shows which. Either Status allows too much, or Costume does not use it.'
      }
    })
  },

  'follow-the-errors'(t) {
    return judge(t, {
      file: FILE,
      own: [FILE],
      silencers: ['any', 'as', '!'],
      messages: {
        silencers:
          'These lines tell the compiler to believe a word is right without looking at it, and a wrong word is what this ticket is about. Find out why the compiler takes the value for any text, and give it its type where it is made.'
      },
      cases: [
        {
          name: 'A costume that comes back whole',
          fn: 'takeBack',
          args: [c('C-80', 'out'), false],
          expected: c('C-80', 'on the rail'),
          hint: 'This costume is whole, so it can be hired out again. Look at its status, letter by letter.'
        },
        {
          name: 'A costume that comes back torn',
          fn: 'takeBack',
          args: [c('C-81', 'out'), true],
          expected: c('C-81', 'mending'),
          hint: 'This costume is torn, so it goes to Lionel.'
        },
        {
          name: 'A new costume',
          fn: 'newCostume',
          args: ['C-82', 'Tin helmet'],
          expected: { id: 'C-82', name: 'Tin helmet', status: 'mending' },
          hint: 'A new costume has its own id and name, and goes to Lionel first, as it did before.'
        },
        {
          name: 'A costume that goes out',
          fn: 'handOut',
          args: [c('C-83', 'on the rail')],
          expected: c('C-83', 'out'),
          hint: 'handOut worked before. It should still give the costume the status of one that is hired out.'
        },
        {
          name: 'What can be hired out',
          fn: 'readyToHire',
          args: [
            [
              c('C-84', 'mending'),
              c('C-85', 'on the rail'),
              c('C-86', 'out'),
              c('C-87', 'on the rail')
            ]
          ],
          expected: ['C-85', 'C-87'],
          hint: 'Only what hangs on the rail can go out, in the order of the list.'
        },
        {
          name: 'What Lionel has to mend',
          fn: 'mendingList',
          args: [[c('C-88', 'mending'), c('C-89', 'out'), c('C-90', 'mending')]],
          expected: ['C-88', 'C-90'],
          hint: 'Two of these costumes are waiting for Lionel. Look at the word the list looks for.'
        }
      ]
    })
  },

  'guard-the-words'(t) {
    const gone = (word) => ({
      source: `grader/wrong/${{ 'on the rail': 'no-rail', out: 'no-out', mending: 'no-mending' }[word]}.ts`,
      name: `Notices when '${word}' is gone`,
      message: `Check takes '${word}' out of Status, and your guard says nothing. The shop needs that word, so a line of the guard should use it.`
    })
    return guard(t, {
      guard: 'src/guard.ts',
      target: FILE,
      wrong: [
        {
          source: 'grader/wrong/any-text.ts',
          name: 'Notices when any text will do again',
          message:
            'Check makes Status any text again, as it was, and your guard says nothing. Write a line that only compiles when any word will do, and tell the compiler to expect an error there.'
        },
        {
          source: 'grader/wrong/old-spelling.ts',
          name: "Notices when 'on rail' is let in",
          message:
            "Check adds 'on rail' to Status, which is what somebody in a hurry does to get rid of an error, and your guard says nothing. It should refuse that very word."
        },
        ...['on the rail', 'out', 'mending'].map(gone)
      ]
    })
  }
}
