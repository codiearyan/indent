import { call, judge } from '../../grading.mjs'

const FILE = 'src/stock.ts'
const compiles = (setting) =>
  `With ${setting} on, as this task asks, the compiler refuses a line of it. Switch it on in tsconfig.json, run npm run types, and read the message for that line.`

const yunnan = { blend: 'Golden Yunnan', tins: 4, reorderAt: 6 }
const keemun = { blend: 'Morning Keemun', tins: 15, reorderAt: 5 }
const nilgiri = { blend: 'Nilgiri Frost', tins: 0, reorderAt: 3 }

const unreadable = '{tins: 4}'
let reason = ''
try {
  JSON.parse(unreadable)
} catch (error) {
  reason = error.message
}

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

/**
 * A demo line of these tasks tries the case that stops Node, so the file stops before Check gets to
 * a call of its own. Say that, instead of naming a call that is fine.
 */
async function explainStop(judged, message) {
  return (await judged).map((d) =>
    /^Task \d runs$/.test(d.name) && d.message?.startsWith('Node stops with an error when Check')
      ? { ...d, message, output: d.output.split('\n').slice(1).join('\n') }
      : d
  )
}

export const checks = {
  'no-implicit-any'(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      flags: ['--strict', 'false', '--noImplicitAny'],
      tsconfig: { need: ['noImplicitAny'] },
      results: ['tinsToOrder'],
      ...types('no-implicit-any'),
      messages: { compiles: compiles('noImplicitAny') },
      cases: [
        call(
          'tinsToOrder',
          [yunnan, 10],
          6,
          'tinsToOrder should give the tins that are missing on the shelf. NaN means it read a property that a shelf does not have.'
        ),
        call(
          'tinsToOrder',
          [nilgiri, 8],
          8,
          'This shelf is empty, so the whole target has to be ordered. Look at what your code does with a 0.'
        ),
        call(
          'tinsToOrder',
          [keemun, 10],
          0,
          'This shelf has more tins than the target, and nobody can order a negative number of tins.'
        )
      ]
    })
  },

  'strict-nulls'(t) {
    const none = (name, run, tins, hint) => ({
      name,
      call: 'reorderNote',
      run,
      setup: `reorderNote([{ blend: 'Golden Yunnan', tins: ${tins}, reorderAt: 6 }], 'Golden Yunnan')`,
      expected: 'undefined',
      hint
    })
    const judged = judge(t, {
      file: FILE,
      task: 2,
      runner: 'grader/run.mjs',
      nonNull: true,
      flags: ['--strict', 'false', '--noImplicitAny', '--strictNullChecks'],
      tsconfig: { need: ['strictNullChecks'] },
      results: ['reorderNote'],
      ...types('strict-nulls'),
      messages: {
        compiles: compiles('strictNullChecks'),
        misuse:
          "Check's own code uses reorderNote the wrong way, and the compiler lets it through. The output shows how. A shelf that is not low gets no note, and both the types of the parameters and the type of the result should say what is true."
      },
      cases: [
        call(
          'reorderNote',
          [[keemun, nilgiri], 'Nilgiri Frost'],
          'Reorder Nilgiri Frost',
          'This shelf has fewer tins than its reorderAt, so it should get the note for a low shelf.'
        ),
        call(
          'reorderNote',
          [[keemun, nilgiri], 'Golden Yunnan'],
          'No shelf for Golden Yunnan',
          'No shelf in this list has that blend, and the note should say so.'
        ),
        none(
          'reorderNote gives no note for a full shelf',
          'full',
          9,
          'This shelf has plenty of tins, so there is nothing to say about it, not even an empty text.'
        ),
        none(
          'reorderNote gives no note on the edge',
          'onTheEdge',
          6,
          'This shelf has exactly as many tins as its reorderAt. Read in the task when a shelf is low.'
        )
      ]
    })
    return explainStop(
      judged,
      'Node stops with an error while it runs reorderNote. The output shows it. One of the blends it is asked about has no shelf, so there are no tins to read.'
    )
  },

  'all-of-strict'(t) {
    const judged = judge(t, {
      file: FILE,
      task: 3,
      flags: ['--strict'],
      tsconfig: {
        need: ['strict'],
        messages: {
          strict:
            'This task asks for strict on in tsconfig.json, with every check it brings. The output names the ones that are off: a check switched off on a line of its own stays off, whatever strict says.'
        }
      },
      results: ['countLine'],
      ...types('all-of-strict'),
      messages: {
        compiles: compiles('strict'),
        real: 'Find out what was thrown before you read from it, as the lesson shows.'
      },
      cases: [
        call(
          'countLine',
          ['{"blend":"Golden Yunnan","tins":4}'],
          'Golden Yunnan: 4 tins',
          'countLine should turn a count it can read into one line: the blend, a colon and the tins.'
        ),
        call(
          'countLine',
          ['{"blend":"Nilgiri Frost","tins":0}'],
          'Nilgiri Frost: 0 tins',
          'An empty shelf is a count like any other. Look at what your code does with a 0.'
        ),
        call(
          'countLine',
          [unreadable],
          `Could not read the count: ${reason}`,
          'For text it cannot read, countLine should give the words of the task and then the message of the error that was thrown, without the name of the error.'
        )
      ]
    })
    return explainStop(
      judged,
      'Node stops with an error while it runs countLine. The output shows it. Text that is not JSON makes JSON.parse throw, and nothing in countLine deals with that.'
    )
  },

  'unchecked-index'(t) {
    return judge(t, {
      file: FILE,
      task: 4,
      nonNull: true,
      flags: ['--strict', '--noUncheckedIndexedAccess'],
      tsconfig: {
        need: ['noUncheckedIndexedAccess', 'strictNullChecks'],
        messages: {
          strictNullChecks:
            'noUncheckedIndexedAccess says that an item of a list may be undefined, and the compiler only cares about undefined with strictNullChecks on. Keep it on, with strict.'
        }
      },
      results: ['nextToCount'],
      ...types('unchecked-index'),
      messages: { compiles: compiles('noUncheckedIndexedAccess') },
      cases: [
        call(
          'nextToCount',
          [['Golden Yunnan', 'Morning Keemun', 'Nilgiri Frost'], 'Morning Keemun'],
          'Nilgiri Frost',
          'nextToCount should give the blend that comes right after the last one that was counted.'
        ),
        call(
          'nextToCount',
          [['Golden Yunnan', 'Morning Keemun', 'Nilgiri Frost'], 'Nilgiri Frost'],
          'Golden Yunnan',
          'This blend is the last of the list, so the count starts again from the front.'
        ),
        call(
          'nextToCount',
          [['Golden Yunnan', 'Morning Keemun'], 'Smoky Lapsang'],
          'Golden Yunnan',
          'This blend is not on the list. Read in the task what comes after it.'
        ),
        call(
          'nextToCount',
          [[], 'Golden Yunnan'],
          'Nothing to count',
          'On an empty list there is no first blend either, and the answer is the text the task gives for that.'
        )
      ]
    })
  }
}
