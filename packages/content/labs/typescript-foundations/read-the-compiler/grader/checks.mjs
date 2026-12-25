import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { call, code, codeOnly, judge } from '../../grading.mjs'

const FILE = 'src/order-sheet.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

const source = async (t) => codeOnly(await readFile(join(t.workspace, FILE), 'utf8'))

/** One plain message while a task is not started, in place of one per thing Check looks for. */
const notYet = (name, message) => [{ name: `${name} is written`, passed: false, message }]

/**
 * `judge`, with one plain message when the task uses a const made under another task: Check blanks
 * the other tasks, so npm run types accepts a line that Check cannot.
 */
const judged = async (
  t,
  spec,
  instead = `Make that value again under // Task ${spec.task}, with another name.`
) => {
  const details = await judge(t, spec)
  const refused = details.find((d) => d.name === `Task ${spec.task} compiles` && !d.passed)
  if (!refused) return details
  const parts = (await readFile(join(t.workspace, FILE), 'utf8')).split(/^(?=\s*\/\/+\s*task\s*\d)/im)
  const others = parts
    .filter((part) => !new RegExp(`^\\s*//+\\s*task\\s*${spec.task}\\b`, 'i').test(part))
    .map(codeOnly)
    .join('\n')
  const name = [...refused.output.matchAll(/Cannot find name '([\w$]+)'/g)]
    .map((m) => m[1])
    .find((n) => new RegExp(`\\b(?:const|let|var)\\s+${n.replaceAll('$', '\\$')}\\b`).test(others))
  if (!name) return details
  return [
    {
      ...refused,
      message: `Task ${spec.task} uses ${name}, which is made under another task. npm run types accepts that, but Check reads each task by itself. ${instead}`
    }
  ]
}

/** Reads `name` with an order of Check's own in place of the one above Task 1. */
const withOrder = (name, about, order, expected, hint) => ({
  name: `${name} is right for ${about}`,
  given: { order: { id: 'OK-2071', ...order } },
  read: name,
  expected,
  setup: `With an order of ${code(order)}, ${name}`,
  hint
})

export const checks = {
  shelf(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      given: { delivered: 30 },
      ...types('shelf'),
      messages: {
        uses: 'Check uses tinsOnShelf as a number, and the compiler refuses it. Leave the type number on tinsOnShelf, as the starter had it, and change the value instead.'
      },
      annotated: ['tinsOnShelf'],
      cases: [
        {
          name: 'tinsOnShelf holds the count from the comment',
          read: 'tinsOnShelf',
          expected: 24,
          setup: 'tinsOnShelf',
          hint: 'tinsOnShelf should hold the number of tins the comment above it gives, as a number.'
        },
        {
          name: 'Adds a delivery to the tins',
          prints: 'Tins after the delivery:',
          expected: 54,
          setup: 'With delivered = 30',
          hint: 'The line should print the tins on the shelf plus the delivery, worked out from the two names: Check used another delivery. If the two numbers come out glued together like text, one of them is still text.'
        }
      ]
    })
  },

  'grams-line'(t) {
    const hint =
      'The line should read the blend, a comma and all the grams of the order, worked out from the order itself. NaN means a property name is still not one the order has. If the blend is not in front, compare your call with the parameters of tinLabel.'
    return judged(t, {
      file: FILE,
      task: 2,
      ...types('grams-line'),
      cases: [
        withOrder(
          'packLine',
          'a big order',
          { blend: 'Morning Keemun', tins: 4, gramsPerTin: 250, zone: 'national' },
          'Morning Keemun, 1000 g',
          hint
        ),
        withOrder(
          'packLine',
          'a small order',
          { blend: 'Frost Sencha', tins: 2, gramsPerTin: 50, zone: 'local' },
          'Frost Sencha, 100 g',
          hint
        )
      ]
    })
  },

  async 'shipping-line'(t) {
    if (!/\b(?:const|let|var)\s+shipping\b/.test(await source(t))) {
      return notYet(
        'shipping',
        'There is no shipping yet. Write the line under // Task 3, with export in front of it, then press Check again.'
      )
    }
    const zoneHint =
      "shipping should follow the order, and Check used another one. shippingFor takes the grams first and then the order's own zone, not a value you typed."
    return judged(t, {
      file: FILE,
      task: 3,
      ...types('shipping-line'),
      annotated: ['shipping'],
      cases: [
        withOrder(
          'shipping',
          'an order abroad',
          { blend: 'Morning Keemun', tins: 2, gramsPerTin: 50, zone: 'abroad' },
          1250,
          zoneHint
        ),
        withOrder(
          'shipping',
          'a small national order',
          { blend: 'Smoky Lapsang', tins: 3, gramsPerTin: 100, zone: 'national' },
          450,
          zoneHint
        ),
        withOrder(
          'shipping',
          'a heavy order',
          { blend: 'Frost Sencha', tins: 6, gramsPerTin: 250, zone: 'local' },
          495,
          'shippingFor wants the grams of everything in the parcel, worked out from the order. One tin of this order is light, and the whole order is not.'
        )
      ]
    })
  },

  async receipt(t) {
    if (/\bfunction\s+receiptLine\s*\([^)]*\)[^{]*\{\s*\}/.test(await source(t))) {
      return notYet(
        'receiptLine',
        'receiptLine is still empty. Its first line already says what goes in and what comes out: write the part between the curly braces.'
      )
    }
    return judged(
 t, {
      file: FILE,
      task: 4,
      results: ['receiptLine'],
      ...types('receipt'),
      cases: [
        call(
          'receiptLine',
          ['Smoky Lapsang', 250, 'national'],
          'Smoky Lapsang, 250 g, shipping 450',
          'The line should be the label for the tea, a comma, the word shipping and the pence for this zone. Only an order that goes abroad has more after it. undefined means the function does not return the line.'
        ),
        call(
          'receiptLine',
          ['Frost Sencha', 1200, 'local'],
          'Frost Sencha, 1200 g, shipping 495',
          'The shipping should come from shippingFor, with the grams and the zone this call was given. Only an order that goes abroad has more after it.'
        ),
        call(
          'receiptLine',
          ['Jade Oolong', 80, 'abroad'],
          'Jade Oolong, 80 g, shipping 1250, customs form',
          "This order goes to the zone 'abroad', so its line has one more part at the end. Compare every comma and space with the example in the task."
        )
      ]
    }, 'receiptLine should work from the blend, the grams and the zone it is given.')
  }
}
