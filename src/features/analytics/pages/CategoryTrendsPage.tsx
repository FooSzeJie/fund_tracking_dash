import { useCallback, useMemo, useState, type FormEvent } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Search } from "lucide-react"
import { toast } from "sonner"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  deleteAdminCategory,
  updateAdminCategory,
} from "@/features/analytics/api/analytics.api"
import { EmptyFilterState } from "@/features/analytics/components/AnalyticsStates"
import type {
  CategoryMetric,
  PlatformAnalyticsSnapshot,
} from "@/features/analytics/types/analytics.types"
import { analyticsQueryKeys } from "@/features/analytics/utils/query-keys"
import { useI18n } from "@/i18n/I18nContext"
import { extractApiErrorMessage } from "@/shared/api/http-client"
import {
  DeleteConfirmDialog,
  RecordEditDialog,
  RecordViewDialog,
} from "@/shared/components/ui/crud-dialogs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table"
import { TablePagination } from "@/shared/components/ui/table-pagination"
import { TableRowActions } from "@/shared/components/ui/table-row-actions"
import { usePagination } from "@/shared/hooks/use-pagination"
import { cn } from "@/shared/utils/cn"
import {
  formatInteger,
  formatMoney,
  formatPercent,
  formatSignedDelta,
  type ReportingCurrency,
} from "@/shared/utils/formatters"

type OriginFilter = "ALL" | "SYSTEM" | "CUSTOM_AGGREGATED"
type SortField = "volume" | "entries" | "delta"

interface CategoryTrendsPageProps {
  data: PlatformAnalyticsSnapshot
  currency: ReportingCurrency
}

