import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  deleteAdminExchangeRate,
  upsertAdminExchangeRate,
} from "@/features/analytics/api/analytics.api"
import {
  AnalyticsFiltersContext,
  type AnalyticsFiltersContextValue,
} from "@/features/analytics/context/AnalyticsFiltersContext"
import { useAdminExchangeRates } from "@/features/analytics/hooks/use-analytics"
import {
  analyticsQueryKeys,
  type AnalyticsScope,
} from "@/features/analytics/utils/query-keys"
import { useAuth } from "@/features/auth/context/AuthContext"
import { useI18n } from "@/i18n/I18nContext"
import { extractApiErrorMessage } from "@/shared/api/http-client"
import {
  DEFAULT_CURRENCIES,
  PRESET_CURRENCIES,
  type CurrencyDefinition,
  type ReportingCurrency,
} from "@/shared/types/currency"
import { syncCurrencyRegistry } from "@/shared/utils/formatters"

const PRESET_META = new Map(
  [...DEFAULT_CURRENCIES, ...PRESET_CURRENCIES].map((c) => [c.code, c])
)

function getCurrentYearMonth(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  return `${y}-${m}`
}

export function AnalyticsFiltersProvider({
  children,
}: {
  children: ReactNode
}) {
  const { t } = useI18n()
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  const [month, setMonth] = useState<string>(getCurrentYearMonth)
  const [scope, setScope] = useState<AnalyticsScope>("ALL_SEPARATED")
  const [currency, setCurrency] = useState<ReportingCurrency>("MYR")
  const [customMetadata, setCustomMetadata] = useState<
    Record<string, { name: string; symbol: string }>
  >({})

  const ratesQuery = useAdminExchangeRates(isAuthenticated)

  const currencies = useMemo<CurrencyDefinition[]>(() => {
    const rateByFrom = new Map<string, number>()
    for (const row of ratesQuery.data ?? []) {
      if (row.toCurrency === "MYR" && row.rate > 0) {
        rateByFrom.set(row.fromCurrency.toUpperCase(), Number(row.rate))
      }
    }

    const builtIn = DEFAULT_CURRENCIES.map((def) => ({
      ...def,
      rateToMyr:
        def.code === "MYR"
          ? 1
          : (rateByFrom.get(def.code) ?? def.rateToMyr),
    }))
    const builtInCodes = new Set(builtIn.map((c) => c.code))

    const dynamic: CurrencyDefinition[] = []
    for (const [code, rate] of rateByFrom.entries()) {
      if (builtInCodes.has(code)) continue
      const meta = customMetadata[code] ?? PRESET_META.get(code)
      dynamic.push({
        code,
        name: meta?.name ?? code,
        symbol: meta?.symbol ?? `${code} `,
        rateToMyr: rate,
        isBuiltIn: false,
      })
    }

    dynamic.sort((a, b) => a.code.localeCompare(b.code))
    return [...builtIn, ...dynamic]
  }, [ratesQuery.data, customMetadata])

  useEffect(() => {
    syncCurrencyRegistry(currencies)
  }, [currencies])

  const addCurrency = useCallback(
    (definition: CurrencyDefinition) => {
      const code = definition.code.trim().toUpperCase()
      const name = definition.name.trim() || code
      const symbol = definition.symbol || `${code} `

      setCustomMetadata((prev) => ({
        ...prev,
        [code]: { name, symbol },
      }))

      void upsertAdminExchangeRate({
        fromCurrency: code,
        toCurrency: "MYR",
        rate: definition.rateToMyr,
      })
        .then(() => {
          setCurrency(code)
          void queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
          toast.success(`${t.currencyModal.added}: ${code}`)
        })
        .catch((err) => {
          toast.error(extractApiErrorMessage(err, t.states.errorTitle))
        })
    },
    [queryClient, t.currencyModal.added, t.states.errorTitle]
  )

  const removeCurrency = useCallback(
    (code: string) => {
      const upper = code.toUpperCase()
      const target = currencies.find((c) => c.code === upper)
      if (!target || target.isBuiltIn) return

      void deleteAdminExchangeRate(upper, "MYR")
        .then(() => {
          setCurrency((active) => (active === upper ? "MYR" : active))
          void queryClient.invalidateQueries({ queryKey: analyticsQueryKeys.all })
          toast.success(`${t.currencyModal.removed}: ${upper}`)
        })
        .catch((err) => {
          toast.error(extractApiErrorMessage(err, t.states.errorTitle))
        })
    },
    [currencies, queryClient, t.currencyModal.removed, t.states.errorTitle]
  )

  const value = useMemo<AnalyticsFiltersContextValue>(
    () => ({
      month,
      setMonth,
      scope,
      setScope,
      currency,
      setCurrency,
      currencies,
      addCurrency,
      removeCurrency,
    }),
    [month, scope, currency, currencies, addCurrency, removeCurrency]
  )

  return (
    <AnalyticsFiltersContext.Provider value={value}>
      {children}
    </AnalyticsFiltersContext.Provider>
  )
}
