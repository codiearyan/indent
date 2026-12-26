import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Search } from 'lucide-react'
import { repoRequestUrl } from '@shared/repo'
import type { Kind, LabSummary } from '@shared/types'
import { Cover } from '@/components/app/Cover'
import { LanguageIcon } from '@/components/app/LanguageIcon'
import { Meter } from '@/components/app/Meter'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { languageName } from '@/lib/languages'
import { useCatalog } from '@/stores/catalog'
import { useProgress } from '@/stores/progress'
import { NO_FILTERS, kindOf, matchesFilters, type LabFilters } from './labFilters'
import { labProgress, type LabProgress } from './labStatus'
import { NeedsTools } from './NeedsTools'

const STATUS_TABS: { value: LabFilters['status']; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'not-started', label: 'Not started' },
  { value: 'completed', label: 'Finished' }
]

const SECTIONS: { kind: Kind; title: string; note: string }[] = [
  {
    kind: 'foundations',
    title: 'Foundations',
    note: 'Learn a language from the start, one topic at a time.'
  },
  { kind: 'project', title: 'Projects', note: 'Build one real thing over a few issues.' },
  {
    kind: 'bug-hunt',
    title: 'Bug hunts',
    note: 'Reproduce a bug, fix its cause and write the test that catches it.'
  }
]

const plural = (n: number, word: string): string => `${n} ${n === 1 ? word : `${word}s`}`

const grid = 'grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6'

