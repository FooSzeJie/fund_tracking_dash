export type CategoryOrigin = "SYSTEM" | "CUSTOM_AGGREGATED"
export type PaymentOrigin = "SYSTEM" | "CUSTOM_AGGREGATED"

export interface MonthlyTrajectoryPoint {
  month: string
  mau: number
  wau: number
  newUsers: number
  d7Retention: number
  d30Retention: number
  d90Retention: number
  dailyVolumeMyr: number
  dailyEntries: number
  medianSavingsRate: number
  travelVolumeMyr: number
  travelEntries: number
  activeGroups: number
  sharedGroups: number
  personalGroups: number
  isHolidayOnset?: boolean
}

export interface CategoryMetric {
  id: string
  nameKey: string
  origin: CategoryOrigin
  color: string
  customTagCount?: number
  entries: number
  volumeMyr: number
  sharePct: number
  momDeltaPct: number
  avgTicketMyr: number
  topPaymentTagKey: string
  topPaymentSharePct: number
  secondPaymentTagKey: string
  secondPaymentSharePct: number
  enSharePct: number
  zhSharePct: number
}

export interface FxCorridorMetric {
  id: string
  fromCurrency: "SGD" | "JPY" | "THB" | "USD"
  toCurrency: "MYR"
  activeGroups: number
  entries: number
  avgLockedRate: number
  volumeMyr: number
  travelSharePct: number
  momDeltaPct: number
  sharedRatioPct: number
  topPaymentTagKey: string
}

export interface PaymentTagMetric {
  id: string
  nameKey: string
  origin: PaymentOrigin
  dailySharePct: number
  travelSharePct: number
  dailyEntries: number
  travelEntries: number
  dailyVolumeMyr: number
  travelVolumeMyr: number
  momDeltaPct: number
  customCount?: number
}

export interface CustomPaymentCluster {
  name: string
  usersCount: number
  taggedEntries: number
  shareOfCustomPct: number
}

export interface CohortPreferenceBreakdown {
  currencies: Array<{ code: string; sharePct: number; users: number }>
  languages: Array<{ code: "en" | "zh"; label: string; sharePct: number }>
  themes: Array<{ mode: "LIGHT" | "DARK" | "SYSTEM"; sharePct: number }>
  revenueModes: {
    defaultPct: number
    customOverridePct: number
  }
}

export type UserAccountStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED"

export interface PlatformUserRecord {
  id: string
  displayName: string
  maskedEmail: string
  homeCurrency: string
  language: "en" | "zh"
  themeMode: "LIGHT" | "DARK" | "SYSTEM"
  dailyEntries30d: number
  activeGroups: number
  status: UserAccountStatus
  joinedAt: string
  lastActiveAt: string
}

export interface PlatformAnalyticsSnapshot {
  month: string
  availableMonths: string[]
  isSyntheticPreview: boolean
  kpis: {
    mau: number
    mauMomPct: number
    wau: number
    newSignups: number
    d30Retention: number
    dailyVolumeMyr: number
    dailyVolumeMomPct: number
    dailyEntries: number
    medianSavingsRate: number
    savingsRateMomPp: number
    customRevenuePct: number
    travelVolumeMyr: number
    travelVolumeMomPct: number
    activeGroups: number
    sharedGroups: number
    personalGroups: number
    sharedGroupPct: number
    avgSharedMembers: number
    avgBudgetUtilizationPct: number
    overBudgetTripPct: number
  }
  trajectory: MonthlyTrajectoryPoint[]
  categories: CategoryMetric[]
  customCategoryClusters: CategoryMetric[]
  fxCorridors: FxCorridorMetric[]
  paymentTags: PaymentTagMetric[]
  customPaymentClusters: CustomPaymentCluster[]
  preferences: CohortPreferenceBreakdown
  users: PlatformUserRecord[]
}
