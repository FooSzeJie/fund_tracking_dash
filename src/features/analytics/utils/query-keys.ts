import type { ReportingCurrency } from "@/shared/types/currency"

export type AnalyticsScope = "ALL_SEPARATED" | "DAILY" | "GROUP"

export const analyticsQueryKeys = {
  all: ["superadmin-analytics"] as const,
  monthSnapshot: (
    month: string,
    scope: AnalyticsScope,
    currency: ReportingCurrency,
    simMode: "normal" | "error"
  ) =>
    [...analyticsQueryKeys.all, "snapshot", month, scope, currency, simMode] as const,
}
