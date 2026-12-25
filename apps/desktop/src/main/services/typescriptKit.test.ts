import { join } from 'path'
import { expect, it } from 'vitest'

const kit = join(__dirname, '../../../../../packages/content/kit/typescript.mjs')
const { renameImports, readErrors } = await import(kit)

it('names the files of the JavaScript copy in every kind of import', () => {
  const code = [
    `import { App } from './App.tsx'`,
    `import './setup.ts'`,
    `export { stock } from "../stock.ts"`,
    `const late = import('./Late.tsx')`,
    `import { Card } from './Card.js'`,
    `import { price } from './price.js'`,
    `import { useState } from 'react'`,
    `import './styles.css'`
  ].join('\n')
  expect(renameImports(code, 'src/main.tsx', ['src/Card.tsx', 'src/price.ts']).split('\n')).toEqual(
    [
      `import { App } from './App.jsx'`,
      `import './setup.js'`,
      `export { stock } from "../stock.js"`,
      `const late = import('./Late.jsx')`,
      `import { Card } from './Card.jsx'`,
      `import { price } from './price.js'`,
      `import { useState } from 'react'`,
      `import './styles.css'`
    ]
  )
})

it('reads every error the compiler printed, with the lines that explain it', () => {
  const printed = [
    `src\\App.tsx(12,3): error TS2345: Argument of type 'null' is not assignable.`,
    `  Type 'null' is not assignable to type 'string'.`,
    `src/stock.ts(4,1): error TS2322: Type 'string' is not assignable to type 'number'.`
  ].join('\r\n')
  expect(readErrors(printed)).toMatchObject([
    { file: 'src/App.tsx', line: 12, text: expect.stringContaining('\n  Type') },
    { file: 'src/stock.ts', line: 4 }
  ])
})
