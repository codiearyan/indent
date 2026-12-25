import { db } from './db.ts'

const loan = await db.query.loans.findFirst({ with: { member: true, tool: true } })
export const names: string[] = loan ? [loan.member.name, loan.tool.name] : []
