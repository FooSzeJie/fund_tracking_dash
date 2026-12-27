import type {
  CategoryMetric,
  FxCorridorMetric,
  MonthlyTrajectoryPoint,
  PaymentTagMetric,
  PlatformAnalyticsSnapshot,
  PlatformUserRecord,
} from "@/features/analytics/types/analytics.types"

export const AVAILABLE_MONTHS = [
  "2026-07",
  "2026-08",
  "2026-09",
  "2026-10",
  "2026-11",
  "2026-12",
] as const

const TRAJECTORY: MonthlyTrajectoryPoint[] = [
  {
    month: "2026-07",
    mau: 7820,
    wau: 4860,
    newUsers: 980,
    d7Retention: 81.2,
    d30Retention: 66.8,
    d90Retention: 51.4,
    dailyVolumeMyr: 3180200,
    dailyEntries: 112400,
    medianSavingsRate: 51.2,
    travelVolumeMyr: 584000,
    travelEntries: 9120,
    activeGroups: 742,
    sharedGroups: 416,
    personalGroups: 326,
  },
  {
    month: "2026-08",
    mau: 8640,
    wau: 5410,
    newUsers: 1160,
    d7Retention: 82.0,
    d30Retention: 67.9,
    d90Retention: 52.3,
    dailyVolumeMyr: 3495600,
    dailyEntries: 124180,
    medianSavingsRate: 51.9,
    travelVolumeMyr: 642500,
    travelEntries: 10040,
    activeGroups: 828,
    sharedGroups: 472,
    personalGroups: 356,
  },
  {
    month: "2026-09",
    mau: 9420,
    wau: 5980,
    newUsers: 1290,
    d7Retention: 82.6,
    d30Retention: 68.7,
    d90Retention: 53.1,
    dailyVolumeMyr: 3782900,
    dailyEntries: 134650,
    medianSavingsRate: 52.4,
    travelVolumeMyr: 718400,
    travelEntries: 11290,
    activeGroups: 915,
    sharedGroups: 531,
    personalGroups: 384,
  },
  {
    month: "2026-10",
    mau: 10180,
    wau: 6520,
    newUsers: 1410,
    d7Retention: 83.4,
    d30Retention: 69.6,
    d90Retention: 54.0,
    dailyVolumeMyr: 4058100,
    dailyEntries: 145120,
    medianSavingsRate: 52.7,
    travelVolumeMyr: 796200,
    travelEntries: 12510,
    activeGroups: 1024,
    sharedGroups: 604,
    personalGroups: 420,
  },
  {
    month: "2026-11",
    mau: 10930,
    wau: 7190,
    newUsers: 1580,
    d7Retention: 84.3,
    d30Retention: 70.5,
    d90Retention: 55.2,
    dailyVolumeMyr: 4438600,
    dailyEntries: 157400,
    medianSavingsRate: 52.7,
    travelVolumeMyr: 1008600,
    travelEntries: 16280,
    activeGroups: 1238,
    sharedGroups: 743,
    personalGroups: 495,
    isHolidayOnset: true,
  },
  {
    month: "2026-12",
    mau: 12480,
    wau: 8360,
    newUsers: 1840,
    d7Retention: 85.8,
    d30Retention: 71.4,
    d90Retention: 56.6,
    dailyVolumeMyr: 4820400,
    dailyEntries: 168920,
    medianSavingsRate: 54.8,
    travelVolumeMyr: 1194200,
    travelEntries: 19640,
    activeGroups: 1426,
    sharedGroups: 870,
    personalGroups: 556,
    isHolidayOnset: true,
  },
]

const MONTH_INDEX_MAP: Record<string, number> = {
  "2026-07": 0,
  "2026-08": 1,
  "2026-09": 2,
  "2026-10": 3,
  "2026-11": 4,
  "2026-12": 5,
}

