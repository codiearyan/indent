// Task 1: a new member, or the news that the e-mail is taken
import { db } from './db.ts'
import { brokenRule, UNIQUE } from './errors.ts'
import { members, type Member } from './schema.ts'

export type NewMember = { name: string; email: string; joinedOn: string }

// Task 1
export async function join(
  member: NewMember
): Promise<{ member: Member } | { problem: 'email_taken' }> {
  try {
    const [added] = await db.insert(members).values(member).returning()
    return { member: added }
  } catch (error) {
    if (brokenRule(error) === UNIQUE) return { problem: 'email_taken' }
    throw error
  }
}
