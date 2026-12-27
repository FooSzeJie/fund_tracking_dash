import { ArrowRight, Info } from "lucide-react"
import { Link } from "react-router"
import { ROUTES } from "@/config/routes"
import { CategoryDonutCard } from "@/features/analytics/components/CategoryDonutCard"
import { DualVolumeChart } from "@/features/analytics/components/DualVolumeChart"
import { KpiSparklineRibbon } from "@/features/analytics/components/KpiSparklineRibbon"
import type { PlatformAnalyticsSnapshot } from "@/features/analytics/types/analytics.types"
import type { AnalyticsScope } from "@/features/analytics/utils/query-keys"
import { useI18n } from "@/i18n/I18nContext"
import { cn } from "@/shared/utils/cn"
import {
  formatMoney,
  formatPercent,
  formatSignedDelta,
  type ReportingCurrency,
} from "@/shared/utils/formatters"

interface OverviewPageProps {
  data: PlatformAnalyticsSnapshot
  currency: ReportingCurrency
  scope: AnalyticsScope
  onScopeChange: (scope: AnalyticsScope) => void
}

export function OverviewPage({
  data,
  currency,
  scope,
  onScopeChange,
}: OverviewPageProps) {
  const { t } = useI18n()

  const scopeOptions: Array<{ id: AnalyticsScope; label: string }> = [
    { id: "ALL_SEPARATED", label: t.controls.scopeAll },
    { id: "DAILY", label: t.controls.scopeDaily },
    { id: "GROUP", label: t.controls.scopeTravel },
  ]

  const topCorridors = data.fxCorridors
    .filter((fx) => fx.entries > 0)
    .slice(0, 3)
  const maxCorridorVol = Math.max(1, topCorridors[0]?.volumeMyr ?? 1)
  const topPayments = data.paymentTags.slice(0, 3)

  return (
    <div className="flex flex-col gap-5">
      {/* Page Title Row + Segmented Scope Switcher */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-foreground">
            {t.pageTitles.overview}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <span>{t.pageSubtitles.overview}</span>
            <span className="rounded-full bg-savings-soft px-2 py-0.5 text-[11px] font-semibold text-savings-ink">
              {t.privacy.liveTag}
            </span>
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.controls.scopeLabel}
          className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl bg-muted p-1"
        >
          {scopeOptions.map((opt) => {
            const active = scope === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onScopeChange(opt.id)}
                className={cn(
                  "whitespace-nowrap rounded-[9px] px-2.5 py-1.5 text-xs font-semibold transition-all sm:px-3",
                  active
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {scope !== "ALL_SEPARATED" && (
        <div
          role="status"
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium",
            scope === "GROUP"
              ? "bg-travel-soft text-travel-ink"
              : "bg-brand-soft text-brand-ink"
          )}
        >
          <Info className="size-4 shrink-0" strokeWidth={1.8} />
          <span>
            {scope === "DAILY"
              ? t.overview.travelIsolatedBanner
              : t.overview.dailyIsolatedBanner}
          </span>
        </div>
      )}

      {/* 4 Spaced Modern KPI Cards */}
      <KpiSparklineRibbon data={data} currency={currency} scope={scope} />

      {/* Main Analytics Row: Smooth Area Trend + Category Donut */}
      <section className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <DualVolumeChart data={data} currency={currency} scope={scope} />
        </div>
        <div
          className={cn(
            "min-w-0 transition-opacity duration-150 xl:col-span-5",
            scope === "GROUP" && "opacity-45"
          )}
        >
          <CategoryDonutCard
            categories={data.categories}
            totalDailyMyr={data.kpis.dailyVolumeMyr}
            currency={currency}
          />
        </div>
      </section>

      {/* Bottom Quick Panels: Top FX Corridors + Payment Methods */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Top Travel FX Corridors */}
        <article
          className={cn(
            "studio-card flex flex-col p-5 transition-opacity duration-150",
            scope === "DAILY" && "opacity-45"
          )}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold tracking-tight text-foreground">
              {t.overview.corridorsTitle}
            </h2>
            <Link
              to={ROUTES.dailyVsTravel}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              {t.common.viewAll}
              <ArrowRight className="size-3.5" strokeWidth={2} />
            </Link>
          </div>

          {topCorridors.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-8 text-center text-xs text-muted-foreground">
              {t.payments.fxCorridorsEmpty}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {topCorridors.map((fx, idx) => {
                const barPct = Math.max(
                  18,
                  Math.round((fx.volumeMyr / maxCorridorVol) * 100)
                )
                return (
                  <div
                    key={fx.id}
                    className="flex flex-col gap-2 py-3 text-[13px] first:pt-1 last:pb-0 sm:grid sm:grid-cols-[96px_1fr_auto_64px] sm:items-center sm:gap-3"
                  >
                    <div className="flex items-center justify-between gap-2 sm:contents">
                      <strong className="font-semibold text-foreground tabular-nums">
                        {fx.fromCurrency} → {fx.toCurrency}
                      </strong>
                      <div className="flex items-center gap-2 sm:hidden">
                        <strong className="font-semibold text-foreground tabular-nums">
                          {formatMoney(fx.volumeMyr, currency)}
                        </strong>
                        <span className="rounded-full bg-travel-soft px-2 py-0.5 text-[11px] font-semibold text-travel-ink tabular-nums">
                          {formatSignedDelta(fx.momDeltaPct)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${barPct}%`,
                          backgroundColor:
                            idx < 2 ? "var(--chart-1)" : "var(--chart-2)",
                        }}
                      />
                    </div>
                    <strong className="hidden text-right font-semibold text-foreground tabular-nums sm:block">
                      {formatMoney(fx.volumeMyr, currency)}
                    </strong>
                    <span className="hidden rounded-full bg-travel-soft px-2 py-0.5 text-center text-[11px] font-semibold text-travel-ink tabular-nums sm:inline-block">
                      {formatSignedDelta(fx.momDeltaPct)}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </article>

        {/* Payment Methods (Tags Only — paired non-blended Daily & Travel tracks) */}
        <article className="studio-card flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold tracking-tight text-foreground">
              {t.overview.paymentsTitle}
            </h2>
            <Link
              to={ROUTES.paymentMix}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              {t.common.viewAll}
              <ArrowRight className="size-3.5" strokeWidth={2} />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {topPayments.map((tag) => {
              const label =
                t.paymentNames[tag.nameKey as keyof typeof t.paymentNames] ??
                tag.nameKey
              const dailyWidth = Math.max(4, Math.round(tag.dailySharePct))
              const travelWidth = Math.max(4, Math.round(tag.travelSharePct))
              return (
                <div
                  key={tag.id}
                  className="flex flex-col gap-2 py-3 text-[13px] first:pt-1 last:pb-0 sm:grid sm:grid-cols-[112px_1fr_auto] sm:items-center sm:gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 sm:contents">
                    <strong className="truncate font-semibold text-foreground">
                      {label}
                    </strong>
                    <div className="flex shrink-0 items-center gap-2.5 text-xs tabular-nums sm:hidden">
                      <span className="font-semibold text-brand-ink">
                        {formatPercent(tag.dailySharePct)} {t.common.dailyTag}
                      </span>
                      <span className="font-semibold text-travel-ink">
                        {formatPercent(tag.travelSharePct)} {t.common.groupTag}
                      </span>
                    </div>
                  </div>

                  {/* Paired Daily (Blue) + Travel (Amber) proportional bars */}
                  <div className="flex w-full flex-col gap-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-[var(--chart-1)]"
                        style={{ width: `${dailyWidth}%` }}
                      />
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-[var(--chart-2)]"
                        style={{ width: `${travelWidth}%` }}
                      />
                    </div>
                  </div>

                  <div className="hidden items-center justify-end gap-3 text-xs tabular-nums sm:flex">
                    <span className="font-semibold text-brand-ink">
                      {formatPercent(tag.dailySharePct)} {t.common.dailyTag}
                    </span>
                    <span className="font-semibold text-travel-ink">
                      {formatPercent(tag.travelSharePct)} {t.common.groupTag}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </article>
      </section>
    </div>
  )
}
