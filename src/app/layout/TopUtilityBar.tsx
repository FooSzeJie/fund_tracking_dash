import {
  ChevronLeft,
  ChevronRight,
  Download,
  Languages,
  Menu,
  Moon,
  Search,
  Sun,
} from "lucide-react"
import { CurrencyMenu } from "@/app/layout/CurrencyMenu"
import { useTheme } from "@/app/providers/ThemeContext"
import { useI18n } from "@/i18n/I18nContext"
import type {
  CurrencyDefinition,
  ReportingCurrency,
} from "@/shared/types/currency"
import { formatYearMonth } from "@/shared/utils/formatters"

function shiftYearMonth(yearMonth: string, deltaMonths: number): string {
  const [y, m] = yearMonth.split("-").map(Number)
  if (!y || !m) return yearMonth
  const d = new Date(Date.UTC(y, m - 1 + deltaMonths, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
}

function getCurrentYearMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
}

interface TopUtilityBarProps {
  month: string
  availableMonths?: string[]
  onMonthChange: (nextMonth: string) => void
  currency: ReportingCurrency
  currencies: CurrencyDefinition[]
  onCurrencyChange: (currency: ReportingCurrency) => void
  onOpenAddCurrency: () => void
  onRemoveCurrency: (code: string) => void
  canExport: boolean
  onExportCsv: () => void
  onExportJson: () => void
  onOpenMobileNav: () => void
  onOpenCommand: () => void
}

export function TopUtilityBar({
  month,
  availableMonths,
  onMonthChange,
  currency,
  currencies,
  onCurrencyChange,
  onOpenAddCurrency,
  onRemoveCurrency,
  canExport,
  onExportCsv,
  onExportJson,
  onOpenMobileNav,
  onOpenCommand,
}: TopUtilityBarProps) {
  const { locale, toggleLocale, t } = useI18n()
  const { theme, toggleTheme } = useTheme()

  const latestAllowed =
    availableMonths && availableMonths.length > 0
      ? availableMonths[availableMonths.length - 1]
      : getCurrentYearMonth()
  const prevMonth = shiftYearMonth(month, -1)
  const nextMonth = shiftYearMonth(month, 1)
  const canGoNext = nextMonth <= latestAllowed

  const monthStepper = (
    <div className="inline-flex h-9 shrink-0 items-center rounded-[10px] border border-border bg-card">
      <button
        type="button"
        aria-label={t.controls.prevMonth}
        onClick={() => onMonthChange(prevMonth)}
        className="inline-flex h-full items-center px-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30 sm:px-2"
      >
        <ChevronLeft className="size-3.5" strokeWidth={2} />
      </button>
      <span className="min-w-[64px] whitespace-nowrap px-1 text-center text-xs font-semibold text-foreground tabular-nums sm:min-w-[74px]">
        {formatYearMonth(month, locale)}
      </span>
      <button
        type="button"
        disabled={!canGoNext}
        aria-label={t.controls.nextMonth}
        onClick={() => canGoNext && onMonthChange(nextMonth)}
        className="inline-flex h-full items-center px-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30 sm:px-2"
      >
        <ChevronRight className="size-3.5" strokeWidth={2} />
      </button>
    </div>
  )

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "light" ? t.controls.switchToDark : t.controls.switchToLight
      }
      title={
        theme === "light" ? t.controls.switchToDark : t.controls.switchToLight
      }
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {theme === "light" ? (
        <Sun className="size-4" strokeWidth={1.75} />
      ) : (
        <Moon className="size-4" strokeWidth={1.75} />
      )}
    </button>
  )

  const localeButton = (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={
        locale === "en" ? t.controls.switchToZh : t.controls.switchToEn
      }
      title={locale === "en" ? t.controls.switchToZh : t.controls.switchToEn}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Languages
        className="hidden size-3.5 text-muted-foreground sm:inline"
        strokeWidth={1.75}
      />
      <span>{locale === "en" ? "EN" : "中文"}</span>
    </button>
  )

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      {/* Mobile 2-Row Header (< 640px): zero overlap even down to 280px */}
      <div className="sm:hidden">
        <div className="flex h-13 items-center justify-between gap-2 px-3">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenMobileNav}
              aria-label={t.controls.openNav}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted"
            >
              <Menu className="size-4" strokeWidth={1.75} />
            </button>

            <div className="flex min-w-0 items-center gap-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-[11px] font-extrabold text-white">
                PF
              </span>
              <span className="truncate text-[13.5px] font-bold tracking-tight text-foreground">
                {t.brandName}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {themeButton}
            {localeButton}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/70 px-3 py-2">
          {monthStepper}
          <CurrencyMenu
            currency={currency}
            currencies={currencies}
            onSelect={onCurrencyChange}
            onOpenAdd={onOpenAddCurrency}
            onRemove={onRemoveCurrency}
          />
        </div>
      </div>

      {/* Tablet & Desktop Single-Row Header (>= 640px) */}
      <div className="mx-auto hidden h-[64px] max-w-[1440px] items-center justify-between gap-3 px-5 sm:flex sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label={t.controls.openNav}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted lg:hidden"
          >
            <Menu className="size-4" strokeWidth={1.75} />
          </button>

          {/* Quick Search Trigger */}
          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden h-9 w-full max-w-80 min-w-0 items-center justify-between gap-2 rounded-xl bg-muted/85 px-3 text-xs text-muted-foreground transition-colors hover:bg-muted md:inline-flex"
          >
            <span className="flex min-w-0 items-center gap-2 truncate">
              <Search className="size-3.5 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{t.common.searchPlaceholder}</span>
            </span>
            <kbd className="shrink-0 rounded-md border border-border bg-card px-1.5 py-0.5 text-[10.5px] font-semibold text-muted-foreground">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Utility Controls */}
        <div className="flex shrink-0 items-center gap-2">
          {monthStepper}

          {/* Dynamic Reporting Currency Picker (+ Add Currency) */}
          <CurrencyMenu
            currency={currency}
            currencies={currencies}
            onSelect={onCurrencyChange}
            onOpenAdd={onOpenAddCurrency}
            onRemove={onRemoveCurrency}
          />

          {/* Secondary JSON Export */}
          <button
            type="button"
            onClick={onExportJson}
            disabled={!canExport}
            className="inline-flex h-9 items-center rounded-[10px] border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-40"
          >
            {t.controls.exportJson}
          </button>

          {/* Primary CSV Export */}
          <button
            type="button"
            onClick={onExportCsv}
            disabled={!canExport}
            aria-label={t.controls.exportCsv}
            title={t.controls.exportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <Download className="size-3.5" strokeWidth={2} />
            <span>{t.controls.exportCsv}</span>
          </button>

          <div aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

          {themeButton}
          {localeButton}
        </div>
      </div>
    </header>
  )
}
