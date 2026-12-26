import { useMemo, useState, type ReactNode } from "react"
import {
  AnalyticsFiltersContext,
  type AnalyticsFiltersContextValue,
} from "@/features/analytics/context/AnalyticsFiltersContext"
import type { AnalyticsScope } from "@/features/analytics/utils/query-keys"
import type { ReportingCurrency } from "@/shared/types/currency"

export function AnalyticsFiltersProvider({
  children,
}: {
  children: ReactNode
}) {
  const [month, setMonth] = useState("2026-12")
  const [scope, setScope] = useState<AnalyticsScope>("ALL_SEPARATED")
  const [currency, setCurrency] = useState<ReportingCurrency>("MYR")

  const value = useMemo<AnalyticsFiltersContextValue>(
    () => ({
      month,
      setMonth,
      scope,
      setScope,
      currency,
      setCurrency,
    }),
    [month, scope, currency]
  )

  return (
    <AnalyticsFiltersContext.Provider value={value}>
      {children}
    </AnalyticsFiltersContext.Provider>
  )
}
