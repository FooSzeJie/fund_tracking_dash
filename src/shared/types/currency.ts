export type ReportingCurrency = string

export interface CurrencyDefinition {
  /** ISO-4217 uppercase 3-letter code (e.g. MYR, SGD, USD, JPY, EUR) */
  code: string
  /** Human-readable name (e.g. Malaysian Ringgit) */
  name: string
  /** Display prefix/symbol used when formatting amounts (e.g. "RM ", "¥", "€") */
  symbol: string
  /** Value of 1 unit of this currency expressed in MYR (base currency MYR = 1) */
  rateToMyr: number
  /** Built-in default currencies cannot be deleted */
  isBuiltIn?: boolean
}

export const DEFAULT_CURRENCIES: CurrencyDefinition[] = [
  {
    code: "MYR",
    name: "Malaysian Ringgit",
    symbol: "RM ",
    rateToMyr: 1,
    isBuiltIn: true,
  },
  {
    code: "SGD",
    name: "Singapore Dollar",
    symbol: "SGD ",
    rateToMyr: 3.3,
    isBuiltIn: true,
  },
  {
    code: "USD",
    name: "US Dollar",
    symbol: "USD ",
    rateToMyr: 4.42,
    isBuiltIn: true,
  },
]

export const PRESET_CURRENCIES: CurrencyDefinition[] = [
  { code: "JPY", name: "Japanese Yen", symbol: "¥", rateToMyr: 0.0294 },
  { code: "THB", name: "Thai Baht", symbol: "฿", rateToMyr: 0.1305 },
  { code: "EUR", name: "Euro", symbol: "€", rateToMyr: 4.82 },
  { code: "GBP", name: "British Pound", symbol: "£", rateToMyr: 5.64 },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", rateToMyr: 2.92 },
  { code: "CNY", name: "Chinese Yuan", symbol: "CN¥", rateToMyr: 0.615 },
  { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp ", rateToMyr: 0.00028 },
  { code: "KRW", name: "South Korean Won", symbol: "₩", rateToMyr: 0.0032 },
]
