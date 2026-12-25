import { database, fail, judge, query, same, types } from '../../shared/checks-lib.mjs'

const GUESTS = 'src/guests.ts'

const wren = {
  id: 4,
  name: 'Wren Tolley',
  email: 'wren@field.test',
  phone: '0191 555 0101',
  createdAt: '2025-06-02T09:15:00.000Z'
}
const otis = {
  id: 9,
  name: 'Otis Vane',
  email: 'otis@field.test',
  phone: null,
  createdAt: '2025-07-19T16:40:00.000Z'
}

const TEXT = /^(text|character varying)$/
const HOLDS = {
  name: [TEXT, 'text'],
  email: [TEXT, 'text'],
  phone: [TEXT, 'text'],
  createdAt: [/^timestamp/, 'a moment in time']
}

const guests = (res) => [...res.tables.Guest].sort((a, b) => a.id - b.id)
const known = ({ name, email, phone }) => ({ name, email, phone })
const writes = (res) => res.sql.filter((sql) => /"?Guest"?/.test(sql))
const table = (res) =>
  `The table Guest afterwards:\n${JSON.stringify(
    guests(res).map(({ createdAt, ...rest }) => rest),
    null,
    2
  )}`
const back = (res) => `came back: ${JSON.stringify(res.value) ?? 'undefined'}`

