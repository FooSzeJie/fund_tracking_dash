import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import { EmptyFilterState } from "@/features/analytics/components/AnalyticsStates"
import type {
  PlatformUserRecord,
  UserAccountStatus,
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
import { formatInteger } from "@/shared/utils/formatters"

type StatusFilter = "ALL" | UserAccountStatus

interface UserDirectoryCardProps {
  users: PlatformUserRecord[]
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase()
}

export function UserDirectoryCard({ users }: UserDirectoryCardProps) {
  const { t } = useI18n()
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL")
  const [currencyFilter, setCurrencyFilter] = useState<string>("ALL")

  const uniqueCurrencies = useMemo(
    () => Array.from(new Set(users.map((u) => u.homeCurrency))).sort(),
    [users]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((user) => {
      if (statusFilter !== "ALL" && user.status !== statusFilter) return false
      if (currencyFilter !== "ALL" && user.homeCurrency !== currencyFilter) {
        return false
      }
      if (!q) return true
      return (
        user.id.toLowerCase().includes(q) ||
        user.displayName.toLowerCase().includes(q) ||
        user.maskedEmail.toLowerCase().includes(q) ||
        user.homeCurrency.toLowerCase().includes(q)
      )
    })
  }, [users, query, statusFilter, currencyFilter])

  const pagination = usePagination(filtered)

  const resetFilters = () => {
    setQuery("")
    setStatusFilter("ALL")
    setCurrencyFilter("ALL")
    pagination.resetPage()
  }

  const statusMeta = (status: UserAccountStatus) => {
    switch (status) {
      case "ACTIVE":
        return {
          label: t.growth.statusActive,
          className: "bg-savings-soft text-savings-ink",
        }
      case "INACTIVE":
        return {
          label: t.growth.statusInactive,
          className: "bg-muted text-muted-foreground",
        }
      case "SUSPENDED":
        return {
          label: t.growth.statusSuspended,
          className: "bg-expense-soft text-expense",
        }
    }
  }

  return (
    <article className="studio-card overflow-hidden">
      {/* Header & Filter Controls */}
      <div className="flex flex-col justify-between gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold tracking-tight text-foreground">
              {t.growth.usersTitle}
            </h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
              {formatInteger(filtered.length)} {t.common.users}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.growth.usersSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative min-w-[210px] flex-1 sm:flex-none">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.85}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                pagination.resetPage()
              }}
              placeholder={t.growth.usersSearchPlaceholder}
              className="h-9 w-full rounded-[10px] border border-border bg-card pr-3 pl-8 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-ring/20 sm:w-64"
            />
          </div>

          {/* Status Filter */}
          <select
            aria-label={t.growth.colStatus}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter)
              pagination.resetPage()
            }}
            className="h-9 rounded-[10px] border border-border bg-card px-2.5 text-xs font-semibold text-foreground outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="ALL">{t.growth.statusAll}</option>
            <option value="ACTIVE">{t.growth.statusActive}</option>
            <option value="INACTIVE">{t.growth.statusInactive}</option>
            <option value="SUSPENDED">{t.growth.statusSuspended}</option>
          </select>

          {/* Currency Filter */}
          <select
            aria-label={t.growth.colHomeCurrency}
            value={currencyFilter}
            onChange={(e) => {
              setCurrencyFilter(e.target.value)
              pagination.resetPage()
            }}
            className="h-9 rounded-[10px] border border-border bg-card px-2.5 text-xs font-semibold text-foreground tabular-nums outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="ALL">{t.growth.currencyAll}</option>
            {uniqueCurrencies.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Body or Empty State */}
      {pagination.pageItems.length === 0 ? (
        <EmptyFilterState
          title={t.growth.usersEmptyTitle}
          body={t.growth.usersEmptyBody}
          onReset={resetFilters}
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="px-5 text-xs font-semibold text-muted-foreground">
                  {t.growth.colUser}
                </TableHead>
                <TableHead className="px-5 text-xs font-semibold text-muted-foreground">
                  {t.growth.colStatus}
                </TableHead>
                <TableHead className="px-5 text-xs font-semibold text-muted-foreground">
                  {t.growth.colHomeCurrency}
                </TableHead>
                <TableHead className="px-5 text-xs font-semibold text-muted-foreground">
                  {t.growth.colPreferences}
                </TableHead>
                <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                  {t.growth.colDailyEntries}
                </TableHead>
                <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                  {t.growth.colGroups}
                </TableHead>
                <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                  {t.growth.colJoined}
                </TableHead>
                <TableHead className="px-5 text-right text-xs font-semibold text-muted-foreground">
                  {t.growth.colLastActive}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.pageItems.map((user) => {
                const badge = statusMeta(user.status)
                return (
                  <TableRow key={user.id}>
                    <TableCell className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[11px] font-bold text-brand-ink">
                          {getInitials(user.displayName)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground">
                            {user.displayName}
                          </div>
                          <div className="text-[11.5px] text-muted-foreground tabular-nums">
                            {user.id} · {user.maskedEmail}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold",
                          badge.className
                        )}
                      >
                        {badge.label}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-3.5">
                      <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-foreground tabular-nums">
                        {user.homeCurrency}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {user.language === "zh" ? "中文" : "EN"}
                      </span>
                      {" · "}
                      {t.themes[user.themeMode]}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right font-semibold text-foreground tabular-nums">
                      {formatInteger(user.dailyEntries30d)}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right text-muted-foreground tabular-nums">
                      {formatInteger(user.activeGroups)}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right text-xs text-muted-foreground tabular-nums">
                      {user.joinedAt}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right text-xs font-medium text-foreground tabular-nums">
                      {user.lastActiveAt}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          <TablePagination
            page={pagination.page}
            pageSize={pagination.pageSize}
            totalItems={pagination.totalItems}
            totalPages={pagination.totalPages}
            startIndex={pagination.startIndex}
            endIndex={pagination.endIndex}
            onPageChange={pagination.setPage}
            onPageSizeChange={pagination.setPageSize}
          />
        </>
      )}
    </article>
  )
}
