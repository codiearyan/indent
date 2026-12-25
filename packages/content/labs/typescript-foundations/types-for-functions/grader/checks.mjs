import { call, judge } from '../../grading.mjs'

const FILE = 'src/pricing.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

export const checks = {
  'tin-price'(t) {
    const hint =
      'tinPrice should give the price of the whole tin in whole pence. The price you are given is for 100 g, not for 1 g. undefined means the function does not return the price.'
    const pennies =
      'This tin does not come to a whole number of pence, so the answer has to be rounded to the nearest one.'
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['tinPrice'],
      ...types('tin-price'),
      cases: [
        call('tinPrice', [250, 640], 1600, hint),
        call('tinPrice', [100, 720], 720, hint),
        call('tinPrice', [75, 1290], 968, pennies),
        call('tinPrice', [125, 913], 1141, pennies)
      ]
    })
  },

  'tin-label'(t) {
    return judge(t, {
      file: FILE,
      task: 2,
      results: ['tinLabel'],
      ...types('tin-label'),
      messages: {
        uses: 'Check calls tinLabel with a blend and grams, and with a blend alone, and the compiler refuses one of them. The output shows which. A value may only be left out of a call when the function says so.'
      },
      cases: [
        call(
          'tinLabel',
          ['Smoky Lapsang', 50],
          'Smoky Lapsang, 50 g',
          'tinLabel should give the blend, a comma, a space and the grams followed by a space and g.'
        ),
        call(
          'tinLabel',
          ['Frost Sencha'],
          'Frost Sencha, 100 g',
          'Called without the grams, tinLabel should label a tin of the usual size. If you see undefined, nothing takes the place of the missing grams.'
        )
      ]
    })
  },

  'shipping-cost'(t) {
    const hint = (what) =>
      `Look at how shippingFor treats ${what}, and compare it with the table in the task.`
    return judge(t, {
      file: FILE,
      task: 3,
      results: ['shippingFor'],
      ...types('shipping-cost'),
      cases: [
        call('shippingFor', [120, false], 295, hint('a small parcel')),
        call('shippingFor', [500, false], 295, hint('a parcel right on the first edge')),
        call('shippingFor', [501, false], 450, hint('a parcel just over the first edge')),
        call('shippingFor', [2000, true], 800, hint('an express parcel right on the second edge')),
        call('shippingFor', [2001, false], 900, hint('a parcel just over the second edge')),
        call('shippingFor', [2600, true], 1250, hint('a heavy express parcel'))
      ]
    })
  },

  'order-total'(t) {
    return judge(t, {
      file: FILE,
      task: 4,
      after: [1, 3],
      results: ['orderTotal'],
      ...types('order-total'),
      messages: {
        uses: 'Check totals an order with a voucher and one without, and the compiler refuses one of them. The output shows which. A value may only be left out of a call when the function says so.'
      },
      cases: [
        call(
          'orderTotal',
          [250, 640, true],
          2245,
          'Without a voucher, the total is the price of the tea plus its shipping. NaN means the missing voucher was used as if it were a number.'
        ),
        call(
          'orderTotal',
          [600, 500, false, 250],
          3200,
          'With a voucher, the total is the tea plus the shipping, less the voucher.'
        ),
        call(
          'orderTotal',
          [50, 720, false, 2000],
          0,
          'This voucher is worth more than the order. The shop does not pay the customer, so the total should stop at 0.'
        )
      ]
    })
  }
}
