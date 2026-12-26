import { defineConfig } from 'drizzle-kit'

// Where drizzle-kit finds the tables you describe, the folder it keeps migrations in, and the
// database it runs them on.
export default defineConfig({
  dialect: 'sqlite',
  schema: './src/schema.ts',
  out: './drizzle',
  dbCredentials: { url: 'library.db' }
})