function buildCategoriesForMonth(
  dailyVolume: number,
  dailyEntries: number,
  idx: number
): CategoryMetric[] {
  const seasonalBoost = idx >= 4 ? 1.04 : 1.0
  const baseRows: Array<{
    id: string
    nameKey: string
    origin: "SYSTEM" | "CUSTOM_AGGREGATED"
    color: string
    share: number
    entryShare: number
    mom: number
    topTag: string
    topShare: number
    secondTag: string
    secondShare: number
    enShare: number
    customTagCount?: number
  }> = [
    {
      id: "cat_fnb",
      nameKey: "cat_fnb",
      origin: "SYSTEM",
      color: "#2563EB",
      share: 37.6,
      entryShare: 40.5,
      mom: 6.4 - (5 - idx) * 0.4,
      topTag: "pm_tng",
      topShare: 44,
      secondTag: "pm_credit",
      secondShare: 27,
      enShare: 64,
    },
    {
      id: "cat_bills",
      nameKey: "cat_bills",
      origin: "SYSTEM",
      color: "#10B981",
      share: 22.1,
      entryShare: 8.8,
      mom: 1.2 + (idx % 2) * 0.5,
      topTag: "pm_debit",
      topShare: 51,
      secondTag: "pm_credit",
      secondShare: 29,
      enShare: 68,
    },
    {
      id: "cat_transport",
      nameKey: "cat_transport",
      origin: "SYSTEM",
      color: "#F59E0B",
      share: 15.5,
      entryShare: 18.5,
      mom: 9.1 - (5 - idx) * 0.8,
      topTag: "pm_tng",
      topShare: 63,
      secondTag: "pm_debit",
      secondShare: 19,
      enShare: 61,
    },
    {
      id: "cat_custom",
      nameKey: "cat_custom",
      origin: "CUSTOM_AGGREGATED",
      color: "#8B5CF6",
      share: 10.6,
      entryShare: 11.4,
      mom: 19.8 * seasonalBoost - (5 - idx) * 1.4,
      topTag: "pm_credit",
      topShare: 48,
      secondTag: "pm_tng",
      secondShare: 31,
      enShare: 58,
      customTagCount: 318 + idx * 19,
    },
    {
      id: "cat_item",
      nameKey: "cat_item",
      origin: "SYSTEM",
      color: "#EC4899",
      share: 8.9,
      entryShare: 10.2,
      mom: 4.5 + (idx >= 4 ? 3.2 : -0.6),
      topTag: "pm_tng",
      topShare: 39,
      secondTag: "pm_credit",
      secondShare: 36,
      enShare: 63,
    },
    {
      id: "cat_game",
      nameKey: "cat_game",
      origin: "SYSTEM",
      color: "#8B5CF6",
      share: 2.9,
      entryShare: 4.4,
      mom: idx === 5 ? 11.4 : -1.8,
      topTag: "pm_credit",
      topShare: 56,
      secondTag: "pm_debit",
      secondShare: 28,
      enShare: 55,
    },
    {
      id: "cat_network",
      nameKey: "cat_network",
      origin: "SYSTEM",
      color: "#06B6D4",
      share: 1.7,
      entryShare: 3.1,
      mom: 0.6,
      topTag: "pm_debit",
      topShare: 61,
      secondTag: "pm_credit",
      secondShare: 24,
      enShare: 66,
    },
    {
      id: "cat_other",
      nameKey: "cat_other",
      origin: "SYSTEM",
      color: "#6B7280",
      share: 0.7,
      entryShare: 3.1,
      mom: -2.4,
      topTag: "pm_cash",
      topShare: 47,
      secondTag: "pm_tng",
      secondShare: 28,
      enShare: 62,
    },
  ]

  return baseRows.map((row) => {
    const volumeMyr = Math.round((dailyVolume * row.share) / 100)
    const entries = Math.max(1, Math.round((dailyEntries * row.entryShare) / 100))
    return {
      id: row.id,
      nameKey: row.nameKey,
      origin: row.origin,
      color: row.color,
      customTagCount: row.customTagCount,
      entries,
      volumeMyr,
      sharePct: row.share,
      momDeltaPct: Number(row.mom.toFixed(1)),
      avgTicketMyr: Number((volumeMyr / entries).toFixed(2)),
      topPaymentTagKey: row.topTag,
      topPaymentSharePct: row.topShare,
      secondPaymentTagKey: row.secondTag,
      secondPaymentSharePct: row.secondShare,
      enSharePct: row.enShare,
      zhSharePct: 100 - row.enShare,
    }
  })
}

