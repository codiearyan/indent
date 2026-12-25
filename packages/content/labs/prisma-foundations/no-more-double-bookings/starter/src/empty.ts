// Setup starts from nothing every time, so a change to a model never meets old rows.
import { emptyLocalDatabase } from 'prisma/local-database'

emptyLocalDatabase()
