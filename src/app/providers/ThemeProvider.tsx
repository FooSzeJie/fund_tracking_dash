import { useEffect, useMemo, useState, type ReactNode } from "react"
import {
  ThemeContext,
  type ThemeContextValue,
  type ThemeMode,
} from "@/app/providers/ThemeContext"

const STORAGE_KEY = "pft_superadmin_theme"

function readInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light"
  const param = new URLSearchParams(window.location.search).get("theme")
  if (param === "light" || param === "dark") return param
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved === "light" || saved === "dark") return saved
  return "light"
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    window.localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme: setThemeState,
      toggleTheme: () =>
        setThemeState((prev) => (prev === "light" ? "dark" : "light")),
    }),
    [theme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
