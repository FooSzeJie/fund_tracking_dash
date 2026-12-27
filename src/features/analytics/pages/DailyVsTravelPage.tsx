import { useMemo, useState, type FormEvent } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Compass, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import {
  deleteAdminExchangeRate,
  upsertAdminExchangeRate,
} from "@/features/analytics/api/analytics.api"
import { ExchangeRatesManagerCard } from "@/features/analytics/components/ExchangeRatesManagerCard"
import type {
  FxCorridorMetric,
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
import {
  formatInteger,
  formatMoney,
  formatPercent,
  formatSignedDelta,
  type ReportingCurrency,
} from "@/shared/utils/formatters"

interface DailyVsTravelPageProps {
  data: PlatformAnalyticsSnapshot
  currency: ReportingCurrency
}

export function DailyVsTravelPage({ data, currency }: DailyVsTravelPageProps) {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const { kpis } = data
  const outflowShare =
    kpis.dailyVolumeMyr === 0 && kpis.medianSavingsRate === 0
      ? 0
      : Number(Math.max(0, 100 - kpis.medianSavingsRate).toFixed(1))

  const [viewingId, setViewingId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [editFrom, setEditFrom] = useState("")
  const [editRate, setEditRate] = useState("")

  const corridors = data.fxCorridors
  const fxPagination = usePagination(corridors)

  const viewingFx = useMemo(
    () => corridors.find((c) => c.id === viewingId) ?? null,
    [corridors, viewingId]
  )
  const editingFx = useMemo(
    () => corridors.find((c) => c.id === editingId) ?? null,
    [corridors, editingId]
  )
  const deletingFx = useMemo(
    () => corridors.find((c) => c.id === deletingId) ?? null,
    [corridors, deletingId]
  )

  const handleOpenEdit = (fx: FxCorridorMetric) => {
    setEditingId(fx.id)
    setEditFrom(fx.fromCurrency)
    setEditRate(String(fx.avgLockedRate))
  }

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingFx) return
    const nextFrom = editFrom.trim().toUpperCase() || editingFx.fromCurrency
    const parsedRate = Number(editRate)
    if (!Number.isFinite(parsedRate) || parsedRate <= 0) return

    try {
      await upsertAdminExchangeRate({
        fromCurrency: nextFrom,
        toCurrency: editingFx.toCurrency,
        rate: parsedRate,
      })
      await queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
      toast.success(`${t.actions.fxUpdated}: ${nextFrom} → ${editingFx.toCurrency}`)
      setEditingId(null)
    } catch (err) {
      toast.error(extractApiErrorMessage(err, t.states.errorTitle))
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingFx) return
    const pairLabel = `${deletingFx.fromCurrency} → ${deletingFx.toCurrency}`
    try {
      await deleteAdminExchangeRate(deletingFx.fromCurrency, deletingFx.toCurrency)
      await queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
      toast.success(`${t.actions.fxDeleted}: ${pairLabel}`)
      setDeletingId(null)
    } catch (err) {
      toast.error(extractApiErrorMessage(err, t.states.errorTitle))
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground">
          {t.pageTitles.dailyVsTravel}
        </h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
          <span>{t.pageSubtitles.dailyVsTravel}</span>
          <span className="rounded-full bg-savings-soft px-2 py-0.5 text-[11px] font-semibold text-savings-ink">
            {t.privacy.liveTag}
          </span>
        </p>
      </div>

      {/* Separation Banner */}
      <section className="studio-card flex items-start gap-3.5 p-4">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-travel-soft text-travel">
          <ShieldCheck className="size-[18px]" strokeWidth={1.85} />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-foreground">
            {t.separation.invariantBannerTitle}
          </h2>
          <p className="mt-0.5 max-w-[82ch] text-xs leading-relaxed text-muted-foreground">
            {t.separation.invariantBannerBody}
          </p>
        </div>
      </section>

      {/* Two Non-Blended Planes Side-by-Side */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <article className="studio-card flex flex-col justify-between gap-5 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold text-foreground">
                {t.separation.dailyPlaneTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.separation.dailyPlaneSub}
              </p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand-ink">
              {t.separation.dailyBadge}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 rounded-xl bg-muted/60 p-4 sm:grid-cols-2 sm:gap-4">
            <div>
              <div className="text-xs font-medium text-muted-foreground">
                {t.kpi.dailyVolume}
              </div>
              <div className="mt-1 whitespace-nowrap text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                {formatMoney(kpis.dailyVolumeMyr, currency)}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-muted-foreground">
                {t.kpi.savingsRate}
              </div>
              <div className="mt-1 whitespace-nowrap text-xl font-bold text-savings-ink tabular-nums sm:text-2xl">
                {formatPercent(kpis.medianSavingsRate)}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-foreground">
                {t.separation.allocTitle}
              </span>
              <span className="text-savings-ink tabular-nums">
                {formatPercent(kpis.medianSavingsRate)} {t.separation.savedLabel} ·{" "}
                {formatPercent(outflowShare)} {t.separation.outflowLabel}
              </span>
            </div>

            <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
              {data.categories.slice(0, 5).map((cat) => {
                const stripPct = (cat.sharePct / 100) * outflowShare
                const localizedName =
                  t.categoryNames[cat.nameKey as keyof typeof t.categoryNames] ??
                  cat.nameKey
                return (
                  <div
                    key={cat.id}
                    style={{
                      width: `${stripPct}%`,
                      backgroundColor: cat.color,
                    }}
                    title={`${localizedName}: ${formatPercent(cat.sharePct)}`}
                  />
                )
              })}
              {kpis.medianSavingsRate > 0 && (
                <div
                  className="flex-1 bg-[var(--chart-3)]"
                  title={`${t.separation.savedLabel}: ${formatPercent(kpis.medianSavingsRate)}`}
                />
              )}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              {data.categories.slice(0, 5).map((cat) => {
                const name =
                  t.categoryNames[cat.nameKey as keyof typeof t.categoryNames] ??
                  cat.nameKey
                return (
                  <span
                    key={cat.id}
                    className="inline-flex items-center gap-1.5 tabular-nums"
                  >
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>
                      {name} ({formatPercent(cat.sharePct)})
                    </span>
                  </span>
                )
              })}
            </div>
          </div>
        </article>

        <article className="studio-card flex flex-col justify-between gap-5 p-5 lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold text-foreground">
                {t.separation.travelPlaneTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.separation.travelPlaneSub}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-travel-soft px-3 py-1 text-[11px] font-semibold text-travel-ink">
              <Compass className="size-3.5" strokeWidth={1.85} />
              {t.separation.travelBadge}
            </span>
          </div>

          <div>
            <div className="text-xs font-medium text-muted-foreground">
              {t.kpi.travelVolume}
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <span className="whitespace-nowrap text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                {formatMoney(kpis.travelVolumeMyr, currency)}
              </span>
              <span className="rounded-full bg-travel-soft px-2.5 py-0.5 text-xs font-semibold text-travel-ink tabular-nums">
                {formatSignedDelta(kpis.travelVolumeMomPct)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-4">
            <div>
              <div className="text-xs font-medium text-muted-foreground">
                {t.separation.sharedGroups}
              </div>
              <div className="mt-1 text-xl font-bold text-travel-ink tabular-nums">
                {formatInteger(kpis.sharedGroups)}
              </div>
              <div className="text-[11.5px] text-muted-foreground tabular-nums">
                {kpis.avgSharedMembers} {t.separation.avgMembers}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-muted-foreground">
                {t.separation.personalGroups}
              </div>
              <div className="mt-1 text-xl font-bold text-foreground tabular-nums">
                {formatInteger(kpis.personalGroups)}
              </div>
              <div className="text-[11.5px] text-muted-foreground tabular-nums">
                {kpis.avgBudgetUtilizationPct}% {t.separation.avgUtilization}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3 text-xs tabular-nums">
            <span className="font-medium text-muted-foreground">
              {t.separation.overBudgetRate}
            </span>
            <span className="rounded-full bg-expense-soft px-2.5 py-0.5 font-semibold text-expense">
              {formatPercent(kpis.overBudgetTripPct)}
            </span>
          </div>
        </article>
      </section>

      {/* Managed Exchange Rates & Auto-Sync Schedule */}
      <ExchangeRatesManagerCard />

      {/* Foreign Currency Corridors Table */}
      <article className="studio-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-[15px] font-bold text-foreground">
              {t.separation.fxTableTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t.separation.fxTableSub}
            </p>
          </div>
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-ink tabular-nums">
            {corridors.length} {t.common.fxPairs} ({currency})
          </span>
        </div>

        {/* Mobile Stacked FX Corridor Cards (< 768px) */}
        <div className="divide-y divide-border md:hidden">
          {fxPagination.pageItems.map((fx) => (
            <div key={fx.id} className="space-y-2.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-brand tabular-nums">
                    {fx.fromCurrency} → {fx.toCurrency}
                  </span>
                  <span className="rounded-full bg-travel-soft px-2 py-0.5 text-[11px] font-semibold text-travel-ink tabular-nums">
                    {formatSignedDelta(fx.momDeltaPct)}
                  </span>
                </div>
                <TableRowActions
                  itemLabel={`${fx.fromCurrency} → ${fx.toCurrency}`}
                  onView={() => setViewingId(fx.id)}
                  onEdit={() => handleOpenEdit(fx)}
                  onDelete={
                    fx.entries === 0 ? () => setDeletingId(fx.id) : undefined
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-muted/50 px-3 py-2 text-[11.5px] tabular-nums">
                <div>
                  <div className="text-[10.5px] text-muted-foreground">
                    {t.separation.colVolume}
                  </div>
                  <div className="mt-0.5 font-semibold text-foreground">
                    {formatMoney(fx.volumeMyr, currency)} ({formatPercent(fx.travelSharePct)})
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10.5px] text-muted-foreground">
                    {t.separation.colAvgRate}
                  </div>
                  <div className="mt-0.5 font-semibold text-foreground">
                    1 {fx.fromCurrency} = {fx.avgLockedRate} {fx.toCurrency}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] text-muted-foreground">
                    {t.separation.colTrips}
                  </div>
                  <div className="mt-0.5 font-semibold text-foreground">
                    {formatInteger(fx.activeGroups)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10.5px] text-muted-foreground">
                    {t.separation.colEntries}
                  </div>
                  <div className="mt-0.5 font-semibold text-foreground">
                    {formatInteger(fx.entries)}
                  </div>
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
              <TableHead className="pl-5 pr-3 text-xs font-semibold text-muted-foreground">
                {t.separation.colCorridor}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colTrips}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colEntries}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colAvgRate}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colVolume}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colShare}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colMom}
              </TableHead>
              <TableHead className="pl-3 pr-5 text-right text-xs font-semibold text-muted-foreground">
                {t.actions.colActions}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fxPagination.pageItems.map((fx) => (
              <TableRow key={fx.id}>
                <TableCell className="py-3 pl-5 pr-3 font-semibold text-brand tabular-nums">
                  {fx.fromCurrency} → {fx.toCurrency}
                </TableCell>
                <TableCell className="px-3 py-3 text-right tabular-nums">
                  {formatInteger(fx.activeGroups)}
                </TableCell>
                <TableCell className="px-3 py-3 text-right tabular-nums">
                  {formatInteger(fx.entries)}
                </TableCell>
                <TableCell className="px-3 py-3 text-right text-muted-foreground tabular-nums">
                  1 {fx.fromCurrency} = {fx.avgLockedRate} {fx.toCurrency}
                </TableCell>
                <TableCell className="px-3 py-3 text-right font-semibold tabular-nums">
                  {formatMoney(fx.volumeMyr, currency)}
                </TableCell>
                <TableCell className="px-3 py-3 text-right tabular-nums">
                  {formatPercent(fx.travelSharePct)}
                </TableCell>
                <TableCell className="px-3 py-3 text-right tabular-nums">
                  <span className="rounded-full bg-travel-soft px-2.5 py-0.5 text-xs font-semibold text-travel-ink">
                    {formatSignedDelta(fx.momDeltaPct)}
                  </span>
                </TableCell>
                <TableCell className="py-3 pl-3 pr-5 text-right">
                  <TableRowActions
                    itemLabel={`${fx.fromCurrency} → ${fx.toCurrency}`}
                    onView={() => setViewingId(fx.id)}
                    onEdit={() => handleOpenEdit(fx)}
                    onDelete={
                      fx.entries === 0 ? () => setDeletingId(fx.id) : undefined
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          </Table>
        </div>

        <TablePagination
          page={fxPagination.page}
          pageSize={fxPagination.pageSize}
          totalItems={fxPagination.totalItems}
          totalPages={fxPagination.totalPages}
          startIndex={fxPagination.startIndex}
          endIndex={fxPagination.endIndex}
          onPageChange={fxPagination.setPage}
          onPageSizeChange={fxPagination.setPageSize}
        />
      </article>

      {/* View FX Corridor Modal */}
      <RecordViewDialog
        open={Boolean(viewingFx)}
        title={t.actions.fxViewTitle}
        subtitle={
          viewingFx
            ? `${viewingFx.fromCurrency} → ${viewingFx.toCurrency}`
            : undefined
        }
        onClose={() => setViewingId(null)}
        fields={
          viewingFx
            ? [
                {
                  label: t.separation.colCorridor,
                  value: `${viewingFx.fromCurrency} → ${viewingFx.toCurrency}`,
                },
                {
                  label: t.separation.colAvgRate,
                  value: `1 ${viewingFx.fromCurrency} = ${viewingFx.avgLockedRate} ${viewingFx.toCurrency}`,
                },
                {
                  label: t.separation.colTrips,
                  value: formatInteger(viewingFx.activeGroups),
                },
                {
                  label: t.separation.colEntries,
                  value: formatInteger(viewingFx.entries),
                },
                {
                  label: t.separation.colVolume,
                  value: formatMoney(viewingFx.volumeMyr, currency),
                },
                {
                  label: t.separation.colShare,
                  value: formatPercent(viewingFx.travelSharePct),
                },
                {
                  label: t.separation.colMom,
                  value: formatSignedDelta(viewingFx.momDeltaPct),
                },
                {
                  label: t.separation.sharedGroups,
                  value: formatPercent(viewingFx.sharedRatioPct),
                },
              ]
            : []
        }
      />

      {/* Edit FX Corridor Reference Rate Modal (persists to PostgreSQL exchange_rates) */}
      <RecordEditDialog
        open={Boolean(editingFx)}
        title={t.actions.fxEditTitle}
        subtitle={
          editingFx
            ? `${editingFx.fromCurrency} → ${editingFx.toCurrency}`
            : undefined
        }
        onClose={() => setEditingId(null)}
        onSubmit={(e) => void handleSaveEdit(e)}
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label
              htmlFor="edit-fx-from"
              className="block text-xs font-semibold text-foreground"
            >
              {t.actions.fxFromLabel}
            </label>
            <input
              id="edit-fx-from"
              type="text"
              maxLength={3}
              required
              disabled
              value={editFrom}
              onChange={(e) => setEditFrom(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-[10px] border border-control-border bg-muted px-3 text-xs font-semibold uppercase text-muted-foreground tabular-nums outline-none"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="edit-fx-rate"
              className="block text-xs font-semibold text-foreground"
            >
              {t.actions.fxRateLabel}
            </label>
            <input
              id="edit-fx-rate"
              type="number"
              step="any"
              min="0.0001"
              required
              value={editRate}
              onChange={(e) => setEditRate(e.target.value)}
              className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs text-foreground tabular-nums outline-none focus:border-brand focus:ring-2 focus:ring-ring/25"
            />
          </div>
        </div>
      </RecordEditDialog>

      {/* Delete FX Reference Rate Confirmation */}
      <DeleteConfirmDialog
        open={Boolean(deletingFx)}
        title={t.actions.fxDeleteTitle}
        itemLabel={
          deletingFx
            ? `${deletingFx.fromCurrency} → ${deletingFx.toCurrency}`
            : ""
        }
        description={t.actions.fxDeleteBody}
        onCancel={() => setDeletingId(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  )
}
