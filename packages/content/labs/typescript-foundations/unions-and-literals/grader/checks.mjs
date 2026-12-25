import { call, judge } from '../../grading.mjs'

const FILE = 'src/delivery.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

export const checks = {
  'ref-line'(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['refLine'],
      ...types('ref-line'),
      messages: {
        uses: 'Check passes refLine a list of old refs, a list of new ones, and a list with both, and the compiler refuses one of them. The output shows which. Every entry of the list may be of either kind, so look at what your type allows for one entry, and at where its brackets are.'
      },
      cases: [
        call(
          'refLine',
          [['OK-2210', 1043, 'OK-2211']],
          'To pack: OK-2210, 1043, OK-2211',
          'refLine should give every ref in the order of the list, with a comma and a space between them. Compare the words in front with the example.'
        ),
        call(
          'refLine',
          [[880]],
          'To pack: 880',
          'A single ref has nothing before or after it, so no comma either.'
        ),
        call(
          'refLine',
          [[]],
          'Nothing to pack',
          'On this day the list is empty. The task says what refLine gives then.'
        )
      ]
    })
  },

  'zone-fee'(t) {
    const hint = (what) => `Look at the fee for ${what}, and compare it with the task.`
    return judge(t, {
      file: FILE,
      task: 2,
      results: ['zoneFee'],
      named: [['zoneFee', 'Zone']],
      ...types('zone-fee'),
      messages: {
        uses: 'Check asks for the fee of each of the three zones, and the compiler refuses one of them. The output shows which. Compare the words in your Zone with the task, letter by letter.',
        misuse:
          'Check uses a zone the courier does not know, or grams that are not a number, and the compiler lets it through. The output says which use. Zone should allow the three words of the task and no other text.'
      },
      cases: [
        call('zoneFee', ['local', 640], 295, hint('a light parcel in the local zone')),
        call('zoneFee', ['national', 640], 450, hint('a light parcel in the national zone')),
        call('zoneFee', ['europe', 2000], 1200, hint('a parcel right on the limit')),
        call('zoneFee', ['national', 2001], 750, hint('a parcel just over the limit')),
        call('zoneFee', ['europe', 3400], 1500, hint('a heavy parcel to europe')),
        call(
          'zoneFee',
          ['local', 3400],
          295,
          'This parcel is heavy and local. Who takes it, and what does the task say about the extra then?'
        )
      ]
    })
  },

  'next-status'(t) {
    const hint = (from) => `Look at what nextStatus gives after '${from}', and compare it with the task.`
    return judge(t, {
      file: FILE,
      task: 3,
      results: ['nextStatus'],
      named: [['nextStatus', 'Status']],
      ...types('next-status'),
      messages: {
        uses: 'Check uses each of the four statuses, and uses what nextStatus gives back as one of them, and the compiler refuses it. The output shows which use. Compare the words in Status with the task, and look at the result type: any text is too wide.',
        misuse:
          'Check uses a status the shop does not have, and the compiler lets it through. Status should allow the four words of the task and no other text. The output says which use.'
      },
      cases: ['paid', 'packed', 'sent', 'on hold'].map((from, i) =>
        call('nextStatus', [from], ['packed', 'sent', 'sent', 'paid'][i], hint(from))
      )
    })
  },

  'delivery-type'(t) {
    return judge(t, {
      file: FILE,
      task: 4,
      results: ['deliveryFor'],
      ...types('delivery-type'),
      messages: {
        uses: 'Check makes a delivery of each kind and reads the kind of what deliveryFor gives back, and the compiler refuses one of them. The output shows which. Compare each of your three shapes with the task: its kind, and the one property it needs.',
        misuse:
          'Check makes a delivery that no shape in the task allows, and the compiler lets it through. The output says which. Each kind has its own shape, with its own exact word and only the property that kind needs.'
      },
      cases: [
        call(
          'deliveryFor',
          ['12 Weir Road, Lowmarsh', ''],
          { kind: 'post', address: '12 Weir Road, Lowmarsh' },
          'Only the address is filled in here, so this parcel goes by post.'
        ),
        call(
          'deliveryFor',
          ['', 'L-04'],
          { kind: 'locker', locker: 'L-04' },
          'Only the locker is filled in here, so this parcel goes to that locker.'
        ),
        call(
          'deliveryFor',
          ['9 Tan Yard, Bramwell', 'L-23'],
          { kind: 'locker', locker: 'L-23' },
          'Both boxes are filled in here. The task says which one goes first.'
        ),
        call(
          'deliveryFor',
          ['', ''],
          { kind: 'collect' },
          'Nobody filled in a box here. The task says what that means, and that such a delivery has a kind and nothing else.'
        )
      ]
    })
  }
}
