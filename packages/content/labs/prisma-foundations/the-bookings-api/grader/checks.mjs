import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { database, fail, same, types } from '../../shared/checks-lib.mjs'

const APP = 'src/app.ts'
const runner = fileURLToPath(new URL('./api.mjs', import.meta.url))

const pitch = (id, name, kind, nightPence, power) => ({
  id,
  name,
  kind,
  nightPence,
  power,
  season: 'all year',
  ground: 'grass'
})
const sedge = pitch(4, 'Sedge', 'van', 2350, true)
const rowan = pitch(9, 'Rowan', 'van', 1950, false)
const cove = pitch(26, 'Cove', 'tent', 0, false)
const mill = pitch(31, 'Mill', 'cabin', 6900, true)
const guest = (id, name) => ({ id, name, email: `${id}@mail.test`, createdAt: '2026-01-05T09:00:00Z' })
const bea = { id: 41, arrives: '2027-06-10', nights: 2, guestId: 77, pitchId: 4 }
const tobias = { id: 58, arrives: '2027-06-13', nights: 1, guestId: 12, pitchId: 9 }
const rows = {
  Pitch: [sedge, rowan, cove, mill],
  Guest: [guest(12, 'Tobias Lund'), guest(77, 'Bea Marsh')],
  Stay: [bea, tobias],
  StayNight: [
    { id: 5, night: '2027-06-10', pitchId: 4, stayId: 41 },
    { id: 6, night: '2027-06-11', pitchId: 4, stayId: 41 },
    { id: 7, night: '2027-06-13', pitchId: 9, stayId: 58 }
  ]
}
const untouched = ({ tables }) => same(tables.Stay, rows.Stay) && same(tables.StayNight, rows.StayNight)

const get = (path) => ({ path })
const post = (json) => ({ method: 'POST', path: '/bookings', json })
const remove = (id) => ({ method: 'DELETE', path: `/bookings/${id}` })
const line = ({ method = 'GET', path, json, body }) =>
  `${method} ${path}${json === undefined ? (body ? ` ${body}` : '') : ` ${JSON.stringify(json)}`}`
const page = (res) => /^\s*</.test(res.text ?? '')
const plain = (text) =>
  text
    .replace(/<style[\s\S]*?<\/style>|<title>.*?<\/title>|<[^>]*>|&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160)
const body = (res) => (page(res) ? `a page of HTML: ${plain(res.text)}` : res.text.slice(0, 500))
const show = (request, res) =>
  [
    line(request),
    res.silent ? `  ${res.silent}` : `  ${res.status} ${body(res)}`,
    ...(res.logged.length ? ['  In the terminal of the API:', ...res.logged.map((text) => `  ${text}`)] : []),
    ...(res.stray ? [`  Nobody caught: ${res.stray}`] : [])
  ].join('\n')

const answers = (status, value) => (res) => res.status === status && same(res.json, value)
const invalid = (field) => answers(400, { error: { code: 'invalid', field } })
const missing = answers(404, { error: { code: 'not_found' } })

/** What is wrong with an answer whatever was asked for, or undefined. */
function general(request, res) {
  if (res.stray) {
    return 'An error got away from the route, and on a real server that stops the whole API. Look for something that takes time and that nobody waits for.'
  }
  if (res.logged.some((text) => /Cannot set headers/.test(text))) {
    return 'This route answered, went on, and tried to answer again. What has to happen right after an answer?'
  }
  if (res.silent) {
    return 'The request never got an answer. Every way through a route has to end in one, and only once.'
  }
  if (res.logged.some((text) => /Not implemented/.test(text)) || /Not implemented/.test(res.text)) {
    return "Something this route runs still throws 'Not implemented'."
  }
  if (res.text === '{}') {
    return 'The answer is an empty object. That is what a promise looks like as JSON: the route sent it before it had brought anything.'
  }
  if (res.status === 404 && /Cannot (GET|POST|DELETE)/.test(res.text)) {
    return `No route answers ${request.method ?? 'GET'} ${request.path.split('?')[0]}. Look at the method and the address of your routes.`
  }
}

/**
 * Sends the requests of each case to the learner's API. A case is
 * `{ name, requests, ok(last, all, result), hint, rows, failOn }`, judged on its last answer.
 */
