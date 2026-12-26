import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { database, judge, query, same, types } from '../../shared/checks-lib.mjs'

const PITCHES = 'src/pitches.ts'

const birch = { id: 7, name: 'Birch', kind: 'tent', nightPence: 1650 }
const mill = { id: 12, name: 'Mill', kind: 'cabin', nightPence: 7150 }
const ridge = { id: 31, name: 'Ridge', kind: 'van', nightPence: 2450 }
const all = [birch, mill, ridge]

const HOLDS = { name: ['text', 'text'], kind: ['text', 'one of the three kinds'], nightPence: ['integer', 'a whole number'] }

const noList = (fn, value) =>
  value === undefined
    ? `${fn} gives nothing back. What it read has to be returned.`
    : `${fn} should give back a list. A query is only sent by the method at its end: does yours have one, and does it ask for every row?`

export const checks = {
  async 'pitch-model'(t) {
    const { dir, problem } = await database(t)
    if (problem) return problem
    const columns = await query(
      t,
      dir,
      `SELECT column_name AS name, data_type AS type, is_nullable AS empty FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = 'Pitch'`
    )
    const rules = await query(
      t,
      dir,
      `SELECT contype AS type, pg_get_constraintdef(oid) AS rule FROM pg_constraint
       WHERE conrelid = to_regclass('public."Pitch"')`
    )
    const made = [
      ...columns.map((c) => `${c.name} ${c.type}${c.empty === 'YES' ? '' : ' NOT NULL'}`),
      ...rules.map((r) => r.rule)
    ].join('\n')
    const show = `The table Prisma made for Pitch:\n${made || '(no such table)'}`
    const results = Object.entries(HOLDS).map(([name, [type, words]]) => {
      const column = columns.find((c) => c.name === name)
      const near = columns.find((c) => c.name.toLowerCase().replace(/_/g, '') === name.toLowerCase())
      const message = !column
        ? near
          ? `Pitch has a field called ${near.name}. The rest of the code calls it ${name}, letter for letter.`
          : `Pitch has no field called ${name} yet.`
        : column.type !== type
          ? `${name} should hold ${words}. Look at the type after its name.`
          : column.empty === 'YES'
            ? `The database would accept a pitch without a ${name}. Every pitch has one, so the field should not be optional.`
            : undefined
      return { name: `The field ${name}`, passed: message === undefined, message, output: message && show }
    })
    if (results.some((r) => !r.passed)) return results
    const unique = rules.some((r) => r.type === 'u' && /^UNIQUE \(name\)$/.test(r.rule))
    const kinds = rules.find((r) => r.type === 'c' && /\bkind\b/.test(r.rule))
    const contract = JSON.parse(await readFile(join(dir, 'src/prisma/contract.json'), 'utf8'))
    const named = Object.hasOwn(contract.domain.namespaces.public.enum ?? {}, 'PitchKind')
    const listed = [...(kinds?.rule.matchAll(/'([^']*)'/g) ?? [])].map((m) => m[1]).sort()
    const exact = same(listed, ['cabin', 'tent', 'van'])
    return [
      ...results,
      {
        name: 'No two pitches share a name',
        passed: unique,
        message: unique
          ? undefined
          : 'The database would accept two pitches with the same name, and then nobody knows which one was booked. The lesson makes the name of a boat unique.',
        output: unique ? undefined : show
      },
      {
        name: 'A kind is one of three',
        passed: exact && named,
        message: exact
          ? named
            ? undefined
            : 'The three kinds are right, but the enum that lists them has another name than the task gives it.'
          : listed.length
            ? 'The kinds the database accepts are not the three of the task. Compare them letter by letter.'
            : 'The database would accept any text as a kind. The task names three, and an enum lists them.',
        output: exact ? undefined : show
      }
    ]
  },

  async 'all-pitches'(t) {
    const results = await judge(t, {
      cases: [
        {
          name: 'Every pitch comes back, with all its fields',
          file: PITCHES,
          fn: 'allPitches',
          rows: { Pitch: all },
          ok: (value) => same([...value].sort((a, b) => a.id - b.id), all),
          hint: ({ value }) =>
            !Array.isArray(value)
              ? noList('allPitches', value)
              : value.length !== all.length
                ? 'The table of this check has three pitches, and the list has another number of them.'
                : 'Each pitch should come with every field of the model.'
        },
        {
          name: 'A campsite with no pitches gives an empty list',
          file: PITCHES,
          fn: 'allPitches',
          rows: {},
          ok: (value, res) => same(value, []) && res.sql.length > 0,
          hint: ({ value }) =>
            Array.isArray(value)
              ? 'With no rows in the table, the list should be empty. It should come from the database, not from the diary.'
              : noList('allPitches', value)
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, PITCHES)] : results
  },

  async 'price-list'(t) {
    const line = ({ name, nightPence }) => ({ name, nightPence })
    const results = await judge(t, {
      cases: [
        {
          name: 'The cheapest pitch is first',
          file: PITCHES,
          fn: 'priceList',
          rows: { Pitch: [mill, ridge, birch] },
          ok: (value, res) =>
            same(value.map(line), [birch, ridge, mill].map(line)) && res.sql.some((sql) => /order by/i.test(sql)),
          hint: ({ value }) =>
            !Array.isArray(value)
              ? noList('priceList', value)
              : value.length !== all.length
                ? 'Every pitch belongs on the board, and this list has another number of them.'
                : same(value.map(line), [birch, ridge, mill].map(line))
                  ? 'The order is right, but the database sent the pitches in no order and your code sorted them. Let the database do that.'
                  : 'The list is not in order of price, from low to high.'
        },
        {
          name: 'Only the name and the price travel',
          file: PITCHES,
          fn: 'priceList',
          rows: { Pitch: [mill, ridge, birch] },
          ok: (value, res) =>
            value.every((row) => same(Object.keys(row).sort(), ['name', 'nightPence'])) &&
            !res.sql.some((sql) => /"kind"/.test(sql)),
          hint: ({ value }) =>
            Array.isArray(value) && value.every((row) => row.kind === undefined)
              ? 'The list looks right, but the database still sent the other fields and your code threw them away. Ask only for the two you need.'
              : 'Each line of the board has a name and a price, and nothing else.',
          output: (res) => `${JSON.stringify(res.value?.[0], null, 2)}\n\nThe SQL that was sent:\n${res.sql.join('\n')}`
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, PITCHES)] : results
  }
}
