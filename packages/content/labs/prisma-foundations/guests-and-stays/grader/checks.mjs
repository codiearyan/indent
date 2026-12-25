import { fail, judge, same, types } from '../../shared/checks-lib.mjs'
import { added, columns, history, insert, refused, replay } from '../../shared/migrations.mjs'

const GUESTS = 'src/guests.ts'
const STAYS = 'src/stays.ts'

const birch = { id: 7, name: 'Birch', kind: 'tent', nightPence: 1650, ground: 'grass' }
const mill = { id: 12, name: 'Mill', kind: 'cabin', nightPence: 7150, ground: 'wood' }
const ridge = { id: 31, name: 'Ridge', kind: 'van', nightPence: 2450, ground: 'gravel' }
const noor = { id: 9, name: 'Noor Haddad', email: 'noor@example.com' }
const tove = { id: 14, name: 'Tove Falk', email: 'tove@example.com' }
const idris = { id: 20, name: 'Idris Bell', email: 'idris@example.com' }

const FIELDS = {
  arrives: ['text', 'a date written as text'],
  nights: ['integer', 'a whole number'],
  guestId: ['integer', 'the id of a guest, a whole number'],
  pitchId: ['integer', 'the id of a pitch, a whole number']
}
const RELATIONS = [
  ['Stay', 'guest'],
  ['Stay', 'pitch'],
  ['Guest', 'stays'],
  ['Pitch', 'stays']
]

// Prisma also asks the database a few things about itself; only the questions about rows count.
const asked = (res) => res.sql.filter((sql) => /"(Guest|Stay|Pitch)"/.test(sql))

const stay = (id, guest, pitch, arrives, nights) => ({ id, arrives, nights, guestId: guest.id, pitchId: pitch.id })
// Ids, arrivals and the order in the table all disagree, so only a real sort puts them right.
const booked = [
  stay(51, noor, mill, '2026-07-03', 2),
  stay(52, tove, birch, '2026-09-11', 5),
  stay(53, noor, birch, '2027-04-02', 4),
  stay(54, noor, ridge, '2025-12-29', 1)
]
const rows = { Pitch: [birch, mill, ridge], Guest: [noor, tove, idris], Stay: booked }
const newestFirst = [
  { arrives: '2027-04-02', nights: 4, pitch: { name: 'Birch' } },
  { arrives: '2026-07-03', nights: 2, pitch: { name: 'Mill' } },
  { arrives: '2025-12-29', nights: 1, pitch: { name: 'Ridge' } }
]
const many = Array.from({ length: 9 }, (_, i) =>
  stay(80 + i, tove, [birch, mill, ridge][i % 3], `2026-0${i + 1}-15`, 1)
)
const short = ({ arrives, nights, pitch }) => ({ arrives, nights, pitch })

const una = { name: 'Una Marsh', email: 'una@example.com', arrives: '2026-10-02', nights: 3, pitchId: ridge.id }
const names = (res) => res.tables.Guest.map((guest) => guest.name).sort()
const left = (res) => `Guests afterwards: ${names(res).join(', ')}\nStays afterwards: ${res.tables.Stay.length}`

