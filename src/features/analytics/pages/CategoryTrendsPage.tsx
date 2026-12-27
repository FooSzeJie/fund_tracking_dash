import { useCallback, useMemo, useState } from "react"
import { Search } from "lucide-react"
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
import { EmptyFilterState } from "@/features/analytics/components/AnalyticsStates"
import type {
  CategoryMetric,
  PlatformAnalyticsSnapshot,
} from "@/features/analytics/types/analytics.types"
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
  const [query, setQuery] = useState("")
  const [originFilter, setOriginFilter] = useState<OriginFilter>("ALL")
  const [sortBy, setSortBy] = useState<SortField>("volume")

  const resolveName = useCallback(
    (cat: CategoryMetric) =>
      t.categoryNames[cat.nameKey as keyof typeof t.categoryNames] ?? cat.nameKey,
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

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground">
          {t.pageTitles.categories}
        </h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
          <span>{t.pageSubtitles.categories}</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">
            {t.privacy.sampleTag}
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

        <div className="mt-4 h-[215px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={shiftChartData}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              barSize={30}
            >
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <ReferenceLine y={0} stroke="var(--control-border)" />
              <XAxis
                dataKey="name"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11.5 }}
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

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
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
                className="h-9 w-60 rounded-[10px] border border-border bg-muted/50 pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <select
              value={originFilter}
              onChange={(e) => {
                setOriginFilter(e.target.value as OriginFilter)
                categoryPagination.resetPage()
              }}
              aria-label={t.categories.colOrigin}
              className="h-9 rounded-[10px] border border-border bg-card px-2.5 text-xs font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              className="h-9 rounded-[10px] border border-border bg-card px-2.5 text-xs font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="volume">{t.categories.sortVolume}</option>
              <option value="entries">{t.categories.sortEntries}</option>
              <option value="delta">{t.categories.sortDelta}</option>
            </select>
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
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="w-14 px-5 text-xs font-semibold text-muted-foreground">
                    {t.categories.colRank}
                  </TableHead>
                  <TableHead className="px-5 text-xs font-semibold text-muted-foreground">
                    {t.categories.colCategory}
                  </TableHead>
                  <TableHead className="px-5 text-xs font-semibold text-muted-foreground">
                    {t.categories.colOrigin}
                  </TableHead>
                  <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colEntries}
                  </TableHead>
                  <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colAvgTicket}
                  </TableHead>
                  <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colVolume}
                  </TableHead>
                  <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colShare}
                  </TableHead>
                  <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colTopTag}
                  </TableHead>
                  <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                    {t.categories.colMom}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categoryPagination.pageItems.map((cat, idx) => (
                  <TableRow key={cat.id}>
                    <TableCell className="px-5 py-3.5 text-xs font-semibold text-muted-foreground tabular-nums">
                      #{categoryPagination.startIndex + idx + 1}
                    </TableCell>
                    <TableCell className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="font-semibold text-foreground">
                          {resolveName(cat)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3.5">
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
                    <TableCell className="px-5 py-3.5 text-right tabular-nums">
                      {formatInteger(cat.entries)}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right text-muted-foreground tabular-nums">
                      {formatMoney(cat.avgTicketMyr, currency, { decimals: 2 })}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right font-semibold tabular-nums">
                      {formatMoney(cat.volumeMyr, currency)}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right tabular-nums">
                      {formatPercent(cat.sharePct)}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right">
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground tabular-nums">
                        {resolvePayment(cat.topPaymentTagKey)} (
                        {cat.topPaymentSharePct}%)
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right tabular-nums">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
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
                  </TableRow>
                ))}
              </TableBody>
            </Table>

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
    </div>
  )
}
