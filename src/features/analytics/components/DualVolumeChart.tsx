import { useMemo, useState } from "react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { PlatformAnalyticsSnapshot } from "@/features/analytics/types/analytics.types"
import type { AnalyticsScope } from "@/features/analytics/utils/query-keys"
import { useI18n } from "@/i18n/I18nContext"
import { cn } from "@/shared/utils/cn"
import {
  convertFromMyr,
  formatInteger,
  formatMoney,
  formatShortMonth,
  formatYearMonth,
  type ReportingCurrency,
} from "@/shared/utils/formatters"

type ChartTab = "volume" | "users"

interface DualVolumeChartProps {
  data: PlatformAnalyticsSnapshot
  currency: ReportingCurrency
  scope: AnalyticsScope
}

export function DualVolumeChart({
  data,
  currency,
  scope,
}: DualVolumeChartProps) {
  const { locale, t } = useI18n()
  const [activeTab, setActiveTab] = useState<ChartTab>("volume")

  const seriesData = useMemo(
    () =>
      data.trajectory.map((pt) => ({
        monthKey: pt.month,
        monthLabel: formatShortMonth(pt.month, locale),
        dailyVolume: Number(convertFromMyr(pt.dailyVolumeMyr, currency).toFixed(0)),
        travelVolume: Number(
          convertFromMyr(pt.travelVolumeMyr, currency).toFixed(0)
        ),
        dailyVolumeMyr: pt.dailyVolumeMyr,
        travelVolumeMyr: pt.travelVolumeMyr,
        mau: pt.mau,
        newUsers: pt.newUsers,
      })),
    [data.trajectory, currency, locale]
  )

  const formatYAxisMoney = (value: number) => {
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
    if (value >= 1_000) return `${Math.round(value / 1_000)}K`
    return String(value)
  }

  return (
    <article className="studio-card flex h-full flex-col justify-between p-5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold tracking-tight text-foreground">
            {t.overview.trendTitle}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.overview.trendSub} ({currency})
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chart metric"
          className="inline-flex w-fit shrink-0 items-center gap-0.5 rounded-[10px] bg-muted p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "volume"}
            onClick={() => setActiveTab("volume")}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
              activeTab === "volume"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.overview.tabVolume}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "users"}
            onClick={() => setActiveTab("users")}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
              activeTab === "users"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.overview.tabUsers}
          </button>
        </div>
      </div>

      {/* Inline Series Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold">
        {activeTab === "volume" ? (
          <>
            {scope !== "GROUP" && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-brand">
                <span className="size-2 shrink-0 rounded-full bg-[var(--chart-1)]" />
                {t.overview.dailySeries}
              </span>
            )}
            {scope !== "DAILY" && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-travel-ink">
                <span className="size-2 shrink-0 rounded-full bg-[var(--chart-2)]" />
                {t.overview.travelSeries}
              </span>
            )}
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-brand">
              <span className="size-2 shrink-0 rounded-full bg-[var(--chart-1)]" />
              {t.overview.mauSeries}
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-savings-ink">
              <span className="size-2 shrink-0 rounded-full bg-[var(--chart-3)]" />
              {t.overview.newUsersSeries}
            </span>
          </>
        )}
      </div>

      <div className="mt-3 h-[215px] w-full shrink-0 sm:h-[230px]">
        {activeTab === "volume" ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={seriesData}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="dailyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id="travelAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--chart-2)"
                    stopOpacity={0.18}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-2)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="monthLabel"
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                dy={6}
              />
              <YAxis
                tickFormatter={formatYAxisMoney}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={46}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const row = payload[0].payload as (typeof seriesData)[number]
                  return (
                    <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs shadow-md tabular-nums">
                      <div className="mb-1.5 font-semibold text-foreground">
                        {formatYearMonth(row.monthKey, locale)}
                      </div>
                      {scope !== "GROUP" && (
                        <div className="flex items-center justify-between gap-6 py-0.5">
                          <span className="text-muted-foreground">
                            {t.overview.dailySeries}
                          </span>
                          <strong className="text-foreground">
                            {formatMoney(row.dailyVolumeMyr, currency)}
                          </strong>
                        </div>
                      )}
                      {scope !== "DAILY" && (
                        <div className="flex items-center justify-between gap-6 py-0.5">
                          <span className="text-travel-ink">
                            {t.overview.travelSeries}
                          </span>
                          <strong className="text-travel-ink">
                            {formatMoney(row.travelVolumeMyr, currency)}
                          </strong>
                        </div>
                      )}
                    </div>
                  )
                }}
              />
              {scope !== "GROUP" && (
                <Area
                  type="monotone"
                  dataKey="dailyVolume"
                  stroke="var(--chart-1)"
                  strokeWidth={2.6}
                  fill="url(#dailyAreaGrad)"
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: "var(--chart-1)",
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                  isAnimationActive={false}
                />
              )}
              {scope !== "DAILY" && (
                <Area
                  type="monotone"
                  dataKey="travelVolume"
                  stroke="var(--chart-2)"
                  strokeWidth={2.4}
                  fill="url(#travelAreaGrad)"
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: "var(--chart-2)",
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                  isAnimationActive={false}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={seriesData}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="mauAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id="newUsersGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--chart-3)"
                    stopOpacity={0.18}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-3)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="monthLabel"
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                dy={6}
              />
              <YAxis
                tickFormatter={(v: number) =>
                  v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
                }
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const row = payload[0].payload as (typeof seriesData)[number]
                  return (
                    <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs shadow-md tabular-nums">
                      <div className="mb-1.5 font-semibold text-foreground">
                        {formatYearMonth(row.monthKey, locale)}
                      </div>
                      <div className="flex justify-between gap-6 py-0.5">
                        <span className="text-muted-foreground">
                          {t.overview.mauSeries}
                        </span>
                        <strong>{formatInteger(row.mau)}</strong>
                      </div>
                      <div className="flex justify-between gap-6 py-0.5">
                        <span className="text-savings-ink">
                          {t.overview.newUsersSeries}
                        </span>
                        <strong className="text-savings-ink">
                          +{formatInteger(row.newUsers)}
                        </strong>
                      </div>
                    </div>
                  )
                }}
              />
              <Area
                type="monotone"
                dataKey="mau"
                stroke="var(--chart-1)"
                strokeWidth={2.6}
                fill="url(#mauAreaGrad)"
                dot={false}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="newUsers"
                stroke="var(--chart-3)"
                strokeWidth={2.2}
                fill="url(#newUsersGrad)"
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </article>
  )
}
