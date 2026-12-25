import { judge, reads, same, show, types } from '../../shared/checks-lib.mjs'

const TOOLS = 'src/tools.ts'
const SQL = `CREATE TABLE tools (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, depositPence INTEGER NOT NULL,
  working INTEGER NOT NULL DEFAULT 1, note TEXT, addedOn TEXT NOT NULL
)`

const tool = (id, name, kind, depositPence, more = {}) => ({
  id, name, kind, depositPence, working: true, note: null, addedOn: '2026-03-02', ...more
})
const broken = (note) => ({ working: false, note })

const left = (res) => res.tables.tools.map((row) => ({ ...row, working: row.working === 1 }))
const sent = (res, word) => res.sql.filter((sql) => new RegExp(`^\\s*${word}\\b`, 'i').test(sql))
const withSql = (res) =>
  `${show(res)}\n\nSQL that was sent:\n${res.sql.join('\n') || 'none'}`
const withTable = (res) =>
  `${withSql(res)}\n\nThe table now:\n${left(res).map((row) => JSON.stringify(Object.values(row))).join('\n') || 'empty'}`

const NOT_SENT = 'No statement reached the database. A query is only sent when something awaits it.'

const finish = async (t, results) =>
  results.every((r) => r.passed) ? [...results, await types(t, TOOLS)] : results

