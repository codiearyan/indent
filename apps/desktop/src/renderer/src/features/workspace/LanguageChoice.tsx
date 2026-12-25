import { useState } from 'react'
import { toast } from 'sonner'
import type { CodeLanguage } from '@shared/types'
import { LanguageIcon } from '@/components/app/LanguageIcon'
import { Button } from '@/components/ui/button'
import { RadioGroup } from '@/components/ui/radio-group'
import { ChoiceCard } from '@/features/onboarding/ChoiceCard'
import { languageName } from '@/lib/languages'
import { errorMessage } from '@/lib/utils'
import { useCatalog } from '@/stores/catalog'
import { useProgress } from '@/stores/progress'
import { useWorkspace } from '@/stores/workspace'

const ABOUT: Record<CodeLanguage, string> = {
  javascript: 'Write components without types.',
  typescript: 'Write the same components with types. Checks read your types too.'
}

/** Asked the first time a repo with a choice of language is opened, before its files are made. */
export function LanguageChoice({
  labId,
  chapterId
}: {
  labId: string
  chapterId: string
}): React.JSX.Element {
  const lab = useCatalog((s) => s.labs?.find((l) => l.id === labId))
  const last = useProgress((s) => s.progress?.lastLanguage)
  const setLanguage = useProgress((s) => s.setLanguage)
  const open = useWorkspace((s) => s.open)
  const [language, pick] = useState<CodeLanguage>(last ?? 'javascript')
  const [busy, setBusy] = useState(false)

  const start = async (): Promise<void> => {
    setBusy(true)
    try {
      await setLanguage(labId, language)
      await open(labId, chapterId)
    } catch (error) {
      toast.error(errorMessage(error))
      setBusy(false)
    }
  }

  return (
    <div className="flex h-full items-center justify-center overflow-auto p-8">
      <form
        className="w-full max-w-xl space-y-6"
        onSubmit={(event) => {
          event.preventDefault()
          void start()
        }}
      >
        <div className="space-y-1">
          <h1 className="text-[22px] leading-7 font-semibold">
            Which language do you want to use?
          </h1>
          <p className="text-sm text-muted-foreground">
            The issues and tasks are the same in both. You can switch on the repo page at any time:
            each language keeps its own code, and the tasks you passed stay passed.
          </p>
        </div>
        <RadioGroup
          aria-label="Language"
          value={language}
          onValueChange={(value) => pick(value as CodeLanguage)}
          className="grid-cols-2 gap-4"
        >
          {lab?.languages?.map((id) => (
            <ChoiceCard
              key={id}
              value={id}
              title={languageName(id)}
              icon={<LanguageIcon language={id} className="size-4" />}
            >
              <p className="text-[13px] text-muted-foreground">{ABOUT[id]}</p>
            </ChoiceCard>
          ))}
        </RadioGroup>
        <Button type="submit" disabled={busy}>
          Start in {languageName(language)}
        </Button>
      </form>
    </div>
  )
}
