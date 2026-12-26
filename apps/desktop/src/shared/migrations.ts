/** Where the database tools of a repo write migrations. They are made from code, so Reset drops them. */
export const MIGRATION_FOLDERS = ['drizzle', 'migrations']

export const isMigration = (path: string): boolean => MIGRATION_FOLDERS.includes(path.split('/')[0])