export function LabsPage(): React.JSX.Element {
  const labs = useCatalog((s) => s.labs)
  const progress = useProgress((s) => s.progress)
  const [filters, setFilters] = useState<LabFilters>(NO_FILTERS)
  const set = (patch: Partial<LabFilters>): void => setFilters((f) => ({ ...f, ...patch }))

  const rows = useMemo(
    () =>
      (labs ?? []).map((lab) => ({ lab, progress: labProgress(lab, progress?.chapters ?? {}) })),
    [labs, progress]
  )
  const fields = useMemo(() => [...new Set(rows.map((r) => r.lab.category))].sort(), [rows])
  const languages = useMemo(
    () =>
      [...new Set(rows.map((r) => r.lab.language))].sort((a, b) =>
        languageName(a).localeCompare(languageName(b))
      ),
    [rows]
  )
  const libraries = useMemo(
    () => [...new Set(rows.flatMap((r) => r.lab.libraries ?? []))].sort(),
    [rows]
  )

  const count = (status: LabFilters['status']): number =>
    status === 'all' ? rows.length : rows.filter((r) => r.progress.status === status).length
  const visible = rows.filter((r) => matchesFilters(r.lab, r.progress.status, filters))
  const filtered =
    filters.query !== '' ||
    filters.status !== 'all' ||
    filters.fields.length > 0 ||
    filters.languages.length > 0 ||
    filters.libraries.length > 0

  const loading = !labs || !progress

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[22px] leading-7 font-semibold">Repos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {loading
            ? 'Loading your repos.'
            : `${plural(rows.length, 'repo')}, ${count('in-progress')} in progress`}
        </p>
      </header>

      <div className="space-y-4">
        <Tabs
          value={filters.status}
          onValueChange={(status) => set({ status: status as LabFilters['status'] })}
        >
          <TabsList
            variant="line"
            aria-label="Filter by status"
            className="w-full justify-start gap-6 rounded-none border-b border-rule p-0 group-data-[orientation=horizontal]/tabs:h-10"
          >
            {STATUS_TABS.map(({ value, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="h-full flex-none rounded-none px-0 font-normal text-muted-foreground group-data-[orientation=horizontal]/tabs:after:bottom-[-1px] data-[state=active]:font-medium dark:text-muted-foreground"
              >
                {label}
                <span className="text-muted-foreground tabular-nums">
                  {loading ? '' : count(value)}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-3">
          <div className="relative w-[320px]">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.query}
              onChange={(e) => set({ query: e.target.value })}
              placeholder="Search repos"
              aria-label="Search repos"
              className="h-8 pl-8 shadow-none"
            />
          </div>
          <span className="ml-auto text-[13px] text-muted-foreground tabular-nums">
            {loading ? '' : `${plural(visible.length, 'repo')} shown`}
          </span>
          {filtered && (
            <Button
              variant="ghost"
              size="xs"
              className="font-normal text-muted-foreground hover:text-foreground"
              onClick={() => setFilters(NO_FILTERS)}
            >
              Clear filters
            </Button>
          )}
        </div>

        <div className="grid grid-cols-[7.5rem_1fr] items-start gap-x-3 gap-y-2.5">
          <Facet
            label="Field"
            options={fields.map((field) => ({ value: field, label: field }))}
            value={filters.fields}
            onChange={(next) => set({ fields: next })}
          />
          <Facet
            label="Language"
            options={languages.map((id) => ({
              value: id,
              label: languageName(id),
              icon: <LanguageIcon language={id} className="size-3.5 text-[7px]" />
            }))}
            value={filters.languages}
            onChange={(next) => set({ languages: next })}
          />
          <Facet
            label="Tools and libraries"
            options={libraries.map((name) => ({
              value: name,
              label: name,
              icon: <LanguageIcon language={name} className="size-3.5 text-[7px]" />
            }))}
            value={filters.libraries}
            onChange={(next) => set({ libraries: next })}
          />
        </div>
      </div>

      {loading ? (
        <ul className={grid} aria-busy>
          {Array.from({ length: 6 }, (_, i) => (
            <SkeletonCard key={i} />
          ))}
        </ul>
      ) : visible.length > 0 ? (
        <>
          {SECTIONS.map(({ kind, title, note }) => {
            const inSection = visible.filter((r) => kindOf(r.lab) === kind)
            return (
              inSection.length > 0 && (
                <section key={kind} aria-labelledby={`repos-${kind}`} className="space-y-3">
                  <div>
                    <h2 id={`repos-${kind}`} className="text-sm font-semibold">
                      {title}
                    </h2>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{note}</p>
                  </div>
                  <ul className={grid}>
                    {inSection.map(({ lab, progress: p }) => (
                      <RepoCard key={lab.id} lab={lab} progress={p} />
                    ))}
                  </ul>
                </section>
              )
            )
          })}
          <p className="text-center text-[13px] text-muted-foreground">
            Can&apos;t find what you want to learn? <RequestRepo topic={filters.query} />
          </p>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-border px-6 py-12 text-center text-sm">
          <p className="font-medium">
            {rows.length ? 'No repos match these filters.' : 'No repos are installed yet.'}
          </p>
          {rows.length > 0 && (
            <>
              <p className="max-w-[420px] text-[13px] leading-5 text-muted-foreground">
                Can&apos;t find what you want to learn? Ask for it on GitHub and it may become the
                next repo.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setFilters(NO_FILTERS)}>
                  Clear filters
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <a href={repoRequestUrl(filters.query)} target="_blank" rel="noreferrer">
                    Request a repo
                    <ArrowUpRight aria-hidden />
                  </a>
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/** A link that opens a new issue on GitHub asking for a repo about `topic`. */
function RequestRepo({ topic }: { topic: string }): React.JSX.Element {
  return (
    <a
      href={repoRequestUrl(topic)}
      target="_blank"
      rel="noreferrer"
      className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
    >
      Request a repo on GitHub
    </a>
  )
}

/** One kind of filter as a row of chips. Any number can be on; none on means all. */
function Facet({
  label,
  options,
  value,
  onChange
}: {
  label: string
  options: { value: string; label: string; icon?: React.ReactNode }[]
  value: string[]
  onChange(next: string[]): void
}): React.JSX.Element {
  return (
    <>
      <span className="pt-1 text-[13px] text-muted-foreground">{label}</span>
      <ToggleGroup
        type="multiple"
        spacing={1.5}
        aria-label={`Filter by ${label.toLowerCase()}`}
        value={value}
        onValueChange={onChange}
        className="w-full flex-wrap"
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="h-7 min-w-0 rounded-full border border-input px-3 text-[13px] font-normal text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:border-transparent data-[state=on]:bg-accent data-[state=on]:text-foreground"
          >
            {option.icon}
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </>
  )
}

function RepoCard({
  lab,
  progress
}: {
  lab: LabSummary
  progress: LabProgress
}): React.JSX.Element {
  return (
    <li>
      <Link
        to={`/labs/${lab.id}`}
        className="flex h-full flex-col overflow-hidden rounded-lg border border-border transition-colors outline-none hover:border-input focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Cover lab={lab} className="border-b border-rule" />
        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center gap-2 text-[13px]">
            <LanguageIcon language={lab.language} className="size-[18px] text-[8px]" />
            <span className="shrink-0 font-medium">{languageName(lab.language)}</span>
            <span className="truncate text-muted-foreground">{lab.category}</span>
          </div>
          <h3 className="mt-2.5 text-sm font-semibold">{lab.title}</h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-muted-foreground">
            {lab.description}
          </p>
          <NeedsTools lab={lab} className="mt-2" />
          <div className="mt-auto pt-4">
            <Meter
              value={progress.issuesFilled}
              max={progress.chapterCount}
              label={`${progress.chaptersDone} of ${progress.chapterCount} issues finished`}
            />
            <div className="mt-2.5 flex items-center justify-between gap-3 text-[13px] text-muted-foreground tabular-nums">
              <span>{plural(progress.chapterCount, 'issue')}</span>
              {progress.status === 'completed' ? (
                <span className="flex items-center gap-1.5 text-foreground">
                  <Check className="size-4 text-success" strokeWidth={2} aria-hidden />
                  Finished
                </span>
              ) : (
                progress.status === 'in-progress' && (
                  <span className="text-foreground">{progress.chaptersDone} finished</span>
                )
              )}
            </div>
          </div>
        </div>
      </Link>
    </li>
  )
}

function SkeletonCard(): React.JSX.Element {
  return (
    <li className="overflow-hidden rounded-lg border border-border">
      <Skeleton className="aspect-[16/9] rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3.5 w-48" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="mt-4 h-1.5 w-full" />
      </div>
    </li>
  )
}
