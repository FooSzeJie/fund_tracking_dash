import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios"
import { env } from "@/config/env"

const ACCESS_TOKEN_KEY = "pft_superadmin_access_token"
const REFRESH_TOKEN_KEY = "pft_superadmin_refresh_token"
const ADMIN_PROFILE_KEY = "pft_superadmin_profile"

export interface StoredAdminProfile {
  id: string
  email: string
  displayName: string
  role: string
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function getStoredAdminProfile(): StoredAdminProfile | null {
  if (typeof window === "undefined") return null
  const raw = window.localStorage.getItem(ADMIN_PROFILE_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as StoredAdminProfile
    if (parsed && typeof parsed.email === "string" && typeof parsed.displayName === "string") {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export function setAuthSession(
  accessToken: string,
  refreshToken: string,
  admin: StoredAdminProfile
) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  window.localStorage.setItem(ADMIN_PROFILE_KEY, JSON.stringify(admin))
}

export function clearAuthSession() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(ACCESS_TOKEN_KEY)
  window.localStorage.removeItem(REFRESH_TOKEN_KEY)
  window.localStorage.removeItem(ADMIN_PROFILE_KEY)
  window.localStorage.removeItem("pft_superadmin_token")
  window.sessionStorage.removeItem("pft_superadmin_session")
}

type SessionExpiredListener = () => void
const sessionExpiredListeners = new Set<SessionExpiredListener>()

export function subscribeSessionExpired(listener: SessionExpiredListener): () => void {
  sessionExpiredListeners.add(listener)
  return () => {
    sessionExpiredListeners.delete(listener)
  }
}

function emitSessionExpired() {
  for (const listener of sessionExpiredListeners) {
    listener()
  }
}

const sharedHeaders: Record<string, string> = {
  "Content-Type": "application/json",
  ...(env.apiKey ? { "X-API-Key": env.apiKey } : {}),
}

/**
 * Shared Axios HTTP client targeting the Spring Boot /api/v1 Superadmin backend.
 * Automatically sends X-API-Key (Dashboard key), attaches Bearer JWT, and performs
 * single-flight refresh token rotation on 401 responses.
 */
export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  headers: sharedHeaders,
})

/** Dedicated Axios instance for refresh calls so interceptor recursion cannot happen. */
const refreshHttpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  headers: sharedHeaders,
})

let refreshPromise: Promise<string | null> | null = null

async function performSingleFlightRefresh(): Promise<string | null> {
  if (refreshPromise) return refreshPromise

  const currentRefreshToken = getRefreshToken()
  if (!currentRefreshToken) {
    clearAuthSession()
    emitSessionExpired()
    return null
  }

  refreshPromise = (async () => {
    try {
      const response = await refreshHttpClient.post<{
        accessToken: string
        refreshToken: string
        admin: StoredAdminProfile
      }>("/admin/auth/refresh", { refreshToken: currentRefreshToken })
      const { accessToken, refreshToken, admin } = response.data
      setAuthSession(accessToken, refreshToken, admin)
      return accessToken
    } catch {
      clearAuthSession()
      emitSessionExpired()
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

function isPublicAuthPath(url?: string): boolean {
  if (!url) return false
  return url.includes("/admin/auth/login") || url.includes("/admin/auth/refresh")
}

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (!isPublicAuthPath(config.url)) {
    const token = getAccessToken()
    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`)
    }
  }
  return config
})

interface RetryableRequestConfig extends AxiosRequestConfig {
  _retried?: boolean
}

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined
    const status = error.response?.status

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retried &&
      !isPublicAuthPath(originalRequest.url)
    ) {
      originalRequest._retried = true
      const nextAccessToken = await performSingleFlightRefresh()
      if (nextAccessToken) {
        originalRequest.headers = {
          ...(originalRequest.headers ?? {}),
          Authorization: `Bearer ${nextAccessToken}`,
        }
        return httpClient.request(originalRequest)
      }
    }

    return Promise.reject(error)
  }
)

interface ProblemDetailPayload {
  detail?: string
  title?: string
  errors?: Record<string, string>
}

export function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ProblemDetailPayload>(error)) {
    const data = error.response?.data
    if (data?.errors && typeof data.errors === "object") {
      const firstFieldError = Object.values(data.errors).find(
        (msg) => typeof msg === "string" && msg.trim().length > 0
      )
      if (firstFieldError) return firstFieldError
    }
    if (typeof data?.detail === "string" && data.detail.trim().length > 0) {
      return data.detail.trim()
    }
    if (typeof data?.title === "string" && data.title.trim().length > 0) {
      return data.title.trim()
    }
    if (!error.response) {
      return fallback
    }
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message
  }
  return fallback
}
