import postgres from '@prisma/orm-postgres/runtime'
import { contractFromJson } from '@prisma/orm-postgres/static'
import { Pool } from 'pg'
import { localDatabase } from 'prisma/local-database'
import type { Contract } from './contract.d.ts'
import contractJson from './contract.json' with { type: 'json' }
import { countStatements } from '../statements.ts'

// This repo has its PostgreSQL inside Node, so there is no server to install. localDatabase()
// starts it and gives its address. In a project with a server, process.env.DATABASE_URL has it.
const pool = new Pool({ connectionString: await localDatabase(), allowExitOnIdle: true })

export const db = postgres({
  contract: contractFromJson<Contract>(contractJson),
  pg: pool,
  middleware: [countStatements]
})
