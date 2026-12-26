import type { PlatformAnalyticsSnapshot } from "@/features/analytics/types/analytics.types"
import type { ReportingCurrency } from "@/shared/types/currency"
import { triggerFileDownload } from "@/shared/utils/download"

/**
 * Exports anonymized cohort category metrics as CSV.
 * Contains strictly aggregated counts and totals—never individual user records.
 */
export function exportAnalyticsCsv(
  snapshot: PlatformAnalyticsSnapshot,
  currency: ReportingCurrency
) {
  const headers = [
    "month",
    "reporting_currency",
    "category_id",
    "origin",
    "entries",
    "volume_myr",
    "share_pct",
    "mom_delta_pct",
  ]
  const rows = snapshot.categories.map((c) =>
    [
      snapshot.month,
      currency,
      c.id,
      c.origin,
      c.entries,
      c.volumeMyr,
      c.sharePct,
      c.momDeltaPct,
    ].join(",")
  )
  const csv = [headers.join(","), ...rows].join("\n")
  triggerFileDownload(
    `finance-admin-summary-${snapshot.month}.csv`,
    csv,
    "text/csv;charset=utf-8;"
  )
}

/**
 * Exports an anonymized cohort snapshot as structured JSON with explicit privacy metadata.
 */
export function exportAnalyticsJson(
  snapshot: PlatformAnalyticsSnapshot,
  currency: ReportingCurrency
) {
  const payload = {
    exportedAt: new Date().toISOString(),
    privacyLevel: "ANONYMIZED_COHORT_AGGREGATES_ONLY",
    reportingCurrency: currency,
    month: snapshot.month,
    kpis: snapshot.kpis,
    categories: snapshot.categories,
    fxCorridors: snapshot.fxCorridors,
    paymentTags: snapshot.paymentTags,
  }
  triggerFileDownload(
    `finance-admin-summary-${snapshot.month}.json`,
    JSON.stringify(payload, null, 2),
    "application/json;charset=utf-8;"
  )
}
