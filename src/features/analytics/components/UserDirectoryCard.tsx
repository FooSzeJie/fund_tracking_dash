import { useMemo, useState, type FormEvent } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Search } from "lucide-react"
import { toast } from "sonner"
import { updateAdminUser } from "@/features/analytics/api/analytics.api"
import { EmptyFilterState } from "@/features/analytics/components/AnalyticsStates"
import { useAnalyticsFilters } from "@/features/analytics/context/AnalyticsFiltersContext"
import type {
  PlatformUserRecord,
  UserAccountStatus,
} from "@/features/analytics/types/analytics.types"
import { analyticsQueryKeys } from "@/features/analytics/utils/query-keys"
import { useI18n } from "@/i18n/I18nContext"
import { extractApiErrorMessage } from "@/shared/api/http-client"
import {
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
import { formatInteger } from "@/shared/utils/formatters"

type StatusFilter = "ALL" | UserAccountStatus

interface UserDirectoryCardProps {
  users: PlatformUserRecord[]
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "U"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase()
}

export function UserDirectoryCard({ users }: UserDirectoryCardProps) {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const { currencies } = useAnalyticsFilters()
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL")
  const [currencyFilter, setCurrencyFilter] = useState<string>("ALL")

  const [viewingId, setViewingId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [editName, setEditName] = useState("")
  const [editCurrency, setEditCurrency] = useState("MYR")
  const [editLang, setEditLang] = useState<"en" | "zh">("en")
  const [editTheme, setEditTheme] = useState<"LIGHT" | "DARK" | "SYSTEM">(
    "LIGHT"
  )
  const [editStatus, setEditStatus] = useState<UserAccountStatus>("ACTIVE")

  const uniqueCurrencies = useMemo(
    () =>
      Array.from(
        new Set([
          ...users.map((u) => u.homeCurrency),
          ...currencies.map((c) => c.code),
        ])
      ).sort(),
    [users, currencies]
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

  const viewingUser = useMemo(
    () => users.find((u) => u.id === viewingId) ?? null,
    [users, viewingId]
  )

  const editingUser = useMemo(
    () => users.find((u) => u.id === editingId) ?? null,
    [users, editingId]
  )

  const resetFilters = () => {
    setQuery("")
    setStatusFilter("ALL")
    setCurrencyFilter("ALL")
    pagination.resetPage()
  }

  const handleOpenEdit = (user: PlatformUserRecord) => {
    setEditingId(user.id)
    setEditName(user.displayName)
    setEditCurrency(user.homeCurrency)
    setEditLang(user.language)
    setEditTheme(user.themeMode)
    setEditStatus(user.status)
  }

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    const nextName = editName.trim() || editingUser.displayName
    try {
      await updateAdminUser(editingUser.id, {
        displayName: nextName,
        homeCurrency: editCurrency,
        language: editLang,
        themeMode: editTheme,
        status: editStatus,
      })
      await queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
      toast.success(`${t.actions.userUpdated}: ${nextName}`)
      setEditingId(null)
    } catch (err) {
      toast.error(extractApiErrorMessage(err, t.states.errorTitle))
    }
  }

  const handleToggleStatus = async (user: PlatformUserRecord) => {
    const nextStatus: UserAccountStatus =
      user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"
    try {
      await updateAdminUser(user.id, { status: nextStatus })
      await queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
      toast.success(
        nextStatus === "ACTIVE"
          ? `${t.actions.userActivated}: ${user.displayName}`
          : `${t.actions.userDeactivated}: ${user.displayName}`
      )
    } catch (err) {
      toast.error(extractApiErrorMessage(err, t.states.errorTitle))
    }
  }

  const statusMeta = (status: UserAccountStatus) =>
    status === "ACTIVE"
      ? {
          label: t.growth.statusActive,
          className: "bg-savings-soft text-savings-ink",
        }
      : {
          label: t.growth.statusInactive,
          className: "bg-muted text-muted-foreground",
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

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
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
              className="h-10 w-full rounded-[10px] border border-border bg-card pr-3 pl-8 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-ring/20 sm:h-9 sm:text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            {/* Status Filter (Active / Inactive only) */}
            <select
              aria-label={t.growth.colStatus}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as StatusFilter)
                pagination.resetPage()
              }}
              className="h-10 w-full rounded-[10px] border border-border bg-card px-2.5 text-sm font-semibold text-foreground outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:w-auto sm:text-xs"
            >
              <option value="ALL">{t.growth.statusAll}</option>
              <option value="ACTIVE">{t.growth.statusActive}</option>
              <option value="INACTIVE">{t.growth.statusInactive}</option>
            </select>

            {/* Currency Filter */}
            <select
              aria-label={t.growth.colHomeCurrency}
              value={currencyFilter}
              onChange={(e) => {
                setCurrencyFilter(e.target.value)
                pagination.resetPage()
              }}
              className="h-10 w-full rounded-[10px] border border-border bg-card px-2.5 text-sm font-semibold text-foreground tabular-nums outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:w-auto sm:text-xs"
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
          {/* Mobile Stacked User Cards (< 768px) */}
          <div className="divide-y divide-border md:hidden">
            {pagination.pageItems.map((user) => {
              const badge = statusMeta(user.status)
              return (
                <div key={user.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-ink">
                        {getInitials(user.displayName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {user.displayName}
                          </span>
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
                              badge.className
                            )}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground tabular-nums">
                          {user.id.slice(0, 8)} · {user.maskedEmail}
                        </div>
                      </div>
                    </div>

                    <TableRowActions
                      itemLabel={user.displayName}
                      onView={() => setViewingId(user.id)}
                      onEdit={() => handleOpenEdit(user)}
                      statusToggle={{
                        isActive: user.status === "ACTIVE",
                        onToggle: () => void handleToggleStatus(user),
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-muted/50 px-3 py-2 text-[11.5px] tabular-nums">
                    <div>
                      <div className="text-[10.5px] text-muted-foreground">
                        {t.growth.colHomeCurrency}
                      </div>
                      <div className="mt-0.5 font-semibold text-foreground">
                        {user.homeCurrency} · {user.language === "zh" ? "中文" : "EN"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10.5px] text-muted-foreground">
                        {t.growth.colDailyEntries}
                      </div>
                      <div className="mt-0.5 font-semibold text-foreground">
                        {formatInteger(user.dailyEntries30d)} ·{" "}
                        {formatInteger(user.activeGroups)} {t.common.groupTag}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10.5px] text-muted-foreground">
                        {t.growth.colLastActive}
                      </div>
                      <div className="mt-0.5 font-semibold text-foreground">
                        {user.lastActiveAt}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop Table (>= 768px) */}
          <div className="hidden md:block">
            <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="pl-5 pr-3 text-xs font-semibold text-muted-foreground">
                  {t.growth.colUser}
                </TableHead>
                <TableHead className="px-3 text-xs font-semibold text-muted-foreground">
                  {t.growth.colStatus}
                </TableHead>
                <TableHead className="px-3 text-xs font-semibold text-muted-foreground">
                  {t.growth.colHomeCurrency}
                </TableHead>
                <TableHead className="px-3 text-xs font-semibold text-muted-foreground">
                  {t.growth.colPreferences}
                </TableHead>
                <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                  {t.growth.colDailyEntries}
                </TableHead>
                <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                  {t.growth.colGroups}
                </TableHead>
                <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                  {t.growth.colJoined}
                </TableHead>
                <TableHead className="px-3 text-right text-xs font-semibold text-muted-foreground">
                  {t.growth.colLastActive}
                </TableHead>
                <TableHead className="pl-3 pr-5 text-right text-xs font-semibold text-muted-foreground">
                  {t.actions.colActions}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.pageItems.map((user) => {
                const badge = statusMeta(user.status)
                return (
                  <TableRow key={user.id}>
                    <TableCell className="py-3 pl-5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[11px] font-bold text-brand-ink">
                          {getInitials(user.displayName)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground">
                            {user.displayName}
                          </div>
                          <div className="text-[11px] text-muted-foreground tabular-nums">
                            {user.id.slice(0, 8)} · {user.maskedEmail}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold",
                          badge.className
                        )}
                      >
                        {badge.label}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-foreground tabular-nums">
                        {user.homeCurrency}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {user.language === "zh" ? "中文" : "EN"}
                      </span>
                      {" · "}
                      {t.themes[user.themeMode]}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right font-semibold text-foreground tabular-nums">
                      {formatInteger(user.dailyEntries30d)}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right text-muted-foreground tabular-nums">
                      {formatInteger(user.activeGroups)}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right text-xs text-muted-foreground tabular-nums">
                      {user.joinedAt}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right text-xs font-medium text-foreground tabular-nums">
                      {user.lastActiveAt}
                    </TableCell>
                    <TableCell className="py-3 pl-3 pr-5 text-right">
                      <TableRowActions
                        itemLabel={user.displayName}
                        onView={() => setViewingId(user.id)}
                        onEdit={() => handleOpenEdit(user)}
                        statusToggle={{
                          isActive: user.status === "ACTIVE",
                          onToggle: () => void handleToggleStatus(user),
                        }}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
            </Table>
          </div>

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

      {/* View User Details Modal */}
      <RecordViewDialog
        open={Boolean(viewingUser)}
        title={t.actions.userViewTitle}
        subtitle={
          viewingUser
            ? `${viewingUser.id} · ${viewingUser.maskedEmail}`
            : undefined
        }
        onClose={() => setViewingId(null)}
        footnote={t.actions.userPrivacyNote}
        fields={
          viewingUser
            ? [
                {
                  label: t.actions.userNameLabel,
                  value: viewingUser.displayName,
                },
                {
                  label: t.growth.colStatus,
                  value: statusMeta(viewingUser.status).label,
                },
                {
                  label: t.growth.colHomeCurrency,
                  value: viewingUser.homeCurrency,
                },
                {
                  label: t.growth.colPreferences,
                  value: `${viewingUser.language === "zh" ? "中文" : "EN"} · ${t.themes[viewingUser.themeMode]}`,
                },
                {
                  label: t.growth.colDailyEntries,
                  value: formatInteger(viewingUser.dailyEntries30d),
                },
                {
                  label: t.growth.colGroups,
                  value: formatInteger(viewingUser.activeGroups),
                },
                {
                  label: t.growth.colJoined,
                  value: viewingUser.joinedAt,
                },
                {
                  label: t.growth.colLastActive,
                  value: viewingUser.lastActiveAt,
                },
              ]
            : []
        }
      />

      {/* Edit User Modal (Active / Inactive only — no Delete) */}
      <RecordEditDialog
        open={Boolean(editingUser)}
        title={t.actions.userEditTitle}
        subtitle={
          editingUser
            ? `${editingUser.id} · ${editingUser.maskedEmail}`
            : undefined
        }
        onClose={() => setEditingId(null)}
        onSubmit={(e) => void handleSaveEdit(e)}
      >
        <div className="space-y-1">
          <label
            htmlFor="edit-user-name"
            className="block text-xs font-semibold text-foreground"
          >
            {t.actions.userNameLabel}
          </label>
          <input
            id="edit-user-name"
            type="text"
            required
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs text-foreground outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-ring/25"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label
              htmlFor="edit-user-status"
              className="block text-xs font-semibold text-foreground"
            >
              {t.growth.colStatus}
            </label>
            <select
              id="edit-user-status"
              value={editStatus}
              onChange={(e) =>
                setEditStatus(e.target.value as UserAccountStatus)
              }
              className="h-9 w-full rounded-[10px] border border-control-border bg-card px-2.5 text-xs font-semibold text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-ring/25"
            >
              <option value="ACTIVE">{t.growth.statusActive}</option>
              <option value="INACTIVE">{t.growth.statusInactive}</option>
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="edit-user-currency"
              className="block text-xs font-semibold text-foreground"
            >
              {t.growth.colHomeCurrency}
            </label>
            <select
              id="edit-user-currency"
              value={editCurrency}
              onChange={(e) => setEditCurrency(e.target.value)}
              className="h-9 w-full rounded-[10px] border border-control-border bg-card px-2.5 text-xs font-semibold text-foreground tabular-nums outline-none focus:border-brand focus:ring-2 focus:ring-ring/25"
            >
              {uniqueCurrencies.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label
              htmlFor="edit-user-lang"
              className="block text-xs font-semibold text-foreground"
            >
              {t.growth.languageMix}
            </label>
            <select
              id="edit-user-lang"
              value={editLang}
              onChange={(e) => setEditLang(e.target.value as "en" | "zh")}
              className="h-9 w-full rounded-[10px] border border-control-border bg-card px-2.5 text-xs font-semibold text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-ring/25"
            >
              <option value="en">EN</option>
              <option value="zh">中文</option>
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="edit-user-theme"
              className="block text-xs font-semibold text-foreground"
            >
              {t.growth.themeMix}
            </label>
            <select
              id="edit-user-theme"
              value={editTheme}
              onChange={(e) =>
                setEditTheme(e.target.value as "LIGHT" | "DARK" | "SYSTEM")
              }
              className="h-9 w-full rounded-[10px] border border-control-border bg-card px-2.5 text-xs font-semibold text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-ring/25"
            >
              <option value="LIGHT">{t.themes.LIGHT}</option>
              <option value="DARK">{t.themes.DARK}</option>
              <option value="SYSTEM">{t.themes.SYSTEM}</option>
            </select>
          </div>
        </div>
      </RecordEditDialog>
    </article>
  )
}