function buildCustomClusters(dailyVolume: number, dailyEntries: number): CategoryMetric[] {
  const clusterVolume = dailyVolume * 0.106
  const clusterEntries = dailyEntries * 0.114
  const defs = [
    {
      id: "cust_coffee",
      nameKey: "cust_coffee",
      color: "#B45309",
      part: 0.31,
      entryPart: 0.44,
      mom: 22.4,
      topTag: "pm_tng",
      topShare: 58,
      secondTag: "pm_credit",
      secondShare: 26,
      enShare: 59,
      count: 142,
    },
    {
      id: "cust_pet",
      nameKey: "cust_pet",
      color: "#0F766E",
      part: 0.25,
      entryPart: 0.19,
      mom: 16.2,
      topTag: "pm_credit",
      topShare: 49,
      secondTag: "pm_debit",
      secondShare: 31,
      enShare: 66,
      count: 96,
    },
    {
      id: "cust_fitness",
      nameKey: "cust_fitness",
      color: "#1E5B94",
      part: 0.24,
      entryPart: 0.16,
      mom: 14.5,
      topTag: "pm_credit",
      topShare: 64,
      secondTag: "pm_debit",
      secondShare: 23,
      enShare: 62,
      count: 91,
    },
    {
      id: "cust_family",
      nameKey: "cust_family",
      color: "#7C3AED",
      part: 0.2,
      entryPart: 0.21,
      mom: 18.1,
      topTag: "pm_debit",
      topShare: 44,
      secondTag: "pm_tng",
      secondShare: 35,
      enShare: 53,
      count: 83,
    },
  ]

  return defs.map((d) => {
    const vol = Math.round(clusterVolume * d.part)
    const ent = Math.max(1, Math.round(clusterEntries * d.entryPart))
    return {
      id: d.id,
      nameKey: d.nameKey,
      origin: "CUSTOM_AGGREGATED",
      color: d.color,
      customTagCount: d.count,
      entries: ent,
      volumeMyr: vol,
      sharePct: Number(((vol / dailyVolume) * 100).toFixed(1)),
      momDeltaPct: d.mom,
      avgTicketMyr: Number((vol / ent).toFixed(2)),
      topPaymentTagKey: d.topTag,
      topPaymentSharePct: d.topShare,
      secondPaymentTagKey: d.secondTag,
      secondPaymentSharePct: d.secondShare,
      enSharePct: d.enShare,
      zhSharePct: 100 - d.enShare,
    }
  })
}

function buildFxCorridors(
  travelVolume: number,
  travelEntries: number,
  activeGroups: number,
  idx: number
): FxCorridorMetric[] {
  const rows: Array<{
    id: string
    from: "SGD" | "JPY" | "THB" | "USD"
    share: number
    rate: number
    mom: number
    sharedRatio: number
    topTag: string
  }> = [
    {
      id: "fx_sgd",
      from: "SGD",
      share: 38.8,
      rate: 3.3,
      mom: idx >= 4 ? 21.6 : 8.4,
      sharedRatio: 66,
      topTag: "pm_credit",
    },
    {
      id: "fx_jpy",
      from: "JPY",
      share: 29.2,
      rate: 0.0295,
      mom: idx >= 4 ? 26.8 : 11.2,
      sharedRatio: 54,
      topTag: "pm_credit",
    },
    {
      id: "fx_thb",
      from: "THB",
      share: 19.4,
      rate: 0.1285,
      mom: idx >= 4 ? 14.3 : 6.1,
      sharedRatio: 71,
      topTag: "pm_cash",
    },
    {
      id: "fx_usd",
      from: "USD",
      share: 12.6,
      rate: 4.42,
      mom: 5.8,
      sharedRatio: 48,
      topTag: "pm_credit",
    },
  ]

  return rows.map((r) => ({
    id: r.id,
    fromCurrency: r.from,
    toCurrency: "MYR",
    activeGroups: Math.max(12, Math.round((activeGroups * r.share) / 100)),
    entries: Math.max(120, Math.round((travelEntries * r.share) / 100)),
    avgLockedRate: r.rate,
    volumeMyr: Math.round((travelVolume * r.share) / 100),
    travelSharePct: r.share,
    momDeltaPct: r.mom,
    sharedRatioPct: r.sharedRatio,
    topPaymentTagKey: r.topTag,
  }))
}

