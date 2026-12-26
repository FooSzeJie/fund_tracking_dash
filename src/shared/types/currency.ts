export const REPORTING_CURRENCIES = ["MYR", "SGD", "USD"] as const

export type ReportingCurrency = (typeof REPORTING_CURRENCIES)[number]
