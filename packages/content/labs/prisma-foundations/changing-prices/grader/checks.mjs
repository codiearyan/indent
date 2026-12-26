import { judge, same, types } from '../../shared/checks-lib.mjs'

const PITCHES = 'src/pitches.ts'
const GUESTS = 'src/guests.ts'

const pitch = (id, name, kind, nightPence, power) => ({ id, name, kind, nightPence, power })
const rush = pitch(6, 'Rush', 'van', 2150, true)
const heath = pitch(11, 'Heath', 'tent', 1450, false)
const cliff = pitch(18, 'Cliff', 'van', 3100, true)
const pine = pitch(25, 'Pine', 'tent', 1250, false)
const all = [rush, heath, cliff, pine]

const guest = (id, name, email) => ({
  id,
  name,
  email,
  phone: null,
  createdAt: '2025-06-02T09:15:00.000Z'
})
const people = [
  guest(3, 'Iris Doyle', 'iris@field.test'),
  guest(8, 'Tam Weller', 'tam@field.test'),
  guest(12, 'Iris Doyle', 'i.doyle@field.test')
]

const byId = (rows) => [...rows].sort((a, b) => a.id - b.id)
const left = (res, table = 'Pitch') => byId(res.tables[table])
const about = (res) => res.sql.filter((sql) => /"?Pitch"?/.test(sql))
const back = (res) => (res.kind === 'undefined' ? 'undefined' : JSON.stringify(res.value))
const lines = (res, table) =>
  left(res, table).map((row) =>
    table === 'Guest'
      ? `${row.id} ${row.name} ${row.email}`
      : `${row.id} ${row.name} ${row.kind} ${row.nightPence}`
  )
const output = (table) => (res) =>
  `came back: ${back(res)}\n\nThe table ${table} afterwards:\n${lines(res, table).join('\n') || '(empty)'}`

