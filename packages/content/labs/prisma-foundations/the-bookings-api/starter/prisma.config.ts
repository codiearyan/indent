import { defineConfig } from '@prisma/orm-postgres/config'
import { definePrismaConfig } from 'prisma/config'

// Where the prisma command finds your models, and the database it makes them in.
export default definePrismaConfig({
  orm: defineConfig({
    contract: './src/prisma/contract.prisma',
    db: { connection: process.env.DATABASE_URL! }
  })
})
