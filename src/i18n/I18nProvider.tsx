import { useEffect, useMemo, useState, type ReactNode } from "react"
import { I18nContext, type I18nContextValue } from "@/i18n/I18nContext"
import { en } from "@/i18n/locales/en"
import { zh } from "@/i18n/locales/zh"
import type { Locale, TranslationDict } from "@/i18n/types"

const STORAGE_KEY = "pft_superadmin_locale"

const DICTIONARIES: Record<Locale, TranslationDict> = { en, zh }

function readInitialLocale(): Locale {
  if (typeof window === "undefined") return "en"
  const param = new URLSearchParams(window.location.search).get("lang")
  if (param === "en" || param === "zh") return param
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved === "en" || saved === "zh") return saved
  return "en"
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale)

  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-Hans" : "en"
    window.localStorage.setItem(STORAGE_KEY, locale)
  }, [locale])

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale: setLocaleState,
      toggleLocale: () =>
        setLocaleState((prev) => (prev === "en" ? "zh" : "en")),
      t: DICTIONARIES[locale],
    }),
    [locale]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
