import type {
  PlatformAnalyticsSnapshot,
  PlatformUserRecord,
  UserAccountStatus,
} from "@/features/analytics/types/analytics.types"
import type { AnalyticsScope } from "@/features/analytics/utils/query-keys"
import { httpClient } from "@/shared/api/http-client"
import type { ReportingCurrency } from "@/shared/types/currency"

export interface FetchAnalyticsParams {
  month: string
  scope: AnalyticsScope
  currency: ReportingCurrency
}

export interface AdminExchangeRateDto {
  id: string
  fromCurrency: string
  toCurrency: string
  rate: number
  updatedAt: string
}

export type ExchangeSyncScheduleMode = "DAILY_TIME" | "INTERVAL_HOURS"

export interface AdminExchangeSyncConfigDto {
  enabled: boolean
  scheduleMode: ExchangeSyncScheduleMode
  dailyTime: string
  intervalHours: number
  timezone: string
  sourceUrl: string
  lastSyncedAt: string | null
  lastSyncStatus: "NEVER" | "SUCCESS" | "FAILED" | string
  lastSyncMessage: string | null
  updatedAt: string
}

export interface AdminExchangeSyncResultDto {
  updatedCount: number
  skippedCount: number
  config: AdminExchangeSyncConfigDto
  rates: AdminExchangeRateDto[]
}

export interface AdminLiveRateQuoteDto {
  fromCurrency: string
  toCurrency: string
  rate: number
  fetchedAt: string
  sourceUrl: string
}

export interface AdminUpdateUserPayload {
  displayName?: string
  homeCurrency?: string
  language?: "en" | "zh"
  themeMode?: "LIGHT" | "DARK" | "SYSTEM"
  status?: UserAccountStatus
}

export async function fetchPlatformAnalytics(
  params: FetchAnalyticsParams
): Promise<PlatformAnalyticsSnapshot> {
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

export async function updateAdminUser(
  userId: string,
  payload: AdminUpdateUserPayload
): Promise<PlatformUserRecord> {
  const response = await httpClient.patch<PlatformUserRecord>(
    `/admin/users/${encodeURIComponent(userId)}`,
    payload
  )
  return response.data
}

export async function updateAdminCategory(
  categoryId: string,
  payload: { name: string; color?: string }
): Promise<void> {
  await httpClient.patch(
    `/admin/categories/${encodeURIComponent(categoryId)}`,
    payload
  )
}

export async function deleteAdminCategory(categoryId: string): Promise<void> {
  await httpClient.delete(`/admin/categories/${encodeURIComponent(categoryId)}`)
}

export async function updateAdminPaymentMethod(
  paymentMethodId: string,
  payload: { name: string }
): Promise<void> {
  await httpClient.patch(
    `/admin/payment-methods/${encodeURIComponent(paymentMethodId)}`,
    payload
  )
}

export async function deleteAdminPaymentMethod(
  paymentMethodId: string
): Promise<void> {
  await httpClient.delete(
    `/admin/payment-methods/${encodeURIComponent(paymentMethodId)}`
  )
}

export async function fetchAdminExchangeRates(): Promise<AdminExchangeRateDto[]> {
  const response = await httpClient.get<AdminExchangeRateDto[]>(
    "/admin/exchange-rates"
  )
  return response.data
}

export async function upsertAdminExchangeRate(payload: {
  fromCurrency: string
  toCurrency?: string
  rate: number
}): Promise<AdminExchangeRateDto> {
  const response = await httpClient.put<AdminExchangeRateDto>(
    "/admin/exchange-rates",
    {
      fromCurrency: payload.fromCurrency.trim().toUpperCase(),
      toCurrency: (payload.toCurrency ?? "MYR").trim().toUpperCase(),
      rate: payload.rate,
    }
  )
  return response.data
}

export async function deleteAdminExchangeRate(
  fromCurrency: string,
  toCurrency = "MYR"
): Promise<void> {
  await httpClient.delete(
    `/admin/exchange-rates/${encodeURIComponent(fromCurrency.toUpperCase())}/${encodeURIComponent(toCurrency.toUpperCase())}`
  )
}

export async function fetchAdminExchangeSyncConfig(): Promise<AdminExchangeSyncConfigDto> {
  const response = await httpClient.get<AdminExchangeSyncConfigDto>(
    "/admin/exchange-rates/sync-config"
  )
  return response.data
}

export async function updateAdminExchangeSyncConfig(payload: {
  enabled: boolean
  scheduleMode: ExchangeSyncScheduleMode
  dailyTime: string
  intervalHours: number
  timezone: string
}): Promise<AdminExchangeSyncConfigDto> {
  const response = await httpClient.put<AdminExchangeSyncConfigDto>(
    "/admin/exchange-rates/sync-config",
    payload
  )
  return response.data
}

export async function triggerAdminExchangeSync(): Promise<AdminExchangeSyncResultDto> {
  const response = await httpClient.post<AdminExchangeSyncResultDto>(
    "/admin/exchange-rates/sync"
  )
  return response.data
}

export async function fetchAdminLiveRateQuote(
  fromCurrency: string,
  toCurrency = "MYR"
): Promise<AdminLiveRateQuoteDto> {
  const response = await httpClient.get<AdminLiveRateQuoteDto>(
    "/admin/exchange-rates/live-quote",
    {
      params: {
        from: fromCurrency.trim().toUpperCase(),
        to: toCurrency.trim().toUpperCase(),
      },
    }
  )
  return response.data
}