async function ask(t, cases) {
  const { dir, problem } = await database(t)
  if (problem) return problem
  const [script, plan, answer] = ['api.mjs', 'api-plan.json', 'api-answer.json'].map((file) => join(dir, '.grader', file))
  await writeFile(script, await readFile(runner, 'utf8'))
  await writeFile(plan, JSON.stringify(cases.map(({ requests, failOn }) => ({ rows, failOn, requests }))))
  const r = await t.node(dir, [script, plan, answer], { timeoutMs: 40000 })
  const said = await readFile(answer, 'utf8').then(JSON.parse, () => ({
    broken: r.timedOut ? 'It ran for too long and was stopped.' : r.stderr || 'It stopped without an answer.'
  }))
  if (said.broken) {
    return fail('The API runs', 'The check could not run your API. Read the error below.', said.broken.replaceAll(dir, '.'))
  }
  const results = cases.map((c, i) => {
    const { answers: all, tables } = said.results[i]
    const last = all.at(-1)
    const wrong = general(c.requests.at(-1), last)
    let passed = false
    try {
      passed = !wrong && Boolean(c.ok(last, all, { tables }))
    } catch {
      // The answer has another shape than the case reads, so it is not the right one.
    }
    const hint = () => (typeof c.hint === 'function' ? c.hint(last, all, { tables }) : c.hint)
    return {
      name: c.name,
      passed,
      message: passed ? undefined : (wrong ?? hint()),
      output: passed ? undefined : c.requests.map((request, n) => show(request, all[n])).join('\n')
    }
  })
  if (/^No route answers/.test(results[0].message)) return results.slice(0, 1)
  return results.every((result) => result.passed) ? [...results, await types(t, APP)] : results
}

const booking = { guestId: 12, pitchId: 4, arrives: '2027-06-12', nights: 3 }
const wrongField = (field) => (res) =>
  res.status === 500
    ? `Nobody looked at ${field} before the database got it. What people send has to be checked first.`
    : res.status < 300
      ? `The value of ${field} is not one the API can work with, and it was taken all the same.`
      : `The answer should be 400, in the shape of the task, and name the field that is wrong: ${field}.`

