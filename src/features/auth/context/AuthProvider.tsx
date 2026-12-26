import { useCallback, useMemo, useState, type ReactNode } from "react"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { ROUTES } from "@/config/routes"
import { AuthContext, type AuthContextValue } from "@/features/auth/context/AuthContext"
import { useI18n } from "@/i18n/I18nContext"

const SESSION_KEY = "pft_superadmin_session"
const TOKEN_KEY = "pft_superadmin_token"

/**
 * Manages Superadmin session state. Defaults to signed-in during preview mode
 * until explicitly signed out; ready to wire into Spring Boot /api/v1/auth endpoints.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === "undefined") return true
    return window.sessionStorage.getItem(SESSION_KEY) !== "signed_out"
  })

  const signOut = useCallback(() => {
    window.sessionStorage.setItem(SESSION_KEY, "signed_out")
    window.localStorage.removeItem(TOKEN_KEY)
    setIsAuthenticated(false)
    toast.success(t.auth.signedOutToast)
  }, [t.auth.signedOutToast])

  const signIn = useCallback(() => {
    window.sessionStorage.removeItem(SESSION_KEY)
    setIsAuthenticated(true)
    navigate(ROUTES.overview, { replace: true })
    toast.success(t.auth.signedInToast)
  }, [navigate, t.auth.signedInToast])

  const value = useMemo<AuthContextValue>(
    () => ({ isAuthenticated, signIn, signOut }),
    [isAuthenticated, signIn, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
