import { database, fail, judge, query, reads, same, types } from '../../shared/checks-lib.mjs'
import { migrated } from '../../shared/migrated.mjs'

const ARRIVALS = 'src/arrivals.ts'

const pitch = (id, name) => ({ id, name, kind: 'tent', nightPence: 1700, ground: 'grass' })
const guest = (id, name) => ({ id, name, email: `${id}@mail.test`, phone: null, createdAt: '2026-01-05T09:00:00Z' })
const Pitch = [
  pitch(3, 'Willow'),
  pitch(8, 'Bracken'),
  pitch(11, 'Quarry'),
  pitch(14, 'Alder'),
  pitch(21, 'Mill'),
  pitch(30, 'Heath')
]
const Guest = [guest(5, 'Ines Varga'), guest(9, 'Tobias Lund'), guest(17, 'Bea Marsh'), guest(40, 'Yusuf Aydin')]
const named = (list, id) => list.find((row) => row.id === id).name
const stay = (id, arrives, nights, guestId, pitchId) => ({ id, arrives, nights, guestId, pitchId })

const asked = (res) => reads(res).filter((sql) => /"(Stay|Guest|Pitch)"/.test(sql))
// What Prisma sends for an include has a WHERE of its own, so a statement about stays needs the date in it.
const ofTheDay = (sql) =>
  /\bStay\b/.test(sql) ? /\bwhere\b[\s("\w.]*\barrives\b/i.test(sql) : /\bwhere\b/i.test(sql)
const sent = (res) =>
  asked(res).length === 1 ? '1 statement' : `${asked(res).length} statements`
const withSql = (res) =>
  [
    '',
    'The statements that were sent:',
    ...asked(res).map((sql) => (sql.length > 110 ? `${sql.slice(0, 110)} ...` : sql))
  ].join('\n')

const quiet = [stay(61, '2027-05-02', 4, 17, 21), stay(62, '2027-05-02', 1, 5, 8)]
const busy = [
  stay(70, '2027-05-29', 2, 9, 3),
  stay(71, '2027-05-29', 3, 5, 11),
  stay(72, '2027-05-29', 1, 40, 14),
  stay(73, '2027-05-29', 5, 9, 30),
  stay(74, '2027-05-29', 2, 17, 8),
  stay(75, '2027-05-29', 6, 5, 21)
]
const others = [stay(63, '2027-05-03', 2, 40, 14), stay(64, '2027-05-01', 3, 9, 3), stay(76, '2027-05-30', 1, 40, 11)]
const rows = { Pitch, Guest, Stay: [...busy, ...others, ...quiet] }
const line = (s) => ({ guest: named(Guest, s.guestId), pitch: named(Pitch, s.pitchId), nights: s.nights })
const listOf = (stays) => stays.map(line).sort((a, b) => (a.pitch < b.pitch ? -1 : 1))

const listHint = (want) => ({ value }) =>
  !Array.isArray(value)
    ? 'arrivalsOn should give back a list with one object per stay.'
    : value.length !== want.length
      ? 'The list has another number of lines than there are stays that begin on this date.'
      : value.some((v) => !same(Object.keys(v ?? {}).sort(), ['guest', 'nights', 'pitch']))
        ? 'Each line has the name of the guest, the name of the pitch and the nights, under the three names of the task, and nothing else.'
        : same([...value].sort((a, b) => (a.pitch < b.pitch ? -1 : 1)), want)
          ? 'The lines are right, but they are not in order of the name of the pitch.'
          : 'The lines do not match the stays: look at which guest and which pitch each stay belongs to.'

export const checks = {
  async 'one-question'(t) {
    let onQuiet
    const results = await judge(t, {
      cases: [
        {
          name: 'A day with two arrivals',
          file: ARRIVALS,
          fn: 'arrivalsOn',
          args: ['2027-05-02'],
          rows,
          ok: (value, res) => {
            onQuiet = res
            return same(value, listOf(quiet))
          },
          hint: listHint(listOf(quiet))
        },
        {
          name: 'A day with six arrivals',
          file: ARRIVALS,
          fn: 'arrivalsOn',
          args: ['2027-05-29'],
          rows,
          ok: (value) => same(value, listOf(busy)),
          hint: listHint(listOf(busy))
        },
        {
          name: 'A day when nobody arrives',
          file: ARRIVALS,
          fn: 'arrivalsOn',
          args: ['2027-05-04'],
          rows,
          ok: (value) => same(value, []),
          hint: 'Nobody arrives on this date, so the list should be empty.'
        },
        {
          name: 'The number of statements stays the same on a full day',
          file: ARRIVALS,
          fn: 'arrivalsOn',
          args: ['2027-05-29'],
          rows,
          ok: (_, res) => asked(res).length > 0 && asked(res).length <= Math.min(3, asked(onQuiet).length),
          hint: (res) =>
            asked(res).length === 0
              ? 'No question reached the database for this list.'
              : `Two arrivals took ${sent(onQuiet)}, six took ${sent(res)}. Every one of them is a trip to the office and back, so the number should not depend on how many people arrive.`,
          output: withSql
        },
        {
          name: 'Only the rows of that day are read',
          file: ARRIVALS,
          fn: 'arrivalsOn',
          args: ['2027-05-29'],
          rows,
          ok: (_, res) => asked(res).every(ofTheDay),
          hint: 'One of the statements asks for a whole table, and your code throws most of it away. That table grows every summer. Ask only for what belongs to this day.',
          output: withSql
        }
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, ARRIVALS)] : results
  },

  async 'page-by-page'(t) {
    const Stay = [
      stay(5, '2027-07-15', 2, 9, 8),
      stay(12, '2027-07-14', 1, 5, 14),
      stay(31, '2027-07-13', 4, 17, 3),
      stay(40, '2027-07-14', 2, 40, 21),
      stay(52, '2027-07-13', 1, 9, 30)
    ]
    const full = (id) => {
      const s = Stay.find((row) => row.id === id)
      return { id, arrives: s.arrives, ...line(s) }
    }
    const page = (name, args, ids, hint, more = {}) => ({
      name,
      file: ARRIVALS,
      fn: 'arrivalsAfter',
      args,
      rows: { Pitch, Guest, Stay },
      ok: (value) => same(value, ids.map(full)),
      hint: ({ value }) =>
        !Array.isArray(value)
          ? 'arrivalsAfter should give back a list with one object per stay.'
          : value.some((v) => !same(Object.keys(v ?? {}).sort(), ['arrives', 'guest', 'id', 'nights', 'pitch']))
            ? 'Each line has the five fields of the task and nothing else.'
            : value.length > args[1]
              ? 'The page has more stays than the size that was asked for.'
              : typeof hint === 'function'
                ? hint(value)
                : hint,
      ...more
    })
    const results = await judge(t, {
      cases: [
        page(
          'The first page starts at the first arrival',
          [null, 2],
          [31, 52],
          'With null, the page starts at the beginning of the list. The list is in order of arrival, and stays of the same day are in order of id.'
        ),
        page(
          'The next page begins right after the last line',
          [{ arrives: '2027-07-13', id: 52 }, 2],
          [12, 40],
          'This page should begin with the first stay after the one it was given, in the same order as the first page.'
        ),
        page(
          'A page can begin in the middle of a day',
          [{ arrives: '2027-07-13', id: 31 }, 3],
          [52, 12, 40],
          'Several people arrive on the same day, and the page before ended between two of them. The rest of that day comes first, and nobody of it is left out or shown twice.'
        ),
        page(
          'The last page is shorter',
          [{ arrives: '2027-07-14', id: 40 }, 3],
          [5],
          'Only the stays after this place in the list belong on the page, whatever their ids are.'
        ),
        page(
          'After the last stay comes an empty page',
          [{ arrives: '2027-07-15', id: 5 }, 3],
          [],
          'Nothing comes after the last stay of the list, so the page should be empty.'
        ),
        page(
          'The place still counts when its stay was cancelled',
          [{ arrives: '2027-07-14', id: 20 }, 3],
          [40, 5],
          (value) =>
            same(value, [full(5)])
              ? 'The rest of the day the last page ended in is missing.'
              : 'The stay at this place was cancelled after the last page was read. The page should still go on from there: compare with the date and the id you were given, and do not look for that stay in the list.'
        ),
        page(
          'The database cuts the page',
          [null, 4],
          [31, 52, 12, 40],
          'The list is not in order of arrival and then id.',
          {
            ok: (value, res) =>
              same(value, [31, 52, 12, 40].map(full)) &&
              asked(res).length <= 3 &&
              asked(res).some((sql) => /\blimit\b|\bfetch\s+(first|next)\b/i.test(sql)),
            hint: (res) =>
              !same(res.value, [31, 52, 12, 40].map(full))
                ? 'The list is not in order of arrival and then id.'
                : asked(res).length > 3
                  ? `This page took ${sent(res)}. As in Task 1, the names should not cost a trip per stay.`
                  : 'The page looks right, but the database sent the whole list and your code cut it. Let it stop after the lines you need.',
            output: withSql
          }
        )
      ]
    })
    return results.every((r) => r.passed) ? [...results, await types(t, ARRIVALS)] : results
  },

  async 'arrivals-index'(t) {
    const INDEXES = `SELECT i.indisunique AS "unique", i.indnkeyatts AS keys, i.indpred IS NOT NULL AS partial,
        pg_get_indexdef(i.indexrelid) AS definition,
        (SELECT attname FROM pg_attribute WHERE attrelid = i.indrelid AND attnum = i.indkey[0]) AS first
      FROM pg_index i WHERE i.indrelid = to_regclass('public."Stay"') ORDER BY i.indexrelid`
    const judged = (indexes) => {
      const show = `The indexes on Stay:\n${indexes.map((i) => i.definition).join('\n')}`
      if (indexes.some((i) => i.first === 'arrives' && i.unique && i.keys === 1)) {
        return fail(
          'Several people can arrive on one day',
          'The database would now refuse a second arrival on the same date. You want it to find a date quickly, not to make every date the only one.',
          show
        )
      }
      if (indexes.some((i) => i.first === 'arrives' && !i.partial)) return null
      const holds = indexes.some((i) => /arrives/.test(i.definition))
      return fail(
        'The database can look up a date',
        holds
          ? 'There is an index with the date in it, but the date is not what it is sorted by first. Like a phone book, it only helps when you know the first thing it is sorted by.'
          : 'No index on Stay is sorted by the date of arrival, so the database still reads every stay to find those of one day.',
        show
      )
    }
    const { dir, problem } = await database(t)
    if (problem) return problem
    const wrong = judged(await query(t, dir, INDEXES))
    if (wrong) return wrong
    const campsite = await migrated(t)
    if (campsite.problem) return campsite.problem
    return (
      judged(await query(t, campsite.dir, INDEXES)) ?? [
        { name: 'The database can look up a date', passed: true },
        { name: 'A migration brings the index to Skylark', passed: true }
      ]
    )
  }
}
