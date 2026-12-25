// What people send can be anything. These say what it is.

/** The number in a text such as '12', or null when the text is not a whole number. */
export function wholeNumber(text: unknown) {
  return typeof text === 'string' && /^\d{1,9}$/.test(text) ? Number(text) : null
}

/** A number such as 3: whole, from 1 up, and small enough for a column of the database. */
export function isWhole(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 1 && Number(value) < 2 ** 31
}

/** A text such as '2026-08-14' that is a day of the calendar. */
export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
