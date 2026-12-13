import { useEffect } from 'react'
import { CheckIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { continueTrial, leaveTrial } from '@/features/onboarding/trial'
import { fileChange } from '@/features/editor/fileChange'
import { track } from '@/lib/telemetry'
import { cn } from '@/lib/utils'
import { useChapterProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'
import { useWorkspace } from '@/stores/workspace'

const outline = 'border-input bg-transparent shadow-none dark:bg-transparent dark:hover:bg-accent'

/**
 * Across the top of the issue a first task was tried in from the setup: the two moves of the
 * loop, write and check, ticked off as they happen, then the way on.
 */
export function TrialBanner(): React.JSX.Element | null {
  const trial = useSettings((s) => s.trial)
  const chapter = useWorkspace((s) => s.chapter)
  const progress = useChapterProgress(chapter?.labId ?? '', chapter?.id ?? '')
  const here = !!trial && chapter?.labId === trial.labId && chapter.id === trial.chapterId
  const index = here ? chapter.tasks.findIndex((t) => t.id === trial.taskId) : -1
  const task = index >= 0 ? chapter?.tasks[index] : undefined
  const edited = useWorkspace((s) => {
    const file = task && s.files.find((f) => f.path === task.file)
    return !!file && fileChange(s.starter, file) !== null
  })
  const passedAt = task ? progress?.tasks[task.id]?.passedAt : undefined

  // Counted once, and only for a pass made since the setup was shown.
  useEffect(() => {
    if (!trial || trial.passed || !passedAt || Date.parse(passedAt) < trial.since) return
    track('first_task_passed', {
      language: trial.language,
      seconds: Math.round((Date.parse(passedAt) - trial.since) / 1000)
    })
    useSettings.getState().setTrial({ ...trial, passed: true })
  }, [trial, passedAt])

  if (!task) return null
  const passed = !!passedAt

  return (
    <div
      role="status"
      className="mx-2 mb-2 flex min-h-12 flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-border bg-card px-4 py-2"
    >
      {passed ? (
        <p className="min-w-0 flex-1 text-sm">
          <span className="font-medium">Task {index + 1} passes.</span>{' '}
          <span className="text-muted-foreground">
            That is the whole loop: write the code, then check it.
          </span>
        </p>
      ) : (
        <ol className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-1 text-sm">
          <Move done={edited} number={1}>
            Do task {index + 1}, {task.title}, in{' '}
            <span className="font-mono text-[13px]">{task.file}</span>
          </Move>
          <Move done={false} number={2}>
            Press Run checks
          </Move>
        </ol>
      )}
      <div className="flex shrink-0 items-center gap-2">
        {passed ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="font-normal text-muted-foreground hover:text-foreground"
              onClick={() => leaveTrial('goal')}
            >
              Finish setup
            </Button>
            <Button variant="outline" size="sm" className={outline} onClick={continueTrial}>
              Continue the issue
            </Button>
          </>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="font-normal text-muted-foreground hover:text-foreground"
            onClick={() => leaveTrial('language')}
          >
            Back to setup
          </Button>
        )}
      </div>
    </div>
  )
}

function Move({
  done,
  number,
  children
}: {
  done: boolean
  number: number
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden
        className={cn(
          'flex size-5 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums',
          done ? 'border-success bg-success/10 text-success' : 'border-input text-muted-foreground'
        )}
      >
        {done ? <CheckIcon className="size-3" strokeWidth={2.5} /> : number}
      </span>
      <span className={cn(done && 'text-muted-foreground')}>
        {children}
        {done && <span className="sr-only"> (done)</span>}
      </span>
    </li>
  )
}
