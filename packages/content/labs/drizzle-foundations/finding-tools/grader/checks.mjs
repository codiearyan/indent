import { judge, reads, same, show, types } from '../../shared/checks-lib.mjs'

const TOOLS = 'src/tools.ts'
const SQL = `CREATE TABLE tools (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, depositPence INTEGER NOT NULL,
  working INTEGER NOT NULL DEFAULT 1, note TEXT, addedOn TEXT NOT NULL
)`

const tool = (id, name, kind, depositPence, more = {}) => ({
  id,
  name,
  kind,
  depositPence,
  working: true,
  note: null,
  addedOn: '2026-03-02',
  ...more
})
const byId = (list) => [...list].sort((a, b) => a.id - b.id)
const names = (value) => (Array.isArray(value) ? value.map((t) => t?.name) : value)
const withSql = (res, value = res.value) =>
  `${show({ ...res, value })}\n\nSQL that was sent:\n${res.sql.join('\n') || 'none'}`

/** The part of the last SELECT that picks rows, so a check can see what the database was asked. */
const where = (res) => /\bwhere\b([\s\S]*)$/i.exec(reads(res).at(-1) ?? '')?.[1] ?? ''
const NOT_SENT = 'No question reached the database. A query is only sent when something awaits it.'

const finish = async (t, results) =>
  results.every((r) => r.passed) ? [...results, await types(t, TOOLS)] : results

