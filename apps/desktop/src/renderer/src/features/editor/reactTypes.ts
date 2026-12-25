import { monaco } from './monaco'

// A glob, because TypeScript refuses to import a declaration file by its name.
const FILES = import.meta.glob<string>(
  [
    '../../../../../node_modules/@types/react/{index,global,jsx-runtime}.d.ts',
    '../../../../../node_modules/@types/react-dom/{index,client}.d.ts',
    '../../../../../node_modules/csstype/index.d.ts'
  ],
  { query: '?raw', import: 'default', exhaustive: true }
)

let added = false

/** React's own types for .tsx files, over a megabyte of text, so only once one is open. */
export function addReactTypes(): void {
  if (added) return
  added = true
  for (const [path, load] of Object.entries(FILES)) {
    const name = path.slice(path.indexOf('/node_modules/'))
    void load().then((text) =>
      monaco.typescript.typescriptDefaults.addExtraLib(text, `file://${name}`)
    )
  }
}
