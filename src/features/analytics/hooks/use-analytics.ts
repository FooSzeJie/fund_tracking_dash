import { useQuery } from "@tanstack/react-query"
import {
  fetchAdminExchangeRates,
  fetchAdminExchangeSyncConfig,
  fetchPlatformAnalytics,
} from "@/features/analytics/api/analytics.api"
import {
  analyticsQueryKeys,
  type AnalyticsScope,
} from "@/features/analytics/utils/query-keys"
import type { ReportingCurrency } from "@/shared/types/currency"

interface UsePlatformAnalyticsOptions {
  month: string
  scope: AnalyticsScope
  currency: ReportingCurrency
  enabled?: boolean
}

export function usePlatformAnalytics(options: UsePlatformAnalyticsOptions) {
  return useQuery({
    queryKey: analyticsQueryKeys.monthSnapshot(
      options.month,
      options.scope,
      options.currency
    ),
    queryFn: () =>
      fetchPlatformAnalytics({
        month: options.month,
        scope: options.scope,
        currency: options.currency,
      }),
    enabled: options.enabled ?? true,
    retry: false,
    staleTime: 30_000,
  })
}

export function useAdminExchangeRates(enabled: boolean) {
  return useQuery({
    queryKey: analyticsQueryKeys.exchangeRates(),
    queryFn: fetchAdminExchangeRates,
    enabled,
    retry: false,
    staleTime: 60_000,
  })
}

export function useAdminExchangeSyncConfig(enabled: boolean) {
  return useQuery({
    queryKey: analyticsQueryKeys.exchangeSyncConfig(),
    queryFn: fetchAdminExchangeSyncConfig,
    enabled,
    retry: false,
    staleTime: 30_000,
  })
}
