import type { Locale } from "@/i18n/types"
import type { ReportingCurrency } from "@/shared/types/currency"

export type { ReportingCurrency }

const MYR_TO_REPORTING: Record<ReportingCurrency, number> = {
  MYR: 1,
  SGD: 1 / 3.3,
  USD: 1 / 4.42,
}

const CURRENCY_PREFIX: Record<ReportingCurrency, string> = {
  MYR: "RM ",
  SGD: "SGD ",
  USD: "USD ",
}

export function convertFromMyr(
  amountMyr: number,
  currency: ReportingCurrency
): number {
  return amountMyr * MYR_TO_REPORTING[currency]
}

export function formatMoney(
  amountMyr: number,
  currency: ReportingCurrency,
  options?: { compact?: boolean; decimals?: number }
): string {
  const converted = convertFromMyr(amountMyr, currency)
  const prefix = CURRENCY_PREFIX[currency]

  if (options?.compact) {
    const abs = Math.abs(converted)
    const sign = converted < 0 ? "-" : ""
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
