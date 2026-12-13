import { useShallow } from 'zustand/react/shallow'
import { useWorkspace } from '@/stores/workspace'
import { changedFiles, type ChangedFile } from './fileChange'

/**
 * The changed files as `change:path` strings, so a component renders again only when the list
 * changes, not on every key typed into a file that was already changed.
 */
export function useChanges(): ChangedFile[] {
  const rows = useWorkspace(
    useShallow((s) => changedFiles(s.starter, s.files).map((c) => `${c.change}:${c.path}`))
  )
  return rows.map((row) => {
    const at = row.indexOf(':')
    return { change: row.slice(0, at) as ChangedFile['change'], path: row.slice(at + 1) }
  })
}
