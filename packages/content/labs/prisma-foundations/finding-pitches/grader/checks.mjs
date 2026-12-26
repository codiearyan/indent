import { judge, same, types } from '../../shared/checks-lib.mjs'

const PITCHES = 'src/pitches.ts'

const about = (res) => res.sql.filter((sql) => /"?Pitch"?/.test(sql))
const everything = (res) => about(res).some((sql) => /select/i.test(sql) && !/\bwhere\b/i.test(sql))
const names = (value) => value.map((pitch) => pitch.name)
const withSql = (res) =>
  `${res.kind === 'undefined' ? 'undefined' : JSON.stringify(res.value, null, 2)}\n\nThe SQL that was sent:\n${about(res).join('\n') || '(none)'}`
const TOO_MANY =
  'The answer is right, but the database sent more pitches than you asked for and your code threw the others away. Let the query say which ones you mean.'

const pitch = (id, name, kind, nightPence, power) => ({ id, name, kind, nightPence, power })
const noList = (fn, value) =>
  value === undefined
    ? `${fn} gives nothing back. What it read has to be returned.`
    : `${fn} should give back a list of pitches. A query is only sent by the method at its end: does yours have one, and does it ask for every row that fits?`
const passedAll = async (t, results) =>
  results.every((r) => r.passed) ? [...results, await types(t, PITCHES)] : results

