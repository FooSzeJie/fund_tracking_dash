import { Compass, ShieldCheck } from "lucide-react"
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
  const { kpis } = data
  const outflowShare = Number((100 - kpis.medianSavingsRate).toFixed(1))
  const fxPagination = usePagination(data.fxCorridors)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground">
          {t.pageTitles.dailyVsTravel}
        </h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
          <span>{t.pageSubtitles.dailyVsTravel}</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">
            {t.privacy.sampleTag}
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
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-foreground">
                {t.separation.dailyPlaneTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.separation.dailyPlaneSub}
              </p>
            </div>
            <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand-ink">
              {t.separation.dailyBadge}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl bg-muted/60 p-4">
            <div>
              <div className="text-xs font-medium text-muted-foreground">
                {t.kpi.dailyVolume}
              </div>
              <div className="mt-1 text-2xl font-bold text-foreground tabular-nums">
                {formatMoney(kpis.dailyVolumeMyr, currency)}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-muted-foreground">
                {t.kpi.savingsRate}
              </div>
              <div className="mt-1 text-2xl font-bold text-savings-ink tabular-nums">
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
              <div
                className="flex-1 bg-[var(--chart-3)]"
                title={`${t.separation.savedLabel}: ${formatPercent(kpis.medianSavingsRate)}`}
              />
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
                      className="size-2 rounded-full"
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
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-foreground">
                {t.separation.travelPlaneTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.separation.travelPlaneSub}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-travel-soft px-3 py-1 text-[11px] font-semibold text-travel-ink">
              <Compass className="size-3.5" strokeWidth={1.85} />
              {t.separation.travelBadge}
            </span>
          </div>

          <div>
            <div className="text-xs font-medium text-muted-foreground">
              {t.kpi.travelVolume}
            </div>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="text-2xl font-bold text-foreground tabular-nums">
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
            {data.fxCorridors.length} {t.common.fxPairs} ({currency})
          </span>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-5 text-xs font-semibold text-muted-foreground">
                {t.separation.colCorridor}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colTrips}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colEntries}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colAvgRate}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colVolume}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colShare}
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                {t.separation.colMom}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fxPagination.pageItems.map((fx) => (
              <TableRow key={fx.id}>
                <TableCell className="px-5 py-3.5 font-semibold text-brand tabular-nums">
                  {fx.fromCurrency} → {fx.toCurrency}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right tabular-nums">
                  {formatInteger(fx.activeGroups)}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right tabular-nums">
                  {formatInteger(fx.entries)}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right text-muted-foreground tabular-nums">
                  1 {fx.fromCurrency} = {fx.avgLockedRate} {fx.toCurrency}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right font-semibold tabular-nums">
                  {formatMoney(fx.volumeMyr, currency)}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right tabular-nums">
                  {formatPercent(fx.travelSharePct)}
                </TableCell>
                <TableCell className="px-5 py-3.5 text-right tabular-nums">
                  <span className="rounded-full bg-travel-soft px-2.5 py-0.5 text-xs font-semibold text-travel-ink">
                    {formatSignedDelta(fx.momDeltaPct)}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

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
    </div>
  )
}
