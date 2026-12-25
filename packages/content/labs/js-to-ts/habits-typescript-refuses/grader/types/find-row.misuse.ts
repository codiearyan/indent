import { findRow, rowSign } from '../src/habits.ts'

// @ts-expect-error: there may be no row, so nothing can be added to it without a check
findRow(['Mina Roe'], 'Mina Roe') + 1
// @ts-expect-error: one name is not a list of names
findRow('Mina Roe', 'Mina Roe')
// @ts-expect-error: a name is text, not a number
rowSign(['Mina Roe'], 2)
// @ts-expect-error: a call must say who to look for
rowSign(['Mina Roe'])
