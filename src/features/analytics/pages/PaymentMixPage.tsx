import { useCallback, useMemo } from "react"
import { CreditCard } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { PlatformAnalyticsSnapshot } from "@/features/analytics/types/analytics.types"
import { useI18n } from "@/i18n/I18nContext"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table"
import { TablePagination } from "@/shared/components/ui/table-pagination"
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
  const paymentPagination = usePagination(data.paymentTags)

  const resolveName = useCallback(
    (key: string) => t.paymentNames[key as keyof typeof t.paymentNames] ?? key,
    [t.paymentNames]
  )

  const compareData = useMemo(
    () =>
      data.paymentTags.map((tag) => ({
        name: resolveName(tag.nameKey),
        daily: tag.dailySharePct,
        travel: tag.travelSharePct,
      })),
    [data.paymentTags, resolveName]
  )

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground">
          {t.pageTitles.paymentMix}
        </h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
          <span>{t.pageSubtitles.paymentMix}</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">
            {t.privacy.sampleTag}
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
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-brand">
                <span className="size-2 rounded-full bg-[var(--chart-1)]" />
                {t.payments.colDailyShare}
              </span>
              <span className="inline-flex items-center gap-1.5 text-travel-ink">
                <span className="size-2 rounded-full bg-[var(--chart-2)]" />
                {t.payments.colTravelShare}
              </span>
            </div>
          </div>

          <div className="mt-4 h-[255px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={compareData}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                barGap={6}
              >
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                  dy={6}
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

        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-5 text-xs font-semibold text-muted-foreground">
                {t.payments.colMethod}
              </TableHead>
              <TableHead className="px-5 text-xs font-semibold text-muted-foreground">
                {t.payments.colOrigin}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colDailyShare}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colDailyVolume}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colTravelShare}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colTravelVolume}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.payments.colMom}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paymentPagination.pageItems.map((tag) => (
              <TableRow key={tag.id}>
                <TableCell className="px-5 py-3.5 font-semibold text-foreground">
                  {resolveName(tag.nameKey)}
                </TableCell>
                <TableCell className="px-5 py-3.5">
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
                <TableCell className="px-5 py-3.5 text-right font-semibold tabular-nums">
                  {formatPercent(tag.dailySharePct)}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right font-semibold tabular-nums">
                  {formatMoney(tag.dailyVolumeMyr, currency)}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right font-semibold text-travel-ink tabular-nums">
                  {formatPercent(tag.travelSharePct)}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right font-semibold text-travel-ink tabular-nums">
                  {formatMoney(tag.travelVolumeMyr, currency)}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right tabular-nums">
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
              </TableRow>
            ))}
          </TableBody>
        </Table>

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
    </div>
  )
}
