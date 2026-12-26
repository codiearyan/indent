import { database, judge, query, same, types } from '../../shared/checks-lib.mjs'
import { migrated } from '../../shared/migrated.mjs'

const BOOKINGS = 'src/bookings.ts'

const pitch = (id, name) => ({ id, name, kind: 'van', nightPence: 2250, ground: 'gravel' })
const guest = (id, name) => ({ id, name, email: `${id}@mail.test` })
const Pitch = [pitch(4, 'Sedge'), pitch(9, 'Rowan'), pitch(26, 'Cove')]
const Guest = [guest(3, 'Ines Varga'), guest(12, 'Tobias Lund'), guest(77, 'Bea Marsh')]
const RIVAL = 77

// Bea already has Sedge from the 10th for three nights, and Rowan on the 13th.
const sedge = { id: 41, arrives: '2027-06-10', nights: 3, guestId: 77, pitchId: 4 }
const rowan = { id: 58, arrives: '2027-06-13', nights: 1, guestId: 77, pitchId: 9 }
const ends = { 41: ['2027-06-10', '2027-06-11', '2027-06-12'], 58: ['2027-06-13'] }
const nightRows = (stay, nights = ends[stay.id]) =>
  nights.map((night) => ({ night, pitchId: stay.pitchId, stayId: stay.id }))
const rows = { Pitch, Guest, Stay: [sedge, rowan], StayNight: [...nightRows(sedge), ...nightRows(rowan)] }

const plain = ({ id, arrives, nights, guestId, pitchId }) => ({ id, arrives, nights, guestId, pitchId })
const byText = (a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)
const nightsIn = (res) =>
  res.tables.StayNight.map(({ night, pitchId, stayId }) => ({ night, pitchId, stayId })).sort(byText)
const byId = (a, b) => a.id - b.id
const staysIn = (res) => res.tables.Stay.map(plain).sort(byId)
const holds = (res, stays, nights) =>
  same(staysIn(res), [...stays].sort(byId)) && same(nightsIn(res), [...nights].sort(byText))
const untouched = (res) => holds(res, rows.Stay, rows.StayNight)
const taken = (value) => same(value, { problem: 'taken' })

const left = (res) =>
  [
    res.error ?? (res.kind === 'undefined' ? 'undefined' : JSON.stringify(res.value)),
    '',
    'Stay afterwards:',
    ...staysIn(res).map((row) => JSON.stringify(row)),
    'StayNight afterwards:',
    ...nightsIn(res).map((row) => JSON.stringify(row))
  ].join('\n')

const onError = (error) =>
  /NO_ROWS/.test(error)
    ? 'There is no such row, and the error of Prisma came out of your function. The task has an answer for that.'
    : /TRANSACTION_TIMEOUT/.test(error)
      ? 'The transaction waited until its time was up. A query inside the callback that goes around the transaction waits for it to end, and the transaction waits for that query. Look at what each query in the callback starts with.'
      : /23505|duplicate key/.test(error)
        ? 'The database refused a night that is already taken, which is right, and the error came out of your function. The one who asked should hear that it is taken.'
        : 'Your function threw an error. Read it below.'

/**
 * Somebody else takes the same nights on Cove right between a look and a write: the moment a stay
 * goes to that pitch, the database first books it for Bea. No timing is involved. And a stay of
 * 25 June cannot be deleted, nor one of 10 June go back from Rowan to Sedge, so what failed cannot be
 * tidied up by hand afterwards.
 */
