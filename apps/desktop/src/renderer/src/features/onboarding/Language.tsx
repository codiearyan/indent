import { useEffect } from 'react'
import { LanguageIcon } from '@/components/app/LanguageIcon'
import { ToolInstallButton } from '@/components/app/ToolInstallButton'
import { RadioGroup } from '@/components/ui/radio-group'
import { languageName } from '@/lib/languages'
import { useCatalog } from '@/stores/catalog'
import { useRuntime } from '@/stores/runtime'
import { refreshTools, useTools } from '@/stores/tools'
import { ChoiceCard } from './ChoiceCard'
import { FIRST_TASKS, type FirstTask } from './firstTasks'
import { StepLayout } from './StepLayout'

/** The language of a first task, picked from Welcome before the rest of the setup. */
export function Language({
  staged,
  value,
  onChange
}: {
  staged: boolean
  value: string
  onChange(language: string): void
}): React.JSX.Element {
  const load = useCatalog((s) => s.load)

  useEffect(() => {
    void load()
    void refreshTools()
  }, [load])

  return (
    <StepLayout
      wide
      staged={staged}
      title="What language do you want to learn"
      lead="Write one line of it and check it, right now. No AI or account needed. The rest of the setup can wait."
    >
      <RadioGroup
        aria-label="Language"
        value={value}
        onValueChange={onChange}
        className="grid-cols-2 gap-4"
      >
        {FIRST_TASKS.map((first) => (
          <ChoiceCard
            key={first.language}
            value={first.language}
            title={languageName(first.language)}
            icon={<LanguageIcon language={first.language} className="size-4" />}
          >
            <FirstTaskText first={first} />
          </ChoiceCard>
        ))}
      </RadioGroup>
    </StepLayout>
  )
}

function FirstTaskText({ first }: { first: FirstTask }): React.JSX.Element {
  const lab = useCatalog((s) => s.labs?.find((l) => l.id === first.labId))
  const chapter = lab?.chapters.find((c) => c.id === first.chapterId)
  const missing = useTools((s) =>
    s.tools?.find((tool) => first.tools.includes(tool.id) && !tool.ok)
  )
  const toolsReady = useRuntime((s) => !!s.status?.ready)

  return (
    <>
      <p className="min-h-5 text-[13px] leading-5 text-muted-foreground">
        {lab && chapter ? `${lab.title}, issue 1: ${chapter.title}` : null}
      </p>
      {missing ? (
        <div className="mt-auto flex min-h-8 flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">Its checks need {missing.label}.</p>
          <ToolInstallButton tool={missing} />
        </div>
      ) : (
        <p className="mt-auto flex min-h-8 items-center text-xs text-muted-foreground">
          {first.repoTools && !toolsReady
            ? 'Its checks need the repo tools first, a download of about a minute.'
            : 'Ready on this computer.'}
        </p>
      )}
    </>
  )
}