function buildPaymentTags(
  dailyVolume: number,
  travelVolume: number,
  dailyEntries: number,
  travelEntries: number,
  idx: number
): PaymentTagMetric[] {
  const rows: Array<{
    id: string
    nameKey: string
    origin: "SYSTEM" | "CUSTOM_AGGREGATED"
    dailyShare: number
    travelShare: number
    mom: number
    customCount?: number
  }> = [
    {
      id: "pm_tng",
      nameKey: "pm_tng",
      origin: "SYSTEM",
      dailyShare: 41.2,
      travelShare: 11.4,
      mom: 11.8,
    },
    {
      id: "pm_debit",
      nameKey: "pm_debit",
      origin: "SYSTEM",
      dailyShare: 24.6,
      travelShare: 14.8,
      mom: 4.2,
    },
    {
      id: "pm_credit",
      nameKey: "pm_credit",
      origin: "SYSTEM",
      dailyShare: 19.8,
      travelShare: 58.4,
      mom: 15.6,
    },
    {
      id: "pm_cash",
      nameKey: "pm_cash",
      origin: "SYSTEM",
      dailyShare: 8.6,
      travelShare: 10.6,
      mom: -3.2,
    },
    {
      id: "pm_custom",
      nameKey: "pm_custom",
      origin: "CUSTOM_AGGREGATED",
      dailyShare: 4.3,
      travelShare: 3.4,
      mom: 18.4,
      customCount: 52 + idx * 3,
    },
    {
      id: "pm_other",
      nameKey: "pm_other",
      origin: "SYSTEM",
      dailyShare: 1.5,
      travelShare: 1.4,
      mom: -0.9,
    },
  ]

  return rows.map((r) => {
    const dailyVolumeTag = Math.round((dailyVolume * r.dailyShare) / 100)
    const travelVolumeTag = Math.round((travelVolume * r.travelShare) / 100)
    const dailyEntriesTag = Math.round((dailyEntries * r.dailyShare) / 100)
    const travelEntriesTag = Math.round((travelEntries * r.travelShare) / 100)
    return {
      id: r.id,
      nameKey: r.nameKey,
      origin: r.origin,
      dailySharePct: r.dailyShare,
      travelSharePct: r.travelShare,
      dailyEntries: dailyEntriesTag,
      travelEntries: travelEntriesTag,
      dailyVolumeMyr: dailyVolumeTag,
      travelVolumeMyr: travelVolumeTag,
      momDeltaPct: r.mom,
      customCount: r.customCount,
    }
  })
}