export const checks = {
  async 'tool-by-id'(t) {
    const nailer = tool(14, 'Nail gun', 'power', 5200, { note: 'Ask for the goggles' })
    const rows = {
      tools: [tool(3, 'Hand saw', 'hand', 600), nailer, tool(21, 'Lawn edger', 'garden', 900)]
    }
    const one = (name, id, expected, hint) => ({
      name,
      file: TOOLS,
      fn: 'toolById',
      args: [id],
      rows,
      output: (res) => withSql(res),
      ok: (value, res) =>
        (expected ? same(value, expected) : res.kind === 'undefined') && where(res) !== '',
      hint: (res) =>
        reads(res).length === 0
          ? NOT_SENT
          : where(res) === ''
            ? 'The SQL below asks for every tool in the table. Let the database pick out the one with this number.'
            : res.value?.id === id
              ? 'This is the right tool, but not the row the table describes: a column is missing, or a value has another type than Tool says.'
              : hint(res)
    })
    return finish(
      t,
      await judge(t, {
        sql: SQL,
        cases: [
          one('A tool is found by its number', 14, nailer, ({ value, kind }) =>
            Array.isArray(value)
              ? 'A list came back. A number belongs to one tool, so give back that tool itself.'
              : kind === 'undefined'
                ? 'There is a tool with this number, but nothing came back.'
                : 'This is not the tool with this number, or not its whole row. Look at what your query compares.'
          ),
          one(
            'Another number gives another tool',
            3,
            rows.tools[0],
            () =>
              'This number belongs to another tool than the first one. Look at what your query compares.'
          ),
          one('A number nobody has gives undefined', 15, undefined, ({ value }) =>
            Array.isArray(value)
              ? 'A list came back, also when no tool has the number. The task asks for undefined then.'
              : 'No tool has this number, so there is nothing to give back. The task says what that should look like.'
          )
        ]
      })
    )
  },

  async 'search-tools'(t) {
    const rows = {
      tools: [
        tool(1, 'Wet grinder', 'power', 6100),
        tool(2, 'Ruler 500 mm', 'hand', 300),
        tool(3, 'USB-C lead', 'power', 200),
        tool(4, 'Angle grinder', 'power', 4100),
        tool(5, '50% scale ruler', 'hand', 450),
        tool(6, "Cooper's adze", 'hand', 2300),
        tool(7, 'USB_C tester', 'power', 1100),
        tool(8, 'Danger! tape', 'hand', 100),
        tool(9, 'Hinge jig 35\\8', 'hand', 700),
        tool(10, 'Grinder stand', 'hand', 1900),
        tool(11, 'Mixer 20%-80%', 'power', 5400),
        tool(12, 'Mixer 20%-80 rpm', 'power', 5200)
      ]
    }
    // A name with the sign in it that is gone from the answer is another mistake than one too many.
    const sign = (hint) => (res) =>
      res.value.length > 0
        ? hint
        : /\bescape\b/i.test(where(res))
          ? 'One name has this text in it, and it was not found. The text was prepared for the pattern, so look at what your code makes of these signs, one replacement after the other, and at the sign the SQL below names after escape.'
          : 'One name has this text in it, and it was not found. The SQL below does not say that any sign of the pattern is special, so look at what was put into the pattern.'
    const search = (name, text, ids, hint) => {
      const expected = ids.map((id) => rows.tools.find((r) => r.id === id))
      return {
        name,
        file: TOOLS,
        fn: 'searchTools',
        args: [text],
        rows,
        onError: (error) =>
          /near "ilike"/i.test(error)
            ? 'SQLite does not know ilike. The lesson says how its own way to compare a text with a pattern treats big and small letters.'
            : /syntax error|unrecognized token|incomplete input|unterminated/i.test(error)
              ? 'The database could not read the SQL. Look at what stands around the text in it, and whether the text travels as a value or became part of the SQL.'
              : /column index out of range/.test(error)
                ? 'The ? in the SQL below stands between quotes. There it is a question mark and not the place of a value. Whatever goes around the text has to travel together with it.'
                : /ESCAPE expression/i.test(error)
                  ? 'SQLite wants exactly one sign after escape. The SQL below shows what it got.'
                  : undefined,
        output: (res) => withSql(res, names(res.value)),
        ok: (value, res) => same(value, expected) && where(res) !== '',
        hint: (res) =>
          reads(res).length === 0
            ? NOT_SENT
            : !Array.isArray(res.value)
              ? 'searchTools should give back a list of tools.'
              : where(res) === ''
                ? 'The SQL below asks for every tool in the table. The looking should happen in the database, not in JavaScript.'
                : expected.length > 1 && same(byId(res.value), byId(expected))
                  ? 'These are the right tools in the wrong order. The task says how the list is sorted.'
                  : typeof hint === 'function'
                    ? hint(res)
                    : hint
      }
    }
    return finish(
      t,
      await judge(t, {
        sql: SQL,
        cases: [
          search(
            'A piece of the name is enough, in big or small letters',
            'GRIND',
            [4, 10, 1],
            'Three names have this text in them: one at the start and two further on. Each should be in the list as a whole row.'
          ),
          search(
            'A text that no name has',
            'crane',
            [],
            'No name has this text in it, so the list should be empty.'
          ),
          search(
            'A quote in the text',
            "r's",
            [6],
            'One name has exactly this text in it. A quote is a sign like any other for whoever types it.'
          ),
          search(
            'A percent sign is just a sign',
            '50%',
            [5],
            sign(
              'Only one name has a percent sign after the 50. For LIKE that sign means "anything", so the text has to be prepared before it goes into the pattern.'
            )
          ),
          search(
            'A sign that is typed twice',
            '20%-80%',
            [11],
            sign(
              'This text has two percent signs in it, and only one name has them both. Look at what happens to the second one.'
            )
          ),
          search(
            'An underscore is just a sign',
            'b_c',
            [7],
            sign(
              'Only one name has an underscore in that place. For LIKE it means "any one sign", so it needs the same care as the percent sign.'
            )
          ),
          search(
            'An exclamation mark is just a sign',
            'r!',
            [8],
            'One name has an exclamation mark after an r. If that is the sign you escape with, somebody can still type it, so it needs care too, before the others.'
          ),
          search(
            'A backslash is just a sign',
            '35\\',
            [9],
            'One name has a backslash after the 35. If that is the sign you escape with, somebody can still type it, so it needs care too, before the others.'
          )
        ]
      })
    )
  },

  async 'find-tools'(t) {
    const rows = {
      tools: [
        tool(1, 'Bow saw', 'garden', 2650),
        tool(2, 'Chipper', 'garden', 2651),
        tool(3, 'Rake', 'garden', 0),
        tool(4, 'Lopper', 'garden', 1200, { working: false, note: 'Blunt' }),
        tool(5, 'Mitre saw', 'power', 2900),
        tool(6, 'Clamp', 'hand', 400),
        tool(7, 'Heat gun', 'power', 2100, { working: false, note: 'Smells' }),
        tool(8, 'Mini digger', 'power', 1_250_000)
      ]
    }
    const COLUMN = { kind: 'kind', maxDepositPence: 'depositPence', workingOnly: 'working' }
    const find = (name, filters, ids, hint) => {
      const asked = Object.keys(filters).filter((key) => filters[key] !== false)
      const inJavaScript = (res) => asked.filter((key) => !where(res).includes(COLUMN[key]))
      return {
        name,
        file: TOOLS,
        fn: 'findTools',
        args: [filters],
        rows,
        onError: (error) =>
          /cannot be bound/.test(error)
            ? 'A filter that nobody gave still went to the database, with undefined as its value. Leave the whole condition out then.'
            : undefined,
        output: (res) => withSql(res, names(res.value)),
        ok: (value, res) =>
          same(
            byId(value),
            rows.tools.filter((r) => ids.includes(r.id))
          ) &&
          reads(res).length > 0 &&
          inJavaScript(res).length === 0,
        hint: (res) =>
          reads(res).length === 0
            ? NOT_SENT
            : !Array.isArray(res.value)
              ? 'findTools should give back a list of tools.'
              : same(
                    byId(res.value),
                    rows.tools.filter((r) => ids.includes(r.id))
                  )
                ? `These are the right tools, but the SQL below does not mention ${inJavaScript(res).join(' and ')} in its where. The database sent rows that JavaScript had to throw away again.`
                : asked.length > 1 && inJavaScript(res).length > 0
                  ? `The filters were ${asked.join(', ')}, but the where of the SQL below says nothing about ${inJavaScript(res).join(' and ')}. A query has one where, and every condition belongs in it.`
                  : typeof hint === 'function'
                    ? hint(res)
                    : hint
      }
    }
    return finish(
      t,
      await judge(t, {
        sql: SQL,
        cases: [
          find(
            'No filters at all',
            {},
            [1, 2, 3, 4, 5, 6, 7, 8],
            'Nobody asked for anything special, so every tool should come back.'
          ),
          find(
            'Only a kind',
            { kind: 'power' },
            [5, 7, 8],
            'Only a kind was given. The deposit and whether a tool works should not matter then.'
          ),
          find(
            'A kind and a highest deposit',
            { kind: 'garden', maxDepositPence: 2650 },
            [1, 3, 4],
            'Every tool in the list should be of this kind and have a deposit up to this amount, the amount itself included. A broken one counts too, because nobody asked for working tools only.'
          ),
          find('A highest deposit of nothing', { maxDepositPence: 0 }, [3], (res) =>
            res.value.length === 0
              ? 'One tool costs no deposit at all, and it is not in the list. Zero is an amount too, and the amount itself is included.'
              : 'Somebody without a penny asks what they can borrow. Zero is a number like any other here, so look at how your code decides that a filter was left out.'
          ),
          find(
            'Only tools that work',
            { workingOnly: true },
            [1, 2, 3, 5, 6, 8],
            'With workingOnly, every tool that works belongs in the list, and no other.'
          ),
          find(
            'workingOnly turned off',
            { workingOnly: false },
            [1, 2, 3, 4, 5, 6, 7, 8],
            'Turned off means that it does not matter whether a tool works. It does not mean that somebody is looking for broken ones.'
          ),
          find(
            'All three together',
            { kind: 'garden', maxDepositPence: 2650, workingOnly: true },
            [1, 3],
            'All three filters were given, and a tool has to meet every one of them.'
          )
        ]
      })
    )
  },

  async 'newest-tools'(t) {
    const on = (id, name, addedOn) => tool(id, name, 'hand', 500, { addedOn })
    const rows = {
      tools: [
        on(2, 'Awl', '2026-02-20'),
        on(3, 'Bradawl', '2026-03-09'),
        on(4, 'Trowel', '2026-01-15'),
        on(5, 'Mallet', '2026-03-09'),
        on(7, 'Hacksaw', '2025-12-30'),
        on(8, 'Spokeshave', '2026-01-15'),
        on(9, 'Pliers', '2026-03-09'),
        on(12, 'Rasp', '2026-01-15')
      ]
    }
    const sorted = [...rows.tools].sort((a, b) => b.addedOn.localeCompare(a.addedOn) || b.id - a.id)
    // Skipping is part of the question too: `offset`, or the short form `limit 4, 2`.
    const cut = (sql, page) =>
      /\blimit\b/i.test(sql) && (page === 1 || /\boffset\b|\blimit\b[^()]*,/i.test(sql))
    const line = (row) => `${row?.addedOn}  ${row?.id}  ${row?.name}`
    const get = (name, page, size, hint) => {
      const expected = sorted.slice((page - 1) * size, page * size)
      return {
        name,
        file: TOOLS,
        fn: 'newestTools',
        args: [{ page, size }],
        rows,
        output: (res) => withSql(res, Array.isArray(res.value) ? res.value.map(line) : res.value),
        ok: (value, res) => same(value, expected) && reads(res).every((sql) => cut(sql, page)),
        hint: (res) => {
          const { value } = res
          if (reads(res).length === 0) return NOT_SENT
          if (!Array.isArray(value)) return 'newestTools should give back a list of tools.'
          if (same(value, expected)) {
            return 'This is the right page, but the SQL below brings more tools than that, and the page was cut out of them in JavaScript. The database can leave out what comes before the page and what comes after it.'
          }
          if (value.length > size)
            return 'There are more tools here than fit on a page of this size.'
          if (same(value, sorted.slice(page * size, (page + 1) * size))) {
            return 'This is the page after the one that was asked for. The first page has number 1: how many tools come before it?'
          }
          if (
            value.length > 0 &&
            same(
              value.map((v) => v?.addedOn),
              expected.map((e) => e.addedOn)
            )
          ) {
            return 'The days are right, but tools that came in on the same day are not in the order the task asks for. Without a second rule the database may put them in any order, and a tool can show up on two pages or on none.'
          }
          return hint
        }
      }
    }
    return finish(
      t,
      await judge(t, {
        sql: SQL,
        cases: [
          get(
            'The first page',
            1,
            2,
            'The first page should start with the tools that came in last.'
          ),
          get(
            'The second page goes on where the first one stopped',
            2,
            2,
            'The second page should start right after the last tool of the first page.'
          ),
          get(
            'A page of another size',
            2,
            5,
            'Here a page has another size. Look at how many tools your query skips.'
          ),
          get(
            'A page after the last tool',
            4,
            3,
            'There are no tools left for this page, so the list should be empty.'
          )
        ]
      })
    )
  }
}
