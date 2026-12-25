import { call, judge } from '../../grading.mjs'

const FILE = 'src/lists.ts'

/** A case that hands `fn` to the `run` export of run.mjs, which uses it as `setup` shows. */
const used = (fn, run, setup, expected, hint) => ({
  name: `${setup} gives the right answer`,
  call: fn,
  run,
  setup,
  expected,
  hint
})

const task = (t, number, id, spec) =>
  judge(t, {
    file: FILE,
    task: number,
    runner: 'grader/run.mjs',
    uses: `grader/types/${id}.uses.ts`,
    misuse: `grader/types/${id}.misuse.ts`,
    ...spec
  })

export const checks = {
  'first-of'(t) {
    return task(t, 1, 'first-of', {
      results: ['firstOf'],
      messages: {
        compiles:
          'The compiler refuses a line of Task 1. The output shows it. If it is one of the lines that print, firstOf does not take that kind of list yet, or forgets what was in it.',
        uses: 'Check takes the first of a list of text, of numbers and of orders, and uses each as what it is. The compiler refuses that for the ones in the output. What comes out should have the type of what went in, for any list.',
        misuse:
          'Check uses the first of a list as something it is not, and the compiler lets it through. The output shows what. Look at the result type: it should say exactly what can come out, an empty list included.'
      },
      cases: [
        call(
          'firstOf',
          [['Morning Keemun', 'Smoky Lapsang']],
          'Morning Keemun',
          'firstOf should give back the item at the front of the list.'
        ),
        call(
          'firstOf',
          [[0, 500]],
          0,
          'firstOf should give back the item at the front, whatever it is. Zero is an item like any other.'
        ),
        used(
          'firstOf',
          'firstOfNone',
          'firstOf([])',
          'undefined',
          'An empty list has no first item. Look at what the task says comes back then.'
        ),
        used(
          'firstOf',
          'firstOfTwice',
          "const blends = ['Morning Keemun', 'Smoky Lapsang']; firstOf(blends); blends",
          ['Morning Keemun', 'Smoky Lapsang'],
          'The list is not the same after firstOf looked at it. Bryn only wants to see the first item, not take it off the list.'
        )
      ]
    })
  },

  'by-id'(t) {
    return task(t, 2, 'by-id', {
      results: ['byId'],
      messages: {
        compiles:
          'The compiler refuses a line of Task 2. The output shows it. If it says id does not exist, nothing has told it yet that everything in the list has one. If it is a line that prints, what byId gives back has lost a property on the way.',
        uses: 'Check finds an order and a customer and reads a property only that kind of thing has. The compiler refuses that for the ones in the output. What comes out should be the whole thing that went in, not only the part byId needs.',
        misuse:
          'Check uses byId in a way that cannot work, and the compiler lets it through. The output shows how. Look at what you say about the things in the list, about the id, and about what comes back when nothing is found.'
      },
      cases: [
        call(
          'byId',
          [
            [
              { id: 'OK-3001', tins: 1 },
              { id: 'OK-3002', tins: 6 },
              { id: 'OK-3003', tins: 2 }
            ],
            'OK-3002'
          ],
          { id: 'OK-3002', tins: 6 },
          'byId should give back the thing whose id is the one it was asked for, whole.'
        ),
        call(
          'byId',
          [
            [
              { id: 'C-12', name: 'Ottoline Marsh' },
              { id: 'C-1', name: 'Tobias Fenn' }
            ],
            'C-1'
          ],
          { id: 'C-1', name: 'Tobias Fenn' },
          'One id can be the start of another. Only the same id counts.'
        ),
        used(
          'byId',
          'byIdNone',
          "byId([{ id: 'OK-3001', tins: 1 }], 'OK-9999')",
          'undefined',
          'Nothing in the list has this id. Look at what the task says comes back then.'
        )
      ]
    })
  },

  'result-of'(t) {
    const bad = 'a bad result with a reason'
    const refused = (run, text, hint) => used('parseTins', run, `parseTins(${text})`, bad, hint)
    return task(t, 3, 'result-of', {
      results: ['parseTins'],
      messages: {
        compiles:
          'The compiler refuses a line of Task 3. The output shows it. Compare the object on that line with the two shapes of Result: each has its own properties, and ok says which of the two it is.',
        uses: 'Check asks a result whether it is ok, reads what should be there, and makes results that hold other types. The compiler refuses the ones in the output. Look at the two shapes of Result, and at what fills its blank in parseTins.',
        misuse:
          'Check makes or reads a result that should not exist, and the compiler lets it through. The output shows which. The two shapes are apart: one has a value, the other a reason, and ok can only be true in the first and false in the second.'
      },
      cases: [
        call(
          'parseTins',
          ['12'],
          { ok: true, value: 12 },
          'This text is a whole number of tins, so the result is good, and its value is a number.'
        ),
        call(
          'parseTins',
          ['1'],
          { ok: true, value: 1 },
          'One tin is an order too.'
        ),
        refused(
          'words',
          "'6 tins'",
          'This text starts with a number, but it is not one. The result should be bad, with a reason.'
        ),
        refused(
          'zero',
          "'0'",
          'Nobody can order this many tins. The result should be bad, with a reason.'
        ),
        refused(
          'half',
          "'2.5'",
          'This is a number, but not a whole one. The result should be bad, with a reason.'
        ),
        refused(
          'empty',
          "''",
          'An empty text says nothing about tins. The result should be bad, with a reason.'
        ),
        refused(
          'below',
          "'-2'",
          'Nobody can order this many tins. The result should be bad, with a reason.'
        )
      ]
    })
  },

  highest(t) {
    return task(t, 4, 'highest', {
      results: ['highest'],
      messages: {
        uses: 'Check scores a list of orders and a list of text, and uses what comes back as what it is. The compiler refuses the ones in the output. What is in the list is also what score gets, and what comes out.',
        misuse:
          'Check uses highest in a way that cannot work, and the compiler lets it through. The output shows how. Look at what score gets and gives back, and at everything that can come out of highest.'
      },
      cases: [
        used(
          'highest',
          'mostTins',
          "highest([{ id: 'OK-3001', tins: 2 }, { id: 'OK-3002', tins: 9 }, { id: 'OK-3003', tins: 4 }], (order) => order.tins)",
          { id: 'OK-3002', tins: 9 },
          'highest should give back the whole item with the highest score, wherever it is in the list.'
        ),
        used(
          'highest',
          'tie',
          "highest(['Oolong', 'Keemun', 'Assam', 'Sencha'], (blend) => blend.length)",
          'Oolong',
          'Three of these tie. Look at what your code does when a score is the same as the best so far.'
        ),
        used(
          'highest',
          'belowZero',
          'highest([-12, -3, -7], (degrees) => degrees)',
          -3,
          'Every score here is below zero, and one of them is still the highest. Look at what your best score starts from.'
        ),
        used(
          'highest',
          'noItems',
          'highest([], () => 1)',
          'undefined',
          'An empty list has no highest item. Look at what the task says comes back then.'
        ),
        used(
          'highest',
          'order',
          'highest(orders, (order) => order.tins); orders.map((order) => order.id)',
          ['OK-3001', 'OK-3002', 'OK-3003'],
          'The orders are in another order after highest looked at them. The task asks for the list to stay as it was.'
        )
      ]
    })
  }
}
