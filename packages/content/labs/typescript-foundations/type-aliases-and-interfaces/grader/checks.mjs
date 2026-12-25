import { call, judge } from '../../grading.mjs'

const FILE = 'src/orders.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

export const checks = {
  'order-line'(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['lineLabel'],
      named: [['lineLabel', 'Line']],
      ...types('order-line'),
      messages: {
        uses: 'Check makes a Line and labels it, and the compiler refuses it. Compare the properties of your Line with the ones in the call under the function: their names have to match letter by letter. lineLabel has to give back text.'
      },
      cases: [
        call(
          'lineLabel',
          [{ blend: 'Frost Sencha', tins: 4, gramsPerTin: 50 }],
          '4 x Frost Sencha, 200 g',
          'The label starts with the tins, then x and the blend, and it ends with the grams of all the tins together, not of one tin.'
        ),
        call(
          'lineLabel',
          [{ blend: 'Smoky Lapsang', tins: 1, gramsPerTin: 250 }],
          '1 x Smoky Lapsang, 250 g',
          'A line with one tin is written the same way as any other line.'
        )
      ]
    })
  },

  'customer-contact'(t) {
    return judge(t, {
      file: FILE,
      task: 2,
      declared: { Customer: 'interface' },
      results: ['contactLine'],
      named: [['contactLine', 'Customer']],
      ...types('customer-contact'),
      messages: {
        uses: 'Check makes a customer with a phone number and one without, and the compiler refuses one of them. The output shows which. A property may only be left out when the interface says so, and contactLine has to give back text.'
      },
      cases: [
        call(
          'contactLine',
          [{ name: 'Juniper Vale', email: 'juniper@example.com', phone: '01632 960771' }],
          'Ring Juniper Vale on 01632 960771',
          'This customer gave a phone number, so Bryn rings. Compare your words with the example in the task.'
        ),
        call(
          'contactLine',
          [{ name: 'Fen Okafor', email: 'fen@example.com' }],
          'Email Fen Okafor at fen@example.com',
          'This customer gave no phone number, so Bryn needs the email. If you see undefined, the missing number was used anyway.'
        )
      ]
    })
  },

  'ship-to'(t) {
    const to = {
      name: 'Fen Okafor',
      street: '12 Weir Road',
      town: 'lowmarsh',
      postcode: 'OH9 1ab'
    }
    return judge(t, {
      file: FILE,
      task: 3,
      results: ['shipTo'],
      named: [
        ['Parcel', 'Address'],
        ['shipTo', 'Parcel']
      ],
      ...types('ship-to'),
      messages: {
        uses: 'Check makes an Address and a Parcel that goes to it, and the compiler refuses one of them. Compare the properties of both types with the example under the function. shipTo has to give back text.'
      },
      cases: [
        call(
          'shipTo',
          [{ id: 'OK-5120', to }],
          'OK-5120: Fen Okafor, 12 Weir Road, LOWMARSH OH9 1AB',
          'shipTo should give the id and a colon, then the name, the street, the town and the postcode. The town and the postcode are in capitals, the name and the street stay as typed. Compare the commas and spaces with the example.'
        ),
        call(
          'shipTo',
          [
            {
              id: 'OK-5121',
              to: { name: 'Juniper Vale', street: '9 Tan Yard', town: 'Bramwell', postcode: 'OH3 4QR' }
            }
          ],
          'OK-5121: Juniper Vale, 9 Tan Yard, BRAMWELL OH3 4QR',
          'This parcel goes to another customer, so every part of the line comes from the parcel it is given.'
        )
      ]
    })
  },

  'batch-tin'(t) {
    const figures = (what) =>
      `The batch number is ${what} here. On the label it always has three figures, with zeros in front only when they are needed.`
    return judge(t, {
      file: FILE,
      task: 4,
      results: ['batchLabel'],
      named: [
        ['BatchTin', 'Tin'],
        ['batchLabel', 'BatchTin']
      ],
      ...types('batch-tin'),
      messages: {
        uses: 'Check makes a plain Tin and a BatchTin and labels them, and the compiler refuses one of them. The output shows which. A plain tin has no batch, and a batch tin has everything a tin has and its batch number. batchLabel has to give back text.'
      },
      cases: [
        call(
          'batchLabel',
          [{ blend: 'Frost Sencha', grams: 50, batch: 7 }],
          'Frost Sencha, 50 g, batch 007',
          `${figures('below ten')} The blend and the grams come before it, as on any tin.`
        ),
        call(
          'batchLabel',
          [{ blend: 'Hearth Assam', grams: 250, batch: 48 }],
          'Hearth Assam, 250 g, batch 048',
          figures('above ten')
        ),
        call(
          'batchLabel',
          [{ blend: 'Morning Keemun', grams: 125, batch: 206 }],
          'Morning Keemun, 125 g, batch 206',
          figures('already three figures long')
        )
      ]
    })
  },

  'whole-order'(t) {
    const customer = { name: 'Juniper Vale', email: 'juniper@example.com' }
    return judge(t, {
      file: FILE,
      task: 5,
      after: [1, 2],
      results: ['orderSummary'],
      named: [
        ['Order', 'Customer'],
        ['Order', 'Line'],
        ['orderSummary', 'Order']
      ],
      ...types('whole-order'),
      messages: {
        uses: 'Check makes an Order from a customer and a list of lines, and the compiler refuses it. Compare the properties of Order with the call under the function: which one holds a list? orderSummary has to give back text.'
      },
      cases: [
        call(
          'orderSummary',
          [
            {
              id: 'OK-3307',
              customer,
              lines: [
                { blend: 'Frost Sencha', tins: 4, gramsPerTin: 50 },
                { blend: 'Smoky Lapsang', tins: 2, gramsPerTin: 250 },
                { blend: 'Hearth Assam', tins: 1, gramsPerTin: 125 }
              ]
            }
          ],
          'OK-3307 for Juniper Vale: 7 tins, 825 g',
          'The summary counts the tins of every line, and the grams of every tin. A line with four tins adds four tins, and the grams of all four.'
        ),
        call(
          'orderSummary',
          [
            {
              id: 'OK-3308',
              customer: { ...customer, phone: '01632 960771' },
              lines: [{ blend: 'Smoky Lapsang', tins: 1, gramsPerTin: 250 }]
            }
          ],
          'OK-3308 for Juniper Vale: 1 tin, 250 g',
          'This order holds a single tin. Look at the word after the number.'
        ),
        call(
          'orderSummary',
          [
            {
              id: 'OK-3310',
              customer,
              lines: [{ blend: 'Frost Sencha', tins: 3, gramsPerTin: 50 }]
            }
          ],
          'OK-3310 for Juniper Vale: 3 tins, 150 g',
          'This order has one line, but more than one tin. Look at what decides the word after the number.'
        ),
        call(
          'orderSummary',
          [{ id: 'OK-3309', customer, lines: [] }],
          'OK-3309 for Juniper Vale: 0 tins, 0 g',
          'This order has no lines yet. It still gets a summary: look at what your totals start from, and at the word after the number.'
        )
      ]
    })
  }
}
