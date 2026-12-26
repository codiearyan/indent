import { copyFile } from 'node:fs/promises'
import { join } from 'node:path'
import { judge, reads, same, sandbox, types } from '../../shared/checks-lib.mjs'

const RELATIONS = 'src/relations.ts'
const MEMBERS = 'src/members.ts'
const PEEK = '.grader/peek.mjs'

const SQL = `
CREATE TABLE tools (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, depositPence INTEGER NOT NULL,
  working INTEGER NOT NULL DEFAULT true, note TEXT, addedOn TEXT NOT NULL,
  shelf TEXT NOT NULL DEFAULT 'unsorted'
);
CREATE TABLE members (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, joinedOn TEXT NOT NULL
);
CREATE TABLE loans (
  id INTEGER PRIMARY KEY, toolId INTEGER NOT NULL REFERENCES tools(id),
  memberId INTEGER NOT NULL REFERENCES members(id),
  lentOn TEXT NOT NULL, dueOn TEXT NOT NULL, returnedOn TEXT
)`

const tool = (id, name, kind, more) => ({
  id,
  name,
  kind,
  depositPence: 1240,
  working: true,
  note: null,
  addedOn: '2026-01-10',
  shelf: 'unsorted',
  ...more
})
const member = (id, name) => ({ id, name, email: `m${id}@test.example`, joinedOn: '2026-01-11' })
const loan = (id, toolId, memberId, lentOn, dueOn, returnedOn = null) => ({
  id,
  toolId,
  memberId,
  lentOn,
  dueOn,
  returnedOn
})

const spade = tool(4, 'Spade', 'garden', { shelf: 'G', depositPence: 905 })
const jigsaw = tool(9, 'Jigsaw', 'power', { working: false, note: 'Blade dull' })
const clamp = tool(15, 'Clamp', 'hand')
const anya = member(23, 'Anya Holt')
const bram = member(22, 'Bram Osei')
const cato = member(21, 'Cato Lind')
const dora = member(28, 'Dora Pike')

const first = loan(2, spade.id, bram.id, '2026-02-01', '2026-03-20')
const back = loan(3, clamp.id, bram.id, '2026-03-02', '2026-03-09', '2026-03-08')
const latest = loan(5, jigsaw.id, bram.id, '2026-03-10', '2026-03-17')
const oldest = loan(6, jigsaw.id, bram.id, '2026-01-20', '2026-01-27', '2026-01-26')
const anyas = loan(8, clamp.id, anya.id, '2026-03-11', '2026-03-18')
const catos = loan(11, spade.id, cato.id, '2026-01-12', '2026-01-19', '2026-01-19')

const library = {
  tools: [spade, jigsaw, clamp],
  members: [cato, bram, anya, dora],
  loans: [first, back, latest, oldest, anyas, catos]
}

async function peeking(t) {
  const dir = await sandbox(t, SQL)
  await copyFile(t.chapterPath('grader/peek.mjs'), join(dir, PEEK))
  return dir
}

const onError = (error) =>
  /relations -> /.test(error)
    ? 'src/relations.ts does not load. The message below names the relation, and says what is wrong with it.'
    : /reading 'find/.test(error)
      ? 'db.query knows no tables. The relations from Task 1 have to reach drizzle in src/db.ts.'
      : /Unknown relation "/.test(error)
        ? 'A relation you ask for is not there. The message below says which one. Compare it with the names in src/relations.ts.'
        : /Unknown relational/.test(error)
          ? 'You use a name at a level that does not know it. The message below says which one. Which table do you stand on there, the member, the loan or the tool?'
          : /Cannot convert undefined or null to object/.test(error)
            ? 'A plain null stands where Drizzle wants a condition. A column with nothing in it needs a condition of its own, as in SQL.'
            : 'Your function threw an error. Read it below.'

/** The cases build on each other, so what comes after the first problem would only distract. */
const upToFirstProblem = (results) => {
  const at = results.findIndex((r) => !r.passed)
  return at < 0 ? results : results.slice(0, at + 1)
}
const finish = async (t, results, last) => {
  const shown = upToFirstProblem(results)
  return shown.every((r) => r.passed) ? [...shown, await last()] : shown
}
/** One line per loan or member, so the order is easy to see. */
const byLine = ({ kind, value }) => {
  if (kind === 'undefined') return 'undefined'
  if (Array.isArray(value)) return value.map((row) => JSON.stringify(row)).join('\n') || '[]'
  if (!Array.isArray(value?.loans)) return JSON.stringify(value, null, 2)
  const { loans, ...rest } = value
  return [JSON.stringify(rest), 'loans:', ...loans.map((l) => `  ${JSON.stringify(l)}`)].join('\n')
}
const sorted = (list) => [...list].sort((a, b) => a.id - b.id)

