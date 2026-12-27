import type { Locale } from "@/i18n/types"
import {
  DEFAULT_CURRENCIES,
  type CurrencyDefinition,
  type ReportingCurrency,
} from "@/shared/types/currency"

export type { CurrencyDefinition, ReportingCurrency }

const currencyRegistry = new Map<string, CurrencyDefinition>(
  DEFAULT_CURRENCIES.map((c) => [c.code, c])
)

/**
 * Syncs runtime currency definitions (built-in + superadmin-added currencies)
 * into the formatter lookup table so all charts, KPIs, and tables convert consistently.
 */
export function syncCurrencyRegistry(currencies: CurrencyDefinition[]) {
  currencyRegistry.clear()
  for (const def of DEFAULT_CURRENCIES) {
    currencyRegistry.set(def.code, def)
  }
  for (const def of currencies) {
    currencyRegistry.set(def.code.toUpperCase(), def)
  }
}

export function getCurrencyDefinition(code: string): CurrencyDefinition {
  const normalized = code.toUpperCase()
  return (
    currencyRegistry.get(normalized) ?? {
      code: normalized,
      name: normalized,
      symbol: `${normalized} `,
      rateToMyr: 1,
    }
  )
}

export function convertFromMyr(
  amountMyr: number,
  currency: ReportingCurrency
): number {
  const def = getCurrencyDefinition(currency)
  const safeRate = def.rateToMyr > 0 ? def.rateToMyr : 1
  return amountMyr / safeRate
}

export function formatMoney(
  amountMyr: number,
  currency: ReportingCurrency,
  options?: { compact?: boolean; decimals?: number }
): string {
  const def = getCurrencyDefinition(currency)
  const converted = convertFromMyr(amountMyr, def.code)
  const prefix = def.symbol

  if (options?.compact) {
    const abs = Math.abs(converted)
    const sign = converted < 0 ? "-" : ""
    if (abs >= 1_000_000_000) {
      return `${sign}${prefix}${(abs / 1_000_000_000).toFixed(2)}B`
    }
    if (abs >= 1_000_000) {
      return `${sign}${prefix}${(abs / 1_000_000).toFixed(2)}M`
    }
    if (abs >= 1_000) {
      return `${sign}${prefix}${(abs / 1_000).toFixed(1)}K`
    }
    return `${sign}${prefix}${abs.toFixed(0)}`
  }

  const decimals = options?.decimals ?? 0
  return `${prefix}${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(converted)}`
}

export function formatInteger(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(
    value
  )
}

export function formatCompactInt(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`
  return String(value)
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`
}

export function formatSignedDelta(
  value: number,
  unit: "%" | "pp" = "%"
): string {
  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toFixed(1)}${unit === "pp" ? " pp" : "%"}`
}

export function formatYearMonth(yearMonth: string, locale: Locale): string {
  const [y, m] = yearMonth.split("-").map(Number)
  if (!y || !m) return yearMonth
  const date = new Date(Date.UTC(y, m - 1, 1))
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date)
}

export function formatShortMonth(yearMonth: string, locale: Locale): string {
  const [y, m] = yearMonth.split("-").map(Number)
  if (!y || !m) return yearMonth
  const date = new Date(Date.UTC(y, m - 1, 1))
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(date)
}
