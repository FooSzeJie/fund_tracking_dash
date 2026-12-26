/**
 * Centralized environment configuration for the Superadmin Dashboard.
 * Reads Vite build/runtime flags in one place so feature APIs never access import.meta.env directly.
 */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api/v1",
  useLiveApi: import.meta.env.VITE_USE_LIVE_API === "true",
} as const
