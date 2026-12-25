import { judge, same, types } from '../../shared/checks-lib.mjs'

const SEASON = 'src/season.ts'

const pitch = (id, name) => ({ id, name, kind: 'tent', nightPence: 1700, ground: 'grass' })
const guest = (id, name) => ({ id, name, email: `guest${id}@example.com` })
const Pitch = [pitch(7, 'Birch'), pitch(12, 'Mill'), pitch(15, 'Alder'), pitch(31, 'Ridge'), pitch(40, 'Quarry'), pitch(44, 'Cove')]
// Two guests share a name, and they are two guests.
const Guest = [
  guest(9, 'Noor Haddad'),
  guest(14, 'Tove Falk'),
  guest(20, 'Idris Bell'),
  guest(22, 'Sam Field'),
  guest(25, 'Sam Field'),
  guest(28, 'Bea Lorne')
]
const book = [
  [9, 12, 2], [14, 7, 5], [9, 7, 4], [20, 40, 1], [22, 31, 3], [25, 31, 6], [9, 12, 7],
  [22, 40, 2], [14, 31, 2], [25, 12, 1], [22, 12, 1], [20, 7, 2], [14, 40, 8]
]
const Stay = book.map(([guestId, pitchId, nights], i) => ({
  id: 60 + i,
  arrives: `2027-0${(i % 6) + 4}-1${i % 9}`,
  nights,
  guestId,
  pitchId
}))
const rows = { Pitch, Guest, Stay }

// Prisma also asks the database a few things about itself; only the questions about rows count.
const asked = (res) => res.sql.filter((sql) => /"?\b(Guest|Stay|Pitch)\b"?/.test(sql))
const withSql = (res) =>
  `${JSON.stringify(res.value)}\n\nThe SQL that was sent:\n${asked(res).slice(0, 4).join('\n')}${asked(res).length > 4 ? `\n... and ${asked(res).length - 4} more` : ''}`
/** Every question about stays is answered with a count or a sum, never with the stays themselves. */
const counts = (res, how) => {
  const about = asked(res).filter((sql) => /\bStay\b/.test(sql))
  return about.length > 0 && about.every((sql) => how.test(sql))
}
const text = (value) => typeof value === 'string'
const sorted = (list) => [...list].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))

const NIGHTS = [
  { name: 'Birch', nights: 11 },
  { name: 'Mill', nights: 11 },
  { name: 'Quarry', nights: 11 },
  { name: 'Ridge', nights: 11 },
  { name: 'Alder', nights: 0 },
  { name: 'Cove', nights: 0 }
]
// Another year, in which every sum is different.
const spread = Stay.filter((_, i) => i !== 1 && i !== 5 && i !== 11 && i !== 12)
const SPREAD = [
  { name: 'Mill', nights: 11 },
  { name: 'Ridge', nights: 5 },
  { name: 'Birch', nights: 4 },
  { name: 'Quarry', nights: 3 },
  { name: 'Alder', nights: 0 },
  { name: 'Cove', nights: 0 }
]

const listHint = (want, field, order) => ({ value }) =>
  !Array.isArray(value)
    ? 'The answer should be a list.'
    : value.some((row) => !same(Object.keys(row ?? {}).sort(), ['name', field].sort()))
      ? `Each line has a name and ${field}, and nothing else.`
      : value.some((row) => text(row[field]))
        ? `${field} should be a number, and here it is a text.`
        : value.some((row) => row[field] === null)
          ? 'A sum over no rows is not a number yet. What should the list say for a pitch nobody booked?'
          : value.length < want.length
            ? `A ${field === 'nights' ? 'pitch' : 'guest'} is missing from the list.`
            : value.length > want.length
              ? field === 'nights'
                ? 'The list has more lines than there are pitches.'
                : 'Somebody is on the list who did not come that often.'
              : same(sorted(value), sorted(want))
                ? order
                : `The list is as long as it should be, but ${field} does not match the stays in the database on every line.`

