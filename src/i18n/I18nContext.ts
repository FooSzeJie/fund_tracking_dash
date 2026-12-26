import { createContext, useContext } from "react"
import type { Locale, TranslationDict } from "@/i18n/types"

export interface I18nContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  toggleLocale: () => void
  t: TranslationDict
}

export const I18nContext = createContext<I18nContextValue | null>(null)

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error("useI18n must be used inside I18nProvider")
  }
  return ctx
}
