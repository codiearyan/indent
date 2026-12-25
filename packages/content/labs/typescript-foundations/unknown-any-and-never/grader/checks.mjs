import { call, code, judge } from '../../grading.mjs'

const FILE = 'src/cafe.ts'
const ASK_FIRST = 'Leave the value unknown, and ask what it is before you use it.'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

const stops = (fn, args, says, hint) => ({
  ...call(fn, args, undefined, hint),
  name: `${fn}(${args.map(code).join(', ')}) stops with an error`,
  throws: says
})

export const checks = {
  'tins-from'(t) {
    const other =
      'This is not a number and not text, so it is no number of tins. Some ways of turning a value into a number accept it anyway, so ask what it is first.'
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['tinsFrom'],
      nonNull: true,
      ...types('tins-from'),
      messages: {
        uses: 'Check calls tinsFrom with whatever a till might send, and the compiler refuses some of it. The output shows which. The parameter should take any value at all, and say that nothing is known about it yet.',
        real: ASK_FIRST
      },
      cases: [
        call('tinsFrom', [6], 6, 'The till sent a number, so that is the number of tins.'),
        call(
          'tinsFrom',
          ['12'],
          12,
          'The till sent a number written as text. The answer should be the number in it, as a real number.'
        ),
        call(
          'tinsFrom',
          ['a dozen'],
          0,
          'This text holds no number. If you see NaN, look at what your code does with text that cannot be turned into one.'
        ),
        call(
          'tinsFrom',
          ['2 dozen'],
          0,
          'This text starts with a number and then says something else, so it is not a number. Look at what your way of reading a number does with the rest of the text.'
        ),
        call('tinsFrom', [null], 0, other),
        call('tinsFrom', [true], 0, other),
        call('tinsFrom', [[4]], 0, other)
      ]
    })
  },

  'read-order'(t) {
    return judge(t, {
      file: FILE,
      task: 2,
      after: [1],
      results: ['readOrder'],
      nonNull: true,
      ...types('read-order'),
      messages: {
        uses: 'Check calls readOrder with whatever a till might send, and uses the answer as a CafeOrder or null. The compiler refuses some of it. The output shows which.',
        misuse:
          'Check uses what readOrder gives back without asking whether there is an order, or reads something an order does not have, and the compiler lets it through. The output shows which. The result type should say both things that can come back.',
        real: ASK_FIRST
      },
      cases: [
        call(
          'readOrder',
          [{ blend: 'Morning Keemun', tins: 3 }],
          { blend: 'Morning Keemun', tins: 3 },
          'This is a real order, so it should come back with its blend and its tins.'
        ),
        call(
          'readOrder',
          [{ blend: 'Morning Keemun', tins: '7' }],
          { blend: 'Morning Keemun', tins: 7 },
          'The tins of this order came as text. The order that comes back should hold a real number: tinsFrom knows how to read it.'
        ),
        call(
          'readOrder',
          [{ blend: 'Morning Keemun', tins: 0 }],
          null,
          'This order is for no tins at all, so it is not a real one.'
        ),
        call(
          'readOrder',
          [{ blend: 'Morning Keemun', tins: -2 }],
          null,
          'This order is for fewer than one tin, so it is not a real one.'
        ),
        call('readOrder', [{ blend: 7, tins: 3 }], null, 'The blend of this order is not text.'),
        call('readOrder', [{ tins: 3 }], null, 'This order does not say which blend it is for.'),
        call(
          'readOrder',
          [null],
          null,
          'The till sent null, which has no properties to read.'
        ),
        call('readOrder', [[]], null, 'The till sent an empty list, which is not an order.')
      ]
    })
  },

  'read-orders'(t) {
    const list = (entries, expected, hint) =>
      call('readOrders', [JSON.stringify(entries)], expected, hint)
    return judge(t, {
      file: FILE,
      task: 3,
      after: [1, 2],
      results: ['readOrders'],
      nonNull: true,
      ...types('read-orders'),
      messages: {
        uses: 'Check calls readOrders with text and reads the orders in the list that comes back, and the compiler refuses some of it. The output shows which. The list should hold real orders and nothing else.',
        real: ASK_FIRST
      },
      cases: [
        list(
          [
            { blend: 'Smoky Lapsang', tins: 1 },
            { blend: 'Hearth Assam', tins: '5' }
          ],
          [
            { blend: 'Smoky Lapsang', tins: 1 },
            { blend: 'Hearth Assam', tins: 5 }
          ],
          'Both entries of this list are real orders, so both should come back, in the same order.'
        ),
        list(
          [{ blend: 'Smoky Lapsang', tins: 0 }, 'tea', null, { blend: 'Hearth Assam', tins: 2 }],
          [{ blend: 'Hearth Assam', tins: 2 }],
          'Only some entries of this list are real orders. The others should be left out, and one bad entry should not spoil the good ones after it.'
        ),
        list([], [], 'This list is empty, so there are no orders in it.'),
        call(
          'readOrders',
          ['[{ "blend": "Smoky'],
          [],
          'This text was cut off on the way, so it cannot be read as JSON. There are no orders to get out of it.'
        ),
        list(
          { blend: 'Hearth Assam', tins: 2 },
          [],
          'This text can be read, but what is in it is not a list.'
        )
      ]
    })
  },

  'status-line'(t) {
    const line = (what) => `Look at the row of the table for ${what}.`
    return judge(t, {
      file: FILE,
      task: 4,
      results: ['notHandled', 'statusLine'],
      ...types('status-line'),
      messages: {
        uses: 'Check gives statusLine every status the cafe has, and gives notHandled what is left after that. The compiler refuses one of them. The output shows which.',
        misuse:
          'Check gives notHandled a real status, or statusLine a status the cafe does not have, or uses a line as a number, and the compiler lets it through. The output shows which. notHandled should take only what is left when every status has its line.'
      },
      grow: {
        type: 'CafeStatus',
        member: "'refunded'",
        name: 'A new status is refused until it has a line',
        message:
          'Check added a fourth status to CafeStatus, and the compiler still accepts statusLine, so nobody would hear that the new status has no line yet. Whatever is left when every status has its line should go to notHandled, and its parameter should take nothing else.'
      },
      cases: [
        call('statusLine', ['new'], 'Waiting for payment', line('an order that just came in')),
        call('statusLine', ['paid'], 'Ready to pack', line('an order that is paid')),
        call('statusLine', ['sent'], 'On its way', line('an order that has left')),
        stops(
          'notHandled',
          ['lost'],
          'lost',
          'notHandled should stop the code with an error, and the message of that error should name the status.'
        ),
        stops(
          'statusLine',
          ['lost'],
          'lost',
          'A till can still send a status nobody knows while the code runs. statusLine should hand it to notHandled, so the code stops there and the error names it.'
        )
      ]
    })
  }
}