const prepare = (t, dir) =>
  query(
    t,
    dir,
    `DO $do$ BEGIN
      EXECUTE $sql$CREATE FUNCTION grader_rival() RETURNS trigger LANGUAGE plpgsql AS $fn$
        DECLARE rival int;
        BEGIN
          INSERT INTO "Stay" ("arrives", "nights", "guestId", "pitchId")
            VALUES (NEW."arrives", NEW."nights", ${RIVAL}, NEW."pitchId") RETURNING "id" INTO rival;
          INSERT INTO "StayNight" ("night", "pitchId", "stayId")
            SELECT to_char(NEW."arrives"::date + n, 'YYYY-MM-DD'), NEW."pitchId", rival
            FROM generate_series(0, NEW."nights" - 1) n;
          RETURN NEW;
        END $fn$$sql$;
      EXECUTE 'CREATE TRIGGER grader_rival BEFORE INSERT OR UPDATE ON "Stay" FOR EACH ROW
        WHEN (NEW."pitchId" = 26 AND NEW."guestId" <> ${RIVAL} AND NEW."arrives" = ''2027-06-20'') EXECUTE FUNCTION grader_rival()';
      EXECUTE $sql$CREATE FUNCTION grader_down() RETURNS trigger LANGUAGE plpgsql AS
        $fn$BEGIN RAISE EXCEPTION 'disk full'; END $fn$$sql$;
      EXECUTE 'CREATE TRIGGER grader_down BEFORE DELETE ON "Stay" FOR EACH ROW
        WHEN (OLD."arrives" = ''2027-06-25'') EXECUTE FUNCTION grader_down()';
      EXECUTE 'CREATE TRIGGER grader_back BEFORE UPDATE ON "Stay" FOR EACH ROW
        WHEN (OLD."arrives" = ''2027-06-10'' AND OLD."pitchId" = 9 AND NEW."pitchId" = 4) EXECUTE FUNCTION grader_down()';
    END $do$`
  )

async function judged(t, cases) {
  const { dir, problem } = await database(t)
  if (problem) return problem
  await prepare(t, dir)
  const results = await judge(t, {
    dir,
    cases: cases.map((c) => ({ file: BOOKINGS, rows, output: left, onError, ...c }))
  })
  const stuck = results.find((r) => /TRANSACTION_TIMEOUT/.test(r.output ?? ''))
  if (stuck) return [stuck]
  return results.every((r) => r.passed) ? [...results, await types(t, BOOKINGS)] : results
}

const list = (columns) => [...columns].sort().join(',')