export const checks = {
  async 'set-price'(t) {
    const mine = { file: PITCHES, fn: 'setPrice', rows: { Pitch: all }, output: output('Pitch') }
    const changed = (now) => ({
      ok: (value, res) =>
        same(value, now) &&
        same(
          left(res),
          all.map((p) => (p.id === now.id ? now : p))
        ),
      hint: (res) => {
        const rows = left(res)
        const others = rows.filter((p) => p.id !== now.id)
        if (
          !same(
            others,
            all.filter((p) => p.id !== now.id)
          )
        )
          return 'Another pitch than the one you were asked for is changed or gone.'
        if (res.value === undefined)
          return 'setPrice gives nothing back. Wait for the change, and return the pitch it answers with.'
        if (
          !same(
            rows.find((p) => p.id === now.id),
            now
          )
        )
          return 'The table does not have the new price for this pitch, or something else about it changed too.'
        if (res.value === null)
          return 'The price is right in the table, but setPrice gives null back.'
        if (Array.isArray(res.value))
          return 'The price is right in the table, but a list came back. setPrice is about one pitch.'
        if (typeof res.value === 'number')
          return 'The price is right in the table, but a number came back. The caller wants the pitch.'
        return 'The price is right in the table, but what came back is not the pitch as it is now, with all its fields.'
      }
    })
    const results = await judge(t, {
      cases: [
        {
          ...mine,
          name: 'One pitch gets the new price and comes back',
          args: [cliff.id, 3350],
          ...changed({ ...cliff, nightPence: 3350 })
        },
        {
          ...mine,
          name: 'A pitch may cost nothing',
          args: [heath.id, 0],
          ...changed({ ...heath, nightPence: 0 })
        },
        {
          ...mine,
          name: 'A pitch that is not there gives null',
          args: [19, 900],
          ok: (value, res) => value === null && same(left(res), all),
          hint: (res) =>
            !same(left(res), all)
              ? 'No pitch has this id, but the table changed anyway.'
              : 'No pitch has this id. Nothing changed, which is right, but the caller should get null.'
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, PITCHES)] : results
  },

  async 'raise-prices'(t) {
    const mine = { file: PITCHES, fn: 'raisePrices', rows: { Pitch: all }, output: output('Pitch') }
    const pricesRight = (res, kind, by) =>
      same(
        left(res),
        all.map((p) => (p.kind === kind ? { ...p, nightPence: p.nightPence + by } : p))
      )
    const raised = (kind, by) => ({
      args: [kind, by],
      ok: (value, res) =>
        value === all.filter((p) => p.kind === kind).length && pricesRight(res, kind, by),
      hint: (res) => {
        const rows = left(res)
        if (
          !same(
            rows.filter((p) => p.kind !== kind),
            all.filter((p) => p.kind !== kind)
          )
        )
          return 'Pitches of another kind changed too.'
        const now = rows.filter((p) => p.kind === kind).map((p) => p.nightPence)
        const was = all.filter((p) => p.kind === kind).map((p) => p.nightPence)
        if (same(now, was)) return 'No price in the table changed.'
        if (now.every((n) => n === by))
          return 'The pitches cost the amount itself now. It should be added to the price each of them had.'
        if (
          !same(
            now,
            was.map((n) => n + by)
          )
        )
          return 'Not every pitch of this kind has its old price plus the amount. Compare the prices below.'
        return 'The prices are right in the table. What comes back should be how many pitches changed, as a number.'
      }
    })
    const results = await judge(t, {
      cases: [
        {
          ...mine,
          name: 'Every pitch of the kind goes up, each from its own price',
          ...raised('van', 275)
        },
        { ...mine, name: 'A negative amount makes them cheaper', ...raised('tent', -150) },
        {
          ...mine,
          name: 'A kind without pitches gives 0',
          args: ['cabin', 500],
          ok: (value, res) => value === 0 && same(left(res), all),
          hint: 'This campsite has no pitch of this kind, so nothing should change and the answer is a count of nothing.'
        },
        {
          ...mine,
          name: 'It is one statement, and the database does the sum',
          args: ['van', 40],
          ok: (_, res) => about(res).length === 1 && pricesRight(res, 'van', 40),
          hint: (res) =>
            !pricesRight(res, 'van', 40)
              ? 'Not every pitch of this kind has its old price plus the amount.'
              : about(res).some((sql) => /^\s*select.*nightPence/is.test(sql))
                ? 'Your code reads the prices before it writes them. If a price changes between the two, your sum is out of date. Send the sum, not its result.'
                : 'The pitches were changed one after the other. One statement can change all of them.',
          output: (res) =>
            `Statements about Pitch that were sent: ${about(res).length}\n${about(res).join('\n')}`
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, PITCHES)] : results
  },

  async 'close-and-forget'(t) {
    const removes = (fn, table, rows, name, arg, id, answer, wrong) => ({
      name,
      file: fn === 'closePitch' ? PITCHES : GUESTS,
      fn,
      args: [arg],
      rows: { Pitch: all, Guest: people },
      output: output(table),
      ok: (value, res) =>
        value === answer &&
        same(
          left(res, table),
          rows.filter((row) => row.id !== id)
        ) &&
        same(left(res, table === 'Pitch' ? 'Guest' : 'Pitch'), table === 'Pitch' ? people : all),
      hint: (res) => {
        const there = left(res, table)
        if (id && there.some((row) => row.id === id)) return 'The row is still in the table.'
        if (there.length < rows.length - (id ? 1 : 0))
          return 'More rows are gone than the one you were asked to remove.'
        return wrong
      }
    })
    const results = await judge(t, {
      cases: [
        removes(
          'closePitch',
          'Pitch',
          all,
          'A pitch is taken out, and only that one',
          heath.id,
          heath.id,
          true,
          'The pitch is gone. closePitch should answer with true, and with nothing else.'
        ),
        removes(
          'closePitch',
          'Pitch',
          all,
          'A pitch that is not there gives false',
          19,
          null,
          false,
          'No pitch has this id, so there was nothing to take out. closePitch should answer with false.'
        ),
        removes(
          'forgetGuest',
          'Guest',
          people,
          'A guest is taken out by email, and the name comes back',
          'i.doyle@field.test',
          12,
          'Iris Doyle',
          'The guest is gone. forgetGuest should give back the name, as a text.'
        ),
        removes(
          'forgetGuest',
          'Guest',
          people,
          'An email nobody has gives null',
          'nobody@field.test',
          null,
          null,
          'Nobody has this email, so there is no name to give back. The task says what comes back then.'
        )
      ]
    })
    if (results.some((r) => !r.passed)) return results
    const inPitches = await types(t, PITCHES)
    return [...results, inPitches.passed ? await types(t, GUESTS) : inPitches]
  }
}
