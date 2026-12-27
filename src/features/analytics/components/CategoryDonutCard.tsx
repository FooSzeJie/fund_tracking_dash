import { useMemo, useState } from "react"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import type { CategoryMetric } from "@/features/analytics/types/analytics.types"
import { useI18n } from "@/i18n/I18nContext"
import { cn } from "@/shared/utils/cn"
import {
  formatMoney,
  formatPercent,
  type ReportingCurrency,
} from "@/shared/utils/formatters"

interface CategoryDonutCardProps {
  categories: CategoryMetric[]
  totalDailyMyr: number
  currency: ReportingCurrency
}

const SLICE_COLORS = [
  "var(--chart-1)",
  "var(--chart-3)",
  "var(--chart-2)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export function CategoryDonutCard({
  categories,
  totalDailyMyr,
  currency,
}: CategoryDonutCardProps) {
  const { t } = useI18n()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const slices = useMemo(() => {
    const topFour = categories.slice(0, 4)
    const rest = categories.slice(4)
    const restVolume = rest.reduce((acc, c) => acc + c.volumeMyr, 0)
    const restShare = Number(
      rest.reduce((acc, c) => acc + c.sharePct, 0).toFixed(1)
    )

    const mapped = topFour.map((c, idx) => {
      const base =
        t.categoryNames[c.nameKey as keyof typeof t.categoryNames] ?? c.nameKey
      const label = c.customTagCount ? `${base} (${c.customTagCount})` : base
      return {
        id: c.id,
        name: label,
        value: c.volumeMyr,
        sharePct: c.sharePct,
        color: SLICE_COLORS[idx],
      }
    })

    if (rest.length > 0) {
      mapped.push({
        id: "other_rest",
        name: t.overview.otherBucket,
        value: restVolume,
        sharePct: restShare,
        color: SLICE_COLORS[4],
      })
    }
    return mapped
  }, [categories, t.categoryNames, t.overview.otherBucket])

  const hasVolume = totalDailyMyr > 0 && slices.some((s) => s.value > 0)
  const pieData = hasVolume
    ? slices
    : [{ id: "empty_ring", name: "", value: 1, sharePct: 0, color: "var(--muted)" }]
  const activeSlice =
    hasVolume && activeIndex !== null ? slices[activeIndex] : null

  return (
    <article className="studio-card flex h-full flex-col p-5">
      <div>
        <h2 className="text-[15px] font-bold tracking-tight text-foreground">
          {t.overview.donutTitle}
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t.overview.donutSub}
        </p>
      </div>

      <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-5 sm:flex-row">
        {/* Donut Ring with Centered Total */}
        <div className="relative h-[172px] w-[172px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                innerRadius={56}
                outerRadius={78}
                paddingAngle={hasVolume ? 2.5 : 0}
                stroke="none"
                isAnimationActive={false}
                onMouseEnter={(_, idx) => hasVolume && setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                {pieData.map((slice, idx) => (
                  <Cell
                    key={slice.id}
                    fill={slice.color}
                    opacity={
                      !hasVolume || activeIndex === null || activeIndex === idx
                        ? 1
                        : 0.35
                    }
                  />
                ))}
              </Pie>
              {hasVolume && (
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const row = payload[0].payload as (typeof slices)[number]
                    return (
                      <div className="rounded-xl border border-border bg-popover px-3 py-2 text-xs shadow-md tabular-nums">
                        <div className="font-semibold text-foreground">
                          {row.name}
                        </div>
                        <div className="mt-0.5 text-muted-foreground">
                          {formatMoney(row.value, currency)} ·{" "}
                          {formatPercent(row.sharePct)}
                        </div>
                      </div>
                    )
                  }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-base font-bold tracking-tight text-foreground tabular-nums">
              {activeSlice
                ? formatPercent(activeSlice.sharePct)
                : formatMoney(totalDailyMyr, currency, { compact: true })}
            </span>
            <span className="max-w-[92px] truncate text-[11px] font-medium text-muted-foreground">
              {activeSlice
                ? activeSlice.name
                : `${currency} ${t.overview.donutCenterSub}`}
            </span>
          </div>
        </div>

        {/* Interactive Legend */}
        <div className="flex w-full min-w-0 flex-1 flex-col gap-2">
          {slices.map((slice, idx) => {
            const isHovered = activeIndex === idx
            return (
              <button
                key={slice.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex(null)}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs transition-colors",
                  isHovered ? "bg-muted" : "hover:bg-muted/60"
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="truncate font-medium text-foreground">
                    {slice.name}
                  </span>
                </span>
                <span className="shrink-0 font-semibold text-foreground tabular-nums">
                  {formatPercent(slice.sharePct)}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </article>
  )
}
