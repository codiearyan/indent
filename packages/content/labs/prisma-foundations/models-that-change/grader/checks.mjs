import { fail, same } from '../../shared/checks-lib.mjs'
import { added, columns, history, insert, refused, replay } from '../../shared/migrations.mjs'

const birch = { id: 7, name: 'Birch', kind: 'tent', nightPence: 1650, power: false }
const mill = { id: 12, name: 'Mill', kind: 'cabin', nightPence: 7150, power: true }
const ridge = { id: 31, name: 'Ridge', kind: 'van', nightPence: 2450, power: true }
const gorse = { id: 33, name: 'Gorse', kind: 'tent', nightPence: 1250, power: true }
const quarry = { id: 40, name: 'Quarry', kind: 'van', nightPence: 2150, power: false }
const barn = { id: 44, name: 'Barn', kind: 'cabin', nightPence: 5900, power: false }
const noor = { id: 9, name: 'Noor Haddad', email: 'noor@example.com' }

const GROUND = { tent: 'grass', van: 'gravel', cabin: 'wood' }

const all = (table) => ({ sql: `SELECT * FROM "${table}" ORDER BY id` })
const lines = (rows) => rows.map((row) => JSON.stringify(row)).join('\n') || '(no rows)'
const pitchHas = (field) => (contract) => field in columns(contract, 'Pitch')

const adds = (t, field, past) =>
  added(t, past, {
    thing: field,
    has: pitchHas(field),
    missing: `Pitch has no field called ${field} in src/prisma/contract.prisma yet.`
  })

const rowsKept = (before, after) => {
  const kept = before.every((row, i) => Object.keys(row).every((key) => same(after[i]?.[key], row[key])))
  return after.length === before.length && kept
}

