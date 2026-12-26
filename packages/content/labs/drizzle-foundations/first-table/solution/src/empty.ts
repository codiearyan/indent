// The demo starts from nothing every time, so a change to a table never meets old rows.
import { rmSync } from 'node:fs'

rmSync('library.db', { force: true })
