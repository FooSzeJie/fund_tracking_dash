import type { ReactNode } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { BrowserRouter } from "react-router"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/app/providers/ThemeProvider"
import { AnalyticsFiltersProvider } from "@/features/analytics/context/AnalyticsFiltersProvider"
import { AuthProvider } from "@/features/auth/context/AuthProvider"
import { I18nProvider } from "@/i18n/I18nProvider"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
})

/**
 * Composes all root application providers in dependency order:
 * QueryClient -> Theme -> I18n -> Router -> Auth -> AnalyticsFilters.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <BrowserRouter>
            <AuthProvider>
              <AnalyticsFiltersProvider>
                {children}
                <Toaster position="bottom-right" richColors />
              </AnalyticsFiltersProvider>
            </AuthProvider>
          </BrowserRouter>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