export const checks = {
  async 'ask-for-pitches'(t) {
    const list = (...pitches) => answers(200, pitches)
    const lists = (name, query, wanted, hint) => ({
      name,
      requests: [get(`/pitches${query}`)],
      ok: list(...wanted),
      hint: (res) =>
        res.status !== 200
          ? 'Every filter in this address is a right one, so the answer should be 200 with the list.'
          : hint
    })
    const refuses = (name, query, field) => ({
      name,
      requests: [get(`/pitches?${query}`)],
      ok: invalid(field),
      hint: wrongField(field)
    })
    return ask(t, [
      lists('Every pitch when nothing is asked', '', [cove, rowan, sedge, mill], 'Without filters the list has every pitch, as findPitches gives it.'),
      lists('All three filters together', '?kind=van&maxNightPence=2350&power=true', [sedge], 'Each filter in the address has to reach findPitches as the kind of value it takes.'),
      lists('A price of 0 is a filter', '?maxNightPence=0', [cove], 'The most a night may cost is 0 here, and that is not the same as no filter.'),
      lists('Without power', '?power=false', [cove, rowan], "Everything in an address is text, and the text 'false' is not the value false."),
      refuses('A kind that does not exist', 'kind=castle', 'kind'),
      refuses('A price that is no number', 'maxNightPence=cheap', 'maxNightPence'),
      refuses('A price below nothing', 'maxNightPence=-5', 'maxNightPence'),
      refuses('A filter with nothing in it', 'maxNightPence=', 'maxNightPence'),
      refuses('Power that is neither true nor false', 'power=yes', 'power'),
      {
        name: 'One pitch by its id',
        requests: [get('/pitches/9')],
        ok: answers(200, rowan),
        hint: 'The answer should be 200 with this one pitch, and all its fields.'
      },
      {
        name: 'A pitch that is not there',
        requests: [get('/pitches/999')],
        ok: missing,
        hint: 'There is no pitch with this id. The answer should be 404, in the shape of the task.'
      },
      {
        name: 'An id that is no number',
        requests: [get('/pitches/oak')],
        ok: missing,
        hint: 'No pitch has this for an id, so the answer is the same as for any other pitch that is not there.'
      },
      {
        name: 'An id that is too large for the database',
        requests: [get('/pitches/99999999999')],
        ok: missing,
        hint: 'A number this large does not fit in the column of the database, and no pitch has it. The answer is the same as for any other pitch that is not there.'
      }
    ])
  },

  async 'take-a-booking'(t) {
    const refuses = (name, change, field) => {
      const json = { ...booking, ...change }
      return {
        name,
        requests: [post(json)],
        ok: (res, _, result) => invalid(field)(res) && untouched(result),
        hint: wrongField(field)
      }
    }
    return ask(t, [
      {
        name: 'A booking goes in and comes back',
        requests: [post(booking)],
        ok: (res, _, { tables }) =>
          res.status === 201 &&
          same(res.json, { id: res.json.id, ...booking }) &&
          same(tables.Stay.at(-1), res.json) &&
          tables.StayNight.filter((n) => n.stayId === res.json.id).length === 3,
        hint: (res, _, { tables }) =>
          tables.Stay.length === rows.Stay.length
            ? 'The pitch is free, and no stay was added to the database.'
            : res.status !== 201
              ? 'The booking is in the database, but the status does not say that something new was made.'
              : 'The answer should be the new stay itself, with its id and the four fields it was booked with.'
      },
      {
        name: 'A pitch that is taken',
        requests: [post({ ...booking, arrives: '2027-06-11' })],
        ok: (res, _, result) => answers(409, { error: { code: 'taken' } })(res) && untouched(result),
        hint: 'Somebody has this pitch on the first of these nights. book tells you so, and the answer should pass it on with its own status.'
      },
      {
        name: 'A guest who is not there',
        requests: [post({ ...booking, guestId: 990 })],
        ok: (res, _, result) => missing(res) && untouched(result),
        hint: 'No guest has this id. The answer should be 404, in the shape of the task.'
      },
      {
        name: 'A pitch that is not there',
        requests: [post({ ...booking, pitchId: 990 })],
        ok: (res, _, result) => missing(res) && untouched(result),
        hint: 'No pitch has this id. The answer should be 404, in the shape of the task.'
      },
      refuses('No guest at all', { guestId: undefined }, 'guestId'),
      refuses('A guest that is a text', { guestId: 'Tobias' }, 'guestId'),
      refuses('A pitch that is half a number', { pitchId: 4.5 }, 'pitchId'),
      refuses('A pitch with the number 0', { pitchId: 0 }, 'pitchId'),
      refuses('A day that is not in the calendar', { arrives: '2027-06-31' }, 'arrives'),
      refuses('A day in words', { arrives: 'Saturday' }, 'arrives'),
      refuses('A stay without a night', { nights: 0 }, 'nights'),
      refuses('A stay that does not say how long', { nights: undefined }, 'nights'),
      refuses('A stay of two and a half nights', { nights: 2.5 }, 'nights'),
      refuses('A stay that is longer than four weeks', { nights: 29 }, 'nights'),
      {
        name: 'Four weeks are fine',
        requests: [post({ ...booking, pitchId: 26, nights: 28 })],
        ok: (res, _, { tables }) => res.status < 300 && tables.StayNight.length === 31,
        hint: 'The task lets a stay be this long, so the booking should go in.'
      },
      {
        name: 'A request with no body',
        requests: [{ method: 'POST', path: '/bookings' }],
        ok: (res, _, result) => res.status === 400 && res.json.error.code === 'invalid' && untouched(result),
        hint: 'This request came without a body, so there is nothing to take the fields from. That is a bad request like the others, and not a reason to break.'
      },
      {
        name: 'Trouble in the database is not a missing guest',
        failOn: 'INSERT ON Stay',
        requests: [post(booking)],
        ok: (res) => res.status === 500,
        hint: 'The check made the database fail while it booked. Only an error about something that is not there means 404. Let every other one go on.'
      }
    ])
  },

  async 'cancel-and-errors'(t) {
    const internal = answers(500, { error: { code: 'internal' } })
    const internalHint = (res) =>
      page(res)
        ? 'Express answered with its own page, and that page shows the error to everybody. Your error handler did not get to it: look at its place in the app, and at how many parameters it has.'
        : res.status !== 500
          ? "The check made the database fail. That is nobody's wrong request, so the answer should be 500."
          : 'The answer should have the code of the task and nothing else. What the database said is for you, and not for the person who asked.'
    return ask(t, [
      {
        name: 'A stay is cancelled',
        requests: [remove(41)],
        ok: (res, _, { tables }) =>
          res.status === 204 &&
          res.text === '' &&
          same(tables.Stay, [tobias]) &&
          same(tables.StayNight, [rows.StayNight[2]]),
        hint: (res, _, { tables }) =>
          tables.Stay.length === 2
            ? res.status < 300
              ? 'The answer says that it is done, and the stay is still in the database.'
              : 'The stay is still in the database. Read the answer below: if the database refused, what still points at the stay?'
            : tables.StayNight.length !== 1 || !tables.Stay.some((s) => s.id === 58)
              ? 'Only this stay and its own nights should be gone.'
              : 'The stay is gone. The answer should be the status for "done, and nothing to say", without a body.'
      },
      {
        name: 'The second time there is nothing to cancel',
        requests: [remove(41), remove(41)],
        ok: (res, all) => all[0].status < 300 && missing(res),
        hint: (_, all) =>
          all[0].status < 300
            ? 'The stay was cancelled by the request before, so this one asks for something that is not there.'
            : 'The first of these two requests did not cancel the stay. Look at that one first.'
      },
      {
        name: 'An id that is no number',
        requests: [remove('oak')],
        ok: (res, _, result) => missing(res) && untouched(result),
        hint: 'No stay has this for an id. The answer is the same as for any other stay that is not there.'
      },
      {
        name: 'Its nights are free again',
        requests: [remove(41), post({ ...booking, arrives: '2027-06-10' })],
        ok: (res, _, { tables }) => res.status === 201 && !tables.Stay.some((s) => s.id === 41),
        hint: (res, _, { tables }) =>
          tables.Stay.some((s) => s.id === 41)
            ? 'The stay was not cancelled, so its nights are still taken.'
            : 'After the stay was cancelled, somebody else asked for the same nights and did not get them. If they are free, Task 2 is where to look.'
      },
      {
        name: 'A cancellation that fails halfway changes nothing',
        failOn: 'DELETE ON Stay',
        requests: [remove(41)],
        ok: (res, _, result) => res.status === 500 && untouched(result),
        hint: (res, _, result) =>
          untouched(result)
            ? 'The check made the database fail. The answer should say that something broke.'
            : 'The database failed after the nights were gone, and the stay is still there without them. Somebody else could book the pitch now. They go together or not at all.'
      },
      {
        name: 'When the database fails, nobody hears why',
        failOn: 'DELETE ON Stay',
        requests: [remove(41)],
        ok: internal,
        hint: internalHint
      },
      {
        name: 'The other routes use the same handler',
        failOn: 'INSERT ON StayNight',
        requests: [post(booking)],
        ok: (res, _, result) => internal(res) && untouched(result),
        hint: internalHint
      },
      {
        name: 'You can still read what broke',
        failOn: 'DELETE ON Stay',
        requests: [remove(41)],
        ok: (res) => res.logged.some((text) => /could not write block/.test(text)),
        hint: (res) =>
          res.status < 500
            ? 'The check made the database fail, and this answer does not say so.'
            : res.logged.length
              ? 'The terminal should show the error of the database itself, with its message. Read below what it shows now.'
              : 'The person who asked hears nothing about the error, and neither do you. Write the error itself to your own terminal, or nobody can ever repair it.'
      },
      {
        name: "A body that is not JSON is the sender's mistake",
        requests: [{ method: 'POST', path: '/bookings', body: '{ "guestId": 12, ' }],
        ok: answers(400, { error: { code: 'invalid' } }),
        hint: (res) =>
          res.status === 500
            ? 'This body is not JSON, so nothing in your API is broken. The error that express.json() throws knows its own status.'
            : 'The answer should be 400, in the shape of the task. There is no field to name.'
      }
    ])
  }
}