export const checks = {
  async 'first-migration'(t) {
    const { migrations, applied } = await history(t)
    if (migrations.length === 0) {
      return fail(
        'There is a first migration',
        'The folder migrations/app has no migration in it yet. The lesson has the command that plans one from your contract, and it asks for a name.'
      )
    }
    const first = migrations.find((m) => !m.before)
    if (!first) {
      return fail(
        'There is a first migration',
        'None of your migrations starts from an empty database. Run npm run undo until it says that there is none left, and plan the first one again.'
      )
    }
    const [ran, tables] = await replay(t, [
      { to: first.name },
      {
        sql: `SELECT table_name || '.' || column_name AS name FROM information_schema.columns
              WHERE table_schema = 'public' ORDER BY table_name, ordinal_position`
      }
    ])
    if (!ran.ok) {
      return fail(
        'An empty database gets its tables',
        'Prisma could not run your first migration on an empty database. Read what it says below.',
        ran.output
      )
    }
    const made = tables.rows.map((row) => row.name)
    const wanted = [
      ...['id', 'name', 'kind', 'nightPence', 'power'].map((c) => `Pitch.${c}`),
      ...['id', 'name', 'email', 'phone', 'createdAt'].map((c) => `Guest.${c}`)
    ]
    const complete = wanted.every((name) => made.includes(name))
    return [
      {
        name: 'An empty database gets its tables',
        passed: complete,
        message: complete
          ? undefined
          : 'The first migration should make the pitches and the guests as the contract had them when you opened this issue. Something is missing below.',
        output: complete ? undefined : made.join('\n') || 'No tables at all.'
      },
      {
        name: 'Your own database has them too',
        passed: Boolean(applied),
        message: applied
          ? undefined
          : 'The migration is planned, but it has not run on your own database. Planning only writes the files: a second command in the lesson applies them.'
      }
    ]
  },

  async 'season-for-all'(t) {
    const { found, applied, problem } = await adds(t, 'season', await history(t))
    if (problem) return problem
    const ground = pitchHas('ground')(found.after)
    const before = [birch, mill, ridge]
    const fresh = { name: 'Bracken', kind: 'tent', nightPence: 1400, ...(ground ? { ground: 'grass' } : {}) }
    const results = await replay(t, [
      { to: `${found.name}^` },
      insert('Pitch', before),
      insert('Guest', [noor]),
      { to: found.name },
      all('Pitch'),
      all('Guest'),
      insert('Pitch', [fresh]),
      { sql: `SELECT season FROM "Pitch" WHERE name = 'Bracken'` },
      { sql: 'UPDATE "Pitch" SET season = NULL' }
    ])
    if (!results[0].ok || !results[3].ok) {
      return refused(
        t,
        found,
        results,
        () =>
          'This database had three pitches when your migration came, and it refused them. Which season should they get? Something in the contract can say so.'
      )
    }
    const [, , , , pitches, guests, fuller, season, cleared] = results
    const kept = rowsKept(before, pitches.rows) && rowsKept([noor], guests.rows)
    const open = pitches.rows.every((row) => row.season === 'all year')
    const later = fuller.ok && season.rows[0].season === 'all year'
    return [
      {
        name: 'Every pitch and every guest is still there',
        passed: kept,
        message: kept
          ? undefined
          : 'Rows that were in the database before your migration changed or went missing. It should only add a field.',
        output: kept ? undefined : `Before:\n${lines(before)}\n\nAfter:\n${lines(pitches.rows)}`
      },
      {
        name: 'The pitches that were there have a season',
        passed: open,
        message: open
          ? undefined
          : pitches.rows.every((row) => !row.season)
            ? 'The pitches that were there before your migration have nothing in season. The contract can say what a row gets when nobody gives it a value. npm run undo takes the migration away, so you can plan it again.'
            : 'The pitches that were there before your migration do not have the season the task names. Compare it letter by letter. npm run undo takes the migration away, so you can plan it again.',
        output: open ? undefined : lines(pitches.rows)
      },
      {
        name: 'A new pitch gets a season by itself',
        passed: later,
        message: later
          ? undefined
          : 'A pitch was added after your migration, without a word about its season, and it did not get the one the task names.',
        output: later ? undefined : (fuller.output ?? lines(season.rows))
      },
      {
        name: 'A pitch always has a season',
        passed: !cleared.ok,
        message: cleared.ok
          ? 'The database lets somebody take the season of a pitch away. Every pitch has one, so the field should not be optional.'
          : undefined
      },
      applied
    ]
  },

  async 'ground-for-each'(t) {
    const { found, newest, applied, problem } = await adds(t, 'ground', await history(t))
    if (problem) return problem
    const summer = pitchHas('season')(found.before) ? { season: 'summer' } : {}
    const before = [birch, mill, ridge, gorse, quarry, barn].map((row) => ({ ...row, ...summer }))
    const fresh = { name: 'Bracken', kind: 'tent', nightPence: 1400 }
    const results = await replay(t, [
      { to: `${found.name}^` },
      insert('Pitch', before),
      insert('Guest', [noor]),
      // Somebody may add the field, fill it in and make it required in more than one migration.
      { to: newest.name },
      all('Pitch'),
      all('Guest'),
      insert('Pitch', [fresh]),
      insert('Pitch', [{ ...fresh, name: 'Sedge', ground: 'mud' }]),
      insert('Pitch', [
        { ...fresh, name: 'Heath', ground: 'gravel' },
        { ...fresh, name: 'Copse', ground: 'wood' },
        { ...fresh, name: 'Lea', ground: 'grass' }
      ])
    ])
    if (!results[0].ok || !results[3].ok) {
      return refused(
        t,
        newest,
        results,
        (output) =>
          /PRECHECK_FAILED/.test(output)
            ? 'This migration only runs on an empty table, and this database had six pitches when it came. You have to say what they get: the lesson plans such a migration in another way. npm run undo takes this one away.'
            : /fail check/.test(output)
              ? 'Your migration writes a ground that is not in the enum. Compare the words in its updates with the ones in the contract.'
              : 'This database had six pitches when your migration came, and some of them got no ground. The pitches of this check have other names than yours, and the same three kinds. Read what Prisma says below.'
      )
    }
    const [, , , , pitches, guests, without, mud, others] = results
    const kept = rowsKept(before, pitches.rows) && rowsKept([noor], guests.rows)
    const wrong = pitches.rows.filter((row) => row.ground !== GROUND[row.kind])
    return [
      {
        name: 'Every pitch and every guest is still there',
        passed: kept,
        message: kept
          ? undefined
          : 'Rows that were in the database before your migration changed or went missing. It should fill in the ground and leave the rest alone.',
        output: kept ? undefined : `Before:\n${lines(before)}\n\nAfter:\n${lines(pitches.rows)}`
      },
      {
        name: 'Each pitch that was there has the right ground',
        passed: wrong.length === 0,
        message:
          wrong.length === 0
            ? undefined
            : `${wrong.length} of the six pitches got no ground, or one that does not go with their kind. Compare them with what Tomasz says. npm run undo takes the migration away, so you can plan it again.`,
        output: wrong.length === 0 ? undefined : lines(wrong.map(({ name, kind, ground }) => ({ name, kind, ground })))
      },
      {
        name: 'A new pitch has to say its ground',
        passed: !without.ok,
        message: without.ok
          ? 'A pitch went in without a ground after your migration. Tomasz wants to be asked every time, so the field is required and nothing is filled in for it.'
          : undefined
      },
      {
        name: 'A ground is one of three',
        passed: !mud.ok && others.ok,
        message: mud.ok
          ? 'The database took a pitch that stands on mud. The task names three kinds of ground, and an enum lists them.'
          : others.ok
            ? undefined
            : 'The database refused one of the three kinds of ground the task names. Compare them letter by letter.',
        output: mud.ok || others.ok ? undefined : others.output
      },
      applied
    ]
  }
}
