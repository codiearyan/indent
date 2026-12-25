import { toast } from 'sonner'
import type { CodeLanguage, LabSummary } from '@shared/types'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { languageName } from '@/lib/languages'
import { errorMessage } from '@/lib/utils'
import { useProgress } from '@/stores/progress'
import { useWorkspace } from '@/stores/workspace'
import { repoLanguage } from './repoLanguage'

/** Picks the language of a repo that has a choice; nothing is selected until one was picked. */
export function LanguageSwitch({ lab }: { lab: LabSummary }): React.JSX.Element | null {
  const language = useProgress((s) => s.progress && repoLanguage(lab, s.progress))
  const setLanguage = useProgress((s) => s.setLanguage)
  if ((lab.languages?.length ?? 0) < 2) return null
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      aria-label="Language"
      value={language ?? ''}
      // Pressing the selected one again gives '', which is no choice.
      onValueChange={(value) => {
        if (!value) return
        // A save still waiting belongs to the language being left.
        useWorkspace
          .getState()
          .flush()
          .then(() => setLanguage(lab.id, value as CodeLanguage))
          .catch((error: unknown) => toast.error(errorMessage(error)))
      }}
    >
      {lab.languages?.map((id) => (
        <ToggleGroupItem key={id} value={id} className="text-[13px] font-normal">
          {languageName(id)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