export const checks = {
  async relations(t) {
    const many = (name, fn, id, loans, whose) => ({
      name,
      file: PEEK,
      fn,
      args: [id],
      rows: library,
      onError,
      ok: (value) => same(sorted(value.loans), sorted(loans)),
      hint: ({ value }) =>
        value?.loans !== undefined && !Array.isArray(value.loans)
          ? `${whose} can have more than one loan, and this relation gives only one of them.`
          : `The loans of ${whose.toLowerCase()} are not the right ones. A loan names its tool and its member by id: which column ties it to which?`
    })
    const one = (name, fn, key, row) => ({
      name,
      file: PEEK,
      fn,
      args: [latest.id],
      rows: library,
      onError,
      ok: (value) => same(value[key], row),
      hint: ({ value }) =>
        Array.isArray(value?.[key])
          ? `A loan has one ${key}, and this relation gives a list.`
          : `The ${key} of a loan is not the right one. Which column of the loan holds its id, and which column does that point at?`
    })
    const results = await judge(t, {
      dir: await peeking(t),
      cases: [
        {
          name: 'db knows the relations',
          file: PEEK,
          fn: 'tablesOfQuery',
          rows: library,
          onError,
          ok: (value) => ['loans', 'members', 'tools'].every((name) => value.includes(name)),
          hint: 'db.query knows no tables yet. Describing the relations is one half, and handing them to drizzle in src/db.ts is the other.'
        },
        many(
          'A member has loans',
          'memberWithLoans',
          bram.id,
          [first, back, latest, oldest],
          'A member'
        ),
        one('A loan has a member', 'loanWithMember', 'member', bram),
        one('A loan has a tool', 'loanWithTool', 'tool', jigsaw),
        many('A tool has loans', 'toolWithLoans', jigsaw.id, [latest, oldest], 'A tool')
      ]
    })
    return finish(t, results, () =>
      types(t, RELATIONS, {
        'src/relations.check.ts': {
          source: 'grader/types/relations.check.ts',
          message:
            'TypeScript thinks that a loan may have no member or no tool. The table says it always has both, and a relation can say so too.'
        }
      })
    )
  },

  async 'member-card'(t) {
    const card = {
      ...bram,
      loans: [
        { ...latest, tool: jigsaw },
        { ...back, tool: clamp },
        { ...first, tool: spade },
        { ...oldest, tool: jigsaw }
      ]
    }
    const at = (more) => ({ file: MEMBERS, fn: 'memberCard', rows: library, onError, ...more })
    const results = await judge(t, {
      sql: SQL,
      cases: [
        at({
          name: 'The card of a member with four loans',
          args: [bram.id],
          ok: (value) => same(value, card),
          output: byLine,
          hint: ({ value }) => {
            if (value === undefined || value === null) {
              return 'This member is in the library, and memberCard found nobody. Look at how you pick the member.'
            }
            if (Array.isArray(value))
              return 'memberCard should give back one member, and not a list.'
            if (value.id !== bram.id)
              return 'This is the card of somebody else. Look at how you pick the member.'
            if (!Array.isArray(value.loans))
              return 'The card has no list called loans. Ask for the relation along with the member.'
            if (value.loans.length !== card.loans.length) {
              return "The number of loans is wrong. The card shows every loan of this member, returned or not, and nobody else's."
            }
            if (
              value.loans.some(
                (l) =>
                  !same(
                    l.tool,
                    library.tools.find((x) => x.id === l.toolId)
                  )
              )
            ) {
              return 'Each loan should come with its whole tool, under the key tool. Look at what you ask for inside loans.'
            }
            return same(sorted(value.loans), sorted(card.loans))
              ? 'The right loans, in another order. The newest is the one that was lent last.'
              : 'Something is missing from the member or from a loan. Both come with all their columns.'
          }
        }),
        at({
          name: 'One statement for the whole card',
          args: [bram.id],
          ok: (value, res) => reads(res).length === 1,
          output: (res) => `The SQL that was sent:\n${res.sql.join('\n\n')}`,
          hint: 'memberCard asks the database more than once. The member, the loans and the tools can come back from one question.'
        }),
        at({
          name: 'A member who never borrowed anything',
          args: [dora.id],
          ok: (value) => same(value, { ...dora, loans: [] }),
          hint: 'This member is in the library and has no loans. The card should be there, with an empty list.'
        }),
        at({
          name: 'Nobody with that id',
          args: [404],
          ok: (value, res) => res.kind === 'undefined',
          hint: 'There is no member with this id. Then memberCard should give back undefined.'
        })
      ]
    })
    return finish(t, results, () => types(t, MEMBERS))
  },

  async 'open-cards'(t) {
    const expected = [
      { name: 'Anya Holt', loans: [{ dueOn: anyas.dueOn, tool: { name: 'Clamp' } }] },
      {
        name: 'Bram Osei',
        loans: [
          { dueOn: latest.dueOn, tool: { name: 'Jigsaw' } },
          { dueOn: first.dueOn, tool: { name: 'Spade' } }
        ]
      }
    ]
    const open = (l) => l.returnedOn === null
    const results = await judge(t, {
      dir: await peeking(t),
      cases: [
        {
          name: 'The members who have something out, with what they have',
          file: MEMBERS,
          fn: 'openCards',
          rows: library,
          onError,
          ok: (value) => same(value, expected),
          output: byLine,
          hint: ({ value }) => {
            if (!Array.isArray(value))
              return 'openCards should give back a list, one object per member.'
            if (value.some((m) => !same(Object.keys(m).sort(), ['loans', 'name']))) {
              return 'Each member should have two keys, name and loans, and nothing else. Say which columns you want.'
            }
            const names = value.map((m) => m.name)
            if (names.includes('Dora Pike') || names.includes('Cato Lind')) {
              return 'Somebody is in the list who has nothing out. A member belongs here because of a loan that is still open.'
            }
            const loans = value.flatMap((m) => m.loans)
            if (names.length < 2)
              return 'A member who has a tool at home is missing. Look at how you pick the members.'
            if (names.length > 2)
              return 'A member is in the list more than once. One card per member, with the loans inside.'
            if (loans.length > library.loans.filter(open).length) {
              return 'A loan that came back is still on a card. Picking the members does not pick their loans: each has a condition of its own.'
            }
            if (loans.some((l) => !same(Object.keys(l).sort(), ['dueOn', 'tool']))) {
              return 'Each loan should have two keys, dueOn and tool, and nothing else. Say which columns you want at this level too.'
            }
            if (loans.some((l) => !same(Object.keys(l.tool ?? {}), ['name']))) {
              return 'Of each tool, the card needs the name and nothing else. Say which columns you want at this level too.'
            }
            return names[0] !== 'Anya Holt'
              ? 'The right cards, in another order. The members go by name.'
              : 'Look at the loans of each member: which are they, and in which order? The one that is due first comes first.'
          }
        },
        {
          name: 'One statement for all the cards',
          file: MEMBERS,
          fn: 'openCards',
          rows: library,
          onError,
          ok: (value, res) => reads(res).length === 1,
          output: (res) => `The SQL that was sent:\n${res.sql.join('\n\n')}`,
          hint: 'openCards asks the database more than once. All the cards can come back from one question.'
        },
        {
          name: 'Only members with something out leave the database',
          file: PEEK,
          fn: 'openCards',
          rows: {
            ...library,
            members: [...library.members, member(31, 'Edda Vale'), member(32, 'Finn Ash')]
          },
          onError,
          ok: (rows) => rows <= library.loans.filter(open).length,
          output: ({ value }) =>
            `The library of this check has 6 members, and 2 of them have something out.\nRows that left the database: ${value}`,
          hint: 'The list is right, but members who have nothing out were fetched too and dropped afterwards. Let the database pick the members.'
        },
        {
          name: 'When everything is in, the list is empty',
          file: MEMBERS,
          fn: 'openCards',
          rows: { ...library, loans: [back, catos] },
          onError,
          ok: (value) => same(value, []),
          hint: 'Every tool in this library came back, so nobody has a card in this list.'
        }
      ]
    })
    return finish(t, results, () => types(t, MEMBERS))
  }
}
