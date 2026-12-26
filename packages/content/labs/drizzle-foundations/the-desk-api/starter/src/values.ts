/** A day the way the library writes it, such as '2026-06-15'. */
export function isDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const day = new Date(value)
  // JavaScript makes 2 March of 30 February, so the day has to survive the trip.
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(value)
}
