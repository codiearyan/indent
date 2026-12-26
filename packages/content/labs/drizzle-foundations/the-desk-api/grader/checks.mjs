import { copyFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fail, same, sandbox, types } from '../../shared/checks-lib.mjs'

const APP = 'src/app.ts'
const LOANS = 'src/loans.ts'

const ROWS = `
  INSERT INTO tools (id, name, kind, depositPence, working, addedOn) VALUES
    (12, 'Mini lathe', 'power', 8850, 1, '2025-03-02'),
    (31, 'Awl set', 'hand', 710, 1, '2025-03-02'),
    (47, 'Scythe', 'garden', 2360, 1, '2025-03-02'),
    (58, 'Jigsaw', 'power', 2360, 0, '2025-03-02'),
    (63, 'Loan ruler', 'hand', 0, 1, '2025-03-02');
  INSERT INTO members VALUES
    (8, 'Pim Adair', 'pim@check.example', '2025-03-02'), (21, 'Orla Finch', 'orla@check.example', '2025-03-02');
  INSERT INTO loans VALUES
    (501, 47, 8, '2025-04-01', '2025-04-08', NULL),
    (502, 12, 8, '2025-03-04', '2025-03-11', '2025-03-10'),
    (503, 63, 21, '2025-04-02', '2025-04-09', NULL);
`
const OPEN = { id: 501, toolId: 47, memberId: 8, lentOn: '2025-04-01', dueOn: '2025-04-08' }

// The pages Express makes by itself, as a person would read them.
const plain = (html) =>
  html
    .replace(/<style[^]*?<\/style>|<title[^]*?<\/title>|<[^>]+>|&nbsp;/g, ' ')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200)

const show = ({ method = 'GET', path, json, raw = JSON.stringify(json) }, res) =>
  [
    `${method} ${path}${raw === undefined ? '' : ` ${raw}`}`,
    res.error ??
      `-> ${res.status} ${res.json === undefined ? plain(res.text) : res.text.slice(0, 500)}`,
    ...(res.logged.length
      ? [`printed in the terminal:\n${res.logged.join('\n').slice(0, 500)}`]
      : [])
  ].join('\n')

const ids = (list) => list.map((tool) => tool.id).sort((a, b) => a - b)
const isError = (res, status, code, field) =>
  res.status === status && res.json?.error?.code === code && res.json.error.field === field

/** The hint for a request that should be refused as invalid. */
const refuse = (field, why) => ({
  ok: (res) => isError(res, 400, 'invalid', field) && res.loans.length === 3,
  hint: (res) =>
    res.status === 400
      ? `The status is right. The body should have the code of the task, and name ${field} as the field.`
      : `${why} So the answer should be 400, with ${field} as the field.`
})

/**
 * Judges cases `{ name, req, ok(res), hint, sql?, rival?, broken? }`, one request each on fresh
 * rows. `broken` marks a case where a 500 is right or has a hint of its own.
 */
async function requests(t, cases) {
  const dir = await sandbox(t)
  await copyFile(t.chapterPath('grader/api.mjs'), join(dir, '.grader', 'api.mjs'))
  const r = await t.call(dir, '.grader/api.mjs', 'play', [
    ROWS,
    cases.map(({ req, sql, rival }) => ({ req, sql, rival }))
  ])
  if (!r.ok)
    return fail('The app runs', 'The check could not run your app. Read the error below.', r.error)
  const played = cases.slice(0, r.value.length)
  const unwritten = played.findIndex(
    (c, i) => !c.broken && /Not implemented/.test(r.value[i].logged.join() + r.value[i].text)
  )
  if (unwritten >= 0) {
    const { method = 'GET', path } = cases[unwritten].req
    return fail(
      'Your code is written',
      `${method} ${path} still ends in 'Not implemented'. Replace that line with your code.`
    )
  }
  return played.map((c, i) => {
    const res = r.value[i]
    const said = res.logged.join('\n')
    let passed = false
    let message
    try {
      passed = Boolean(!res.error && c.ok(res))
    } catch {
      // The answer has another shape than the case reads, so it is not the right one.
    }
    if (/ERR_HTTP_HEADERS_SENT|headers after they are sent/i.test(said)) {
      passed = false
      message =
        'The answer was sent, and then the code went on and tried to answer again. Once a handler has answered, leave it.'
    } else if (res.error) {
      message =
        'This request never got an answer, so whoever sent it keeps waiting. Every way through a route has to end in one.'
    } else if (!passed) {
      message =
        !c.broken && res.status === 500
          ? 'Your code threw an error while it handled this request. Read what was printed in the terminal, below.'
          : res.status === 404 && res.json === undefined
            ? 'The app has no route for this request, or it answered with something that is not JSON.'
            : typeof c.hint === 'function'
              ? c.hint(res)
              : c.hint
    }
    return {
      name: c.name,
      passed,
      message: passed ? undefined : message,
      output: passed ? undefined : show(c.req, res)
    }
  })
}

