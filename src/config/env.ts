export type AppEnv = "development" | "production"

function parseAppEnv(raw: string | undefined): AppEnv {
  if (raw === undefined || raw === "") {
    return import.meta.env.PROD ? "production" : "development"
  }
  if (raw === "development" || raw === "production") {
    return raw
  }
  throw new Error(
    `Invalid VITE_APP_ENV="${raw}". Expected "development" or "production".`
  )
}

function parseBooleanFlag(
  raw: string | undefined,
  key: string,
  fallback: boolean
): boolean {
  if (raw === undefined || raw === "") return fallback
  if (raw === "true") return true
  if (raw === "false") return false
  throw new Error(`Invalid ${key}="${raw}". Expected "true" or "false".`)
}

function parsePositiveInt(
  raw: string | undefined,
  key: string,
  fallback: number
): number {
  if (raw === undefined || raw === "") return fallback
  const parsed = Number(raw)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${key}="${raw}". Expected a positive integer.`)
  }
  return parsed
}

function parseNonEmptyString(raw: string | undefined, fallback: string): string {
  const trimmed = raw?.trim()
  return trimmed && trimmed.length > 0 ? trimmed : fallback
}

function parseOptionalString(raw: string | undefined): string {
  return raw?.trim() ?? ""
}

const appEnv = parseAppEnv(import.meta.env.VITE_APP_ENV)

/**
 * Validated, centralized environment configuration for the Superadmin Dashboard.
 * Reads Vite build/runtime flags once so feature APIs never access import.meta.env directly.
 */
export const env = {
  appEnv,
  isDev: appEnv === "development",
  isProd: appEnv === "production",
  appName: parseNonEmptyString(import.meta.env.VITE_APP_NAME, "Finance Admin"),
  apiBaseUrl: parseNonEmptyString(import.meta.env.VITE_API_BASE_URL, "/api/v1"),
  apiKey: parseOptionalString(import.meta.env.VITE_API_KEY_DASHBOARD),
  apiTimeoutMs: parsePositiveInt(
    import.meta.env.VITE_API_TIMEOUT_MS,
    "VITE_API_TIMEOUT_MS",
    12_000
  ),
  useLiveApi: parseBooleanFlag(
    import.meta.env.VITE_USE_LIVE_API,
    "VITE_USE_LIVE_API",
    false
  ),
} as const
