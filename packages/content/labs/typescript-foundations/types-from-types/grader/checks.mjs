import { call, judge } from '../../grading.mjs'

const FILE = 'src/catalogue.ts'
const RUNNER = 'grader/run.mjs'
// Tin with a property and a size more, written in place of the shared Tin.
const GROWN =
  'export type Tin = { id: string; blend: string; size: 50 | 125 | 250 | 500; pence: number; stock: number; origin: string }'

const keemun = { id: 'T-1', blend: 'Morning Keemun', size: 250, pence: 990, stock: 3 }
const nilgiri = { id: 'T-2', blend: 'Nilgiri Frost', size: 50, pence: 450, stock: 0 }
const yunnan = { id: 'T-3', blend: 'Golden Yunnan', size: 250, pence: 1080, stock: 11 }
const darjeeling = { id: 'T-4', blend: 'First Darjeeling', size: 125, pence: 870, stock: 5 }

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})
const follow = (task, name, message, misuse = false) => ({
  type: 'Tin',
  with: GROWN,
  uses: `grader/types/${task}.follow.uses.ts`,
  ...(misuse ? { misuse: `grader/types/${task}.follow.misuse.ts` } : {}),
  name,
  message
})

export const checks = {
  'tin-field'(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['cell'],
      ...types('tin-field'),
      follow: follow(
        'tin-field',
        'TinField follows Tin',
        'Check gave its own Tin one more property, and TinField does not know its name. A list of names written by hand stays as it was. Make TinField from Tin itself.'
      ),
      cases: [
        call('cell', [keemun, 'blend'], 'Morning Keemun', 'cell should give back the property it is asked for.'),
        call(
          'cell',
          [yunnan, 'pence'],
          '1080',
          'cell should give back the property it is asked for, and always as text, also when the tin holds a number.'
        ),
        call(
          'cell',
          [nilgiri, 'stock'],
          '0',
          'This tin is out of stock, and its cell should say so with the number, as text. Look at what your code does with a 0.'
        )
      ]
    })
  },

  'tins-of-size'(t) {
    return judge(t, {
      file: FILE,
      task: 2,
      results: ['tinsOfSize'],
      ...types('tins-of-size'),
      follow: follow(
        'tins-of-size',
        'Size follows Tin',
        'Check gave its own Tin one more size, and the new size is refused here. Sizes written by hand stay as they were. Read Size from the size property of Tin, and use it for the parameter.'
      ),
      cases: [
        call(
          'tinsOfSize',
          [[keemun, darjeeling, yunnan], 250],
          [keemun, yunnan],
          'tinsOfSize should give back every tin of that size, whole, in the order of the list.'
        ),
        call(
          'tinsOfSize',
          [[nilgiri, darjeeling], 50],
          [],
          'A tin of the right size with nothing in stock should be left out.'
        ),
        call(
          'tinsOfSize',
          [[keemun, yunnan], 125],
          [],
          'When no tin has that size, tinsOfSize should give back an empty list.'
        )
      ]
    })
  },

  'update-tin'(t) {
    return judge(t, {
      file: FILE,
      task: 3,
      runner: RUNNER,
      results: ['updateTin'],
      ...types('update-tin'),
      messages: {
        uses: 'Check passes updateTin one change, several and none, and the compiler refuses one of them. The output shows which. Every property of a tin may be changed, none of them is required, and what comes back is a whole Tin.'
      },
      follow: follow(
        'update-tin',
        'The changes follow Tin',
        'Check gave its own Tin one more property and one more size, and updateTin refuses a change to them. A copy of the properties stays as it was. Make the type of the changes from Tin itself.'
      ),
      cases: [
        call(
          'updateTin',
          [keemun, { pence: 1050 }],
          { ...keemun, pence: 1050 },
          'updateTin should give back a whole tin: the change made, and every other property as it was.'
        ),
        call(
          'updateTin',
          [darjeeling, { blend: 'Second Darjeeling', size: 50, stock: 0 }],
          { ...darjeeling, blend: 'Second Darjeeling', size: 50, stock: 0 },
          'updateTin should make every change it is given. Look at the stock: a tin that sells out changes to 0, and that is a change like any other.'
        ),
        call(
          'updateTin',
          [yunnan, {}],
          yunnan,
          'With no changes, updateTin should give back a tin just like the one it was given.'
        ),
        {
          name: 'updateTin leaves the tin it was given alone',
          call: 'updateTin',
          run: 'keepsTin',
          setup: 'updateTin(tin, { stock: 1, pence: 500 }), then a look at tin',
          expected: { ...keemun, stock: 8 },
          hint: 'updateTin changed the tin it was given. The changes belong on a new object.'
        }
      ]
    })
  },

  'new-tin'(t) {
    return judge(t, {
      file: FILE,
      task: 4,
      runner: RUNNER,
      results: ['addTin', 'shelfLabel'],
      ...types('new-tin'),
      follow: follow(
        'new-tin',
        'NewTin and ShelfLabel follow Tin',
        'Check gave its own Tin one more property and one more size. A NewTin should then have both, because it is everything but the id, and a ShelfLabel only the size. The output shows which one did not follow. Make each from Tin, and ask for each: does it name what it keeps, or what it leaves out?',
        true
      ),
      cases: [
        call(
          'addTin',
          [[keemun, nilgiri], { blend: 'Golden Yunnan', size: 250, pence: 1080, stock: 11 }],
          [keemun, nilgiri, yunnan],
          'addTin should give back every tin of the list and then the new one, whole. Compare the id with its place in the new list.'
        ),
        call(
          'addTin',
          [[], { blend: 'Morning Keemun', size: 250, pence: 990, stock: 3 }],
          [keemun],
          'On an empty shelf, the new tin is the first one in the list, and its id should say so.'
        ),
        {
          name: 'addTin leaves the list it was given alone',
          call: 'addTin',
          run: 'keepsList',
          setup: 'addTin(tins, newTin), then a look at tins',
          expected: [{ ...keemun, stock: 8 }],
          hint: 'addTin changed the list it was given. Build a new list and give that back.'
        },
        call(
          'shelfLabel',
          [{ blend: 'Nilgiri Frost', size: 50 }],
          'Nilgiri Frost, 50 g',
          'shelfLabel should give the blend, a comma, a space and the size followed by a space and g.'
        )
      ]
    })
  },

  'stock-by-size'(t) {
    return judge(t, {
      file: FILE,
      task: 5,
      after: [2],
      results: ['stockBySize'],
      ...types('stock-by-size'),
      messages: {
        uses: 'Check reads the stock of every size from what stockBySize gives back, and the compiler refuses one of them. Its result type should promise a number for each size a tin can have.',
        misuse:
          'Check uses stockBySize the wrong way, and the compiler lets it through. The output shows how. Its result type should have the sizes of a tin as its only keys, each with a number.'
      },
      follow: follow(
        'stock-by-size',
        'The result follows Size',
        'Check gave its own Tin one more size, and the result type of stockBySize has no stock for it. Sizes written by hand stay as they were. Make the keys of the result from Size.'
      ),
      cases: [
        call(
          'stockBySize',
          [[darjeeling, nilgiri, keemun]],
          { 50: 0, 125: 5, 250: 3 },
          'Each size should have the stock of its own tins, and only that.'
        ),
        call(
          'stockBySize',
          [[keemun, yunnan]],
          { 50: 0, 125: 0, 250: 14 },
          'Two tins here have the same size, so their stock goes together. The sizes with no tins should still be there, at 0.'
        ),
        call(
          'stockBySize',
          [[]],
          { 50: 0, 125: 0, 250: 0 },
          'With no tins at all, every size should still be there, at 0.'
        )
      ]
    })
  }
}
