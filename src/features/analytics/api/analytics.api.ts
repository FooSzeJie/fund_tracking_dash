import { env } from "@/config/env"
import { getMockAnalyticsSnapshot } from "@/features/analytics/api/mock-telemetry"
import type { PlatformAnalyticsSnapshot } from "@/features/analytics/types/analytics.types"
import type { AnalyticsScope } from "@/features/analytics/utils/query-keys"
import { httpClient } from "@/shared/api/http-client"
import type { ReportingCurrency } from "@/shared/types/currency"

export interface FetchAnalyticsParams {
  month: string
  scope: AnalyticsScope
  currency: ReportingCurrency
  simulateError?: boolean
  simulateDelayMs?: number
}

export async function fetchPlatformAnalytics(
  params: FetchAnalyticsParams
): Promise<PlatformAnalyticsSnapshot> {
  if (params.simulateDelayMs && params.simulateDelayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, params.simulateDelayMs))
  }

  if (params.simulateError) {
    throw new Error("ADMIN_ANALYTICS_UNAVAILABLE")
  }

  if (env.useLiveApi) {
    const response = await httpClient.get<PlatformAnalyticsSnapshot>(
      "/admin/analytics/overview",
      {
        params: {
          month: params.month,
          scope: params.scope,
          reportingCurrency: params.currency,
        },
      }
    )
    return response.data
  }

  return getMockAnalyticsSnapshot(params.month)
}
