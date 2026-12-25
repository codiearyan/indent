// Copied into a check's sandbox, where it asks the learner's own db what it knows.
import { StatementSync } from 'node:sqlite'
import { db } from '../src/db.ts'
import * as members from '../src/members.ts'

export const tablesOfQuery = () => Object.keys(db.query)
export const memberWithLoans = (id) =>
  db.query.members.findFirst({ where: { id }, with: { loans: true } })
export const toolWithLoans = (id) =>
  db.query.tools.findFirst({ where: { id }, with: { loans: true } })
export const loanWithMember = (id) =>
  db.query.loans.findFirst({ where: { id }, with: { member: true } })
export const loanWithTool = (id) =>
  db.query.loans.findFirst({ where: { id }, with: { tool: true } })

/** How many rows the database handed over while openCards ran. */
export async function openCards() {
  let rows = 0
  const { all } = StatementSync.prototype
  StatementSync.prototype.all = function (...params) {
    const list = all.apply(this, params)
    rows += list.length
    return list
  }
  try {
    await members.openCards()
  } finally {
    StatementSync.prototype.all = all
  }
  return rows
}
