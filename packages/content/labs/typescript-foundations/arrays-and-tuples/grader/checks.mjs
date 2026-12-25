import { call, judge } from '../../grading.mjs'

const FILE = 'src/picking.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

// For the tasks that give back a pair. The output names the line of Check that went wrong.
const PAIR = {
  uses: "Check's own code uses the function the right way, and the compiler refuses it. The output says which use. If that use reads one half of the pair, look at the result type: it has to say what the first place holds and what the second place holds.",
  misuse:
    "Check's own code uses the function the wrong way, and the compiler lets it through. The output says which use. If that use reads the pair, look at the result type: it has to say what each place holds, and how many places there are."
}

export const checks = {
  'parcel-grams'(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['parcelGrams'],
      ...types('parcel-grams'),
      cases: [
        call(
          'parcelGrams',
          [[500, 75, 250, 50]],
          875,
          'parcelGrams should add up every weight in the list, from the first to the last.'
        ),
        call(
          'parcelGrams',
          [[80]],
          80,
          'A parcel with a single tin weighs what that tin weighs.'
        ),
        call(
          'parcelGrams',
          [[]],
          0,
          'There is nothing to add up in an empty parcel. The task says what it weighs.'
        )
      ]
    })
  },

  'heavy-tins'(t) {
    return judge(t, {
      file: FILE,
      task: 2,
      results: ['heavyTins'],
      ...types('heavy-tins'),
      cases: [
        call(
          'heavyTins',
          [[600, 75, 1000, 300], 250],
          [600, 1000, 300],
          'heavyTins should give back every weight over the limit it was given, and keep them in the order they came.'
        ),
        call(
          'heavyTins',
          [[50, 75, 100], 60],
          [75, 100],
          'The limit is lower this time. Look at where heavyTins gets the limit it compares with.'
        ),
        call(
          'heavyTins',
          [[400, 401], 400],
          [401],
          'One of these tins is right on the limit. Read again what the task says about that tin.'
        ),
        call(
          'heavyTins',
          [[50, 125], 300],
          [],
          'No tin in this parcel is over the limit, so the list that comes back has nothing in it.'
        )
      ]
    })
  },

  'split-code'(t) {
    const hint =
      'splitCode should give back what stands before the dash and what stands after it, in that order.'
    return judge(t, {
      file: FILE,
      task: 3,
      results: ['splitCode'],
      ...types('split-code'),
      messages: PAIR,
      cases: [
        call(
          'splitCode',
          ['FS-50'],
          ['FS', 50],
          `${hint} Quotes around the grams in the output mean they are still text.`
        ),
        call(
          'splitCode',
          ['LAP-1000'],
          ['LAP', 1000],
          `${hint} This blend code and this weight are longer than those of HA-250.`
        ),
        call('splitCode', ['G-75'], ['G', 75], `${hint} This blend code is a single letter.`)
      ]
    })
  },

  'order-lines'(t) {
    return judge(t, {
      file: FILE,
      task: 4,
      results: ['orderLines'],
      ...types('order-lines'),
      messages: {
        misuse:
          "Check's own code sends orderLines a line it should not take, or uses its answer the wrong way, and the compiler lets it through. The output says which. Each line is a pair, and a pair has a type for each place."
      },
      cases: [
        call(
          'orderLines',
          [
            [
              ['Smoky Lapsang', 4],
              ['Frost Sencha', 12]
            ]
          ],
          ['Smoky Lapsang x4', 'Frost Sencha x12'],
          'orderLines should give one label per line, in the same order: the blend, a space, and an x right in front of the number of tins.'
        ),
        call(
          'orderLines',
          [
            [
              ['Hearth Assam', 0],
              ['Morning Keemun', 1],
              ['Smoky Lapsang', 0]
            ]
          ],
          ['Morning Keemun x1'],
          'Some blends here have 0 tins. Read again what the task says about those lines.'
        ),
        call(
          'orderLines',
          [[]],
          [],
          'An order with no lines has no labels, so the list that comes back has nothing in it.'
        )
      ]
    })
  },

  'lightest-heaviest'(t) {
    return judge(t, {
      file: FILE,
      task: 5,
      results: ['weightRange'],
      ...types('lightest-heaviest'),
      messages: PAIR,
      cases: [
        call(
          'weightRange',
          [[250, 150, 600, 325]],
          [150, 600],
          'weightRange should give the lightest weight first and the heaviest second. Neither has to be at an end of the list. A 0 in the output, when no tin weighs 0, comes from the value you start comparing with.'
        ),
        call(
          'weightRange',
          [[1000, 80, 250]],
          [80, 1000],
          'These weights have different numbers of digits. If the pair is wrong only here, they were compared as text. Look at how you put them in order.'
        ),
        call(
          'weightRange',
          [[25000, 18000, 40000]],
          [18000, 40000],
          'These are whole sacks, and every one of them is heavy. A weight in the output that is not in the list comes from the value you start comparing with.'
        ),
        call(
          'weightRange',
          [[300]],
          [300, 300],
          'With a single tin in the list, that tin is the lightest and the heaviest.'
        ),
        call(
          'weightRange',
          [[]],
          [0, 0],
          'An empty list has no lightest and no heaviest tin, and the task says what to give instead. A null in the output means there was no weight to give back. Deal with this list first.'
        )
      ]
    })
  }
}