export function CategoryTrendsPage({
  data,
  currency,
}: CategoryTrendsPageProps) {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const [query, setQuery] = useState("")
  const [originFilter, setOriginFilter] = useState<OriginFilter>("ALL")
  const [sortBy, setSortBy] = useState<SortField>("volume")

  const [viewingId, setViewingId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [editLabel, setEditLabel] = useState("")
  const [editColor, setEditColor] = useState("#2563EB")

  const resolveName = useCallback(
    (cat: CategoryMetric) =>
      t.categoryNames[cat.nameKey as keyof typeof t.categoryNames] ??
      cat.nameKey,
    [t.categoryNames]
  )

  const resolvePayment = useCallback(
    (key: string) =>
      t.paymentNames[key as keyof typeof t.paymentNames] ?? key,
    [t.paymentNames]
  )

  const combinedRows = useMemo(() => {
    const systemRows = data.categories.filter((c) => c.origin === "SYSTEM")
    return [...systemRows, ...data.customCategoryClusters]
  }, [data.categories, data.customCategoryClusters])

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = combinedRows.filter((row) => {
      if (originFilter !== "ALL" && row.origin !== originFilter) return false
      if (!q) return true
      const name = resolveName(row).toLowerCase()
      const tag = resolvePayment(row.topPaymentTagKey).toLowerCase()
      return name.includes(q) || tag.includes(q)
    })

    return [...list].sort((a, b) => {
      if (sortBy === "entries") return b.entries - a.entries
      if (sortBy === "delta") return b.momDeltaPct - a.momDeltaPct
      return b.volumeMyr - a.volumeMyr
    })
  }, [combinedRows, originFilter, query, sortBy, resolveName, resolvePayment])

  const categoryPagination = usePagination(filteredRows)

  const shiftChartData = useMemo(
    () =>
      data.categories.map((c) => ({
        name: resolveName(c),
        delta: c.momDeltaPct,
        color:
          c.momDeltaPct >= 15
            ? "var(--chart-4)"
            : c.momDeltaPct >= 0
              ? "var(--chart-3)"
              : "var(--muted-foreground)",
      })),
    [data.categories, resolveName]
  )

  const handleReset = () => {
    setQuery("")
    setOriginFilter("ALL")
    setSortBy("volume")
    categoryPagination.resetPage()
  }

  const viewingCat = useMemo(
    () => combinedRows.find((c) => c.id === viewingId) ?? null,
    [combinedRows, viewingId]
  )
  const editingCat = useMemo(
    () => combinedRows.find((c) => c.id === editingId) ?? null,
    [combinedRows, editingId]
  )
  const deletingCat = useMemo(
    () => combinedRows.find((c) => c.id === deletingId) ?? null,
    [combinedRows, deletingId]
  )

  const handleOpenEdit = (cat: CategoryMetric) => {
    setEditingId(cat.id)
    setEditLabel(resolveName(cat))
    setEditColor(cat.color || "#2563EB")
  }

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingCat) return
    const nextLabel = editLabel.trim()
    if (!nextLabel) return
    try {
      await updateAdminCategory(editingCat.id, {
        name: nextLabel,
        color: editColor.trim() || undefined,
      })
      await queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
      toast.success(`${t.actions.categoryUpdated}: ${nextLabel}`)
      setEditingId(null)
    } catch (err) {
      toast.error(extractApiErrorMessage(err, t.states.errorTitle))
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingCat) return
    const label = resolveName(deletingCat)
    try {
      await deleteAdminCategory(deletingCat.id)
      await queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
      toast.success(`${t.actions.categoryDeleted}: ${label}`)
      setDeletingId(null)
    } catch (err) {
      toast.error(extractApiErrorMessage(err, t.states.errorTitle))
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground">
          {t.pageTitles.categories}
        </h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
          <span>{t.pageSubtitles.categories}</span>
          <span className="rounded-full bg-savings-soft px-2 py-0.5 text-[11px] font-semibold text-savings-ink">
            {t.privacy.liveTag}
          </span>
        </p>
      </div>

      {/* MoM Velocity Chart */}
      <article className="studio-card p-5">
        <div>
          <h2 className="text-[15px] font-bold tracking-tight text-foreground">
            {t.categories.shiftChartTitle}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.categories.shiftChartSub}
          </p>
        </div>

        <div className="mt-4 h-[235px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={shiftChartData}
              margin={{ top: 8, right: 12, left: 10, bottom: 8 }}
              barSize={28}
            >
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <ReferenceLine y={0} stroke="var(--control-border)" />
              <XAxis
                dataKey="name"
                interval={0}
                angle={-25}
                textAnchor="end"
                height={54}
                tickFormatter={(value: string) =>
                  value.length > 12 ? `${value.slice(0, 11)}…` : value
                }
                tick={{ fill: "var(--muted-foreground)", fontSize: 10.5 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => `${v > 0 ? "+" : ""}${v}%`}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const row = payload[0].payload as (typeof shiftChartData)[number]
                  return (
                    <div className="rounded-xl border border-border bg-popover px-3.5 py-2 text-xs shadow-md tabular-nums">
                      <div className="font-semibold text-foreground">{row.name}</div>
                      <div className="mt-0.5 text-muted-foreground">
                        {t.common.mom}: <strong>{formatSignedDelta(row.delta)}</strong>
                      </div>
                    </div>
                  )
                }}
              />
              <Bar dataKey="delta" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                {shiftChartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

      {/* Searchable, Sortable Category Table */}
      <article className="studio-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-foreground">
              {t.categories.tableTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t.categories.tableSub}
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative w-full sm:w-60">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  categoryPagination.resetPage()
                }}
                placeholder={t.categories.searchPlaceholder}
                aria-label={t.categories.searchPlaceholder}
                className="h-10 w-full rounded-[10px] border border-border bg-muted/50 pr-3 pl-8 text-sm text-foreground placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <select
                value={originFilter}
                onChange={(e) => {
                  setOriginFilter(e.target.value as OriginFilter)
                  categoryPagination.resetPage()
                }}
                aria-label={t.categories.colOrigin}
                className="h-10 w-full rounded-[10px] border border-border bg-card px-2.5 text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:w-auto sm:text-xs"
              >
                <option value="ALL">{t.categories.originAll}</option>
                <option value="SYSTEM">{t.categories.originSystem}</option>
                <option value="CUSTOM_AGGREGATED">{t.categories.originCustom}</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as SortField)
                  categoryPagination.resetPage()
                }}
                aria-label="Sort categories"
                className="h-10 w-full rounded-[10px] border border-border bg-card px-2.5 text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:w-auto sm:text-xs"
              >
                <option value="volume">{t.categories.sortVolume}</option>
                <option value="entries">{t.categories.sortEntries}</option>
                <option value="delta">{t.categories.sortDelta}</option>
              </select>
            </div>
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <EmptyFilterState
            title={t.categories.emptyTitle}
            body={t.categories.emptyBody}
            onReset={handleReset}
          />
        ) : (
          <>
            {/* Mobile Stacked Category Cards (< 768px) */}
            <div className="divide-y divide-border md:hidden">
              {categoryPagination.pageItems.map((cat, idx) => (
                <div key={cat.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                          #{categoryPagination.startIndex + idx + 1}
                        </span>
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="truncate text-sm font-semibold text-foreground">
                          {resolveName(cat)}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
                            cat.origin === "SYSTEM"
                              ? "bg-muted text-muted-foreground"
                              : "bg-violet-soft text-violet-accent"
                          )}
                        >
                          {cat.origin === "SYSTEM"
                            ? t.overview.systemOrigin
                            : `${t.overview.customOrigin}${cat.customTagCount ? ` · ${cat.customTagCount}` : ""}`}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums",
                            cat.momDeltaPct >= 15
                              ? "bg-violet-soft text-violet-accent"
                              : cat.momDeltaPct >= 0
                                ? "bg-savings-soft text-savings-ink"
                                : "bg-muted text-muted-foreground"
                          )}
                        >
                          {formatSignedDelta(cat.momDeltaPct)}
                        </span>
                      </div>
                    </div>

                    <TableRowActions
                      itemLabel={resolveName(cat)}
                      onView={() => setViewingId(cat.id)}
                      onEdit={
                        cat.origin === "SYSTEM"
                          ? () => handleOpenEdit(cat)
                          : undefined
                      }
                      onDelete={
                        cat.origin === "SYSTEM"
                          ? () => setDeletingId(cat.id)
                          : undefined
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-muted/50 px-3 py-2 text-[11.5px] tabular-nums">
                    <div>
                      <div className="text-[10.5px] text-muted-foreground">
                        {t.categories.colVolume}
                      </div>
                      <div className="mt-0.5 font-semibold text-foreground">
                        {formatMoney(cat.volumeMyr, currency)} ({formatPercent(cat.sharePct)})
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10.5px] text-muted-foreground">
                        {t.categories.colEntries} · {t.categories.colAvgTicket}
                      </div>
                      <div className="mt-0.5 font-semibold text-foreground">
                        {formatInteger(cat.entries)} ·{" "}
                        {formatMoney(cat.avgTicketMyr, currency, { decimals: 2 })}
                      </div>
                    </div>
                    <div className="col-span-2 flex items-center justify-between border-t border-border/60 pt-1.5">
                      <span className="text-[10.5px] text-muted-foreground">
                        {t.categories.colTopTag}
                      </span>
                      <span className="font-semibold text-foreground">
                        {resolvePayment(cat.topPaymentTagKey)} ({cat.topPaymentSharePct}%)
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (>= 768px) */}
            <div className="hidden md:block">
              <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="w-11 pl-5 pr-2 text-xs font-semibold text-muted-foreground">
                    {t.categories.colRank}
                  </TableHead>
                  <TableHead className="px-3 text-xs font-semibold text-muted-foreground">
                    {t.categories.colCategory}
                  </TableHead>
                  <TableHead className="px-3 text-xs font-semibold text-muted-foreground">
                    {t.categories.colOrigin}
                  </TableHead>
                  <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colEntries}
                  </TableHead>
                  <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colAvgTicket}
                  </TableHead>
                  <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colVolume}
                  </TableHead>
                  <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colShare}
                  </TableHead>
                  <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colTopTag}
                  </TableHead>
                  <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colMom}
                  </TableHead>
                  <TableHead className="pl-2 pr-5 text-right text-xs font-semibold text-muted-foreground">
                    {t.actions.colActions}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categoryPagination.pageItems.map((cat, idx) => (
                  <TableRow key={cat.id}>
                    <TableCell className="py-3 pl-5 pr-2 text-xs font-semibold text-muted-foreground tabular-nums">
                      #{categoryPagination.startIndex + idx + 1}
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="font-semibold text-foreground">
                          {resolveName(cat)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          cat.origin === "SYSTEM"
                            ? "bg-muted text-muted-foreground"
                            : "bg-violet-soft text-violet-accent"
                        )}
                      >
                        {cat.origin === "SYSTEM"
                          ? t.overview.systemOrigin
                          : `${t.overview.customOrigin}${cat.customTagCount ? ` · ${cat.customTagCount}` : ""}`}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right tabular-nums">
                      {formatInteger(cat.entries)}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right text-muted-foreground tabular-nums">
                      {formatMoney(cat.avgTicketMyr, currency, { decimals: 2 })}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right font-semibold tabular-nums">
                      {formatMoney(cat.volumeMyr, currency)}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right tabular-nums">
                      {formatPercent(cat.sharePct)}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right">
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground tabular-nums">
                        {resolvePayment(cat.topPaymentTagKey)} (
                        {cat.topPaymentSharePct}%)
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right tabular-nums">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-semibold",
                          cat.momDeltaPct >= 15
                            ? "bg-violet-soft text-violet-accent"
                            : cat.momDeltaPct >= 0
                              ? "bg-savings-soft text-savings-ink"
                              : "bg-muted text-muted-foreground"
                        )}
                      >
                        {formatSignedDelta(cat.momDeltaPct)}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 pl-2 pr-5 text-right">
                      <TableRowActions
                        itemLabel={resolveName(cat)}
                        onView={() => setViewingId(cat.id)}
                        onEdit={
                          cat.origin === "SYSTEM"
                            ? () => handleOpenEdit(cat)
                            : undefined
                        }
                        onDelete={
                          cat.origin === "SYSTEM"
                            ? () => setDeletingId(cat.id)
                            : undefined
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              </Table>
            </div>

            <TablePagination
              page={categoryPagination.page}
              pageSize={categoryPagination.pageSize}
              totalItems={categoryPagination.totalItems}
              totalPages={categoryPagination.totalPages}
              startIndex={categoryPagination.startIndex}
              endIndex={categoryPagination.endIndex}
              onPageChange={categoryPagination.setPage}
              onPageSizeChange={categoryPagination.setPageSize}
            />
          </>
        )}
      </article>

      {/* View Category Modal */}
      <RecordViewDialog
        open={Boolean(viewingCat)}
        title={t.actions.categoryViewTitle}
        subtitle={viewingCat ? resolveName(viewingCat) : undefined}
        onClose={() => setViewingId(null)}
        fields={
          viewingCat
            ? [
                {
                  label: t.categories.colCategory,
                  value: resolveName(viewingCat),
                },
                {
                  label: t.categories.colOrigin,
                  value:
                    viewingCat.origin === "SYSTEM"
                      ? t.overview.systemOrigin
                      : t.overview.customOrigin,
                },
                {
                  label: t.categories.colEntries,
                  value: formatInteger(viewingCat.entries),
                },
                {
                  label: t.categories.colAvgTicket,
                  value: formatMoney(viewingCat.avgTicketMyr, currency, {
                    decimals: 2,
                  }),
                },
                {
                  label: t.categories.colVolume,
                  value: formatMoney(viewingCat.volumeMyr, currency),
                },
                {
                  label: t.categories.colShare,
                  value: formatPercent(viewingCat.sharePct),
                },
                {
                  label: t.categories.colTopTag,
                  value: `${resolvePayment(viewingCat.topPaymentTagKey)} (${viewingCat.topPaymentSharePct}%)`,
                },
                {
                  label: t.categories.colMom,
                  value: formatSignedDelta(viewingCat.momDeltaPct),
                },
              ]
            : []
        }
      />

      {/* Edit System Category Modal (persists to PostgreSQL via /api/v1/admin/categories/{id}) */}
      <RecordEditDialog
        open={Boolean(editingCat)}
        title={t.actions.categoryEditTitle}
        subtitle={editingCat ? resolveName(editingCat) : undefined}
        onClose={() => setEditingId(null)}
        onSubmit={(e) => void handleSaveEdit(e)}
      >
        <div className="space-y-1">
          <label
            htmlFor="edit-cat-name"
            className="block text-xs font-semibold text-foreground"
          >
            {t.actions.categoryNameLabel}
          </label>
          <input
            id="edit-cat-name"
            type="text"
            required
            maxLength={80}
            value={editLabel}
            onChange={(e) => setEditLabel(e.target.value)}
            className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-ring/25"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="edit-cat-color"
            className="block text-xs font-semibold text-foreground"
          >
            {t.actions.categoryColorLabel}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label={t.actions.categoryColorLabel}
              value={/^#[0-9A-Fa-f]{6}$/.test(editColor) ? editColor : "#2563EB"}
              onChange={(e) => setEditColor(e.target.value)}
              className="h-9 w-11 cursor-pointer rounded-[10px] border border-control-border bg-card p-1"
            />
            <input
              id="edit-cat-color"
              type="text"
              maxLength={20}
              value={editColor}
              onChange={(e) => setEditColor(e.target.value)}
              className="h-9 flex-1 rounded-[10px] border border-control-border bg-card px-3 text-xs text-foreground tabular-nums outline-none focus:border-brand focus:ring-2 focus:ring-ring/25"
            />
          </div>
        </div>
      </RecordEditDialog>

      {/* Delete / Archive System Category Confirmation */}
      <DeleteConfirmDialog
        open={Boolean(deletingCat)}
        title={t.actions.categoryDeleteTitle}
        itemLabel={deletingCat ? resolveName(deletingCat) : ""}
        description={t.actions.categoryDeleteBody}
        onCancel={() => setDeletingId(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  )
}
