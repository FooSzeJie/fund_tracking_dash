import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router"
import { DashboardShell } from "@/app/layout/DashboardShell"
import { ROUTES } from "@/config/routes"
import {
  AnalyticsErrorState,
  AnalyticsSkeleton,
} from "@/features/analytics/components/AnalyticsStates"
import { useAnalyticsFilters } from "@/features/analytics/context/AnalyticsFiltersContext"
import { usePlatformAnalytics } from "@/features/analytics/hooks/use-analytics"
import { useAuth } from "@/features/auth/context/AuthContext"
import { AdminLoginPage } from "@/features/auth/pages/AdminLoginPage"

// Route-level code splitting keeps the initial Superadmin bundle lean.
const OverviewPage = lazy(() =>
  import("@/features/analytics/pages/OverviewPage").then((m) => ({
    default: m.OverviewPage,
  }))
)
const GrowthRetentionPage = lazy(() =>
  import("@/features/analytics/pages/GrowthRetentionPage").then((m) => ({
    default: m.GrowthRetentionPage,
  }))
)
const DailyVsTravelPage = lazy(() =>
  import("@/features/analytics/pages/DailyVsTravelPage").then((m) => ({
    default: m.DailyVsTravelPage,
  }))
)
const CategoryTrendsPage = lazy(() =>
  import("@/features/analytics/pages/CategoryTrendsPage").then((m) => ({
    default: m.CategoryTrendsPage,
  }))
)
const PaymentMixPage = lazy(() =>
  import("@/features/analytics/pages/PaymentMixPage").then((m) => ({
    default: m.PaymentMixPage,
  }))
)

export function AppRouter() {
  const { isAuthenticated, isRestoring, admin, signIn, signOut } = useAuth()
  const {
    month,
    setMonth,
    scope,
    setScope,
    currency,
    setCurrency,
    currencies,
    addCurrency,
    removeCurrency,
  } = useAnalyticsFilters()

  const query = usePlatformAnalytics({
    month,
    scope,
    currency,
    enabled: isAuthenticated && !isRestoring,
  })

  if (isRestoring) {
    return (
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col justify-center bg-background px-4 py-8 sm:px-8">
        <AnalyticsSkeleton />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <AdminLoginPage onSignIn={signIn} />
  }

  const snapshot = query.data
  const showSkeleton = query.isLoading
  const showError = !showSkeleton && (query.isError || !snapshot)

  return (
    <DashboardShell
      month={month}
      onMonthChange={setMonth}
      currency={currency}
      currencies={currencies}
      onCurrencyChange={setCurrency}
      onAddCurrency={addCurrency}
      onRemoveCurrency={removeCurrency}
      onLogout={() => void signOut()}
      admin={admin}
      snapshot={snapshot}
    >
      {showSkeleton ? (
        <AnalyticsSkeleton />
      ) : showError || !snapshot ? (
        <AnalyticsErrorState onRetry={() => void query.refetch()} />
      ) : (
        <Suspense fallback={<AnalyticsSkeleton />}>
          <Routes>
            <Route
              path={ROUTES.overview}
              element={
                <OverviewPage
                  data={snapshot}
                  currency={currency}
                  scope={scope}
                  onScopeChange={setScope}
                />
              }
            />
            <Route
              path={ROUTES.growth}
              element={<GrowthRetentionPage data={snapshot} />}
            />
            <Route
              path={ROUTES.dailyVsTravel}
              element={
                <DailyVsTravelPage data={snapshot} currency={currency} />
              }
            />
            <Route
              path={ROUTES.categories}
              element={
                <CategoryTrendsPage data={snapshot} currency={currency} />
              }
            />
            <Route
              path={ROUTES.paymentMix}
              element={<PaymentMixPage data={snapshot} currency={currency} />}
            />
            <Route path="*" element={<Navigate to={ROUTES.overview} replace />} />
          </Routes>
        </Suspense>
      )}
    </DashboardShell>
  )
}
