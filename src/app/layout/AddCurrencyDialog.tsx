import { useEffect, useState, type FormEvent } from "react"
import { Coins, Plus, X } from "lucide-react"
import { useI18n } from "@/i18n/I18nContext"
import {
  PRESET_CURRENCIES,
  type CurrencyDefinition,
} from "@/shared/types/currency"
import { cn } from "@/shared/utils/cn"

interface AddCurrencyDialogProps {
  open: boolean
  existingCodes: string[]
  onClose: () => void
  onAdd: (definition: CurrencyDefinition) => void
}

export function AddCurrencyDialog({
  open,
  existingCodes,
  onClose,
  onAdd,
}: AddCurrencyDialogProps) {
  const { t } = useI18n()
  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [symbol, setSymbol] = useState("")
  const [rate, setRate] = useState("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const existingSet = new Set(existingCodes.map((c) => c.toUpperCase()))

  const resetForm = () => {
    setCode("")
    setName("")
    setSymbol("")
    setRate("")
    setError(null)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handlePickPreset = (preset: CurrencyDefinition) => {
    setCode(preset.code)
    setName(preset.name)
    setSymbol(preset.symbol)
    setRate(String(preset.rateToMyr))
    setError(null)
  }

  const numericRate = Number(rate)
  const previewCode = code.trim().toUpperCase()
  const previewSymbol = symbol || (previewCode ? `${previewCode} ` : "")
  const previewConverted =
    numericRate > 0 && Number.isFinite(numericRate)
      ? Math.round(1000 / numericRate).toLocaleString("en-US")
      : null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const normalizedCode = code.trim().toUpperCase()
    if (!/^[A-Z]{3}$/.test(normalizedCode)) {
      setError(t.currencyModal.errCodeFormat)
      return
    }
    if (existingSet.has(normalizedCode)) {
      setError(t.currencyModal.errDuplicate)
      return
    }
    const parsedRate = Number(rate)
    if (!Number.isFinite(parsedRate) || parsedRate <= 0) {
      setError(t.currencyModal.errRate)
      return
    }
    onAdd({
      code: normalizedCode,
      name: name.trim() || normalizedCode,
      symbol: symbol || `${normalizedCode} `,
      rateToMyr: parsedRate,
      isBuiltIn: false,
    })
    resetForm()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-currency-title"
      onClick={handleClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-soft text-brand">
              <Coins className="size-[18px]" strokeWidth={1.85} />
            </div>
            <div className="min-w-0">
              <h2
                id="add-currency-title"
                className="text-[15px] font-bold tracking-tight text-foreground"
              >
                {t.currencyModal.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {t.currencyModal.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t.currencyModal.cancel}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" strokeWidth={1.85} />
          </button>
        </div>

        {/* Quick Presets */}
        <div className="mt-5">
          <div className="text-[11.5px] font-semibold text-muted-foreground">
            {t.currencyModal.presetsLabel}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESET_CURRENCIES.map((preset) => {
              const alreadyAdded = existingSet.has(preset.code)
              const isPicked = previewCode === preset.code
              return (
                <button
                  key={preset.code}
                  type="button"
                  disabled={alreadyAdded}
                  onClick={() => handlePickPreset(preset)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors",
                    alreadyAdded
                      ? "cursor-not-allowed border-border bg-muted/60 text-muted-foreground opacity-50"
                      : isPicked
                        ? "border-brand bg-brand-soft text-brand-ink"
                        : "border-border bg-card text-foreground hover:bg-muted"
                  )}
                >
                  <span>{preset.code}</span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {preset.symbol.trim()}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Custom Currency Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="currency-code"
                className="block text-xs font-semibold text-foreground"
              >
                {t.currencyModal.codeLabel}
              </label>
              <input
                id="currency-code"
                type="text"
                maxLength={3}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase())
                  setError(null)
                }}
                placeholder={t.currencyModal.codePlaceholder}
                className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs font-semibold uppercase text-foreground tabular-nums outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-ring/25"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="currency-symbol"
                className="block text-xs font-semibold text-foreground"
              >
                {t.currencyModal.symbolLabel}
              </label>
              <input
                id="currency-symbol"
                type="text"
                maxLength={6}
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                placeholder={t.currencyModal.symbolPlaceholder}
                className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs text-foreground outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-ring/25"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="currency-name"
                className="block text-xs font-semibold text-foreground"
              >
                {t.currencyModal.nameLabel}
              </label>
              <input
                id="currency-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.currencyModal.namePlaceholder}
                className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs text-foreground outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-ring/25"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="currency-rate"
                className="block text-xs font-semibold text-foreground"
              >
                {t.currencyModal.rateLabel}
              </label>
              <input
                id="currency-rate"
                type="number"
                step="any"
                min="0.00001"
                value={rate}
                onChange={(e) => {
                  setRate(e.target.value)
                  setError(null)
                }}
                placeholder={t.currencyModal.ratePlaceholder}
                className="h-9 w-full rounded-[10px] border border-control-border bg-card px-3 text-xs text-foreground tabular-nums outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-ring/25"
              />
            </div>
          </div>

          {previewConverted && previewCode && (
            <div className="flex items-center justify-between rounded-xl bg-muted/70 px-3.5 py-2.5 text-xs tabular-nums">
              <span className="font-medium text-muted-foreground">
                {t.currencyModal.previewLabel}
              </span>
              <strong className="font-semibold text-foreground">
                RM 1,000 → {previewSymbol}
                {previewConverted}
              </strong>
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-expense" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex h-9 items-center rounded-[10px] border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t.currencyModal.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="size-3.5" strokeWidth={2.25} />
              {t.currencyModal.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
