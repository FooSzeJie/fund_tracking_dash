import { useCallback, useMemo, useState, type FormEvent } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { CreditCard } from "lucide-react"
import { toast } from "sonner"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  deleteAdminPaymentMethod,
  updateAdminPaymentMethod,
} from "@/features/analytics/api/analytics.api"
import type {
  PaymentTagMetric,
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

interface PaymentMixPageProps {
  data: PlatformAnalyticsSnapshot
  currency: ReportingCurrency
}

export function PaymentMixPage({ data, currency }: PaymentMixPageProps) {
  const { t } = useI18n()
  const queryClient = useQueryClient()

  const [viewingId, setViewingId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [editLabel, setEditLabel] = useState("")

  const paymentRows = data.paymentTags
  const paymentPagination = usePagination(paymentRows)

  const resolveName = useCallback(
    (tag: PaymentTagMetric) =>
      t.paymentNames[tag.nameKey as keyof typeof t.paymentNames] ??
      tag.nameKey,
    [t.paymentNames]
  )

  const compareData = useMemo(
    () =>
      paymentRows.map((tag) => ({
        name: resolveName(tag),
        daily: tag.dailySharePct,
        travel: tag.travelSharePct,
      })),
    [paymentRows, resolveName]
  )

  const viewingTag = useMemo(
    () => paymentRows.find((tag) => tag.id === viewingId) ?? null,
    [paymentRows, viewingId]
  )
  const editingTag = useMemo(
    () => paymentRows.find((tag) => tag.id === editingId) ?? null,
    [paymentRows, editingId]
  )
  const deletingTag = useMemo(
    () => paymentRows.find((tag) => tag.id === deletingId) ?? null,
    [paymentRows, deletingId]
  )

  const handleOpenEdit = (tag: PaymentTagMetric) => {
    setEditingId(tag.id)
    setEditLabel(resolveName(tag))
  }

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingTag) return
    const nextLabel = editLabel.trim()
    if (!nextLabel) return
    try {
      await updateAdminPaymentMethod(editingTag.id, { name: nextLabel })
      await queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
      toast.success(`${t.actions.paymentUpdated}: ${nextLabel}`)
      setEditingId(null)
    } catch (err) {
      toast.error(extractApiErrorMessage(err, t.states.errorTitle))
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingTag) return
    const label = resolveName(deletingTag)
    try {
      await deleteAdminPaymentMethod(deletingTag.id)
      await queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
      toast.success(`${t.actions.paymentDeleted}: ${label}`)
      setDeletingId(null)
    } catch (err) {
      toast.error(extractApiErrorMessage(err, t.states.errorTitle))
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground">
          {t.pageTitles.paymentMix}
        </h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
          <span>{t.pageSubtitles.paymentMix}</span>
          <span className="rounded-full bg-savings-soft px-2 py-0.5 text-[11px] font-semibold text-savings-ink">
            {t.privacy.liveTag}
          </span>
        </p>
      </div>

      {/* Selection-Only Notice */}
      <section className="studio-card flex items-start gap-3.5 p-4">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-soft text-brand">
          <CreditCard className="size-[18px]" strokeWidth={1.85} />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-foreground">
            {t.payments.noBalanceTitle}
          </h2>
          <p className="mt-0.5 max-w-[80ch] text-xs leading-relaxed text-muted-foreground">
            {t.payments.noBalanceBody}
          </p>
        </div>
      </section>

      {/* Chart + Custom Payment Tags */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <article className="studio-card flex flex-col p-5 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-foreground">
                {t.payments.compareTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.payments.compareSub}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-brand">
                <span className="size-2 shrink-0 rounded-full bg-[var(--chart-1)]" />
                {t.payments.colDailyShare}
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-travel-ink">
                <span className="size-2 shrink-0 rounded-full bg-[var(--chart-2)]" />
                {t.payments.colTravelShare}
              </span>
            </div>
          </div>

          <div className="mt-4 h-[265px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={compareData}
                margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
                barGap={6}
              >
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  interval={0}
                  angle={-22}
                  textAnchor="end"
                  height={50}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10.5 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null
                    const row = payload[0].payload as (typeof compareData)[number]
                    return (
                      <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs shadow-md tabular-nums">
                        <div className="mb-1 font-semibold text-foreground">{label}</div>
                        <div className="flex justify-between gap-5">
                          <span className="text-muted-foreground">
                            {t.payments.colDailyShare}
                          </span>
                          <strong>{formatPercent(row.daily)}</strong>
                        </div>
                        <div className="flex justify-between gap-5">
                          <span className="text-travel-ink">
                            {t.payments.colTravelShare}
                          </span>
                          <strong className="text-travel-ink">
                            {formatPercent(row.travel)}
                          </strong>
                        </div>
                      </div>
                    )
                  }}
                />
                <Bar
                  dataKey="daily"
                  fill="var(--chart-1)"
                  radius={[6, 6, 0, 0]}
                  barSize={20}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="travel"
                  fill="var(--chart-2)"
                  radius={[6, 6, 0, 0]}
                  barSize={20}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="studio-card flex flex-col overflow-hidden xl:col-span-4">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[15px] font-bold text-foreground">
              {t.payments.customClustersTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t.payments.customClustersSub}
            </p>
          </div>

          {data.customPaymentClusters.length === 0 ? (
            <div className="flex flex-1 items-center justify-center px-5 py-10 text-center text-xs text-muted-foreground">
              {t.payments.customClustersEmpty}
            </div>
          ) : (
            <div className="flex-1 divide-y divide-border px-5">
              {data.customPaymentClusters.map((cluster) => (
                <div key={cluster.name} className="space-y-1.5 py-3.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <strong className="font-semibold text-foreground">
                      {cluster.name}
                    </strong>
                    <span className="font-semibold text-brand">
                      {formatPercent(cluster.shareOfCustomPct)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[var(--chart-1)]"
                      style={{ width: `${cluster.shareOfCustomPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
                    <span>
                      {formatInteger(cluster.usersCount)} {t.common.users}
                    </span>
                    <span>
                      {formatInteger(cluster.taggedEntries)} {t.overview.entriesUnit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      {/* Payment Tag Breakdown Table (Daily & Travel strictly separated) */}
      <article className="studio-card overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[15px] font-bold text-foreground">
            {t.payments.tableTitle}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.payments.tableSub}
          </p>
        </div>

        {/* Mobile Stacked Payment Tag Cards (< 768px) */}
        <div className="divide-y divide-border md:hidden">
          {paymentPagination.pageItems.map((tag) => (
            <div key={tag.id} className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-foreground">
                    {resolveName(tag)}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
                        tag.origin === "SYSTEM"
                          ? "bg-muted text-muted-foreground"
                          : "bg-violet-soft text-violet-accent"
                      )}
                    >
                      {tag.origin === "SYSTEM"
                        ? t.overview.systemOrigin
                        : `${t.overview.customOrigin}${tag.customCount ? ` · ${tag.customCount}` : ""}`}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums",
                        tag.momDeltaPct > 0
                          ? "bg-savings-soft text-savings-ink"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {formatSignedDelta(tag.momDeltaPct)}
                    </span>
                  </div>
                </div>

                <TableRowActions
                  itemLabel={resolveName(tag)}
                  onView={() => setViewingId(tag.id)}
                  onEdit={
                    tag.origin === "SYSTEM"
                      ? () => handleOpenEdit(tag)
                      : undefined
                  }
                  onDelete={
                    tag.origin === "SYSTEM"
                      ? () => setDeletingId(tag.id)
                      : undefined
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-[11.5px] tabular-nums">
                <div className="rounded-xl bg-brand-soft/60 px-3 py-2">
                  <div className="text-[10.5px] font-medium text-brand-ink">
                    {t.payments.colDailyShare}
                  </div>
                  <div className="mt-0.5 font-bold text-foreground">
                    {formatPercent(tag.dailySharePct)}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {formatMoney(tag.dailyVolumeMyr, currency)}
                  </div>
                </div>

                <div className="rounded-xl bg-travel-soft/70 px-3 py-2">
                  <div className="text-[10.5px] font-medium text-travel-ink">
                    {t.payments.colTravelShare}
                  </div>
                  <div className="mt-0.5 font-bold text-travel-ink">
                    {formatPercent(tag.travelSharePct)}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {formatMoney(tag.travelVolumeMyr, currency)}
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
                {t.payments.colMethod}
              </TableHead>
              <TableHead className="px-3 text-xs font-semibold text-muted-foreground">
                {t.payments.colOrigin}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colDailyShare}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colDailyVolume}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colTravelShare}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colTravelVolume}
              </TableHead>
              <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colMom}
              </TableHead>
              <TableHead className="pl-3 pr-5 text-right text-xs font-semibold text-muted-foreground">
                {t.actions.colActions}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paymentPagination.pageItems.map((tag) => (
              <TableRow key={tag.id}>
                <TableCell className="py-3 pl-5 pr-3 font-semibold text-foreground">
                  {resolveName(tag)}
                </TableCell>
                <TableCell className="px-3 py-3">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      tag.origin === "SYSTEM"
                        ? "bg-muted text-muted-foreground"
                        : "bg-violet-soft text-violet-accent"
                    )}
                  >
                    {tag.origin === "SYSTEM"
                      ? t.overview.systemOrigin
                      : `${t.overview.customOrigin}${tag.customCount ? ` · ${tag.customCount}` : ""}`}
                  </span>
                </TableCell>
                <TableCell className="px-3 py-3 text-right font-semibold tabular-nums">
                  {formatPercent(tag.dailySharePct)}
                </TableCell>
                <TableCell className="px-3 py-3 text-right font-semibold tabular-nums">
                  {formatMoney(tag.dailyVolumeMyr, currency)}
                </TableCell>
                <TableCell className="px-3 py-3 text-right font-semibold text-travel-ink tabular-nums">
                  {formatPercent(tag.travelSharePct)}
                </TableCell>
                <TableCell className="px-3 py-3 text-right font-semibold text-travel-ink tabular-nums">
                  {formatMoney(tag.travelVolumeMyr, currency)}
                </TableCell>
                <TableCell className="px-3 py-3 text-right tabular-nums">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      tag.momDeltaPct > 0
                        ? "bg-savings-soft text-savings-ink"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {formatSignedDelta(tag.momDeltaPct)}
                  </span>
                </TableCell>
                <TableCell className="py-3 pl-3 pr-5 text-right">
                  <TableRowActions
                    itemLabel={resolveName(tag)}
                    onView={() => setViewingId(tag.id)}
                    onEdit={
                      tag.origin === "SYSTEM"
                        ? () => handleOpenEdit(tag)
                        : undefined
                    }
                    onDelete={
                      tag.origin === "SYSTEM"
                        ? () => setDeletingId(tag.id)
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
          page={paymentPagination.page}
          pageSize={paymentPagination.pageSize}
          totalItems={paymentPagination.totalItems}
          totalPages={paymentPagination.totalPages}
          startIndex={paymentPagination.startIndex}
          endIndex={paymentPagination.endIndex}
          onPageChange={paymentPagination.setPage}
          onPageSizeChange={paymentPagination.setPageSize}
        />
      </article>

      {/* View Payment Method Modal */}
      <RecordViewDialog
        open={Boolean(viewingTag)}
        title={t.actions.paymentViewTitle}
        subtitle={viewingTag ? resolveName(viewingTag) : undefined}
        footnote={t.actions.paymentNoBalanceNote}
        onClose={() => setViewingId(null)}
        fields={
          viewingTag
            ? [
                {
                  label: t.payments.colMethod,
                  value: resolveName(viewingTag),
                },
                {
                  label: t.payments.colOrigin,
                  value:
                    viewingTag.origin === "SYSTEM"
                      ? t.overview.systemOrigin
                      : t.overview.customOrigin,
                },
                {
                  label: t.payments.colDailyShare,
                  value: formatPercent(viewingTag.dailySharePct),
                },
                {
                  label: t.payments.colDailyVolume,
                  value: formatMoney(viewingTag.dailyVolumeMyr, currency),
                },
                {
                  label: t.payments.colTravelShare,
                  value: formatPercent(viewingTag.travelSharePct),
                },
                {
                  label: t.payments.colTravelVolume,
                  value: formatMoney(viewingTag.travelVolumeMyr, currency),
                },
                {
                  label: t.payments.colMom,
                  value: formatSignedDelta(viewingTag.momDeltaPct),
                },
                {
                  label: t.categories.colEntries,
                  value: `${formatInteger(viewingTag.dailyEntries)} ${t.common.dailyTag} · ${formatInteger(viewingTag.travelEntries)} ${t.common.groupTag}`,
                },
              ]
            : []
        }
      />

      {/* Edit System Payment Method Modal (persists to PostgreSQL) */}
      <RecordEditDialog
        open={Boolean(editingTag)}
        title={t.actions.paymentEditTitle}
        subtitle={editingTag ? resolveName(editingTag) : undefined}
        onClose={() => setEditingId(null)}
        onSubmit={(e) => void handleSaveEdit(e)}
      >
        <div className="space-y-1">
          <label
            htmlFor="edit-pm-name"
            className="block text-xs font-semibold text-foreground"
          >
            {t.actions.paymentNameLabel}
          </label>
          <input
            id="edit-pm-name"
            type="text"
            required
            maxLength={80}
            value={editLabel}
            onChange={(e) => setEditLabel(e.target.value)}
            className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-ring/25"
          />
        </div>
      </RecordEditDialog>

      {/* Delete / Archive System Payment Method Confirmation */}
      <DeleteConfirmDialog
        open={Boolean(deletingTag)}
        title={t.actions.paymentDeleteTitle}
        itemLabel={deletingTag ? resolveName(deletingTag) : ""}
        description={t.actions.paymentDeleteBody}
        onCancel={() => setDeletingId(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  )
}
