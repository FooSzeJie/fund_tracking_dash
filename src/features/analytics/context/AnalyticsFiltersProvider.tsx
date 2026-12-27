import { useCallback, useMemo, useState, type ReactNode } from "react"
import { toast } from "sonner"
import {
  AnalyticsFiltersContext,
  type AnalyticsFiltersContextValue,
} from "@/features/analytics/context/AnalyticsFiltersContext"
import type { AnalyticsScope } from "@/features/analytics/utils/query-keys"
import { useI18n } from "@/i18n/I18nContext"
import {
  DEFAULT_CURRENCIES,
  type CurrencyDefinition,
  type ReportingCurrency,
} from "@/shared/types/currency"
import { syncCurrencyRegistry } from "@/shared/utils/formatters"

const CUSTOM_CURRENCIES_KEY = "pft_superadmin_custom_currencies"

function readStoredCurrencies(): CurrencyDefinition[] {
  if (typeof window === "undefined") {
    syncCurrencyRegistry(DEFAULT_CURRENCIES)
    return DEFAULT_CURRENCIES
  }
  try {
    const raw = window.localStorage.getItem(CUSTOM_CURRENCIES_KEY)
    if (!raw) {
      syncCurrencyRegistry(DEFAULT_CURRENCIES)
      return DEFAULT_CURRENCIES
    }
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      syncCurrencyRegistry(DEFAULT_CURRENCIES)
      return DEFAULT_CURRENCIES
    }
    const builtInCodes = new Set(DEFAULT_CURRENCIES.map((c) => c.code))
    const validCustom = parsed.filter(
      (item): item is CurrencyDefinition =>
        typeof item === "object" &&
        item !== null &&
        typeof item.code === "string" &&
        /^[A-Z]{3}$/.test(item.code) &&
        !builtInCodes.has(item.code) &&
        typeof item.name === "string" &&
        typeof item.symbol === "string" &&
        typeof item.rateToMyr === "number" &&
        item.rateToMyr > 0
    )
    const combined = [...DEFAULT_CURRENCIES, ...validCustom]
    syncCurrencyRegistry(combined)
    return combined
  } catch {
    syncCurrencyRegistry(DEFAULT_CURRENCIES)
    return DEFAULT_CURRENCIES
  }
}

export function AnalyticsFiltersProvider({
  children,
}: {
  children: ReactNode
}) {
  const { t } = useI18n()
  const [month, setMonth] = useState("2026-12")
  const [scope, setScope] = useState<AnalyticsScope>("ALL_SEPARATED")
  const [currencies, setCurrencies] =
    useState<CurrencyDefinition[]>(readStoredCurrencies)
  const [currency, setCurrency] = useState<ReportingCurrency>("MYR")

  const persistCustom = useCallback((nextList: CurrencyDefinition[]) => {
    const customOnly = nextList.filter((item) => !item.isBuiltIn)
    window.localStorage.setItem(
      CUSTOM_CURRENCIES_KEY,
      JSON.stringify(customOnly)
    )
  }, [])

  const addCurrency = useCallback(
    (definition: CurrencyDefinition) => {
      const normalized: CurrencyDefinition = {
        code: definition.code.trim().toUpperCase(),
        name: definition.name.trim() || definition.code.trim().toUpperCase(),
        symbol: definition.symbol || `${definition.code.trim().toUpperCase()} `,
        rateToMyr: definition.rateToMyr,
        isBuiltIn: false,
      }
      setCurrencies((prev) => {
        if (prev.some((c) => c.code === normalized.code)) return prev
        const next = [...prev, normalized]
        syncCurrencyRegistry(next)
        persistCustom(next)
        return next
      })
      setCurrency(normalized.code)
      toast.success(`${t.currencyModal.added}: ${normalized.code}`)
    },
    [persistCustom, t.currencyModal.added]
  )

  const removeCurrency = useCallback(
    (code: string) => {
      const upper = code.toUpperCase()
      setCurrencies((prev) => {
        const target = prev.find((c) => c.code === upper)
        if (!target || target.isBuiltIn) return prev
        const next = prev.filter((c) => c.code !== upper)
        syncCurrencyRegistry(next)
        persistCustom(next)
        return next
      })
      setCurrency((active) => (active === upper ? "MYR" : active))
      toast.success(`${t.currencyModal.removed}: ${upper}`)
    },
    [persistCustom, t.currencyModal.removed]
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