export const checks = {
  async 'stay-model'(t) {
    const past = await history(t)
    const { found, newest, applied, problem } = await added(t, past, {
      thing: 'Stay',
      has: (contract) => 'id' in columns(contract, 'Stay'),
      missing: 'There is no model called Stay in src/prisma/contract.prisma yet.'
    })
    if (problem) return problem
    const results = await replay(t, [
      { to: `${found.name}^` },
      insert('Pitch', [birch]),
      insert('Guest', [noor]),
      { to: newest.name },
      {
        sql: `SELECT column_name AS name, data_type AS type, is_nullable AS empty FROM information_schema.columns
              WHERE table_schema = 'public' AND table_name = 'Stay' ORDER BY ordinal_position`
      },
      {
        sql: `SELECT pg_get_constraintdef(oid) AS rule FROM pg_constraint WHERE contype <> 'n' AND conrelid = to_regclass('public."Stay"')`
      },
      insert('Stay', [stay(1, noor, birch, '2026-07-03', 2)]),
      insert('Stay', [stay(2, { id: 77 }, birch, '2026-07-04', 2)]),
      insert('Stay', [stay(3, noor, { id: 78 }, '2026-07-05', 2)])
    ])
    if (!results[0].ok || !results[3].ok) {
      return refused(
        t,
        newest,
        results,
        () => 'Prisma could not run your migration on a database with a pitch and a guest in it. Read what it says below.'
      )
    }
    const [, , , , made, rules, , ghostGuest, ghostPitch] = results
    const show = `The table your migrations make for Stay:\n${[
      ...made.rows.map((c) => `${c.name} ${c.type}${c.empty === 'YES' ? '' : ' NOT NULL'}`),
      ...rules.rows.map((r) => r.rule)
    ].join('\n')}`
    const fields = Object.entries(FIELDS).map(([name, [type, words]]) => {
      const column = made.rows.find((c) => c.name === name)
      const message = !column
        ? `The table has no ${name}. When it is in your contract, plan and apply one more migration.`
        : column.type !== type
          ? `${name} should hold ${words}. Look at the type after its name.`
          : column.empty === 'YES'
            ? `The database would accept a stay without ${name}. Every stay has one, so the field should not be optional.`
            : undefined
      return { name: `The field ${name}`, passed: message === undefined, message, output: message && show }
    })
    if (fields.some((r) => !r.passed)) return fields
    const models = past.contract?.domain.namespaces.public.models ?? {}
    const absent = RELATIONS.filter(([model, field]) => !models[model]?.relations?.[field])
    const holds = (name, result, message) => ({
      name,
      passed: !result.ok,
      message: result.ok ? message : undefined,
      output: result.ok ? show : undefined
    })
    return [
      ...fields,
      holds(
        'A stay belongs to a guest who is there',
        ghostGuest,
        'The database took a stay for a guest who is not in it. guestId is only a number so far: something has to say which model it points at.'
      ),
      holds(
        'A stay belongs to a pitch that is there',
        ghostPitch,
        'The database took a stay on a pitch that is not in it. pitchId is only a number so far: something has to say which model it points at.'
      ),
      {
        name: 'The models know each other',
        passed: absent.length === 0,
        message:
          absent.length === 0
            ? undefined
            : `The generated code has no ${absent.map(([model, field]) => `${field} on ${model}`).join(', ')}. The names are in the task, and the code only follows after an emit.`
      },
      applied
    ]
  },

  async 'guest-card'(t) {
    const results = await judge(t, {
      cases: [
        {
          name: 'The card has the guest and every stay, the latest arrival first',
          file: GUESTS,
          fn: 'guestCard',
          args: [noor.email],
          rows,
          ok: (value) =>
            value.id === noor.id &&
            value.name === noor.name &&
            value.email === noor.email &&
            same(value.stays.map(short).map((s) => ({ ...s, pitch: { name: s.pitch.name } })), newestFirst),
          hint: ({ value }) =>
            value === null || value === undefined
              ? 'This guest is in the database, and guestCard gave nothing back.'
              : Array.isArray(value)
                ? 'guestCard gives back a list. An email belongs to one guest, so the card is one object.'
                : !Array.isArray(value.stays)
                  ? 'The card has no list called stays.'
                  : value.stays.length !== newestFirst.length
                    ? 'This guest has three stays, and the card has another number of them.'
                    : !value.stays.every((s) => s.pitch?.name)
                      ? 'Each stay on the card should say which pitch it was on, as pitch with a name.'
                      : !same(value.stays.map((s) => s.arrives), newestFirst.map((s) => s.arrives))
                        ? 'The stays are not in order of arrival, from the latest to the earliest.'
                        : 'The stays are there, but something about them or about the guest is not as in the database.'
        },
        {
          name: 'A pitch on the card is only its name',
          file: GUESTS,
          fn: 'guestCard',
          args: [tove.email],
          rows,
          ok: (value) => value.stays.length === 1 && same(value.stays[0].pitch, { name: 'Birch' }),
          hint: 'The desk only needs the name of the pitch. Its price and the rest should stay in the database.'
        },
        {
          name: 'A guest who never stayed has an empty list',
          file: GUESTS,
          fn: 'guestCard',
          args: [idris.email],
          rows,
          ok: (value) => value.name === idris.name && same(value.stays, []),
          hint: 'This guest is in the database and has not booked yet. The card should still be there, with no stays on it.'
        },
        {
          name: 'An email nobody has gives null',
          file: GUESTS,
          fn: 'guestCard',
          args: ['nobody@example.com'],
          rows,
          ok: (value) => value === null,
          hint: 'With no such guest there is no card, and guestCard should say so with null.'
        },
        {
          name: 'One statement, however many stays',
          file: GUESTS,
          fn: 'guestCard',
          args: [tove.email],
          rows: { ...rows, Stay: many },
          ok: (value, res) => value.stays.length === many.length && asked(res).length === 1,
          hint: (res) =>
            asked(res).length > 1
              ? `This guest has nine stays, and the database was asked ${asked(res).length} times. One question can bring the guest, the stays and the pitches together.`
              : 'This guest has nine stays, and the card has another number of them.',
          output: (res) => `The SQL that was sent:\n${asked(res).join('\n')}`
        }
      ]
    })
    // The other cards say something wrong about the cause when the first one has another shape.
    if (!results[0].passed) return results.slice(0, 1)
    return results.every((r) => r.passed) ? [...results, await types(t, GUESTS)] : results
  },

  async 'first-stay'(t) {
    const cleaned = (res) => res.sql.some((sql) => /^\s*delete/i.test(sql))
    const nothing = (res) => same(names(res), ['Idris Bell', 'Noor Haddad', 'Tove Falk']) && res.tables.Stay.length === booked.length
    const results = await judge(t, {
      cases: [
        {
          name: 'The guest and the stay are both written down',
          file: STAYS,
          fn: 'welcome',
          args: [una],
          rows,
          ok: (value, res) => {
            const guest = res.tables.Guest.find((g) => g.email === una.email)
            const made = res.tables.Stay.filter((s) => s.guestId === guest.id)
            return (
              guest.name === una.name &&
              made.length === 1 &&
              made[0].arrives === una.arrives &&
              made[0].nights === una.nights &&
              made[0].pitchId === una.pitchId &&
              res.tables.Stay.length === booked.length + 1
            )
          },
          hint: 'After the call there should be one new guest, and one new stay with their id, the arrival, the nights and the pitch.',
          output: (res) => `${left(res)}\nThe stays: ${JSON.stringify(res.tables.Stay)}`
        },
        {
          name: 'The answer is the guest, with the stay on it',
          file: STAYS,
          fn: 'welcome',
          args: [{ ...una, name: 'Wim Oster', email: 'wim@example.com', arrives: '2027-01-30', nights: 1, pitchId: mill.id }],
          rows,
          ok: (value) =>
            Number.isInteger(value.id) &&
            value.name === 'Wim Oster' &&
            value.email === 'wim@example.com' &&
            value.stays.length === 1 &&
            value.stays[0].arrives === '2027-01-30' &&
            value.stays[0].nights === 1,
          hint: ({ value }) =>
            value?.stays === undefined
              ? 'The guest comes back without the stay. What a create gives back can bring a relation along, the way a read does.'
              : 'The answer should be the new guest with their id, and stays with the one stay on it.'
        },
        {
          name: 'A pitch that is not there leaves no guest behind',
          file: STAYS,
          fn: 'welcome',
          args: [{ ...una, pitchId: 640 }],
          rows,
          throws: true,
          ok: (_, res) => nothing(res),
          hint: (res) =>
            res.error
              ? 'The stay was refused, but the guest is in the database now, without a stay. Both should go in together, or neither.'
              : 'There is no such pitch, and the call went through as if there were. The error of the database should reach the caller.',
          output: left
        },
        {
          name: 'A stay that fails halfway leaves no guest behind',
          file: STAYS,
          fn: 'welcome',
          args: [una],
          rows,
          failOn: 'INSERT ON Stay',
          throws: true,
          ok: (_, res) => nothing(res) && !cleaned(res),
          hint: (res) =>
            cleaned(res)
              ? 'When the stay was refused, your code took the guest out again with a statement of its own. If the program stops before that line, the guest stays. The database can keep the two together by itself.'
              : res.error
                ? 'The database could not write the stay this time, and the guest stayed behind without one. Looking at the pitch first does not help here: both rows should go in together, or neither.'
                : 'The database could not write the stay, and the call went through as if it had.',
          output: left
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, STAYS)] : results
  }
}
