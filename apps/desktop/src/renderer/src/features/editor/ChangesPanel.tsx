import { cn } from '@/lib/utils'
import { useWorkspace } from '@/stores/workspace'
import { ChangeLetter, FileTypeIcon } from './FileTab'
import { useChanges } from './useChanges'

/** The files that differ from the starter. Picking one shows its diff in place of the editor. */
export function ChangesPanel(): React.JSX.Element {
  const changes = useChanges()
  const diffPath = useWorkspace((s) => s.diffPath)
  const showDiff = useWorkspace((s) => s.showDiff)

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-2">
      <p className="px-2 pb-1.5 text-xs text-muted-foreground">Since starter</p>
      {changes.length === 0 ? (
        <p className="px-2 py-1 text-[13px] text-muted-foreground">No changes yet.</p>
      ) : (
        <ul aria-label="Changed files" className="space-y-0.5">
          {changes.map(({ path, change }) => {
            const active = path === diffPath
            return (
              <li key={path}>
                <button
                  type="button"
                  aria-current={active || undefined}
                  title={path}
                  onClick={() => showDiff(path)}
                  className={cn(
                    'flex h-7 w-full cursor-default items-center gap-1.5 rounded-md px-2 text-left font-mono text-[13px] text-muted-foreground outline-none hover:bg-accent/60 focus-visible:ring-[3px] focus-visible:ring-ring/50',
                    active && 'bg-accent text-foreground hover:bg-accent'
                  )}
                >
                  <FileTypeIcon path={path} />
                  <span className="flex min-w-0 items-baseline gap-1.5">
                    <span
                      className={cn(
                        'max-w-full shrink-0 truncate',
                        !active && 'text-foreground/75'
                      )}
                    >
                      {path.slice(path.lastIndexOf('/') + 1)}
                    </span>
                    {path.includes('/') && (
                      <span className="min-w-0 truncate text-xs">
                        {path.slice(0, path.lastIndexOf('/'))}
                      </span>
                    )}
                  </span>
                  <ChangeLetter change={change} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
