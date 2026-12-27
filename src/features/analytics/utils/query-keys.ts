import type { ReportingCurrency } from "@/shared/types/currency"

export type AnalyticsScope = "ALL_SEPARATED" | "DAILY" | "GROUP"

export const analyticsQueryKeys = {
  all: ["superadmin-analytics"] as const,
  monthSnapshot: (
    month: string,
    scope: AnalyticsScope,
    currency: ReportingCurrency
  ) => [...analyticsQueryKeys.all, "snapshot", month, scope, currency] as const,
  exchangeRates: () => [...analyticsQueryKeys.all, "exchange-rates"] as const,
  exchangeSyncConfig: () =>
    [...analyticsQueryKeys.all, "exchange-sync-config"] as const,
}
