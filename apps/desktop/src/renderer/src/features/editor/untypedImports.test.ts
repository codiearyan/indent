import { describe, expect, it } from 'vitest'
import { importsUntyped } from './untypedImports'

const file = (content: string, path = 'src/a.ts'): { path: string; content: string } => ({
  path,
  content
})

describe('importsUntyped', () => {
  it.each([
    `import { eq } from 'drizzle-orm'`,
    `import {\n  eq,\n  and\n} from "drizzle-orm"`,
    `import type { Request } from 'express'`,
    `import { readFileSync } from 'node:fs'`,
    `import 'temporal-polyfill/global'`,
    `export * from '@prisma/orm-postgres'`
  ])('sees a package without types: %s', (line) => {
    expect(importsUntyped([file(`const a = 1\n${line}\n`)])).toBe(true)
  })

  it.each([
    `import { price } from './price.ts'`,
    `import { useState } from 'react'\nimport { createRoot } from 'react-dom/client'`,
    `// import { eq } from 'drizzle-orm'`,
    `export const from = 'drizzle-orm'`,
    `export const a = 1\nconst text = 'from "x"'`
  ])('leaves an issue without one alone: %s', (text) => {
    expect(importsUntyped([file(text)])).toBe(false)
  })

  it('looks at TypeScript files only', () => {
    expect(importsUntyped([file(`import express from 'express'`, 'src/app.js')])).toBe(false)
  })
})
