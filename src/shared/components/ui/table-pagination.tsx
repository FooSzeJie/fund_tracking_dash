import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react"
import { useI18n } from "@/i18n/I18nContext"
import {
  PAGE_SIZE_OPTIONS,
  type PageSizeOption,
} from "@/shared/hooks/use-pagination"
import { formatInteger } from "@/shared/utils/formatters"

interface TablePaginationProps {
  page: number
  pageSize: PageSizeOption
  totalItems: number
  totalPages: number
  startIndex: number
  endIndex: number
  onPageChange: (nextPage: number) => void
  onPageSizeChange: (nextSize: PageSizeOption) => void
}

export function TablePagination({
  page,
  pageSize,
  totalItems,
  totalPages,
  startIndex,
  endIndex,
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const { t } = useI18n()
  const isFirst = page <= 1
  const isLast = page >= totalPages

  return (
    <div className="flex flex-col gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground tabular-nums sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
      {/* Bottom-left: Rows per page selector + item range */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start sm:gap-3">
        <label className="inline-flex items-center gap-2">
          <span className="font-medium text-muted-foreground">
            {t.pagination.rowsPerPage}
          </span>
          <select
            aria-label={t.pagination.rowsPerPage}
            value={pageSize}
            onChange={(e) =>
              onPageSizeChange(Number(e.target.value) as PageSizeOption)
            }
            className="h-9 rounded-lg border border-border bg-card px-2.5 text-sm font-semibold text-foreground tabular-nums outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring sm:h-8 sm:px-2 sm:text-xs"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <span className="text-muted-foreground">
          {t.pagination.showing}{" "}
          <strong className="font-semibold text-foreground">
            {totalItems === 0 ? 0 : startIndex + 1}–{endIndex}
          </strong>{" "}
          {t.pagination.of}{" "}
          <strong className="font-semibold text-foreground">
            {formatInteger(totalItems)}
          </strong>
        </span>
      </div>

      {/* Bottom-right: Page status + First / Previous / Next / Last */}
      <div className="flex items-center justify-between gap-1.5 sm:justify-end">
        <span className="mr-1.5 text-xs font-medium text-muted-foreground">
          {t.pagination.page}{" "}
          <strong className="font-semibold text-foreground">{page}</strong> /{" "}
          {totalPages}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onPageChange(1)}
            aria-label={t.pagination.first}
            title={t.pagination.first}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 sm:size-8"
          >
            <ChevronsLeft className="size-3.5" strokeWidth={2} />
          </button>

          <button
            type="button"
            disabled={isFirst}
            onClick={() => onPageChange(page - 1)}
            aria-label={t.pagination.previous}
            title={t.pagination.previous}
            className="inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 sm:h-8 sm:min-w-0"
          >
            <ChevronLeft className="size-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">{t.pagination.previous}</span>
          </button>

          <button
            type="button"
            disabled={isLast}
            onClick={() => onPageChange(page + 1)}
            aria-label={t.pagination.next}
            title={t.pagination.next}
            className="inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 sm:h-8 sm:min-w-0"
          >
            <span className="hidden sm:inline">{t.pagination.next}</span>
            <ChevronRight className="size-3.5" strokeWidth={2} />
          </button>

          <button
            type="button"
            disabled={isLast}
            onClick={() => onPageChange(totalPages)}
            aria-label={t.pagination.last}
            title={t.pagination.last}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 sm:size-8"
          >
            <ChevronsRight className="size-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  )
}
