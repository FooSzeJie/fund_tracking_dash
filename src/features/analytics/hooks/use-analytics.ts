import { useQuery } from "@tanstack/react-query"
import { fetchPlatformAnalytics } from "@/features/analytics/api/analytics.api"
import {
  analyticsQueryKeys,
  type AnalyticsScope,
} from "@/features/analytics/utils/query-keys"
import type { ReportingCurrency } from "@/shared/types/currency"

interface UsePlatformAnalyticsOptions {
  month: string
  scope: AnalyticsScope
  currency: ReportingCurrency
  simulateError: boolean
  simulateDelayMs: number
}

export function usePlatformAnalytics(options: UsePlatformAnalyticsOptions) {
  return useQuery({
    queryKey: analyticsQueryKeys.monthSnapshot(
      options.month,
      options.scope,
      options.currency,
      options.simulateError ? "error" : "normal"
    ),
    queryFn: () =>
      fetchPlatformAnalytics({
        month: options.month,
        scope: options.scope,
        currency: options.currency,
        simulateError: options.simulateError,
        simulateDelayMs: options.simulateDelayMs,
      }),
    retry: false,
    staleTime: 60_000,
  })
}
