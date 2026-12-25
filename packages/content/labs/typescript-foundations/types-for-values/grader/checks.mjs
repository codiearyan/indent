import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { code, codeOnly, judge } from '../../grading.mjs'

const FILE = 'src/order-form.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

/** One plain message while nothing is written yet, in place of one per thing Check looks for. */
const written = async (t, task, names) => {
  const source = codeOnly(await readFile(join(t.workspace, FILE), 'utf8'))
  if (names.some((name) => new RegExp(`\\b(?:const|let|var)\\s+${name}\\b`).test(source))) return null
  return [
    {
      name: `${names[0]} is written`,
      passed: false,
      message: `There is no ${names.join(', no ')} yet. Write the code under // Task ${task}, with export in front of the name, then press Check again.`
    }
  ]
}

// A learner who reuses a name from an earlier task sees no error in npm run types, only here.
const compiles = (n) => ({
  compiles: `The compiler refuses a line of Task ${n}. Read the reason under the line in the output. If npm run types finds nothing wrong with it, the line uses a name from another task: Check reads every task by itself, so make that value again under // Task ${n}.`
})

/** Reads `name` with values of Check's own in the shared lines. */
const reads = (name, given, expected, hint) => {
  const setup = Object.entries(given)
    .map(([key, value]) => `${key} = ${code(value)}`)
    .join(', ')
  return { name: `${name} with ${setup}`, given, read: name, expected, setup, hint }
}

export const checks = {
  async 'tin-facts'(t) {
    const missing = await written(t, 1, ['blend', 'grams', 'pence', 'caffeineFree'])
    if (missing) return missing
    const fact = (name, expected, hint) => ({
      name: `${name} says what the comment says`,
      read: name,
      expected,
      setup: name,
      hint
    })
    return judge(t, {
      file: FILE,
      task: 1,
      ...types('tin-facts'),
      annotated: ['blend', 'grams', 'pence', 'caffeineFree'],
      cases: [
        fact(
          'blend',
          'Evening Rooibos',
          'blend should be the name of the new tea, spelt as in the comment.'
        ),
        fact('grams', 80, 'grams should be what one tin holds, as a number and without its unit.'),
        fact('pence', 640, 'pence should be what one tin costs, as a number and without its unit.'),
        fact(
          'caffeineFree',
          true,
          'Read the end of the comment again, and then the name: caffeineFree asks whether the tea is free of caffeine.'
        )
      ]
    })
  },

  async 'form-grams'(t) {
    const missing = await written(t, 2, ['orderGrams'])
    if (missing) return missing
    const hint =
      'orderGrams should be the tins times the grams in each tin, made from the two values of the form.'
    return judge(t, {
      file: FILE,
      task: 2,
      ...types('form-grams'),
      messages: compiles(2),
      annotated: ['orderGrams'],
      cases: [
        reads('orderGrams', { formTins: '7', formGramsPerTin: '125' }, 875, hint),
        reads('orderGrams', { formTins: '1', formGramsPerTin: '250' }, 250, hint)
      ]
    })
  },

  async 'price-text'(t) {
    const missing = await written(t, 3, ['priceText'])
    if (missing) return missing
    return judge(t, {
      file: FILE,
      task: 3,
      ...types('price-text'),
      messages: compiles(3),
      annotated: ['priceText'],
      cases: [
        reads(
          'priceText',
          { teaPence: 2375 },
          '£23.75',
          'priceText should be teaPence in pounds, with the £ sign in front. A pound is 100 pence.'
        ),
        reads(
          'priceText',
          { teaPence: 3000 },
          '£30.00',
          'A price in whole pounds shows its two digits after the point too.'
        ),
        reads(
          'priceText',
          { teaPence: 905 },
          '£9.05',
          'This price has only a few pence after the pounds. There should still be two digits after the point, in the right places.'
        )
      ]
    })
  },

  async 'free-shipping'(t) {
    const missing = await written(t, 4, ['freeShipping'])
    if (missing) return missing
    return judge(t, {
      file: FILE,
      task: 4,
      ...types('free-shipping'),
      messages: compiles(4),
      annotated: ['freeShipping'],
      cases: [
        reads(
          'freeShipping',
          { formTins: '5', formZone: 'local' },
          true,
          'This order is right on the edge of the rule. Read the comment again: does the edge itself count?'
        ),
        reads(
          'freeShipping',
          { formTins: '4', formZone: 'local' },
          false,
          'This order goes to the right zone and has too few tins.'
        ),
        reads(
          'freeShipping',
          { formTins: '30', formZone: 'national' },
          false,
          'This order has plenty of tins and goes to another zone. Both parts of the rule have to hold.'
        ),
        reads(
          'freeShipping',
          { formTins: '10', formZone: 'local' },
          true,
          'This order is well over the limit. If the tins are still text, they are compared the way words are, so look at what kind of value you compare.'
        )
      ]
    })
  },

  async 'shelf-count'(t) {
    const missing = await written(t, 5, ['shelfTins'])
    if (missing) return missing
    const hint =
      'shelfTins should be the stock plus the delivery, less the tins sold. If it is far too big, two texts were glued together before anything became a number.'
    return judge(t, {
      file: FILE,
      task: 5,
      ...types('shelf-count'),
      messages: compiles(5),
      annotated: ['shelfTins'],
      cases: [
        reads('shelfTins', { stockTins: '25', deliveredTins: '30', soldTins: '6' }, 49, hint),
        reads('shelfTins', { stockTins: '8', deliveredTins: '4', soldTins: '12' }, 0, hint),
        reads(
          'shelfTins',
          { stockTins: '18', deliveredTins: '', soldTins: '3' },
          15,
          'There was no delivery that day, so deliveredTins is an empty text, and the count should still come out. NaN means the empty text did not become a number you can add.'
        )
      ]
    })
  }
}
