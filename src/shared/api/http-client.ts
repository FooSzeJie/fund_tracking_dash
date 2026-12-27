import axios from "axios"
import { env } from "@/config/env"

/**
 * Shared Axios HTTP client targeting the Spring Boot /api/v1 Superadmin backend.
 * Live calls activate when VITE_USE_LIVE_API=true; auth headers can be injected here via interceptors.
 */
export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  headers: {
    "Content-Type": "application/json",
    ...(env.apiKey ? { "X-API-Key": env.apiKey } : {}),
  },
})
