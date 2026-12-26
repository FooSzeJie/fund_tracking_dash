import type { en } from "@/i18n/locales/en"

export type Locale = "en" | "zh"

type DeepStringRecord<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : DeepStringRecord<T[K]>
}

/**
 * Compile-time contract ensuring every locale dictionary defines the exact same key shape as en.ts.
 */
export type TranslationDict = DeepStringRecord<typeof en>
