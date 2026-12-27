import { useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  Clock,
  Globe,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import {
  deleteAdminExchangeRate,
  fetchAdminLiveRateQuote,
  triggerAdminExchangeSync,
  updateAdminExchangeSyncConfig,
  upsertAdminExchangeRate,
  type AdminExchangeRateDto,
  type ExchangeSyncScheduleMode,
} from "@/features/analytics/api/analytics.api"
import {
  useAdminExchangeRates,
  useAdminExchangeSyncConfig,
} from "@/features/analytics/hooks/use-analytics"
import { analyticsQueryKeys } from "@/features/analytics/utils/query-keys"
import { useI18n } from "@/i18n/I18nContext"
import {
  DeleteConfirmDialog,
  RecordEditDialog,
} from "@/shared/components/ui/crud-dialogs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table"

const COMMON_TIMEZONES = [
  "Asia/Kuala_Lumpur",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Asia/Bangkok",
  "UTC",
]

function formatTimestamp(iso: string | null | undefined, locale: string): string {
  if (!iso) return ""
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-MY", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function ExchangeRatesManagerCard() {
  const { t, locale } = useI18n()
  const queryClient = useQueryClient()

  const ratesQuery = useAdminExchangeRates(true)
  const syncConfigQuery = useAdminExchangeSyncConfig(true)

  // Local schedule draft overrides (falls back cleanly to server syncConfigQuery.data)
  const [scheduleDraft, setScheduleDraft] = useState<{
    enabled?: boolean
    scheduleMode?: ExchangeSyncScheduleMode
    dailyTime?: string
    intervalHours?: string
    timezone?: string
  }>({})

  const syncCfg = syncConfigQuery.data
  const autoEnabled = scheduleDraft.enabled ?? syncCfg?.enabled ?? true
  const scheduleMode: ExchangeSyncScheduleMode =
    scheduleDraft.scheduleMode ?? syncCfg?.scheduleMode ?? "DAILY_TIME"
  const dailyTime = scheduleDraft.dailyTime ?? syncCfg?.dailyTime ?? "08:00"
  const intervalHours =
    scheduleDraft.intervalHours ?? String(syncCfg?.intervalHours ?? 6)
  const timezone =
    scheduleDraft.timezone ?? syncCfg?.timezone ?? "Asia/Kuala_Lumpur"

  // Add / Edit currency dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingPair, setEditingPair] = useState<AdminExchangeRateDto | null>(
    null
  )
  const [formFrom, setFormFrom] = useState("")
  const [formTo, setFormTo] = useState("MYR")
  const [formRate, setFormRate] = useState("")
  const [fetchingQuote, setFetchingQuote] = useState(false)

  // Delete dialog state
  const [deletingRate, setDeletingRate] = useState<AdminExchangeRateDto | null>(
    null
  )

  const invalidateExchangeQueries = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: analyticsQueryKeys.exchangeRates(),
      }),
      queryClient.invalidateQueries({
        queryKey: analyticsQueryKeys.exchangeSyncConfig(),
      }),
    ])
  }

  const saveScheduleMutation = useMutation({
    mutationFn: updateAdminExchangeSyncConfig,
    onSuccess: async (saved) => {
      queryClient.setQueryData(analyticsQueryKeys.exchangeSyncConfig(), saved)
      setScheduleDraft({})
      toast.success(t.fxManager.scheduleSaved)
    },
    onError: () => {
      toast.error(t.fxManager.loadError)
    },
  })

  const syncNowMutation = useMutation({
    mutationFn: triggerAdminExchangeSync,
    onSuccess: async (res) => {
      queryClient.setQueryData(analyticsQueryKeys.exchangeRates(), res.rates)
      queryClient.setQueryData(
        analyticsQueryKeys.exchangeSyncConfig(),
        res.config
      )
      toast.success(`${t.fxManager.syncSuccess} (${res.updatedCount})`)
    },
    onError: async () => {
      await queryClient.invalidateQueries({
        queryKey: analyticsQueryKeys.exchangeSyncConfig(),
      })
      toast.error(t.fxManager.syncFailed)
    },
  })

  const upsertRateMutation = useMutation({
    mutationFn: upsertAdminExchangeRate,
    onSuccess: async (saved) => {
      await invalidateExchangeQueries()
      toast.success(
        `${t.fxManager.rateSaved}: ${saved.fromCurrency} → ${saved.toCurrency}`
      )
      setDialogOpen(false)
      setEditingPair(null)
    },
    onError: () => {
      toast.error(t.fxManager.validationRate)
    },
  })

  const deleteRateMutation = useMutation({
    mutationFn: (pair: AdminExchangeRateDto) =>
      deleteAdminExchangeRate(pair.fromCurrency, pair.toCurrency),
    onSuccess: async (_data, pair) => {
      await invalidateExchangeQueries()
      toast.success(
        `${t.fxManager.rateDeleted}: ${pair.fromCurrency} → ${pair.toCurrency}`
      )
      setDeletingRate(null)
    },
    onError: () => {
      toast.error(t.fxManager.loadError)
    },
  })

  const openAddDialog = () => {
    setEditingPair(null)
    setFormFrom("")
    setFormTo("MYR")
    setFormRate("")
    setDialogOpen(true)
  }

  const openEditDialog = (item: AdminExchangeRateDto) => {
    setEditingPair(item)
    setFormFrom(item.fromCurrency)
    setFormTo(item.toCurrency)
    setFormRate(String(item.rate))
    setDialogOpen(true)
  }

  const handleFetchLiveQuote = async () => {
    const from = formFrom.trim().toUpperCase()
    const to = (formTo.trim() || "MYR").toUpperCase()
    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
      toast.error(t.fxManager.validationCode)
      return
    }
    if (from === to) {
      toast.error(t.fxManager.validationDiff)
      return
    }
    setFetchingQuote(true)
    try {
      const quote = await fetchAdminLiveRateQuote(from, to)
      setFormRate(String(quote.rate))
      toast.success(`${t.fxManager.quoteLoaded}: 1 ${from} = ${quote.rate} ${to}`)
    } catch {
      toast.error(t.fxManager.quoteFailed)
    } finally {
      setFetchingQuote(false)
    }
  }

  const handleSubmitCurrency = (e: FormEvent) => {
    e.preventDefault()
    const from = formFrom.trim().toUpperCase()
    const to = (formTo.trim() || "MYR").toUpperCase()
    const rateNum = Number(formRate)

    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
      toast.error(t.fxManager.validationCode)
      return
    }
    if (from === to) {
      toast.error(t.fxManager.validationDiff)
      return
    }
    if (!Number.isFinite(rateNum) || rateNum <= 0) {
      toast.error(t.fxManager.validationRate)
      return
    }

    upsertRateMutation.mutate({
      fromCurrency: from,
      toCurrency: to,
      rate: rateNum,
    })
  }

  const handleSaveSchedule = (e: FormEvent) => {
    e.preventDefault()
    const parsedHours = Math.min(
      168,
      Math.max(1, Math.round(Number(intervalHours) || 6))
    )
    saveScheduleMutation.mutate({
      enabled: autoEnabled,
      scheduleMode,
      dailyTime: /^\d{2}:\d{2}$/.test(dailyTime) ? dailyTime : "08:00",
      intervalHours: parsedHours,
      timezone,
    })
  }

  const rates = ratesQuery.data ?? []

  const scheduleDirty =
    syncCfg != null &&
    (autoEnabled !== syncCfg.enabled ||
      scheduleMode !== syncCfg.scheduleMode ||
      dailyTime !== syncCfg.dailyTime ||
      Number(intervalHours) !== syncCfg.intervalHours ||
      timezone !== syncCfg.timezone)

  return (
    <article className="studio-card overflow-hidden">
      {/* Header + Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-soft text-brand">
            <Globe className="size-[18px]" strokeWidth={1.85} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-foreground">
              {t.fxManager.title}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t.fxManager.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncNowMutation.isPending}
            onClick={() => syncNowMutation.mutate()}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw
              className={`size-3.5 ${syncNowMutation.isPending ? "animate-spin" : ""}`}
              strokeWidth={2}
            />
            <span>
              {syncNowMutation.isPending
                ? t.fxManager.syncing
                : t.fxManager.syncNow}
            </span>
          </button>

          <button
            type="button"
            onClick={openAddDialog}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="size-3.5" strokeWidth={2.2} />
            <span>{t.fxManager.addCurrency}</span>
          </button>
        </div>
      </div>

      {/* Configurable Auto-Sync Schedule Strip */}
      <form
        onSubmit={handleSaveSchedule}
        className="border-b border-border bg-muted/40 px-5 py-3.5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3">
            {/* Enable/Pause Auto-Sync */}
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-border bg-card px-3 text-xs font-semibold text-foreground">
              <input
                type="checkbox"
                checked={autoEnabled}
                onChange={(e) =>
                  setScheduleDraft((d) => ({ ...d, enabled: e.target.checked }))
                }
                className="size-3.5 accent-primary"
              />
              <Clock className="size-3.5 text-muted-foreground" strokeWidth={1.85} />
              <span>{t.fxManager.autoSyncLabel}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                  autoEnabled
                    ? "bg-savings-soft text-savings-ink"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {autoEnabled ? t.fxManager.statusActive : t.fxManager.statusPaused}
              </span>
            </label>

            {/* Schedule Mode Switch */}
            <div className="inline-flex h-9 items-center rounded-[10px] border border-border bg-card p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() =>
                  setScheduleDraft((d) => ({ ...d, scheduleMode: "DAILY_TIME" }))
                }
                className={`h-full rounded-[8px] px-2.5 transition-colors ${
                  scheduleMode === "DAILY_TIME"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.fxManager.modeDaily}
              </button>
              <button
                type="button"
                onClick={() =>
                  setScheduleDraft((d) => ({
                    ...d,
                    scheduleMode: "INTERVAL_HOURS",
                  }))
                }
                className={`h-full rounded-[8px] px-2.5 transition-colors ${
                  scheduleMode === "INTERVAL_HOURS"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.fxManager.modeInterval}
              </button>
            </div>

            {/* Time Input OR Interval Hours Input */}
            {scheduleMode === "DAILY_TIME" ? (
              <>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="fx-daily-time"
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    {t.fxManager.fetchTimeLabel}
                  </label>
                  <input
                    id="fx-daily-time"
                    type="time"
                    value={dailyTime}
                    disabled={!autoEnabled}
                    onChange={(e) =>
                      setScheduleDraft((d) => ({ ...d, dailyTime: e.target.value }))
                    }
                    className="h-9 rounded-[10px] border border-control-border bg-card px-2.5 text-xs font-semibold text-foreground tabular-nums outline-none focus:border-brand focus:ring-2 focus:ring-ring/25 disabled:opacity-50"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="fx-timezone"
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    {t.fxManager.timezoneLabel}
                  </label>
                  <select
                    id="fx-timezone"
                    value={timezone}
                    disabled={!autoEnabled}
                    onChange={(e) =>
                      setScheduleDraft((d) => ({ ...d, timezone: e.target.value }))
                    }
                    className="h-9 rounded-[10px] border border-control-border bg-card px-2.5 text-xs font-semibold text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-ring/25 disabled:opacity-50"
                  >
                    {COMMON_TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="fx-interval-hours"
                  className="text-[11px] font-medium text-muted-foreground"
                >
                  {t.fxManager.intervalHoursLabel}
                </label>
                <input
                  id="fx-interval-hours"
                  type="number"
                  min={1}
                  max={168}
                  value={intervalHours}
                  disabled={!autoEnabled}
                  onChange={(e) =>
                    setScheduleDraft((d) => ({
                      ...d,
                      intervalHours: e.target.value,
                    }))
                  }
                  className="h-9 w-24 rounded-[10px] border border-control-border bg-card px-2.5 text-xs font-semibold text-foreground tabular-nums outline-none focus:border-brand focus:ring-2 focus:ring-ring/25 disabled:opacity-50"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={saveScheduleMutation.isPending || !scheduleDirty}
              className="inline-flex h-9 items-center rounded-[10px] bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {saveScheduleMutation.isPending
                ? t.fxManager.saving
                : t.fxManager.saveSchedule}
            </button>
          </div>

          {/* Last Sync Status */}
          <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground tabular-nums">
            <span>{t.fxManager.lastSyncedLabel}:</span>
            <span className="font-semibold text-foreground">
              {syncCfg?.lastSyncedAt
                ? formatTimestamp(syncCfg.lastSyncedAt, locale)
                : t.fxManager.neverSynced}
            </span>
            {syncCfg?.lastSyncStatus && syncCfg.lastSyncStatus !== "NEVER" && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                  syncCfg.lastSyncStatus === "SUCCESS"
                    ? "bg-savings-soft text-savings-ink"
                    : "bg-expense-soft text-expense"
                }`}
              >
                {syncCfg.lastSyncStatus}
              </span>
            )}
          </div>
        </div>
      </form>

      {/* Rates Listing */}
      {ratesQuery.isError ? (
        <div className="px-5 py-8 text-center text-xs text-muted-foreground">
          {t.fxManager.loadError}
        </div>
      ) : rates.length === 0 ? (
        <div className="px-5 py-8 text-center">
          <div className="text-sm font-semibold text-foreground">
            {t.fxManager.emptyTitle}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {t.fxManager.emptyBody}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards (< 768px) */}
          <div className="divide-y divide-border md:hidden">
            {rates.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-brand tabular-nums">
                    {item.fromCurrency} → {item.toCurrency}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-foreground tabular-nums">
                    1 {item.fromCurrency} = {item.rate} {item.toCurrency}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                    {formatTimestamp(item.updatedAt, locale)}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`${t.actions.edit} ${item.fromCurrency}`}
                    onClick={() => openEditDialog(item)}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Pencil className="size-3.5" strokeWidth={1.85} />
                  </button>
                  <button
                    type="button"
                    aria-label={`${t.actions.delete} ${item.fromCurrency}`}
                    onClick={() => setDeletingRate(item)}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-expense-soft hover:text-expense"
                  >
                    <Trash2 className="size-3.5" strokeWidth={1.85} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= 768px) */}
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.fxManager.colPair}</TableHead>
                  <TableHead>{t.fxManager.colRate}</TableHead>
                  <TableHead>{t.fxManager.colUpdated}</TableHead>
                  <TableHead className="text-right">
                    {t.actions.colActions}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rates.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-bold text-brand tabular-nums">
                      {item.fromCurrency} → {item.toCurrency}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground tabular-nums">
                      1 {item.fromCurrency} = {item.rate} {item.toCurrency}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                      {formatTimestamp(item.updatedAt, locale)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditDialog(item)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <Pencil className="size-3.5" strokeWidth={1.85} />
                          <span>{t.actions.edit}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingRate(item)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-expense-soft hover:text-expense"
                        >
                          <Trash2 className="size-3.5" strokeWidth={1.85} />
                          <span>{t.actions.delete}</span>
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {/* Add / Edit Currency Rate Dialog */}
      <RecordEditDialog
        open={dialogOpen}
        title={
          editingPair
            ? t.fxManager.editDialogTitle
            : t.fxManager.addDialogTitle
        }
        subtitle={
          editingPair
            ? `${editingPair.fromCurrency} → ${editingPair.toCurrency}`
            : t.fxManager.addDialogSub
        }
        onClose={() => {
          setDialogOpen(false)
          setEditingPair(null)
        }}
        onSubmit={handleSubmitCurrency}
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label
              htmlFor="fx-form-from"
              className="block text-xs font-semibold text-foreground"
            >
              {t.fxManager.fromCurrencyLabel}
            </label>
            <input
              id="fx-form-from"
              type="text"
              maxLength={3}
              required
              disabled={Boolean(editingPair)}
              placeholder="AUD"
              value={formFrom}
              onChange={(e) => setFormFrom(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs font-bold uppercase text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-ring/25 disabled:opacity-60"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="fx-form-to"
              className="block text-xs font-semibold text-foreground"
            >
              {t.fxManager.toCurrencyLabel}
            </label>
            <input
              id="fx-form-to"
              type="text"
              maxLength={3}
              required
              disabled={Boolean(editingPair)}
              placeholder="MYR"
              value={formTo}
              onChange={(e) => setFormTo(e.target.value.toUpperCase())}
              className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs font-bold uppercase text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-ring/25 disabled:opacity-60"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="fx-form-rate"
              className="block text-xs font-semibold text-foreground"
            >
              {t.fxManager.rateLabel}
            </label>
            <button
              type="button"
              disabled={fetchingQuote || formFrom.trim().length !== 3}
              onClick={handleFetchLiveQuote}
              className="inline-flex items-center gap-1 rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink transition-opacity hover:opacity-85 disabled:opacity-45"
            >
              <Sparkles className="size-3" strokeWidth={2} />
              <span>
                {fetchingQuote
                  ? t.fxManager.fetchingQuote
                  : t.fxManager.fetchLiveRate}
              </span>
            </button>
          </div>
          <input
            id="fx-form-rate"
            type="number"
            step="any"
            min="0.000001"
            required
            placeholder="2.8800"
            value={formRate}
            onChange={(e) => setFormRate(e.target.value)}
            className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs text-foreground tabular-nums outline-none focus:border-brand focus:ring-2 focus:ring-ring/25"
          />
        </div>
      </RecordEditDialog>

      {/* Delete Currency Rate Confirmation */}
      <DeleteConfirmDialog
        open={Boolean(deletingRate)}
        title={t.fxManager.deleteDialogTitle}
        itemLabel={
          deletingRate
            ? `${deletingRate.fromCurrency} → ${deletingRate.toCurrency}`
            : ""
        }
        description={t.fxManager.deleteDialogBody}
        onCancel={() => setDeletingRate(null)}
        onConfirm={() => {
          if (deletingRate) deleteRateMutation.mutate(deletingRate)
        }}
      />
    </article>
  )
}
