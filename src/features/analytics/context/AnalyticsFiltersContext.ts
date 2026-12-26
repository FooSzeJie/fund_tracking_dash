import { createContext, useContext } from "react"
import type { AnalyticsScope } from "@/features/analytics/utils/query-keys"
import type { ReportingCurrency } from "@/shared/types/currency"

export interface AnalyticsFiltersContextValue {
  month: string
  setMonth: (month: string) => void
  scope: AnalyticsScope
  setScope: (scope: AnalyticsScope) => void
  currency: ReportingCurrency
  setCurrency: (currency: ReportingCurrency) => void
}

export const AnalyticsFiltersContext =
  createContext<AnalyticsFiltersContextValue | null>(null)

export function useAnalyticsFilters(): AnalyticsFiltersContextValue {
  const ctx = useContext(AnalyticsFiltersContext)
  if (!ctx) {
    throw new Error(
      "useAnalyticsFilters must be used inside AnalyticsFiltersProvider"
    )
  }
  return ctx
}
