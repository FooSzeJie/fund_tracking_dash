import { useMemo } from "react"
import { Activity, Clock, Repeat, Users } from "lucide-react"
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { UserDirectoryCard } from "@/features/analytics/components/UserDirectoryCard"
import type { PlatformAnalyticsSnapshot } from "@/features/analytics/types/analytics.types"
import { useI18n } from "@/i18n/I18nContext"
import {
  formatInteger,
  formatPercent,
  formatShortMonth,
  formatYearMonth,
} from "@/shared/utils/formatters"

interface GrowthRetentionPageProps {
  data: PlatformAnalyticsSnapshot
}

export function GrowthRetentionPage({ data }: GrowthRetentionPageProps) {
  const { locale, t } = useI18n()
  const activePoint =
    data.trajectory.find((pt) => pt.month === data.month) ??
    data.trajectory[data.trajectory.length - 1] ?? {
      month: data.month,
      mau: 0,
      wau: 0,
      newUsers: 0,
      d7Retention: 0,
      d30Retention: 0,
      d90Retention: 0,
      dailyVolumeMyr: 0,
      dailyEntries: 0,
      medianSavingsRate: 0,
      travelVolumeMyr: 0,
      travelEntries: 0,
      activeGroups: 0,
      sharedGroups: 0,
      personalGroups: 0,
    }
  const stickiness =
    activePoint.mau > 0
      ? Number(((activePoint.wau / activePoint.mau) * 100).toFixed(1))
      : 0

  const chartData = useMemo(
    () =>
      data.trajectory.map((pt) => ({
        monthKey: pt.month,
        monthLabel: formatShortMonth(pt.month, locale),
        mau: pt.mau,
        newUsers: pt.newUsers,
        d7: pt.d7Retention,
        d30: pt.d30Retention,
        d90: pt.d90Retention,
      })),
    [data.trajectory, locale]
  )

  const summaryCards = [
    {
      label: t.growth.wau,
      value: formatInteger(activePoint.wau),
      icon: Users,
      iconBg: "bg-brand-soft text-brand",
    },
    {
      label: t.growth.stickiness,
      value: formatPercent(stickiness),
      icon: Activity,
      iconBg: "bg-violet-soft text-violet-accent",
    },
    {
      label: t.growth.d7,
      value: formatPercent(activePoint.d7Retention),
      icon: Repeat,
      iconBg: "bg-savings-soft text-savings",
    },
    {
      label: t.growth.d90,
      value: formatPercent(activePoint.d90Retention),
      icon: Clock,
      iconBg: "bg-travel-soft text-travel",
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground">
          {t.pageTitles.growth}
        </h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
          <span>{t.pageSubtitles.growth}</span>
          <span className="rounded-full bg-savings-soft px-2 py-0.5 text-[11px] font-semibold text-savings-ink">
            {t.privacy.liveTag}
          </span>
        </p>
      </div>

      {/* 4 Spaced Summary Cards */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {summaryCards.map((item) => {
          const Icon = item.icon
          return (
            <article key={item.label} className="studio-card p-3.5 sm:p-5">
              <div
                className={`flex size-8 items-center justify-center rounded-[10px] sm:size-9 ${item.iconBg}`}
              >
                <Icon className="size-4 sm:size-[18px]" strokeWidth={1.85} />
              </div>
              <div className="mt-3 text-xs font-medium text-muted-foreground sm:mt-3.5 sm:text-[12.5px]">
                {item.label}
              </div>
              <div className="mt-0.5 text-xl font-bold tracking-tight text-foreground tabular-nums sm:mt-1 sm:text-[26px]">
                {item.value}
              </div>
            </article>
          )
        })}
      </section>

      {/* Growth & Retention Charts */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <article className="studio-card flex flex-col p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold tracking-tight text-foreground">
                {t.growth.cohortTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.growth.cohortSub}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-brand">
                <span className="size-2 shrink-0 rounded-full bg-[var(--chart-1)]" />
                {t.overview.mauSeries}
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-savings-ink">
                <span className="size-2 shrink-0 rounded-full bg-[var(--chart-3)]" />
                {t.overview.newUsersSeries}
              </span>
            </div>
          </div>

          <div className="mt-4 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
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
                  allowDecimals={false}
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
                    const row = payload[0].payload as (typeof chartData)[number]
                    return (
                      <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs shadow-md tabular-nums">
                        <div className="mb-1 font-semibold text-foreground">
                          {formatYearMonth(row.monthKey, locale)}
                        </div>
                        <div className="flex justify-between gap-5">
                          <span className="text-muted-foreground">
                            {t.overview.mauSeries}
                          </span>
                          <strong>{formatInteger(row.mau)}</strong>
                        </div>
                        <div className="flex justify-between gap-5">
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
                <Bar
                  dataKey="newUsers"
                  fill="var(--chart-3)"
                  radius={[6, 6, 0, 0]}
                  barSize={26}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="mau"
                  stroke="var(--chart-1)"
                  strokeWidth={2.75}
                  dot={{ r: 3.5, fill: "var(--chart-1)", strokeWidth: 0 }}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="studio-card flex flex-col p-5 xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold tracking-tight text-foreground">
                {t.growth.retentionTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.growth.retentionSub}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-savings-ink">
                <span className="size-2 shrink-0 rounded-full bg-[var(--chart-3)]" />
                D7
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-brand">
                <span className="size-2 shrink-0 rounded-full bg-[var(--chart-1)]" />
                D30
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-violet-accent">
                <span className="size-2 shrink-0 rounded-full bg-[var(--chart-4)]" />
                D90
              </span>
            </div>
          </div>

          <div className="mt-4 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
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
                  domain={[0, 100]}
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const row = payload[0].payload as (typeof chartData)[number]
                    return (
                      <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs shadow-md tabular-nums">
                        <div className="mb-1 font-semibold text-foreground">
                          {formatYearMonth(row.monthKey, locale)}
                        </div>
                        <div className="flex justify-between gap-5">
                          <span>{t.growth.d7}</span>
                          <strong>{formatPercent(row.d7)}</strong>
                        </div>
                        <div className="flex justify-between gap-5">
                          <span>{t.growth.d30}</span>
                          <strong>{formatPercent(row.d30)}</strong>
                        </div>
                        <div className="flex justify-between gap-5">
                          <span>{t.growth.d90}</span>
                          <strong>{formatPercent(row.d90)}</strong>
                        </div>
                      </div>
                    )
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="d7"
                  stroke="var(--chart-3)"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "var(--chart-3)", strokeWidth: 0 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="d30"
                  stroke="var(--chart-1)"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "var(--chart-1)", strokeWidth: 0 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="d90"
                  stroke="var(--chart-4)"
                  strokeWidth={2.25}
                  strokeDasharray="5 4"
                  dot={{ r: 3, fill: "var(--chart-4)", strokeWidth: 0 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Platform Preferences 4-Card Grid */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="studio-card space-y-3 p-5">
          <h3 className="text-sm font-bold text-foreground">
            {t.growth.homeCurrency}
          </h3>
          {data.preferences.currencies.map((c) => (
            <div key={c.code} className="space-y-1.5">
              <div className="flex justify-between text-xs tabular-nums">
                <span className="font-semibold text-foreground">
                  {c.code === "JPY / Other" ? t.common.jpyOther : c.code}
                </span>
                <span className="text-muted-foreground">
                  {formatPercent(c.sharePct)} · {formatInteger(c.users)}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-[var(--chart-1)]"
                  style={{ width: `${c.sharePct}%` }}
                />
              </div>
            </div>
          ))}
        </article>

        <article className="studio-card space-y-3 p-5">
          <h3 className="text-sm font-bold text-foreground">
            {t.growth.languageMix}
          </h3>
          {data.preferences.languages.map((lang) => (
            <div key={lang.code} className="space-y-1.5">
              <div className="flex justify-between text-xs tabular-nums">
                <span className="font-semibold text-foreground">
                  {lang.label}
                </span>
                <span className="text-muted-foreground">
                  {formatPercent(lang.sharePct)}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-[var(--chart-3)]"
                  style={{ width: `${lang.sharePct}%` }}
                />
              </div>
            </div>
          ))}
        </article>

        <article className="studio-card space-y-3 p-5">
          <h3 className="text-sm font-bold text-foreground">
            {t.growth.themeMix}
          </h3>
          {data.preferences.themes.map((th) => (
            <div key={th.mode} className="space-y-1.5">
              <div className="flex justify-between text-xs tabular-nums">
                <span className="font-semibold text-foreground">
                  {t.themes[th.mode]}
                </span>
                <span className="text-muted-foreground">
                  {formatPercent(th.sharePct)}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-[var(--chart-4)]"
                  style={{ width: `${th.sharePct}%` }}
                />
              </div>
            </div>
          ))}
        </article>

        <article className="studio-card space-y-3 p-5">
          <h3 className="text-sm font-bold text-foreground">
            {t.growth.revenueBehavior}
          </h3>
          <div className="space-y-2.5 pt-1">
            <div className="flex justify-between text-xs tabular-nums">
              <span className="font-semibold text-savings-ink">
                {t.growth.customOverride}
              </span>
              <strong className="text-savings-ink">
                {data.preferences.revenueModes.customOverridePct}%
              </strong>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className="bg-[var(--chart-3)]"
                style={{
                  width: `${data.preferences.revenueModes.customOverridePct}%`,
                }}
              />
              <div
                className="bg-[var(--chart-1)]/40"
                style={{
                  width: `${data.preferences.revenueModes.defaultPct}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
              <span>{t.growth.defaultRevenue}</span>
              <span>{data.preferences.revenueModes.defaultPct}%</span>
            </div>
          </div>
        </article>
      </section>

      {/* Platform User Accounts Directory */}
      <UserDirectoryCard users={data.users} />
    </div>
  )
}
