import { createContext, useContext } from "react"
import type { StoredAdminProfile } from "@/shared/api/http-client"

export interface AuthContextValue {
  isAuthenticated: boolean
  isRestoring: boolean
  admin: StoredAdminProfile | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return ctx
}