function buildPlatformUsers(
  idx: number,
  month: string
): PlatformUserRecord[] {
  const baseUsers: PlatformUserRecord[] = [
    {
      id: "USR-10482",
      displayName: "Marcus Tan",
      maskedEmail: "mar***@gmail.com",
      homeCurrency: "MYR",
      language: "en",
      themeMode: "DARK",
      dailyEntries30d: 44 + idx * 3,
      activeGroups: 2,
      status: "ACTIVE",
      joinedAt: "2026-03-14",
      lastActiveAt: `${month}-26`,
    },
    {
      id: "USR-10519",
      displayName: "Wei Lin Chong",
      maskedEmail: "wei***@icloud.com",
      homeCurrency: "MYR",
      language: "zh",
      themeMode: "LIGHT",
      dailyEntries30d: 58 + idx * 2,
      activeGroups: 3,
      status: "ACTIVE",
      joinedAt: "2026-04-02",
      lastActiveAt: `${month}-26`,
    },
    {
      id: "USR-10604",
      displayName: "Aisyah Rahman",
      maskedEmail: "ais***@outlook.my",
      homeCurrency: "MYR",
      language: "en",
      themeMode: "SYSTEM",
      dailyEntries30d: 37 + idx * 2,
      activeGroups: 1,
      status: "ACTIVE",
      joinedAt: "2026-04-19",
      lastActiveAt: `${month}-25`,
    },
    {
      id: "USR-10711",
      displayName: "Darren Lim",
      maskedEmail: "dar***@gmail.com",
      homeCurrency: "SGD",
      language: "en",
      themeMode: "DARK",
      dailyEntries30d: 51 + idx * 3,
      activeGroups: 4,
      status: "ACTIVE",
      joinedAt: "2026-05-08",
      lastActiveAt: `${month}-26`,
    },
    {
      id: "USR-10825",
      displayName: "Jia Hui Ng",
      maskedEmail: "jia***@qq.com",
      homeCurrency: "MYR",
      language: "zh",
      themeMode: "LIGHT",
      dailyEntries30d: 62 + idx * 2,
      activeGroups: 2,
      status: "ACTIVE",
      joinedAt: "2026-05-27",
      lastActiveAt: `${month}-25`,
    },
    {
      id: "USR-10903",
      displayName: "Priya Nair",
      maskedEmail: "pri***@yahoo.com",
      homeCurrency: "MYR",
      language: "en",
      themeMode: "LIGHT",
      dailyEntries30d: 29 + idx,
      activeGroups: 1,
      status: "ACTIVE",
      joinedAt: "2026-06-11",
      lastActiveAt: `${month}-24`,
    },
    {
      id: "USR-11048",
      displayName: "Kenji Sato",
      maskedEmail: "ken***@proton.me",
      homeCurrency: "JPY",
      language: "en",
      themeMode: "DARK",
      dailyEntries30d: 41 + idx * 2,
      activeGroups: 2,
      status: "ACTIVE",
      joinedAt: "2026-07-03",
      lastActiveAt: `${month}-24`,
    },
    {
      id: "USR-11172",
      displayName: "Hafiz Iskandar",
      maskedEmail: "haf***@gmail.com",
      homeCurrency: "MYR",
      language: "en",
      themeMode: "SYSTEM",
      dailyEntries30d: 4,
      activeGroups: 0,
      status: "INACTIVE",
      joinedAt: "2026-07-19",
      lastActiveAt: `${month}-04`,
    },
    {
      id: "USR-11294",
      displayName: "Shu Ting Wong",
      maskedEmail: "shu***@gmail.com",
      homeCurrency: "SGD",
      language: "zh",
      themeMode: "DARK",
      dailyEntries30d: 49 + idx * 2,
      activeGroups: 3,
      status: "ACTIVE",
      joinedAt: "2026-08-09",
      lastActiveAt: `${month}-26`,
    },
    {
      id: "USR-11358",
      displayName: "Daniel Brooks",
      maskedEmail: "dan***@workmail.com",
      homeCurrency: "USD",
      language: "en",
      themeMode: "DARK",
      dailyEntries30d: 33 + idx,
      activeGroups: 2,
      status: "ACTIVE",
      joinedAt: "2026-08-25",
      lastActiveAt: `${month}-23`,
    },
    {
      id: "USR-11420",
      displayName: "Mei Ling Ooi",
      maskedEmail: "mei***@hotmail.com",
      homeCurrency: "MYR",
      language: "zh",
      themeMode: "LIGHT",
      dailyEntries30d: 2,
      activeGroups: 0,
      status: "INACTIVE",
      joinedAt: "2026-09-12",
      lastActiveAt: `${month}-02`,
    },
    {
      id: "USR-11509",
      displayName: "Reza Pratama",
      maskedEmail: "rez***@mail.com",
      homeCurrency: "USD",
      language: "en",
      themeMode: "LIGHT",
      dailyEntries30d: 0,
      activeGroups: 0,
      status: "SUSPENDED",
      joinedAt: "2026-10-01",
      lastActiveAt: "2026-10-18",
    },
  ]

  return baseUsers
}

