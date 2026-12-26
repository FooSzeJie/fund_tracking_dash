/**
 * Single source of truth for Superadmin Dashboard route paths.
 * Keep sidebar nav links, command palette targets, and React Router routes in sync via ROUTES.
 */
export const ROUTES = {
  overview: "/",
  growth: "/growth",
  dailyVsTravel: "/daily-vs-travel",
  categories: "/categories",
  paymentMix: "/payment-mix",
} as const

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES]