export const checks = {
  async 'guest-model'(t) {
    const { dir, problem } = await database(t)
    if (problem) return problem
    const [{ columns, rules }] = await query(
      t,
      dir,
      `SELECT
         (SELECT coalesce(json_agg(json_build_object('name', column_name, 'type', data_type, 'empty', is_nullable = 'YES', 'default', column_default)), '[]')
          FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'Guest') AS columns,
         (SELECT coalesce(json_agg(json_build_object('type', contype, 'rule', pg_get_constraintdef(oid))), '[]')
          FROM pg_constraint WHERE conrelid = to_regclass('public."Guest"') AND contype <> 'n') AS rules`
    )
    if (!columns.length) {
      return fail(
        'There is a table for guests',
        'Your contract has no model called Guest yet. The name counts letter for letter, with a capital G.'
      )
    }
    const show = `The table Prisma made for Guest:\n${[
      ...columns.map(
        (c) =>
          `${c.name} ${c.type}${c.empty ? '' : ' NOT NULL'}${c.default ? ` DEFAULT ${c.default}` : ''}`
      ),
      ...rules.map((r) => r.rule)
    ].join('\n')}`
    const result = (name, message) => ({
      name,
      passed: !message,
      message: message || undefined,
      output: message ? show : undefined
    })
    const column = (name) => columns.find((c) => c.name === name)

    const id = column('id')
    const fields = [
      result(
        'The field id',
        !id
          ? 'Guest has no field called id yet.'
          : !rules.some((r) => r.type === 'p' && r.rule === 'PRIMARY KEY (id)')
            ? 'Nothing says that id is what identifies a guest. Compare the line with the one in Pitch.'
            : id.type !== 'integer' || !/nextval/.test(id.default ?? '')
              ? 'The database should number the guests by itself. Compare the line with the one in Pitch.'
              : ''
      ),
      ...Object.entries(HOLDS).map(([name, [type, words]]) => {
        const it = column(name)
        const near = columns.find(
          (c) => c.name.toLowerCase().replace(/_/g, '') === name.toLowerCase()
        )
        return result(
          `The field ${name}`,
          !it
            ? near
              ? `Guest has a field called ${near.name}. The rest of the code calls it ${name}, letter for letter.`
              : `Guest has no field called ${name} yet.`
            : !type.test(it.type)
              ? `${name} should hold ${words}. Look at the type after its name.`
              : name !== 'phone' && it.empty
                ? `The database would accept a guest without a value for ${name}. Only the phone may be missing.`
                : name === 'phone' && !it.empty
                  ? 'The database insists on a phone for every guest. Not everybody gives Rosalind a number, and then there should be no value at all.'
                  : ''
        )
      })
    ]
    if (fields.some((r) => !r.passed)) return fields
    const unique = rules.filter((r) => r.type === 'u').map((r) => r.rule)
    const other = unique.find((rule) => rule !== 'UNIQUE (email)')
    const made = column('createdAt').default ?? ''
    return [
      ...fields,
      result(
        'Only the email belongs to one guest',
        !unique.includes('UNIQUE (email)')
          ? 'The database would accept two guests with the same email, and then Mina is in there twice again.'
          : other
            ? `The database also has the rule ${other}. Two guests may share anything but their email.`
            : ''
      ),
      result(
        'The database fills in createdAt',
        /now\(\)|current_timestamp|(transaction|statement|clock)_timestamp/i.test(made)
          ? ''
          : made
            ? 'Every guest would get the same createdAt. It should be the moment each one goes in.'
            : 'The database has nothing to fill in for createdAt, so a program that does not bring one is refused. The lesson has a singer whose joinedAt fills itself in.'
      )
    ]
  },

  async 'add-guest'(t) {
    const lena = { name: 'Lena Marsh', email: 'lena@field.test', phone: '0191 555 0177' }
    const hugo = { name: 'Hugo Pell', email: 'hugo@field.test' }
    const matches = (value, res, guest) => {
      const row = guests(res).at(-1)
      return (
        guests(res).length === 3 &&
        same(value, row) &&
        same(known(row), { phone: null, ...guest }) &&
        Math.abs(Date.now() - Date.parse(row.createdAt)) < 10 * 60000
      )
    }
    const hint = (res) => {
      const { value } = res
      const row = guests(res).at(-1)
      if (guests(res).length !== 3) {
        return value === undefined
          ? 'addGuest was done before a new row was in the table, and it gave nothing back. Your function should wait for the query and return what it answers.'
          : 'One call should add one row to the table.'
      }
      if (value === undefined || value === null)
        return 'The guest is in the table, but addGuest gives nothing back.'
      if (Array.isArray(value)) return 'addGuest should give back one guest, not a list.'
      if (row.phone !== null && row.phone !== lena.phone)
        return 'This guest gave no phone, and the table has something in its place. No phone should be no value at all.'
      if (value.id === undefined || value.createdAt === undefined) {
        return 'The row is in the table, but what came back is not the whole row. The id and createdAt are what the database filled in.'
      }
      return 'What came back is not the row that is in the table now, or the row does not have what the guest gave.'
    }
    const results = await judge(t, {
      cases: [
        {
          name: 'A guest with a phone comes back as the row in the table',
          file: GUESTS,
          fn: 'addGuest',
          args: [lena],
          rows: { Guest: [wren, otis] },
          ok: (value, res) => matches(value, res, lena),
          hint
        },
        {
          name: 'A guest without a phone has null there',
          file: GUESTS,
          fn: 'addGuest',
          args: [hugo],
          rows: { Guest: [wren, otis] },
          ok: (value, res) => matches(value, res, hugo),
          hint
        },
        {
          name: 'An email that is taken is refused, out loud',
          file: GUESTS,
          fn: 'addGuest',
          args: [{ ...lena, email: wren.email }],
          rows: { Guest: [wren, otis] },
          throws: true,
          ok: (value, res) => same(guests(res), [wren, otis]),
          hint: (res) =>
            same(guests(res), [wren, otis])
              ? 'The email is taken, so nobody was added, but the caller never hears about it. Let the error of the database go on.'
              : guests(res).length > 2
                ? 'Two guests have the same email now. That is the rule from Task 1.'
                : 'The email belongs to a guest who was there already, and your call changed that guest.',
          output: (res) => `${back(res)}\n${table(res)}`
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, GUESTS)] : results
  },

  async 'import-guests'(t) {
    const nell = { name: 'Nell Ashby', email: 'nell@field.test', phone: '0191 555 0133' }
    const otherWren = { name: 'Wren Tolley', email: 'w.tolley@field.test' }
    const list = [{ name: 'W. Tolley', email: wren.email }, nell, otherWren]
    const before = [wren, otis]
    const added = (res) =>
      guests(res)
        .filter((g) => !before.some((b) => b.id === g.id))
        .map(known)
    const untouched = (res) => before.every((b) => guests(res).some((g) => same(g, b)))
    const output = (res) => `${back(res)}\n${table(res)}`
    const hint = (res) =>
      !untouched(res)
        ? 'A guest who was there already is changed or gone. They should stay exactly as they are.'
        : typeof res.value !== 'number'
          ? 'importGuests should give back a number: how many guests were new.'
          : added(res).length !== res.value
            ? 'The number that came back is not the number of guests that went in.'
            : 'The wrong guests went in. Compare the emails of the list with the table below: each new email belongs in it once, with what the list says about that guest first.'
    const mine = { file: GUESTS, fn: 'importGuests', rows: { Guest: before }, output, hint }
    const results = await judge(t, {
      cases: [
        {
          ...mine,
          name: 'Only the guests with a new email go in',
          args: [list],
          ok: (value, res) =>
            value === 2 && untouched(res) && same(added(res), [nell, { ...otherWren, phone: null }])
        },
        {
          ...mine,
          name: 'An email that is in the list twice goes in once, the first one',
          args: [
            [
              nell,
              { ...nell, name: 'N. Ashby', phone: '0191 555 0999' },
              { ...nell, name: 'Nelly' }
            ]
          ],
          ok: (value, res) => value === 1 && untouched(res) && same(added(res), [nell])
        },
        {
          ...mine,
          name: 'A list with nobody new gives 0',
          args: [[{ name: 'Otis', email: otis.email, phone: '1' }]],
          ok: (value, res) => value === 0 && same(guests(res), before)
        },
        {
          ...mine,
          name: 'An empty list gives 0',
          args: [[]],
          ok: (value, res) => value === 0 && same(guests(res), before)
        },
        {
          ...mine,
          name: 'The whole list travels in one statement',
          args: [list],
          ok: (_, res) => writes(res).length === 1,
          hint: (res) =>
            writes(res).some((sql) => /^\s*select/i.test(sql))
              ? 'Your code reads the guests first and writes afterwards. Somebody can be added between the two, so leave the comparing to the statement that writes.'
              : 'The list was sent in several statements. A long list should cost one trip to the database.',
          output: (res) =>
            `Statements about Guest that were sent: ${writes(res).length}\n${writes(res).join('\n')}`
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, GUESTS)] : results
  }
}