export function getMockAnalyticsSnapshot(month: string): PlatformAnalyticsSnapshot {
  const idx = MONTH_INDEX_MAP[month] ?? TRAJECTORY.length - 1
  const current = TRAJECTORY[idx]
  const prev = TRAJECTORY[Math.max(0, idx - 1)]

  const mauMomPct =
    idx === 0
      ? 9.4
      : Number((((current.mau - prev.mau) / prev.mau) * 100).toFixed(1))
  const dailyVolumeMomPct =
    idx === 0
      ? 6.1
      : Number(
          (
            ((current.dailyVolumeMyr - prev.dailyVolumeMyr) /
              prev.dailyVolumeMyr) *
            100
          ).toFixed(1)
        )
  const travelVolumeMomPct =
    idx === 0
      ? 10.8
      : Number(
          (
            ((current.travelVolumeMyr - prev.travelVolumeMyr) /
              prev.travelVolumeMyr) *
            100
          ).toFixed(1)
        )
  const savingsRateMomPp =
    idx === 0
      ? 0.8
      : Number((current.medianSavingsRate - prev.medianSavingsRate).toFixed(1))

  return {
    month: current.month,
    availableMonths: [...AVAILABLE_MONTHS],
    isSyntheticPreview: true,
    kpis: {
      mau: current.mau,
      mauMomPct,
      wau: current.wau,
      newSignups: current.newUsers,
      d30Retention: current.d30Retention,
      dailyVolumeMyr: current.dailyVolumeMyr,
      dailyVolumeMomPct,
      dailyEntries: current.dailyEntries,
      medianSavingsRate: current.medianSavingsRate,
      savingsRateMomPp,
      customRevenuePct: 58 + idx,
      travelVolumeMyr: current.travelVolumeMyr,
      travelVolumeMomPct,
      activeGroups: current.activeGroups,
      sharedGroups: current.sharedGroups,
      personalGroups: current.personalGroups,
      sharedGroupPct: Math.round(
        (current.sharedGroups / current.activeGroups) * 100
      ),
      avgSharedMembers: Number((3.1 + idx * 0.06).toFixed(1)),
      avgBudgetUtilizationPct: 74 + idx,
      overBudgetTripPct: Number((14.2 - idx * 0.4).toFixed(1)),
    },
    trajectory: TRAJECTORY,
    categories: buildCategoriesForMonth(
      current.dailyVolumeMyr,
      current.dailyEntries,
      idx
    ),
    customCategoryClusters: buildCustomClusters(
      current.dailyVolumeMyr,
      current.dailyEntries
    ),
    fxCorridors: buildFxCorridors(
      current.travelVolumeMyr,
      current.travelEntries,
      current.activeGroups,
      idx
    ),
    paymentTags: buildPaymentTags(
      current.dailyVolumeMyr,
      current.travelVolumeMyr,
      current.dailyEntries,
      current.travelEntries,
      idx
    ),
    customPaymentClusters: [
      { name: "GrabPay", usersCount: 1180 + idx * 90, taggedEntries: 3240, shareOfCustomPct: 38.4 },
      { name: "Maybank QR", usersCount: 920 + idx * 75, taggedEntries: 2510, shareOfCustomPct: 29.8 },
      { name: "ShopeePay", usersCount: 640 + idx * 45, taggedEntries: 1620, shareOfCustomPct: 19.2 },
      { name: "Boost", usersCount: 380 + idx * 25, taggedEntries: 1060, shareOfCustomPct: 12.6 },
    ],
    preferences: {
      currencies: [
        { code: "MYR", sharePct: 78.4, users: Math.round(current.mau * 0.784) },
        { code: "SGD", sharePct: 13.8, users: Math.round(current.mau * 0.138) },
        { code: "USD", sharePct: 4.9, users: Math.round(current.mau * 0.049) },
        { code: "JPY / Other", sharePct: 2.9, users: Math.round(current.mau * 0.029) },
      ],
      languages: [
        { code: "en", label: "English (en)", sharePct: 63.2 },
        { code: "zh", label: "简体中文 (zh)", sharePct: 36.8 },
      ],
      themes: [
        { mode: "LIGHT", sharePct: 46.5 },
        { mode: "DARK", sharePct: 38.2 },
        { mode: "SYSTEM", sharePct: 15.3 },
      ],
      revenueModes: {
        defaultPct: 100 - (58 + idx),
        customOverridePct: 58 + idx,
      },
    },
    users: buildPlatformUsers(idx, current.month),
  }
}
