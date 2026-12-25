import { call, judge } from '../../grading.mjs'

const FILE = 'src/orders.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

export const checks = {
  'line-grams'(t) {
    const hint =
      'lineGrams should give what all the tins of the line weigh together. Look at how it uses the two properties of the line.'
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['lineGrams'],
      ...types('line-grams'),
      messages: {
        uses: "Check's own code gives lineGrams an order line, and the compiler refuses it. The output shows the line. The parameter has to be one object with the two properties the task names, spelt the same way, and the result a number."
      },
      cases: [
        call('lineGrams', [{ tins: 4, gramsPerTin: 250 }], 1000, hint),
        call('lineGrams', [{ tins: 1, gramsPerTin: 75 }], 75, hint),
        call(
          'lineGrams',
          [{ tins: 0, gramsPerTin: 500 }],
          0,
          'A line with no tins in it weighs nothing.'
        )
      ]
    })
  },

  'slip-text'(t) {
    return judge(t, {
      file: FILE,
      task: 2,
      results: ['slipText'],
      ...types('slip-text'),
      messages: {
        uses: 'Check asks for the slip of an order with a gift note and of one that leaves it out, and the compiler refuses one of them. The output shows which. The property names have to be the ones in the task, and an object may only leave a property out when its type says so.'
      },
      cases: [
        call(
          'slipText',
          [{ id: 'OK-1077', giftNote: 'With love from Wren' }],
          'Order OK-1077, note: With love from Wren',
          'With a gift note, the slip has the order id, a comma, the word note, a colon and the note. Compare it with the example in the task, spaces included.'
        ),
        call(
          'slipText',
          [{ id: 'OK-1078' }],
          'Order OK-1078',
          'This order has no gift note, so nothing about a note belongs on its slip. If you see undefined, the missing note was printed all the same.'
        ),
        call(
          'slipText',
          [{ id: 'OK-1079', giftNote: '' }],
          'Order OK-1079',
          'Somebody opened the gift note and typed nothing, so this note is an empty text. Read again what the task says about that.'
        )
      ]
    })
  },

  'move-order'(t) {
    const hint = 'addTins should give back the whole order: its own id, and its tins with the extra ones added.'
    return judge(t, {
      file: FILE,
      task: 3,
      results: ['addTins'],
      ...types('move-order'),
      runner: 'grader/run.mjs',
      messages: {
        uses: "Check's own code adds tins to an order and reads the new one, and the compiler refuses it. The output shows the line. Compare the names and types in your parameters and your result type with the example in the task.",
        misuse:
          "Check's own code uses addTins or the order it gives back the wrong way, and the compiler lets it through. The output says which use. If it is a new id, the type of the result does not say yet that the id stays as it is. The parameter's type does not count for that."
      },
      cases: [
        call('addTins', [{ id: 'OK-1077', tins: 5 }, 4], { id: 'OK-1077', tins: 9 }, hint),
        call('addTins', [{ id: 'OK-1078', tins: 1 }, 1], { id: 'OK-1078', tins: 2 }, hint),
        {
          name: 'The order that came in stays as it was',
          call: 'addTins',
          run: 'original',
          expected: { id: 'OK-1077', tins: 5 },
          setup: "const order = { id: 'OK-1077', tins: 5 }, then addTins(order, 4), then a look at order",
          hint: 'The order that went in was changed. Two names can point at the same object, so a change through one shows through the other. Give back an object of its own.'
        },
        {
          name: 'The order that comes back is a new object',
          call: 'addTins',
          run: 'isNew',
          expected: true,
          setup: 'addTins(order, 0) !== order',
          hint: 'addTins gave back the same object it was given, so a later change to one would change the other. Give back an object of its own.'
        }
      ]
    })
  },

  'parcel-for'(t) {
    return judge(t, {
      file: FILE,
      task: 4,
      after: [1],
      results: ['parcelFor'],
      ...types('parcel-for'),
      messages: {
        uses: "Check's own code makes a parcel and reads its three properties, and the compiler refuses it. The output shows the line. Compare the names and types in your parameters and your result type with the task."
      },
      cases: [
        call(
          'parcelFor',
          [
            'OK-1077',
            [
              { tins: 2, gramsPerTin: 250 },
              { tins: 4, gramsPerTin: 75 }
            ]
          ],
          { orderId: 'OK-1077', grams: 800, heavy: false },
          'The grams of a parcel are the grams of all its lines together, and a parcel this light is not heavy.'
        ),
        call(
          'parcelFor',
          [
            'OK-1078',
            [
              { tins: 3, gramsPerTin: 500 },
              { tins: 4, gramsPerTin: 250 }
            ]
          ],
          { orderId: 'OK-1078', grams: 2500, heavy: true },
          'No single line of this parcel is over the limit, but together they are. Look at what decides whether a parcel is heavy.'
        ),
        call(
          'parcelFor',
          ['OK-1079', [{ tins: 4, gramsPerTin: 500 }]],
          { orderId: 'OK-1079', grams: 2000, heavy: false },
          'This parcel is right on the limit. Read again when the task calls a parcel heavy.'
        ),
        call(
          'parcelFor',
          ['OK-1080', []],
          { orderId: 'OK-1080', grams: 0, heavy: false },
          'This order has no lines, so its parcel weighs nothing and is not heavy. It still needs all three properties.'
        )
      ]
    })
  }
}
