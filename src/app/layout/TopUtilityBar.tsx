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
import { AVAILABLE_MONTHS } from "@/features/analytics/api/mock-telemetry"
import { useI18n } from "@/i18n/I18nContext"
import type {
  CurrencyDefinition,
  ReportingCurrency,
} from "@/shared/types/currency"
import { formatYearMonth } from "@/shared/utils/formatters"

interface TopUtilityBarProps {
  month: string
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

  const monthIdx = AVAILABLE_MONTHS.indexOf(
    month as (typeof AVAILABLE_MONTHS)[number]
  )
  const canGoPrev = monthIdx > 0
  const canGoNext = monthIdx >= 0 && monthIdx < AVAILABLE_MONTHS.length - 1

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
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
            className="hidden h-9 w-72 items-center justify-between rounded-xl bg-muted/85 px-3 text-xs text-muted-foreground transition-colors hover:bg-muted md:inline-flex lg:w-80"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="size-3.5 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{t.common.searchPlaceholder}</span>
            </span>
            <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 text-[10.5px] font-semibold text-muted-foreground">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Utility Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Month Pill Stepper */}
          <div className="inline-flex h-9 items-center rounded-[10px] border border-border bg-card">
            <button
              type="button"
              disabled={!canGoPrev}
              aria-label={t.controls.prevMonth}
              onClick={() =>
                canGoPrev && onMonthChange(AVAILABLE_MONTHS[monthIdx - 1])
              }
              className="inline-flex h-full items-center px-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30 sm:px-2"
            >
              <ChevronLeft className="size-3.5" strokeWidth={2} />
            </button>
            <span className="min-w-[64px] px-1 text-center text-xs font-semibold text-foreground tabular-nums sm:min-w-[74px]">
              {formatYearMonth(month, locale)}
            </span>
            <button
              type="button"
              disabled={!canGoNext}
              aria-label={t.controls.nextMonth}
              onClick={() =>
                canGoNext && onMonthChange(AVAILABLE_MONTHS[monthIdx + 1])
              }
              className="inline-flex h-full items-center px-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30 sm:px-2"
            >
              <ChevronRight className="size-3.5" strokeWidth={2} />
            </button>
          </div>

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
            className="hidden h-9 items-center rounded-[10px] border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-40 sm:inline-flex"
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
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-primary px-2.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 sm:px-3.5"
          >
            <Download className="size-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">{t.controls.exportCsv}</span>
          </button>

          <div
            aria-hidden="true"
            className="mx-0.5 hidden h-5 w-px bg-border sm:block"
          />

          {/* Theme Toggle (displays current mode: Sun in Light, Moon in Dark) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "light"
                ? t.controls.switchToDark
                : t.controls.switchToLight
            }
            title={
              theme === "light"
                ? t.controls.switchToDark
                : t.controls.switchToLight
            }
            className="inline-flex size-9 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {theme === "light" ? (
              <Sun className="size-4" strokeWidth={1.75} />
            ) : (
              <Moon className="size-4" strokeWidth={1.75} />
            )}
          </button>

          {/* Language Toggle (displays current language: EN in English, 中文 in Chinese) */}
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={
              locale === "en" ? t.controls.switchToZh : t.controls.switchToEn
            }
            title={
              locale === "en" ? t.controls.switchToZh : t.controls.switchToEn
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Languages
              className="hidden size-3.5 text-muted-foreground sm:inline"
              strokeWidth={1.75}
            />
            <span>{locale === "en" ? "EN" : "中文"}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
