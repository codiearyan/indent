// The numbers SQLite gives to two of the rules it enforces.
export const UNIQUE = 2067
export const FOREIGN_KEY = 787

/** The number of the rule the database refused a query for, or undefined for any other error. */
export function brokenRule(error: unknown): unknown {
  // Drizzle wraps the error of the database, and that one knows the reason.
  const cause = error instanceof Error ? error.cause : undefined
  return cause instanceof Error && 'errcode' in cause ? cause.errcode : undefined
}
