import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { ROUTES } from "@/config/routes"
import {
  adminGetMe,
  adminLogin,
  adminLogout,
} from "@/features/auth/api/auth.api"
import {
  AuthContext,
  type AuthContextValue,
} from "@/features/auth/context/AuthContext"
import { useI18n } from "@/i18n/I18nContext"
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  getStoredAdminProfile,
  setAuthSession,
  subscribeSessionExpired,
  type StoredAdminProfile,
} from "@/shared/api/http-client"

/**
 * Manages live Superadmin JWT session state backed by Spring Boot /api/v1/admin/auth.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [admin, setAdmin] = useState<StoredAdminProfile | null>(() =>
    getAccessToken() ? getStoredAdminProfile() : null
  )
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(getAccessToken())
  )
  const [isRestoring, setIsRestoring] = useState<boolean>(() =>
    Boolean(getAccessToken())
  )

  useEffect(() => {
    const unsubscribe = subscribeSessionExpired(() => {
      setAdmin(null)
      setIsAuthenticated(false)
      setIsRestoring(false)
      queryClient.clear()
    })
    return unsubscribe
  }, [queryClient])

  useEffect(() => {
    if (!getAccessToken()) {
      return
    }
    let cancelled = false
    adminGetMe()
      .then((profile) => {
        if (cancelled) return
        const currentAccess = getAccessToken()
        const currentRefresh = getRefreshToken()
        if (currentAccess && currentRefresh) {
          setAuthSession(currentAccess, currentRefresh, profile)
        }
        setAdmin(profile)
        setIsAuthenticated(true)
      })
      .catch(() => {
        if (cancelled) return
        clearAuthSession()
        setAdmin(null)
        setIsAuthenticated(false)
        queryClient.clear()
      })
      .finally(() => {
        if (!cancelled) setIsRestoring(false)
      })

    return () => {
      cancelled = true
    }
  }, [queryClient])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const auth = await adminLogin(email, password)
      setAuthSession(auth.accessToken, auth.refreshToken, auth.admin)
      setAdmin(auth.admin)
      setIsAuthenticated(true)
      queryClient.clear()
      navigate(ROUTES.overview, { replace: true })
      toast.success(`${t.auth.signedInToast} (${auth.admin.displayName})`)
    },
    [navigate, queryClient, t.auth.signedInToast]
  )

  const signOut = useCallback(async () => {
    const refreshToken = getRefreshToken()
    try {
      await adminLogout(refreshToken)
    } catch {
      // Clear local session even if backend session was already invalidated.
    }
    clearAuthSession()
    setAdmin(null)
    setIsAuthenticated(false)
    queryClient.clear()
    toast.success(t.auth.signedOutToast)
  }, [queryClient, t.auth.signedOutToast])

  const value = useMemo<AuthContextValue>(
    () => ({ isAuthenticated, isRestoring, admin, signIn, signOut }),
    [isAuthenticated, isRestoring, admin, signIn, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
