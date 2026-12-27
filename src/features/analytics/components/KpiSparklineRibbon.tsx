import { Percent, Plane, Receipt, Users } from "lucide-react"
import type { PlatformAnalyticsSnapshot } from "@/features/analytics/types/analytics.types"
import type { AnalyticsScope } from "@/features/analytics/utils/query-keys"
import { useI18n } from "@/i18n/I18nContext"
import { cn } from "@/shared/utils/cn"
import {
  formatCompactInt,
  formatInteger,
  formatMoney,
  formatPercent,
  formatSignedDelta,
  type ReportingCurrency,
} from "@/shared/utils/formatters"

interface KpiSparklineRibbonProps {
  data: PlatformAnalyticsSnapshot
  currency: ReportingCurrency
  scope: AnalyticsScope
}

export function KpiSparklineRibbon({
  data,
  currency,
  scope,
}: KpiSparklineRibbonProps) {
  const { t } = useI18n()
  const { kpis } = data

  const cards = [
    {
      id: "mau",
      icon: Users,
      iconBg: "bg-brand-soft text-brand",
      label: t.kpi.mau,
      value: formatInteger(kpis.mau),
      delta: formatSignedDelta(kpis.mauMomPct, "%"),
      deltaTone: "bg-savings-soft text-savings-ink",
      sub: `${formatInteger(kpis.newSignups)} ${t.kpi.newSignups} · ${formatPercent(kpis.d30Retention)} ${t.kpi.mauSub}`,
      dimmed: false,
    },
    {
      id: "daily",
      icon: Receipt,
      iconBg: "bg-violet-soft text-violet-accent",
      label: t.kpi.dailyVolume,
      value: formatMoney(kpis.dailyVolumeMyr, currency, { compact: true }),
      delta: formatSignedDelta(kpis.dailyVolumeMomPct, "%"),
      deltaTone: "bg-savings-soft text-savings-ink",
      sub: `${formatCompactInt(kpis.dailyEntries)} ${t.kpi.dailySub}`,
      dimmed: scope === "GROUP",
    },
    {
      id: "savings",
      icon: Percent,
      iconBg: "bg-savings-soft text-savings",
      label: t.kpi.savingsRate,
      value: formatPercent(kpis.medianSavingsRate),
      delta: formatSignedDelta(kpis.savingsRateMomPp, "pp"),
      deltaTone: "bg-savings-soft text-savings-ink",
      sub: `${kpis.customRevenuePct}% ${t.kpi.savingsSub}`,
      dimmed: scope === "GROUP",
    },
    {
      id: "travel",
      icon: Plane,
      iconBg: "bg-travel-soft text-travel",
      label: t.kpi.travelVolume,
      value: formatMoney(kpis.travelVolumeMyr, currency, { compact: true }),
      delta: formatSignedDelta(kpis.travelVolumeMomPct, "%"),
      deltaTone: "bg-travel-soft text-travel-ink",
      sub: `${formatInteger(kpis.activeGroups)} ${t.kpi.travelSub} · ${kpis.sharedGroupPct}% ${t.kpi.sharedPct}`,
      dimmed: scope === "DAILY",
    },
  ]

  return (
    <section
      aria-label="Platform key metrics"
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
    >
      {cards.map((item) => {
        const Icon = item.icon
        return (
          <article
            key={item.id}
            className={cn(
              "studio-card flex min-w-0 flex-col justify-between p-3.5 transition-opacity duration-150 sm:p-5",
              item.dimmed && "opacity-45"
            )}
          >
            <div className="flex items-center justify-between gap-1.5 sm:gap-2">
              <div
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-[10px] sm:size-9",
                  item.iconBg
                )}
              >
                <Icon className="size-4 sm:size-[18px]" strokeWidth={1.85} />
              </div>
              <span
                className={cn(
                  "whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums sm:px-2.5 sm:text-[11.5px]",
                  item.deltaTone
                )}
              >
                {item.delta}
              </span>
            </div>

            <div className="mt-3 sm:mt-3.5">
              <div className="text-xs font-medium text-muted-foreground sm:text-[12.5px]">
                {item.label}
              </div>
              <div className="mt-0.5 text-lg font-bold tracking-tight text-foreground tabular-nums sm:mt-1 sm:text-[26px]">
                {item.value}
              </div>
              <p className="mt-1 text-[11.5px] leading-snug text-muted-foreground tabular-nums sm:mt-1.5 sm:text-xs">
                {item.sub}
              </p>
            </div>
          </article>
        )
      })}
    </section>
  )
}