export const checks = {
  async 'season-totals'(t) {
    const results = await judge(t, {
      cases: [
        {
          name: 'The stays and the nights of the season',
          file: SEASON,
          fn: 'totals',
          rows,
          ok: (value) => same(value, { stays: 13, nights: 44 }),
          hint: ({ value }) =>
            text(value?.stays) || text(value?.nights)
              ? 'Both should be numbers, and here at least one is a text.'
              : !same(Object.keys(value ?? {}).sort(), ['nights', 'stays'])
                ? 'totals should give back one object with stays and nights, and nothing else.'
                : 'One of the two does not match the stays in the database. stays is how many there are, nights is all their nights together.'
        },
        {
          name: 'A year without a single stay',
          file: SEASON,
          fn: 'totals',
          rows: { Pitch, Guest },
          ok: (value) => same(value, { stays: 0, nights: 0 }),
          hint: ({ value }) =>
            value?.nights === null
              ? 'With no stays at all, nights is null. Rosalind wants to read a number there.'
              : 'With no stays at all, both should be 0.'
        },
        {
          name: 'The database does the counting',
          file: SEASON,
          fn: 'totals',
          rows: { ...rows, Stay: spread },
          ok: (value, res) => same(value, { stays: 9, nights: 23 }) && counts(res, /\bsum\(|\bcount\(/i),
          hint: (res) =>
            counts(res, /\bsum\(|\bcount\(/i)
              ? 'In another year the totals are not right.'
              : 'The database sent every stay, and your code counted them. After ten summers that is a lot of stays for two numbers: ask for the numbers.',
          output: withSql
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, SEASON)] : results
  },

  async 'nights-per-pitch'(t) {
    const results = await judge(t, {
      cases: [
        {
          name: 'The nights of every pitch, most first',
          file: SEASON,
          fn: 'nightsPerPitch',
          rows: { ...rows, Stay: spread },
          ok: (value) => same(value, SPREAD),
          hint: listHint(SPREAD, 'nights', 'The lines are right, and their order is not: the most nights first, and where they are equal, by name.')
        },
        {
          name: 'Pitches with the same nights go by name',
          file: SEASON,
          fn: 'nightsPerPitch',
          rows,
          ok: (value) => same(value, NIGHTS),
          hint: listHint(NIGHTS, 'nights', 'Several pitches have the same number of nights here. Those should follow each other by name.')
        },
        {
          name: 'A year in which nobody came',
          file: SEASON,
          fn: 'nightsPerPitch',
          rows: { Pitch, Guest },
          ok: (value) => value.length === Pitch.length && value.every((row) => row.nights === 0),
          hint: 'With no stays at all, every pitch should still be on the list, with 0 nights.'
        },
        {
          name: 'The database adds up the nights',
          file: SEASON,
          fn: 'nightsPerPitch',
          rows,
          ok: (_, res) => asked(res).length <= 2 && counts(res, /\bsum\(/i),
          hint: (res) =>
            asked(res).length > 2
              ? `There are six pitches, and the database was asked ${asked(res).length} times. One question, or two, can cover all of them.`
              : counts(res, /\bcount\(/i)
                ? 'The database was asked how many stays there are. The list is about their nights.'
                : 'The database sent every stay, and your code added up the nights. Ask for the sums.',
          output: withSql
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, SEASON)] : results
  },

  async regulars(t) {
    const three = [
      { name: 'Noor Haddad', stays: 3 },
      { name: 'Sam Field', stays: 3 },
      { name: 'Tove Falk', stays: 3 }
    ]
    const two = [...three, { name: 'Idris Bell', stays: 2 }, { name: 'Sam Field', stays: 2 }]
    const often = [
      ...Stay,
      ...[1, 2].map((i) => ({ id: 90 + i, arrives: `2027-10-0${i}`, nights: 1, guestId: 14, pitchId: 44 }))
    ]
    const four = [{ name: 'Tove Falk', stays: 5 }]
    const order = 'The guests are right, and their order is not: the most stays first, and where they are equal, by name.'
    const results = await judge(t, {
      cases: [
        {
          name: 'At least three stays',
          file: SEASON,
          fn: 'regulars',
          args: [3],
          rows,
          ok: (value) => same(value, three),
          hint: ({ value }) =>
            same(value, [])
              ? 'Three guests came exactly three times, and the list is empty. "At least" includes the number itself.'
              : listHint(three, 'stays', order)({ value })
        },
        {
          name: 'At least two, with two guests of the same name',
          file: SEASON,
          fn: 'regulars',
          args: [2],
          rows,
          ok: (value) => same(value, two),
          hint: ({ value }) =>
            Array.isArray(value) && value.length === two.length - 1
              ? 'Two different guests are called Sam Field, and each of them belongs on the list. A name does not say which guest it is.'
              : listHint(two, 'stays', order)({ value })
        },
        {
          name: 'Only the one who came most',
          file: SEASON,
          fn: 'regulars',
          args: [4],
          rows: { ...rows, Stay: often },
          ok: (value) => same(value, four),
          hint: listHint(four, 'stays', order)
        },
        {
          name: 'Nobody came that often',
          file: SEASON,
          fn: 'regulars',
          args: [30],
          rows,
          ok: (value) => same(value, []),
          hint: 'When no guest came that often, the list should be empty.'
        },
        {
          name: 'The database counts, and leaves out the others',
          file: SEASON,
          fn: 'regulars',
          args: [3],
          rows: { ...rows, Stay: often },
          ok: (_, res) =>
            asked(res).length <= 2 &&
            counts(res, /\bcount\(/i) &&
            asked(res).some((sql) => /\bhaving\b|\bcount\([^)]*\)(::\w+)?\s*(as \w+\s*)?\)?\s*(>|=)|\bwhere\s+[\w".]+\s*>/i.test(sql)),
          hint: (res) =>
            asked(res).length > 2
              ? `The database was asked ${asked(res).length} times. That grows with the number of guests, and two questions are enough.`
              : !counts(res, /\bcount\(/i)
                ? 'The database sent every stay, and your code counted them. Ask for the counts.'
                : 'The database sent the count of every guest, and your code threw most of them away. It can leave them out itself.',
          output: withSql
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, SEASON)] : results
  }
}
