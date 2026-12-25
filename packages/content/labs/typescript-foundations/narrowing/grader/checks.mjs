import { call, judge } from '../../grading.mjs'

const FILE = 'src/packing.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

export const checks = {
  'tidy-ref'(t) {
    const old = 'An old ref is a number. It gets OK- in front, and zeros until it has four digits.'
    const recent =
      'A new ref is text. It loses the spaces around it and gets capitals, and nothing else about it changes.'
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['tidyRef'],
      nonNull: true,
      ...types('tidy-ref'),
      messages: {
        uses: 'Check calls tidyRef with an old ref, which is a number, and with a new one, which is text, and the compiler refuses one of them. The output shows which. The parameter should allow both kinds.'
      },
      cases: [
        call('tidyRef', [51], 'OK-0051', old),
        call('tidyRef', [4410], 'OK-4410', old),
        call('tidyRef', ['  ok-2210 '], 'OK-2210', recent),
        call('tidyRef', ['Ok-77'], 'OK-77', recent)
      ]
    })
  },

  'count-line'(t) {
    const tins = 'A line of tins says itself how many tins there are.'
    return judge(t, {
      file: FILE,
      task: 2,
      results: ['countLine'],
      nonNull: true,
      ...types('count-line'),
      messages: {
        uses: 'Check calls countLine with a line of tins and with sampler boxes, and the compiler refuses one of them. The output shows which. The parameter should allow both shapes from the top of the file.',
        misuse:
          'Check calls countLine with something that is neither a whole TinLine nor a whole Sampler, or uses the count as text, and the compiler lets it through. The output shows which. Use the two shapes from the top of the file as they are.'
      },
      cases: [
        call('countLine', [{ blend: 'Frost Sencha', tins: 5 }], 5, tins),
        call('countLine', [{ blend: 'Frost Sencha', tins: 0 }], 0, tins),
        call(
          'countLine',
          [{ samples: ['Ember Oolong', 'Hearth Assam'], boxes: 4 }],
          8,
          'Every sampler box holds one tin of each sample, so both the samples and the boxes count.'
        ),
        call(
          'countLine',
          [{ samples: [], boxes: 3 }],
          0,
          'These sampler boxes have no samples in them, so there is nothing to pack.'
        )
      ]
    })
  },

  'shelf-text'(t) {
    const low = 'Look at the row of the table for a shelf that is running low, and at both its ends.'
    return judge(t, {
      file: FILE,
      task: 3,
      results: ['shelfText'],
      nonNull: true,
      ...types('shelf-text'),
      messages: {
        uses: 'Check calls shelfText with a count and with null, and the compiler refuses one of them. The output shows which. The second parameter should allow a number and also null.'
      },
      cases: [
        call(
          'shelfText',
          ['Smoky Lapsang', null],
          'Smoky Lapsang: not counted',
          'Nobody has counted this shelf yet, so its label should not say anything about how many tins there are.'
        ),
        call(
          'shelfText',
          ['Smoky Lapsang', 0],
          'Smoky Lapsang: sold out',
          'This shelf was counted, and the count is 0. If its label says anything else, look at which values the test for null lets through.'
        ),
        call('shelfText', ['Morning Keemun', 1], 'Morning Keemun: 1 left, reorder', low),
        call('shelfText', ['Morning Keemun', 5], 'Morning Keemun: 5 left, reorder', low),
        call(
          'shelfText',
          ['Morning Keemun', 6],
          'Morning Keemun: 6 left',
          'This shelf holds just enough. Compare it with the last row of the table.'
        )
      ]
    })
  },

  'delivery-text'(t) {
    const line = (what) =>
      `Look at the row of the table for ${what}. The tidy ref, a colon and a space go in front of it.`
    return judge(t, {
      file: FILE,
      task: 4,
      after: [1],
      results: ['deliveryText'],
      nonNull: true,
      ...types('delivery-text'),
      messages: {
        uses: 'Check calls deliveryText with refs of both kinds and with every kind of delivery, and the compiler refuses one of them. The output shows which. The parameters should allow all of these, and the function should give back text for each.'
      },
      grow: {
        type: 'Delivery',
        member: "{ kind: 'courier'; slot: string }",
        name: 'A new kind of delivery is refused until it is handled',
        message:
          'Check added a fourth kind to Delivery, and the compiler still accepts deliveryText, so nobody would hear that the new kind has no text yet. Something in the function takes in every kind that is left over: a default, a last return, or a text that was there from the start. Handle each kind by its name instead.'
      },
      cases: [
        call(
          'deliveryText',
          [51, { kind: 'post', address: '12 Weir Road, Lowmarsh' }],
          'OK-0051: post to 12 Weir Road, Lowmarsh',
          line('a parcel that goes by post')
        ),
        call(
          'deliveryText',
          ['OK-2210', { kind: 'locker', locker: 'L-04' }],
          'OK-2210: locker L-04',
          line('a parcel that goes to a locker')
        ),
        call(
          'deliveryText',
          [' ok-2211 ', { kind: 'collect' }],
          'OK-2211: collect at the shop',
          line('a parcel somebody collects')
        )
      ]
    })
  }
}