export const checks = {
  async 'nights-taken'(t) {
    const { problem } = await database(t)
    if (problem) return problem
    const campsite = await migrated(t)
    if (campsite.problem) return campsite.problem
    const columns = await query(
      t,
      campsite.dir,
      `SELECT column_name AS name, data_type AS type, is_nullable AS empty, column_default AS filled
       FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'StayNight'`
    )
    const rules = await query(
      t,
      campsite.dir,
      `SELECT CASE WHEN i.indisunique THEN 'unique' END AS type, pg_get_indexdef(i.indexrelid) AS rule, NULL AS target,
         (SELECT json_agg(a.attname) FROM pg_attribute a WHERE a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)) AS columns
       FROM pg_index i WHERE i.indrelid = to_regclass('public."StayNight"') AND i.indisunique AND i.indpred IS NULL
       UNION ALL
       SELECT 'index', pg_get_indexdef(i.indexrelid), NULL,
         (SELECT json_agg(a.attname) FROM pg_attribute a WHERE a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey))
       FROM pg_index i WHERE i.indrelid = to_regclass('public."StayNight"') AND NOT i.indisunique
       UNION ALL
       SELECT 'points', pg_get_constraintdef(c.oid), c.confrelid::regclass::text,
         (SELECT json_agg(a.attname) FROM pg_attribute a WHERE a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey))
       FROM pg_constraint c WHERE c.contype = 'f' AND c.conrelid = to_regclass('public."StayNight"')`
    )
    const show = columns.length
      ? `The table your migration made:\n${[
          ...columns.map((c) => `${c.name} ${c.type}${c.empty === 'YES' ? '' : ' NOT NULL'}`),
          ...rules.map((r) => r.rule)
        ].join('\n')}`
      : 'No table StayNight.'
    const field = (name, type, words) => {
      const c = columns.find((column) => column.name === name)
      const message = !columns.length
        ? 'There is no model StayNight yet, so the database has nowhere to write down which nights are taken.'
        : !c
          ? `StayNight has no field called ${name}. The task names the fields, letter for letter.`
          : c.type !== type
            ? `${name} should hold ${words}. Look at the type after its name.`
            : c.empty === 'YES'
              ? `The database would accept a night without a ${name}. Every night has one, so the field should not be optional.`
              : undefined
      return { name: `The field ${name}`, passed: !message, message, output: message && show }
    }
    const fields = [
      field('night', 'text', 'a date as text, like the arrival of a stay'),
      field('pitchId', 'integer', 'the id of a pitch'),
      field('stayId', 'integer', 'the id of a stay')
    ]
    const wrong = fields.filter((f) => !f.passed)
    if (wrong.length) return columns.length ? fields : [{ ...wrong[0], name: 'The model StayNight is there' }]
    const points = [
      ['pitchId', 'Pitch', 'a pitch'],
      ['stayId', 'Stay', 'a stay']
    ].map(([column, target, words]) => {
      const passed = rules.some(
        (r) => r.type === 'points' && list(r.columns) === column && r.target.replaceAll('"', '') === target
      )
      return {
        name: `Every night belongs to ${words}`,
        passed,
        message: passed
          ? undefined
          : `The database would accept a night of ${words} that is not there. Stay has two fields that point at other models: this one needs the same kind of line.`,
        output: passed ? undefined : show
      }
    })
    const uniques = rules.filter((r) => r.type === 'unique').map((r) => list(r.columns))
    const indexes = rules.filter((r) => r.type === 'index').map((r) => list(r.columns))
    const extra = rules
      .filter((r) => r.type === 'unique')
      .find((r) => r.columns.every((c) => ['night', 'pitchId', 'stayId'].includes(c)) && r.columns.length === 1)
    const one = uniques.includes('night,pitchId')
    const message = extra
      ? extra.columns[0] === 'night'
        ? 'The database would take a night only once for the whole campsite, so two pitches could never be booked on the same night.'
        : extra.columns[0] === 'pitchId'
          ? 'The database would take every pitch for one night only, ever.'
          : 'The database would take only one night of every stay.'
      : one
        ? undefined
        : uniques.includes('night,pitchId,stayId')
          ? 'With the stay in the rule as well, two different stays can still have the same pitch on the same night.'
          : uniques.includes('night,stayId')
            ? 'The rule you wrote is about one stay and its own nights. Two different stays can still have the same pitch on the same night.'
            : indexes.includes('night,pitchId')
              ? 'There is an index on these two fields. It finds a row quickly, and it refuses nothing: the same night on the same pitch could go in twice.'
              : 'The database would accept the same night on the same pitch twice, and that is the double booking. The rule is about two fields together, so it cannot stand behind one of them.'
    return [
      ...fields,
      ...points,
      {
        name: 'A pitch is taken once per night',
        passed: !message,
        message,
        output: message && show
      }
    ]
  },

  async 'book-a-stay'(t) {
    const booking = { guestId: 12, pitchId: 9, arrives: '2027-06-10', nights: 3 }
    const booked = (value, res, wanted, nights) => {
      const stay = value.stay
      return (
        Number.isInteger(stay.id) &&
        same(plain(stay), { id: stay.id, ...wanted }) &&
        holds(
          res,
          [...rows.Stay, plain(stay)],
          [...rows.StayNight, ...nightRows(stay, nights)]
        )
      )
    }
    return judged(t, [
      {
        name: 'A free pitch is booked, with every night written down',
        fn: 'book',
        args: [booking],
        ok: (value, res) => booked(value, res, booking, ['2027-06-10', '2027-06-11', '2027-06-12']),
        hint: ({ value, tables }) =>
          value?.problem
            ? 'Nobody has this pitch on any of these nights, so the booking should go through. The stay before or after it may touch it: a guest leaves in the morning.'
            : tables.StayNight.length === rows.StayNight.length
              ? 'The stay was booked, but its nights are not in StayNight, so the next one who asks will not find out.'
              : 'book should give back an object with the new stay in it, and leave one row in Stay and one row in StayNight for every night of it. The last morning is not a night.'
      },
      {
        name: 'A pitch that is taken for one of the nights is refused',
        fn: 'book',
        args: [{ guestId: 3, pitchId: 4, arrives: '2027-06-08', nights: 3 }],
        ok: (value, res) => taken(value) && untouched(res),
        hint: (res) =>
          !taken(res.value)
            ? 'Somebody else has this pitch on the last of these nights. The answer should say that it is taken, in the shape the task gives.'
            : staysIn(res).length > 2
              ? 'The booking was refused, but its stay is still in the table. Someone who was told no should leave nothing behind.'
              : 'The booking was refused, but some of its nights are still written down. Someone who was told no should leave nothing behind.'
      },
      {
        name: 'Two people book the same nights at once',
        fn: 'book',
        calls: [
          [{ guestId: 3, pitchId: 9, arrives: '2027-06-17', nights: 2 }],
          [{ guestId: 12, pitchId: 9, arrives: '2027-06-18', nights: 2 }]
        ],
        ok: (value, res) =>
          value.filter(taken).length === 1 &&
          value.filter((v) => v.stay).length === 1 &&
          staysIn(res).length === 3 &&
          nightsIn(res).length === rows.StayNight.length + 2,
        hint: (res) =>
          (res.value ?? []).filter((v) => v?.stay).length === 2
            ? 'Both of them were told they have the pitch. Each looked before the other had booked.'
            : 'One of the two should have the pitch, with a stay and its nights. The other should hear that it is taken, and leave nothing behind.'
      },
      {
        name: 'Somebody takes the pitch between a look and a booking',
        fn: 'book',
        args: [{ guestId: 3, pitchId: 26, arrives: '2027-06-20', nights: 2 }],
        ok: (value, res) => taken(value) && !res.tables.Stay.some((s) => s.guestId === 3),
        hint: (res) =>
          taken(res.value)
            ? 'The answer is right, but the stay of the one who came second is still in the table.'
            : 'The pitch was free, and at the moment of booking somebody else had just taken it. Both have it now. Only the database can see that, and it has the rule of Task 1 for it.',
        onError: (error) =>
          /23505|duplicate key/.test(error)
            ? 'The pitch was free when you could last look, and at the moment of booking somebody else had just taken it. The database noticed, and its error came out of your function. The guest should hear that the pitch is taken.'
            : onError(error)
      },
      {
        name: 'Another error is not called taken',
        fn: 'book',
        args: [{ guestId: 990, pitchId: 9, arrives: '2027-06-25', nights: 1 }],
        throws: true,
        ok: (_, res) => res.state === '23503' && untouched(res),
        hint: 'There is no guest with this id, so the database refused the stay, and book gave an answer all the same. Only one kind of refusal means that the pitch is taken. Let every other error go on.'
      },
      {
        name: 'A stay never stands without its nights',
        fn: 'book',
        args: [{ guestId: 3, pitchId: 9, arrives: '2027-06-25', nights: 2 }],
        failOn: 'INSERT ON StayNight',
        throws: true,
        ok: (_, res) => untouched(res),
        hint: (res) =>
          res.error
            ? 'The database failed while the nights were written down, and the stay is in the table without them. Your code cannot count on tidying up afterwards, because the database may still be down. The two belong together: both go in, or neither.'
            : 'The check made the database fail while the nights were written down. That does not mean the pitch is taken: let the error go on.'
      }
    ])
  },

  async 'move-a-stay'(t) {
    const three = { ...sedge, guestId: 12 }
    const free = { ...rowan, arrives: '2027-06-20' }
    const with3 = {
      ...rows,
      Stay: [three, rowan],
      StayNight: [...nightRows(three), ...nightRows(rowan)]
    }
    const middle = { ...rowan, arrives: '2027-06-11' }
    const blocked = {
      ...rows,
      Stay: [three, middle],
      StayNight: [...nightRows(three), ...nightRows(middle, ['2027-06-11'])]
    }
    const late = { ...three, arrives: '2027-06-20', nights: 2 }
    const lateNights = ['2027-06-20', '2027-06-21']
    const asWas = (given) => (res) => holds(res, given.Stay, given.StayNight)
    const twins = [three, { ...three, id: 60, guestId: 3, pitchId: 26 }]
    const twinNights = [...nightRows(three), ...nightRows(twins[1], ends[41])]
    return judged(t, [
      {
        name: 'A stay moves with all its nights',
        fn: 'move',
        args: [41, 9],
        rows: with3,
        ok: (value, res) =>
          same(plain(value.stay), { ...three, pitchId: 9 }) &&
          holds(
            res,
            [{ ...three, pitchId: 9 }, rowan],
            [...nightRows({ ...three, pitchId: 9 }), ...nightRows(rowan)]
          ),
        hint: ({ value, tables }) =>
          value?.problem
            ? 'The other pitch is free on these nights, so the stay should move.'
            : value?.stay && value.stay.id !== 41
              ? 'The stay has another id after the move. It is still the same booking, only on another pitch, so it should keep its number.'
              : tables.StayNight.some((n) => n.stayId === 41 && n.pitchId === 4)
                ? 'The stay moved, but its nights are still written down for the old pitch. That pitch would look taken, and the new one free.'
                : 'move should give back the stay as it is after the move. In the tables the stay and its nights should be on the new pitch, and everything else as it was.'
      },
      {
        name: 'When the other pitch is taken, the old booking stands',
        fn: 'move',
        args: [41, 9],
        rows: blocked,
        ok: (value, res) => taken(value) && asWas(blocked)(res),
        hint: (res) =>
          !taken(res.value)
            ? 'The other pitch is taken on one of these nights. The answer should say so, in the shape the task gives.'
            : 'The answer is right, but the booking is not as it was before. After a refusal the stay and every one of its nights should still be on the old pitch.',
        onError: (error) =>
          /disk full/.test(error)
            ? 'The other pitch was taken, and your code put the stay back by hand. This time the database failed at that moment, and the stay and its nights are on different pitches now. The database can undo the whole move by itself.'
            : onError(error)
      },
      {
        name: 'A stay can be moved to the pitch it is on',
        fn: 'move',
        args: [41, 4],
        rows: with3,
        ok: (value, res) => same(plain(value.stay), three) && asWas(with3)(res),
        hint: 'The only one who has this pitch on these nights is the stay itself, so nothing is in its way.'
      },
      {
        name: 'A stay that is not there',
        fn: 'move',
        args: [404, 9],
        rows: with3,
        ok: (value, res) => same(value, { problem: 'not_found' }) && asWas(with3)(res),
        hint: 'There is no stay with this id. The answer should say so, in the shape the task gives.'
      },
      {
        name: 'Two stays move to the same pitch at once',
        fn: 'move',
        calls: [
          [41, 9],
          [60, 9]
        ],
        rows: { ...rows, Stay: twins, StayNight: twinNights },
        ok: (value, res) =>
          value.filter(taken).length === 1 &&
          value.filter((v) => v.stay).length === 1 &&
          res.tables.Stay.filter((s) => s.pitchId === 9).length === 1 &&
          res.tables.StayNight.filter((n) => n.pitchId === 9).length === 3 &&
          res.tables.StayNight.length === 6,
        hint: 'One of the two should be on the new pitch with all its nights. The other should hear that it is taken, and still have its old one.'
      },
      {
        name: 'Somebody takes the other pitch between a look and the move',
        fn: 'move',
        args: [41, 26],
        rows: { ...rows, Stay: [late, free], StayNight: [...nightRows(late, lateNights), ...nightRows(free, ['2027-06-20'])] },
        ok: (value, res) =>
          taken(value) &&
          res.tables.Stay.find((s) => s.id === 41).pitchId === 4 &&
          same(
            nightsIn(res).filter((n) => n.stayId === 41),
            nightRows(late, lateNights).sort(byText)
          ),
        hint: (res) =>
          taken(res.value)
            ? 'The answer is right, but the booking is not as it was before the move.'
            : 'The other pitch was free, and at the moment of the move somebody else had just taken it. Let the rule of Task 1 decide, as in book.'
      },
      {
        name: 'A move that fails halfway changes nothing',
        fn: 'move',
        args: [41, 9],
        rows: with3,
        failOn: 'UPDATE ON Stay',
        throws: true,
        ok: (_, res) => asWas(with3)(res),
        hint: (res) =>
          res.error
            ? 'The database failed halfway through the move, and the stay and its nights are now on different pitches. They move together or not at all.'
            : 'The check made the database fail halfway through the move. That does not mean the pitch is taken: let the error go on.'
      }
    ])
  }
}
