// Copied into a check's sandbox as .grader/rival.mjs. Runs join or lend while the other computer at
// the desk is faster: right before the learner's INSERT reaches the database, a row for the same
// e-mail or the same tool goes in. That is the moment a look beforehand cannot see.
import { StatementSync } from 'node:sqlite'
import { db } from '../src/db.ts'

let rival
for (const method of ['all', 'get', 'run', 'iterate']) {
  const original = StatementSync.prototype[method]
  StatementSync.prototype[method] = function (...params) {
    if (rival && /insert\s+(or\s+\w+\s+)?into\s+["`[]?(members|loans)\b/i.test(this.sourceSQL)) {
      const [sql, values] = rival
      rival = undefined
      db.$client.prepare(sql).run(...values)
    }
    return original.apply(this, params)
  }
}

export async function join(member) {
  const learner = await import('../src/members.ts')
  rival = [
    'INSERT INTO members (name, email, joinedOn) VALUES (?, ?, ?)',
    ['Other desk', member.email, member.joinedOn]
  ]
  return learner.join(member)
}

export async function lend(wish) {
  const learner = await import('../src/loans.ts')
  rival = [
    'INSERT INTO loans (toolId, memberId, lentOn, dueOn) VALUES (?, ?, ?, ?)',
    [wish.toolId, 77, wish.on, wish.dueOn]
  ]
  return learner.lend(wish)
}
