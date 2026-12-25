import { defineConfig } from 'drizzle-kit'

// Where drizzle-kit finds the tables you describe, and the database it makes them in.
export default defineConfig({
  dialect: 'sqlite',
  schema: './src/schema.ts',
  dbCredentials: { url: 'library.db' }
})