const get = (path) => ({ path })
const post = (path, json) => ({ method: 'POST', path, json })
const only = (list, text) => ({
  ok: (res) => res.status === 200 && same(ids(res.json), list),
  hint: text
})

export const checks = {
  async find(t) {
    const results = await requests(t, [
      {
        name: 'Every tool, without a filter',
        req: get('/tools'),
        ...only(
          [12, 31, 47, 58, 63],
          'With no filter, the answer should be 200 with a list of every tool.'
        )
      },
      {
        name: 'Tools of one kind',
        req: get('/tools?kind=power'),
        ...only([12, 58], 'Only the tools of the kind in the address belong in the list.')
      },
      {
        name: 'Tools up to a deposit',
        req: get('/tools?maxDepositPence=2360'),
        ...only(
          [31, 47, 58, 63],
          'Only tools with a deposit up to and including the one in the address belong in the list.'
        )
      },
      {
        name: 'Both filters together',
        req: get('/tools?kind=power&maxDepositPence=5000'),
        ...only([58], 'With two filters, a tool has to match both.')
      },
      {
        name: 'A deposit of 0 is a filter too',
        req: get('/tools?maxDepositPence=0'),
        ...only(
          [63],
          'maxDepositPence=0 asks for tools without a deposit. Look at how you tell a filter that is 0 from one that was not given.'
        )
      },
      {
        name: 'A kind the library does not have',
        req: get('/tools?kind=steel'),
        ...refuse('kind', 'steel is not one of the kinds in the table.')
      },
      {
        name: 'The same filter twice',
        req: get('/tools?kind=power&kind=hand'),
        ...refuse(
          'kind',
          'With kind in the address twice, Express hands you a list, and a list is not a kind.'
        )
      },
      {
        name: 'A deposit that is a word',
        req: get('/tools?maxDepositPence=cheap'),
        ...refuse('maxDepositPence', 'cheap is not a number.')
      },
      {
        name: 'A deposit that is empty',
        req: get('/tools?maxDepositPence='),
        ...refuse(
          'maxDepositPence',
          'The address has maxDepositPence with nothing after it. That is not a number, though JavaScript can make one of it.'
        )
      },
      {
        name: 'A deposit below zero',
        req: get('/tools?maxDepositPence=-5'),
        ...refuse('maxDepositPence', 'A deposit is a whole number of 0 or more.')
      },
      {
        name: 'Half a penny',
        req: get('/tools?maxDepositPence=12.5'),
        ...refuse('maxDepositPence', 'A deposit is a whole number of pence.')
      },
      {
        name: 'One tool by its id',
        req: get('/tools/47'),
        ok: (res) =>
          res.status === 200 &&
          res.json.id === 47 &&
          res.json.name === 'Scythe' &&
          res.json.working === true &&
          res.json.shelf === 'unsorted',
        hint: 'The answer should be 200 with the tool itself, with all its columns.'
      },
      {
        name: 'A tool that is not there',
        req: get('/tools/9090'),
        ok: (res) => isError(res, 404, 'not_found'),
        hint: 'There is no such tool. toolById gives undefined then, and the answer should be 404 with the code of the task.'
      },
      {
        name: 'An id that is not a number',
        req: get('/tools/ladder'),
        ...refuse('id', 'ladder is not an id.')
      }
    ])
    return results.every((r) => r.passed) ? [...results, await types(t, APP)] : results
  },

  async lend(t) {
    const wish = { toolId: 31, memberId: 21, on: '2025-04-10', dueOn: '2025-04-17' }
    const conflict = (code, text) => ({
      ok: (res) => isError(res, 409, code) && res.loans.length === 3,
      hint: text
    })
    const missing = (what) => ({
      ok: (res) => isError(res, 404, 'not_found') && res.loans.length === 3,
      broken: true,
      hint: (res) =>
        res.status === 500
          ? `There is no such ${what}. The database refused the loan because of that, and the error came through as a 500. It has an answer of its own.`
          : `There is no such ${what}, so the answer should be 404 with the code of the task.`
    })
    // JSON leaves out a key that is undefined.
    const without = (key) => ({ ...wish, [key]: undefined })
    const results = await requests(t, [
      {
        name: 'A loan is made and given back',
        req: post('/loans', wish),
        ok: (res) =>
          res.status === 201 &&
          same(res.json, {
            id: res.json.id,
            toolId: 31,
            memberId: 21,
            lentOn: '2025-04-10',
            dueOn: '2025-04-17',
            returnedOn: null
          }) &&
          res.loans.some((loan) => same(loan, res.json)),
        hint: (res) =>
          res.status === 201 && res.json === undefined
            ? 'The answer has the right status and nothing in it. Does your code wait until the tool is lent?'
            : res.status === 201
              ? 'The body should be the new loan itself, as the table has it.'
              : 'This tool is in and works, so the loan should be made and the answer should be 201.'
      },
      {
        name: 'A tool that is out',
        req: post('/loans', { ...wish, toolId: 47 }),
        ...conflict(
          'out',
          'This tool is out, so the answer should be 409, with the problem lend gave you as the code.'
        )
      },
      {
        name: 'A tool that is broken',
        req: post('/loans', { ...wish, toolId: 58 }),
        ...conflict(
          'broken',
          'This tool does not work, so the answer should be 409, with the problem lend gave you as the code.'
        )
      },
      {
        name: 'A tool that is not there',
        req: post('/loans', { ...wish, toolId: 9090 }),
        ...missing('tool')
      },
      {
        name: 'A member who is not there',
        req: post('/loans', { ...wish, memberId: 4040 }),
        ...missing('member')
      },
      {
        name: 'An id that is a text',
        req: post('/loans', { ...wish, toolId: '31' }),
        ...refuse('toolId', 'In JSON, "31" in quotes is a text and not a number.')
      },
      {
        name: 'An id that is not whole',
        req: post('/loans', { ...wish, toolId: 31.5 }),
        ...refuse('toolId', 'An id is a whole number.')
      },
      {
        name: 'No member at all',
        req: post('/loans', without('memberId')),
        ...refuse('memberId', 'This body has no memberId.')
      },
      {
        name: 'A day in words',
        req: post('/loans', { ...wish, on: '10 April' }),
        ...refuse('on', 'The library writes its days in another way than 10 April.')
      },
      {
        name: 'No day to bring it back',
        req: post('/loans', without('dueOn')),
        ...refuse('dueOn', 'This body has no dueOn.')
      },
      {
        name: 'No body at all',
        req: post('/loans'),
        ok: (res) =>
          res.status === 400 && res.json?.error?.code === 'invalid' && res.loans.length === 3,
        broken: true,
        hint: 'This request has no body, and then req.body is undefined in Express. That is a wrong request, so the answer should be 400.'
      },
      {
        name: 'A body that is not JSON',
        req: { method: 'POST', path: '/loans', raw: '{ "toolId": 31, "memberId": ' },
        ok: (res) => isError(res, 400, 'invalid', 'body') && res.loans.length === 3,
        broken: true,
        hint: 'This body stops in the middle, so it is not JSON. src/json.ts answers that for you, as long as createApp uses it before the routes.'
      },
      {
        name: 'A disk that is full is not a missing tool',
        req: post('/loans', wish),
        sql: "CREATE TRIGGER grader_stop BEFORE INSERT ON loans BEGIN SELECT RAISE(ABORT, 'disk full'); END",
        ok: (res) => res.status === 500,
        broken: true,
        hint: 'The check made the disk full, and the answer blamed the request. Only the one error you know has an answer here. Throw every other one again.'
      }
    ])
    return results.every((r) => r.passed) ? [...results, await types(t, APP)] : results
  },

  async 'take-back'(t) {
    const day = '2025-04-07'
    const untouched = (loans) => loans.find((loan) => loan.id === 503)?.returnedOn === null
    const internal = (res) =>
      res.status === 500 && same(res.json, { error: { code: 'internal' } }) && res.logged.length > 0
    const calm = (res) =>
      res.status !== 500
        ? 'The check broke the database, and the answer did not say that something went wrong here. Errors nobody has an answer for should reach the error handler.'
        : res.json === undefined
          ? 'The database broke, and the answer is the page Express makes by itself, with the inside of your code in it. Your own error handler comes after all routes.'
          : !same(res.json, { error: { code: 'internal' } })
            ? 'The body should have the code of the task and nothing else. What the database said is no business of whoever asked.'
            : 'The person who asked gets a calm answer now, but nobody at Larkrise can find out what happened. Print the error in the terminal.'
    const results = await requests(t, [
      {
        name: 'A tool comes back',
        req: post('/loans/501/return', { on: day }),
        ok: (res) =>
          res.status === 200 &&
          same(res.json, { ...OPEN, returnedOn: day }) &&
          res.loans.some((loan) => same(loan, res.json)),
        hint: (res) =>
          res.status === 200
            ? 'The body should be the loan as it is now, with the day from the request as returnedOn, and the table should say the same.'
            : 'This loan is open, so it should be closed and the answer should be 200.'
      },
      {
        name: 'Only that loan is closed',
        req: post('/loans/501/return', { on: day }),
        ok: (res) =>
          untouched(res.loans) && res.loans.find((loan) => loan.id === 501).returnedOn === day,
        hint: 'Another member has a tool out as well, and that loan has to stay open. Look at the condition of your UPDATE.'
      },
      {
        name: 'A tool that is back already',
        req: post('/loans/502/return', { on: day }),
        ok: (res) =>
          isError(res, 409, 'already_returned') &&
          res.loans.find((loan) => loan.id === 502).returnedOn === '2025-03-10',
        hint: (res) =>
          res.loans.find((loan) => loan.id === 502).returnedOn === day
            ? 'This tool came back in March, and now the loan has another day. An UPDATE should only touch a loan that is still open.'
            : 'This tool came back in March, so the answer should be 409 with the code of the task.'
      },
      {
        name: 'Two desks close one loan',
        req: post('/loans/501/return', { on: day }),
        rival: "UPDATE loans SET returnedOn = '2025-04-06' WHERE id = 501",
        ok: (res) =>
          isError(res, 409, 'already_returned') &&
          res.loans.find((loan) => loan.id === 501).returnedOn === '2025-04-06',
        hint: (res) =>
          res.loans.find((loan) => loan.id === 501).returnedOn === day
            ? 'The check let the other computer close this loan right before your UPDATE, and your UPDATE wrote over its day. Looking first does not help: the UPDATE itself has to say which loan it may change.'
            : 'The check let the other computer close this loan right before your UPDATE, so the answer should be 409 with the code of the task.'
      },
      {
        name: 'A loan that is not there',
        req: post('/loans/9090/return', { on: day }),
        ok: (res) => isError(res, 404, 'not_found'),
        hint: 'There is no such loan, so the answer should be 404. When an UPDATE changes nothing, there are two possible reasons.'
      },
      {
        name: 'A day in words',
        req: post('/loans/501/return', { on: 'yesterday' }),
        ...refuse('on', 'The library writes its days in another way than that.')
      },
      {
        name: 'A loan id that is not a number',
        req: post('/loans/ladder/return', { on: day }),
        ...refuse('id', 'ladder is not an id.')
      },
      {
        name: 'A question the database cannot answer',
        req: get('/tools'),
        sql: 'DROP TABLE tools',
        broken: true,
        ok: internal,
        hint: calm
      },
      {
        name: 'A loan the database cannot write',
        req: post('/loans', { toolId: 31, memberId: 21, on: day, dueOn: '2025-04-14' }),
        sql: "CREATE TRIGGER grader_stop BEFORE INSERT ON loans BEGIN SELECT RAISE(ABORT, 'disk full'); END",
        broken: true,
        ok: internal,
        hint: calm
      }
    ])
    if (results.some((r) => !r.passed)) return results
    const loans = await types(t, LOANS)
    return [...results, loans.passed ? await types(t, APP) : loans]
  }
}