export const checks = {
  async 'set-working'(t) {
    const rows = {
      tools: [
        tool(3, 'Pole pruner', 'garden', 1700),
        tool(11, 'Jigsaw', 'power', 2200, broken('Handle loose')),
        tool(12, 'Plunge router', 'power', 4800),
        tool(20, 'Spirit level', 'hand', 350, broken(null))
      ]
    }
    const set = (name, args, change, hint) => {
      const before = rows.tools.find((row) => row.id === args[0])
      const expected = before && { ...before, ...change }
      const table = rows.tools.map((row) => (row === before ? expected : row))
      return {
        name,
        file: TOOLS,
        fn: 'setWorking',
        args,
        rows,
        output: withTable,
        ok: (value, res) =>
          same(left(res), table) && (expected ? same(value, expected) : res.kind === 'undefined'),
        hint: (res) => {
          if (res.sql.length === 0) return NOT_SENT
          const now = left(res)
          if (now.length !== rows.tools.length) return 'The number of tools in the table changed. Marking a tool should not add or remove one.'
          if (now.some((row, i) => row.id !== args[0] && !same(row, rows.tools[i]))) {
            return 'Other tools changed too. Look at the table below: the statement should only touch the tool with this number.'
          }
          if (!same(now, table)) return hint
          return Array.isArray(res.value)
            ? 'The table is right, but a list came back. Give back the tool itself, or undefined when there is none.'
            : expected
              ? res.kind === 'undefined'
                ? 'The table is right, but nothing came back. The function should give back the changed tool.'
                : 'The table is right, but what came back is not the whole row as it is now.'
              : 'No tool has this number, so there is nothing to give back. The task says what that should look like.'
        }
      }
    }
    return finish(
      t,
      await judge(t, {
        sql: SQL,
        cases: [
          set('A tool breaks, with a note', [12, false, 'Collet slips'], broken('Collet slips'),
            'This tool should not work any more, and the note that was given should be on it.'),
          set('A broken tool gets a new note', [11, false, 'Handle gone'], broken('Handle gone'),
            'This tool was broken already and had a note. The new note should take its place.'),
          set('A tool is marked broken without a note', [11, false], {},
            'Nobody gave a note this time, so what Marek wrote earlier should still be there.'),
          set('A tool works again', [11, true], { working: true, note: null },
            'The tool works again, so it should be marked that way and the old note should be gone: empty, not a text.'),
          set('A tool works again, and somebody gives a note', [11, true, 'New handle'], { working: true, note: null },
            'The task says that a tool that works has no note, also when one is given.'),
          set('A number nobody has', [13, false, 'Lost'], {}, 'No tool has this number, so the table should stay as it was.')
        ]
      })
    )
  },

  async 'raise-deposits'(t) {
    const rows = {
      tools: [
        tool(2, 'Sabre saw', 'power', 2750),
        tool(4, 'Hoe', 'garden', 400),
        tool(6, 'Tile saw', 'power', 6900, broken('No water')),
        tool(9, 'Paint sprayer', 'power', 0),
        tool(10, 'Dibber', 'garden', 150)
      ]
    }
    const raise = (name, kind, byPence, count) => {
      const start = count === 0 ? { tools: rows.tools.filter((row) => row.kind !== kind) } : rows
      const table = start.tools.map((row) =>
        row.kind === kind ? { ...row, depositPence: row.depositPence + byPence } : row
      )
      return {
        name,
        file: TOOLS,
        fn: 'raiseDeposits',
        args: [kind, byPence],
        rows: start,
        output: withTable,
        ok: (value, res) =>
          same(left(res), table) &&
          value === count &&
          sent(res, 'update').length === 1 &&
          reads(res).length === 0,
        hint: (res) => {
          const now = left(res)
          if (res.sql.length === 0) return NOT_SENT
          if (now.some((row) => typeof row.depositPence !== 'number')) {
            return 'The deposits are texts now. What you gave was written down as it stands, instead of being worked out by the database.'
          }
          if (now.some((row, i) => row.kind !== kind && !same(row, start.tools[i]))) {
            return 'Tools of another kind changed too. Look at the table below.'
          }
          if (now.some((row) => row.kind === kind && row.depositPence === byPence) && !same(now, table)) {
            return 'The deposits were set to the amount itself. The amount should come on top of what each tool had.'
          }
          if (!same(now, table)) {
            return 'Every tool of this kind should have this much more on its deposit, a broken one and one without a deposit included, and nothing else should change.'
          }
          if (reads(res).length > 0) {
            return 'The deposits are right, but they were read into JavaScript first. Two people doing this at once would undo each other. The database can work out each new deposit while it writes.'
          }
          if (sent(res, 'update').length !== 1) {
            return 'The deposits are right, but it took more than one statement. One UPDATE can change every tool of a kind.'
          }
          return 'The deposits are right. Now look at what comes back: it should be how many tools were changed, as a number.'
        }
      }
    }
    return finish(
      t,
      await judge(t, {
        sql: SQL,
        cases: [
          raise('Every tool of one kind goes up', 'power', 325, 3),
          raise('Another kind and another amount', 'garden', 60, 2),
          raise('A kind without any tools', 'hand', 325, 0)
        ]
      })
    )
  },

  async 'remove-tools'(t) {
    const rows = {
      tools: [
        tool(1, 'Pick', 'garden', 900),
        tool(5, 'Wall chaser', 'power', 5400, broken('Motor burnt')),
        tool(6, 'Scythe', 'garden', 1300, broken(null)),
        tool(8, 'Crowbar', 'hand', 450),
        tool(15, 'Fret saw', 'hand', 700, broken('Frame bent'))
      ]
    }
    const ids = (list) => list.map((row) => row.id)
    const kept = (res, list) => same(left(res), list)
    const one = (name, id, there) => {
      const table = rows.tools.filter((row) => row.id !== id)
      return {
        name,
        file: TOOLS,
        fn: 'removeTool',
        args: [id],
        rows,
        output: withTable,
        ok: (value, res) => kept(res, table) && value === there,
        hint: (res) =>
          res.sql.length === 0
            ? NOT_SENT
            : left(res).length < table.length
              ? 'More tools are gone than this one. A delete takes every row its condition lets through, and without a condition that is all of them.'
              : !kept(res, table)
                ? 'The tool with this number should be gone from the table, and all the others still there.'
                : there
                  ? 'The tool is gone, so the function should say true.'
                  : 'No tool has this number, so nothing was removed, and the function should say false. What does the database report about how much it changed?'
      }
    }
    const scrap = (name, list) => {
      const gone = list.filter((row) => !row.working).map((row) => row.name).sort()
      const table = list.filter((row) => row.working)
      return {
        name,
        file: TOOLS,
        fn: 'removeBroken',
        rows: { tools: list },
        output: withTable,
        ok: (value, res) =>
          kept(res, table) &&
          same(value, gone) &&
          sent(res, 'delete').length === 1 &&
          reads(res).length === 0,
        hint: (res) => {
          if (res.sql.length === 0) return NOT_SENT
          if (table.some((row) => !ids(left(res)).includes(row.id))) {
            return 'Tools that work are gone too. Look at the table below, and at the condition of your delete.'
          }
          if (!kept(res, table)) return 'Every tool that does not work should be gone, with or without a note. Some are still there.'
          if (reads(res).length > 0 || sent(res, 'delete').length !== 1) {
            return 'It took more than one statement. In between, somebody could mark another tool broken, and then the list and the table disagree. The names can come from the delete itself.'
          }
          if (Array.isArray(res.value) && res.value.some((v) => typeof v !== 'string')) {
            return 'The list should hold only the names, each a plain text.'
          }
          return Array.isArray(res.value) && same([...res.value].sort(), gone)
            ? 'These are the right names, in the wrong order. The task says how the list is sorted.'
            : 'The right tools are gone. What comes back should be the list of their names, empty when nothing was removed.'
        }
      }
    }
    return finish(
      t,
      await judge(t, {
        sql: SQL,
        cases: [
          one('One tool is removed', 8, true),
          one('A number nobody has', 9, false),
          scrap('Everything broken goes, and nothing else', rows.tools),
          scrap('Nothing is broken', rows.tools.filter((row) => row.working))
        ]
      })
    )
  }
}
