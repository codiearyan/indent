// Setup starts from nothing every time, so a change to a model never meets old rows.
import { rmSync } from 'node:fs'

rmSync('.indent/database', { recursive: true, force: true })
