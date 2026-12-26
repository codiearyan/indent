// Copied into a check's sandbox as .grader/fetched.mjs. Runs overdueByMember and counts the rows
// the database handed to the learner's code on the way.
import { StatementSync } from 'node:sqlite'

let rows = 0
const { all, get } = StatementSync.prototype
StatementSync.prototype.all = function (...params) {
  const found = all.apply(this, params)
  rows += found.length
  return found
}
StatementSync.prototype.get = function (...params) {
  const found = get.apply(this, params)
  if (found) rows += 1
  return found
}

export async function overdueByMember(today) {
  const learner = await import('../src/board.ts')
  rows = 0
  const answer = await learner.overdueByMember(today)
  return { answer, rows }
}