export const checks = {
  async 'pitch-named'(t) {
    const quarry = pitch(14, 'Quarry', 'van', 2350, true)
    const rows = {
      Pitch: [
        pitch(3, 'Bracken', 'tent', 1150, false),
        quarry,
        pitch(22, 'Kiln', 'cabin', 5900, true)
      ]
    }
    const mine = { file: PITCHES, fn: 'pitchNamed', rows }
    const none = ({ value, kind }) =>
      kind === 'undefined'
        ? 'No pitch has that name, and undefined came back. The task asks for null.'
        : Array.isArray(value)
          ? 'pitchNamed should give back one pitch or null, not a list.'
          : 'No pitch has exactly that name, so the answer should be null.'
    const found = ({ value }) =>
      Array.isArray(value)
        ? 'pitchNamed should give back one pitch, not a list with one pitch in it.'
        : value === null || value === undefined
          ? 'The pitch is in the table, but nothing came back.'
          : 'What came back is not the pitch with that name, with all its fields.'
    const onError = (error) =>
      /NO_ROWS/.test(error)
        ? 'No pitch has that name, and your function threw an error. A name that is not there is an ordinary answer: null.'
        : undefined
    const results = await judge(t, {
      cases: [
        {
          ...mine,
          name: 'A pitch that is there comes back whole',
          args: ['Quarry'],
          ok: (value) => same(value, quarry),
          hint: found
        },
        {
          ...mine,
          name: 'A name nobody has gives null',
          args: ['Harbour'],
          ok: (value) => value === null,
          hint: none,
          onError
        },
        {
          ...mine,
          name: 'Other capitals are another name',
          args: ['quarry'],
          ok: (value) => value === null,
          hint: none,
          onError
        },
        {
          ...mine,
          name: 'The database does the looking',
          args: ['Kiln'],
          ok: (value, res) => value.name === 'Kiln' && about(res).length > 0 && !everything(res),
          hint: (res) => (res.value?.name === 'Kiln' ? TOO_MANY : found(res)),
          output: withSql
        }
      ]
    })
    return passedAll(t, results)
  },

  async 'search-pitches'(t) {
    const rows = {
      Pitch: [
        pitch(5, 'Upper Mead', 'tent', 1400, false),
        pitch(6, 'Shade 50%', 'tent', 1200, false),
        pitch(9, 'MEADOWSIDE', 'van', 2500, true),
        pitch(11, 'Row_A', 'tent', 1000, false),
        pitch(12, 'Row B', 'tent', 900, false),
        pitch(17, 'Long Meadow', 'cabin', 6100, true),
        pitch(19, 'East\\West', 'van', 1900, true),
        pitch(20, 'Bay 500', 'van', 2100, false)
      ]
    }
    const signs =
      'This sign means something in a pattern, and here it still does. It should only find the names that have the sign itself in them.'
    const find = (name, text, expected, hint) => ({
      name,
      file: PITCHES,
      fn: 'searchPitches',
      args: [text],
      rows,
      ok: (value) => same(names(value), expected),
      hint: (res) =>
        !Array.isArray(res.value)
          ? noList('searchPitches', res.value)
          : same(names(res.value).sort(), [...expected].sort())
            ? 'The right pitches came back, but they are not sorted by name.'
            : hint === signs && !expected.every((n) => names(res.value).includes(n))
              ? 'A name has exactly this text in it and did not come back. The text may be anywhere in a name, and a sign in it stands for itself.'
              : hint,
      onError: (error) =>
        /pattern/i.test(error)
          ? `The search for ${text} ended in an error. A person may type any sign, and the pattern has to survive it.`
          : undefined
    })
    const results = await judge(t, {
      cases: [
        find(
          'A word is found anywhere in a name, whatever the capitals',
          'mEad',
          ['Long Meadow', 'MEADOWSIDE', 'Upper Mead'],
          'Some names have this text in them and did not come back, or the other way round. It may be at the start, in the middle or at the end, in capitals or not.'
        ),
        find(
          'Text that is in no name gives an empty list',
          'tarn',
          [],
          'No name has this text in it, so the list should be empty.'
        ),
        find('A % is only a sign', '50%', ['Shade 50%'], signs),
        find('A _ is only a sign', '_', ['Row_A'], signs),
        find('A backslash is only a sign', '\\', ['East\\West'], signs),
        {
          ...find('The database does the searching', 'row', ['Row B', 'Row_A']),
          ok: (value, res) => value.length === 2 && about(res).length > 0 && !everything(res),
          hint: ({ value }) =>
            !Array.isArray(value)
              ? noList('searchPitches', value)
              : value.length === 2
                ? TOO_MANY
                : 'Two names have this text in them.',
          output: withSql
        }
      ]
    })
    return passedAll(t, results)
  },

  async 'find-pitches'(t) {
    const all = [
      pitch(2, 'Marsh', 'tent', 2400, true),
      pitch(4, 'Elm', 'van', 1200, true),
      pitch(7, 'Ash', 'van', 2400, false),
      pitch(8, 'Barn', 'cabin', 5200, true),
      pitch(13, 'Dune', 'tent', 0, false),
      pitch(15, 'Cove', 'tent', 1200, false)
    ]
    const find = (name, filters, expected, hint) => ({
      name,
      file: PITCHES,
      fn: 'findPitches',
      args: [filters],
      rows: { Pitch: all },
      ok: (value) =>
        same(names(value), expected) && value.every((row) => all.some((p) => same(p, row))),
      hint: (res) =>
        !Array.isArray(res.value)
          ? noList('findPitches', res.value)
          : same(names(res.value).sort(), [...expected].sort())
            ? same(
                res.value.map((p) => p.nightPence),
                expected.map((n) => all.find((p) => p.name === n).nightPence)
              )
              ? same(names(res.value), expected)
                ? 'The right pitches came back in the right order, but not with all their fields.'
                : 'The prices are in order, but pitches with the same price are not sorted by name.'
              : 'The right pitches came back, but the cheapest is not first.'
            : typeof hint === 'function'
              ? hint(names(res.value))
              : hint
    })
    const results = await judge(t, {
      cases: [
        find(
          'Without filters every pitch comes back, in order',
          {},
          ['Dune', 'Cove', 'Elm', 'Ash', 'Marsh', 'Barn'],
          'No filter was given, so every pitch should come back.'
        ),
        find(
          'Only a kind',
          { kind: 'tent' },
          ['Dune', 'Cove', 'Marsh'],
          'Only the kind was given, so that alone decides. The other two filters are missing and should not count.'
        ),
        find(
          'Only a price, and that price fits',
          { maxNightPence: 1200 },
          ['Dune', 'Cove', 'Elm'],
          'maxNightPence is the most a night may cost. A pitch at exactly that price still fits.'
        ),
        find(
          'A price of 0 is a real filter',
          { maxNightPence: 0 },
          ['Dune'],
          (got) =>
            got.length
              ? 'The caller asked for pitches that cost nothing, and the filter was not used as one. Look at how you decide whether a value was given.'
              : 'One pitch costs nothing, and it did not come back. A pitch at exactly the highest price fits.'
        ),
        find(
          'Without power is a real filter',
          { power: false },
          ['Dune', 'Cove', 'Ash'],
          'The caller asked for pitches without power, and the filter was not used as one. Look at how you decide whether a value was given.'
        ),
        find(
          'All three together',
          { kind: 'van', maxNightPence: 2400, power: true },
          ['Elm'],
          'With three filters, a pitch has to fit all of them.'
        ),
        {
          ...find('The database does the work', { power: true }, []),
          ok: (value, res) =>
            same(names(value), ['Elm', 'Marsh', 'Barn']) &&
            !everything(res) &&
            about(res).some((sql) => /order by/i.test(sql)),
          hint: (res) =>
            everything(res)
              ? 'The database sent every pitch and your code picked from them. The filters belong in the query.'
              : Array.isArray(res.value) && same(names(res.value), ['Elm', 'Marsh', 'Barn'])
                ? 'The database sent the pitches in no order, and your code sorted them. The order belongs in the query.'
                : 'The caller asked for power. The pitches that have it should come back, the cheapest first.',
          output: withSql
        }
      ]
    })
    return passedAll(t, results)
  }
}
