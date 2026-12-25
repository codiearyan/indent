import { call, judge } from '../../grading.mjs'

const FILE = 'src/fields.ts'

const base = (task, number) => ({
  file: FILE,
  task: number,
  runner: 'grader/run.mjs',
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`,
  casts: true
})

/** A case that calls the learner's `fn` from run.mjs and wants what it was given left alone. */
const leaves = (fn, run, setup, hint) => ({
  name: `${fn} leaves what it was given as it was`,
  call: fn,
  run,
  setup: `${setup}\nThen: is it still as it was?`,
  expected: true,
  hint
})

const brass = { id: 'T-1', name: 'Old Brass', apertureMm: 200 }
const gull = { id: 'T-2', name: 'Night Gull', apertureMm: 90 }
const barrel = { id: 'T-3', name: 'The Barrel', apertureMm: 1000 }
const twin = { id: 'T-4', name: 'Little Twin', apertureMm: 90 }

export const checks = {
  pluck(t) {
    const hint = 'pluck should give a list with the asked field of every item, in the same order.'
    return judge(t, {
      ...base('pluck', 1),
      results: ['pluck'],
      messages: {
        uses: "Check's own code plucks one field and uses what comes back as the type of that field, and the compiler refuses it. If the message names the types of several fields, the result says it could be any field of the item. It should say which one. The output shows which use.",
        misuse:
          "Check's own code plucks a field that is not there, or uses what comes back as another type, and the compiler lets it through. The name of the field and the result should both follow the type of the items. The output says which use."
      },
      cases: [
        call('pluck', [[barrel, brass], 'name'], ['The Barrel', 'Old Brass'], hint),
        call('pluck', [[brass, gull, twin], 'apertureMm'], [200, 90, 90], hint),
        call('pluck', [[], 'name'], [], 'With no items, pluck should give an empty list.')
      ]
    })
  },

  'sort-by'(t) {
    return judge(t, {
      ...base('sort-by', 2),
      results: ['sortBy'],
      messages: {
        uses: "Check's own code sorts telescopes by a field that holds a number and by one that holds text, and the compiler refuses it. A telescope also has a list of lenses and a mount that may be missing. Only the field you sort by has to hold text or a number. The output says which use.",
        misuse:
          "Check's own code sorts by a field that cannot be sorted, and the compiler lets it through. Being a field of the item is not enough: what the field holds counts too. The output says which use."
      },
      cases: [
        call(
          'sortBy',
          [[brass, barrel, gull], 'apertureMm'],
          [gull, brass, barrel],
          'Sorted by a field that holds numbers, the lowest number should come first. If 1000 comes first, the numbers were compared as text, or the wrong way round.'
        ),
        call(
          'sortBy',
          [[brass, barrel, gull], 'name'],
          [gull, brass, barrel],
          'Sorted by a field that holds text, the list should go from A to Z. If the order did not change at all, look at what your comparison gives for two texts: one text minus another is NaN, which tells sort nothing.'
        ),
        call(
          'sortBy',
          [[brass, twin, gull], 'apertureMm'],
          [twin, gull, brass],
          'Two of these telescopes are the same size. Equal items should stay in the order they had, so look at what your comparison says when neither comes first.'
        ),
        leaves(
          'sortBy',
          'keepsList',
          "const list = [{ seats: 5 }, { seats: 1 }, { seats: 3 }]\nsortBy(list, 'seats')",
          'sortBy changed the order of the list it was given. The array method sort works on the list itself, so give it a list of your own to work on.'
        )
      ]
    })
  },

  'pick-fields'(t) {
    const hint =
      'pickFields should give an object with the asked fields and nothing else. A type only says what may be read: it does not take fields off an object.'
    return judge(t, {
      ...base('pick-fields', 3),
      results: ['pickFields'],
      messages: {
        uses: "Check's own code picks fields and reads them, and the compiler refuses it. Each picked field should be there with the type it has in the item. The output says which use.",
        misuse:
          "Check's own code picks a field that is not there, or reads one it did not pick, and the compiler lets it through. The result should have only the fields the call names, so the type has to remember which ones those are. The output says which use."
      },
      cases: [
        call(
          'pickFields',
          [brass, ['name', 'apertureMm']],
          { name: 'Old Brass', apertureMm: 200 },
          hint
        ),
        call('pickFields', [gull, ['id']], { id: 'T-2' }, hint),
        call(
          'pickFields',
          [barrel, []],
          {},
          'With no fields asked for, pickFields should give an object without any.'
        ),
        leaves(
          'pickFields',
          'keepsItem',
          "const item = { id: 'T-1', name: 'Old Brass', apertureMm: 200 }\npickFields(item, ['name'])",
          'pickFields changed the object it was given. Build a new one and leave the first alone.'
        )
      ]
    })
  },

  'omit-fields'(t) {
    const hint =
      'omitFields should give an object with every field of the item, except the ones it was told to leave out.'
    return judge(t, {
      ...base('omit-fields', 4),
      results: ['omitFields'],
      messages: {
        uses: "Check's own code leaves fields out and reads the ones that are left, and the compiler refuses it. A field that was not left out should be there with the type it has in the item. The output says which use.",
        misuse:
          "Check's own code leaves out a field that is not there, or reads one it left out, and the compiler lets it through. The result should not have the fields the call names, so the type has to remember which ones those are. The output says which use."
      },
      cases: [
        call('omitFields', [brass, ['id']], { name: 'Old Brass', apertureMm: 200 }, hint),
        call('omitFields', [gull, ['apertureMm', 'id']], { name: 'Night Gull' }, hint),
        call(
          'omitFields',
          [barrel, []],
          barrel,
          'With nothing to leave out, every field should still be there.'
        ),
        {
          name: 'A field that is left out is really gone',
          call: 'omitFields',
          run: 'stillHas',
          setup:
            "Object.keys(omitFields({ id: 'T-1', name: 'Old Brass', apertureMm: 200 }, ['name'])).sort()",
          expected: ['apertureMm', 'id'],
          hint: 'The object still has a field it should leave out, even if there is nothing in it. A field set to undefined is still a field.'
        },
        leaves(
          'omitFields',
          'keepsItem',
          "const item = { id: 'T-1', name: 'Old Brass', apertureMm: 200 }\nomitFields(item, ['name'])",
          'omitFields took fields off the object it was given, so they are gone for everyone else who uses it. Take them off a copy.'
        )
      ]
    })
  }
}
