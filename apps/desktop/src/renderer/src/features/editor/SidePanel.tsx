import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChangesPanel } from './ChangesPanel'
import { useChanges } from './useChanges'
import { FilesPanel } from './FilesPanel'

const trigger =
  'h-full flex-none rounded-none px-0 text-[13px] font-normal text-muted-foreground data-[state=active]:font-medium after:bottom-[-1px]!'
const content = 'mt-0 flex min-h-0 flex-1 flex-col data-[state=inactive]:hidden'

/** Beside the editor: the files of the workspace, or the ones changed since the starter. */
export function SidePanel(): React.JSX.Element {
  const [view, setView] = useState('files')
  const count = useChanges().length

  return (
    <Tabs value={view} onValueChange={setView} className="h-full min-h-0 gap-0">
      <div className="flex h-9 shrink-0 items-center border-b border-rule px-3">
        <TabsList variant="line" className="h-full! gap-4 p-0">
          <TabsTrigger value="files" className={trigger}>
            Files
          </TabsTrigger>
          <TabsTrigger value="changes" className={trigger}>
            Changes
            {count > 0 && (
              <span className="text-xs font-normal text-muted-foreground tabular-nums">
                {count}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="files" className={content}>
        <FilesPanel />
      </TabsContent>
      <TabsContent value="changes" className={content}>
        <ChangesPanel />
      </TabsContent>
    </Tabs>
  )
}
