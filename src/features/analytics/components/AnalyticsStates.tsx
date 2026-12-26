import { AlertTriangle, RotateCcw, SearchX } from "lucide-react"
import { useI18n } from "@/i18n/I18nContext"
import { Button } from "@/shared/components/ui/button"

export function AnalyticsSkeleton() {
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading platform analytics"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="studio-card flex flex-col gap-3 p-5">
            <div className="flex items-center justify-between">
              <div className="size-9 animate-pulse rounded-xl bg-muted" />
              <div className="h-6 w-16 animate-pulse rounded-full bg-muted" />
            </div>
            <div className="h-3.5 w-28 animate-pulse rounded bg-muted" />
            <div className="h-7 w-32 animate-pulse rounded bg-muted" />
            <div className="h-3 w-40 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="studio-card flex flex-col gap-4 p-5 xl:col-span-8">
          <div className="h-5 w-48 animate-pulse rounded bg-muted" />
          <div className="h-[260px] w-full animate-pulse rounded-xl bg-muted/70" />
        </div>
        <div className="studio-card flex flex-col gap-4 p-5 xl:col-span-4">
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          <div className="mx-auto size-40 animate-pulse rounded-full bg-muted/70" />
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-3.5 w-full animate-pulse rounded bg-muted" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function AnalyticsErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n()
  return (
    <div
      role="alert"
      className="studio-card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-expense-soft text-expense">
          <AlertTriangle className="size-5" strokeWidth={1.75} />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold text-foreground">
            {t.states.errorTitle}
          </h2>
          <p className="max-w-[60ch] text-sm text-muted-foreground">
            {t.states.errorBody}
          </p>
        </div>
      </div>
      <Button onClick={onRetry} className="shrink-0 rounded-xl">
        <RotateCcw className="size-4" strokeWidth={1.75} />
        {t.controls.retryFetch}
      </Button>
    </div>
  )
}

export function EmptyFilterState({
  title,
  body,
  onReset,
}: {
  title: string
  body: string
  onReset: () => void
}) {
  const { t } = useI18n()
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <SearchX className="size-5" strokeWidth={1.75} />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-[46ch] text-xs text-muted-foreground">{body}</p>
      <Button
        variant="outline"
        size="sm"
        onClick={onReset}
        className="mt-4 rounded-xl"
      >
        <RotateCcw className="size-3.5" strokeWidth={1.75} />
        {t.controls.resetFilters}
      </Button>
    </div>
  )
}
