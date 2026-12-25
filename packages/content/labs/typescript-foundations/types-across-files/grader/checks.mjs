import { call, judge } from '../../grading.mjs'
import { judgeWithImports } from './imports.mjs'

const FLAGS = ['--strict', '--verbatimModuleSyntax']
// Check's own files beside the learner's, so no task waits on another one.
const SHARED = { 'src/order.ts': 'grader/order.ts', 'src/shipping.ts': 'grader/shipping.ts' }
const ORDER = { name: 'Order', from: './order.ts', type: true }

const yunnan = { id: 'OK-3101', blend: 'Golden Yunnan', tins: 2, grams: 500, express: false }
const keemun = { id: 'OK-3102', blend: 'Morning Keemun', tins: 1, grams: 50, express: true }
const sampler = { id: 'OK-3103', blend: 'Nilgiri Frost', tins: 12, grams: 3000, express: false }

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})
const follow = (task, name) => ({
  swaps: { 'src/order.ts': 'grader/order-grown.ts' },
  uses: `grader/types/${task}.follow.uses.ts`,
  misuse: `grader/types/${task}.follow.misuse.ts`,
  name: `${name} follows order.ts`,
  message: `Check added a property, giftNote, to the Order in its own order.ts, and ${name} did not notice: it takes an order of some other type. Use the Order you import, and no copy of its properties.`
})

export const checks = {
  'order-type'(t) {
    return judge(t, {
      file: 'src/order.ts',
      task: 1,
      flags: FLAGS,
      results: ['newOrder'],
      ...types('order-type'),
      messages: {
        uses: 'Check makes an order, reads each of its properties, and calls newOrder, and the compiler refuses one of those lines. The output shows which. Compare the names and the types with the table in the task.'
      },
      cases: [
        call(
          'newOrder',
          ['OK-3104', 'Smoky Lapsang', 4, 50],
          { id: 'OK-3104', blend: 'Smoky Lapsang', tins: 4, grams: 200, express: false },
          'newOrder should give back all five properties of an order. The grams are those of the whole parcel, not of one tin.'
        ),
        call(
          'newOrder',
          ['OK-3105', 'Ember Oolong', 1, 250],
          { id: 'OK-3105', blend: 'Ember Oolong', tins: 1, grams: 250, express: false },
          'newOrder should give back all five properties of an order, and a new order is not an express one.'
        )
      ]
    })
  },

  'packing-slip'(t) {
    const hint =
      'The slip of an order that is not express starts with its id. Then come a colon, the tins, an x, the blend, a comma and the grams. Compare every space with the example in the task.'
    return judgeWithImports(t, {
      file: 'src/packing.ts',
      task: 2,
      flags: FLAGS,
      swaps: SHARED,
      needs: [ORDER],
      results: ['packingSlip'],
      ...types('packing-slip'),
      follow: follow('packing-slip', 'packingSlip'),
      cases: [
        call('packingSlip', [yunnan], 'OK-3101: 2 x Golden Yunnan, 500 g', hint),
        call('packingSlip', [sampler], 'OK-3103: 12 x Nilgiri Frost, 3000 g', hint),
        call(
          'packingSlip',
          [keemun],
          'EXPRESS OK-3102: 1 x Morning Keemun, 50 g',
          'An express order has one word and a space in front of the same slip, in capitals.'
        )
      ]
    })
  },

  'shipping-for'(t) {
    const hint = (what) =>
      `Look at how shippingFor charges ${what}, and compare it with the rule in the task.`
    return judgeWithImports(t, {
      file: 'src/shipping.ts',
      task: 3,
      flags: FLAGS,
      swaps: { 'src/order.ts': SHARED['src/order.ts'] },
      needs: [ORDER],
      results: ['shippingFor'],
      ...types('shipping-for'),
      follow: follow('shipping-for', 'shippingFor'),
      cases: [
        call('shippingFor', [yunnan], 295, hint('a parcel of less than 1000 g')),
        call('shippingFor', [{ ...yunnan, grams: 1000 }], 295, hint('a parcel of exactly 1000 g')),
        call('shippingFor', [{ ...yunnan, grams: 2001 }], 885, hint('a parcel just over a full 1000 g')),
        call('shippingFor', [sampler], 885, hint('a parcel of a few full 1000 g')),
        call('shippingFor', [{ ...keemun, grams: 1250 }], 1180, hint('an express parcel'))
      ]
    })
  },

  'courier-bill'(t) {
    return judgeWithImports(t, {
      file: 'src/packing.ts',
      task: 4,
      flags: FLAGS,
      swaps: SHARED,
      needs: [
        { ...ORDER, given: "import type { Order } from './order.ts'" },
        { name: 'shippingFor', from: './shipping.ts', type: false }
      ],
      results: ['courierBill'],
      ...types('courier-bill'),
      cases: [
        call(
          'courierBill',
          [[yunnan, keemun]],
          ['OK-3101: 500', 'OK-3102: 57', 'Total: 557'],
          'Check ran this beside a shipping.ts of its own, with the prices of another courier. Each line should have what shippingFor gives for that order, and the last line their total.'
        ),
        call(
          'courierBill',
          [[sampler]],
          ['OK-3103: 3000', 'Total: 3000'],
          'A bill for one order has the line of that order and the line with the total.'
        ),
        call(
          'courierBill',
          [[]],
          ['Total: 0'],
          'On a day without orders, the bill should be the line with the total and nothing else.'
        )
      ]
    })
  }
}
