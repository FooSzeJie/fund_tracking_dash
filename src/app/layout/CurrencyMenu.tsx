import { useEffect, useRef, useState } from "react"
import { Check, ChevronDown, Plus, Trash2 } from "lucide-react"
import { useI18n } from "@/i18n/I18nContext"
import type {
  CurrencyDefinition,
  ReportingCurrency,
} from "@/shared/types/currency"
import { cn } from "@/shared/utils/cn"

interface CurrencyMenuProps {
  currency: ReportingCurrency
  currencies: CurrencyDefinition[]
  onSelect: (code: ReportingCurrency) => void
  onOpenAdd: () => void
  onRemove: (code: string) => void
}

export function CurrencyMenu({
  currency,
  currencies,
  onSelect,
  onOpenAdd,
  onRemove,
}: CurrencyMenuProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onPointerDown)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.controls.currencyLabel}
        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border bg-card px-2.5 text-xs font-semibold text-foreground tabular-nums transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span>{currency}</span>
        <ChevronDown
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-150",
            open && "rotate-180"
          )}
          strokeWidth={2}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.controls.currencyLabel}
          className="absolute top-[calc(100%+6px)] right-0 z-40 w-[min(15rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-border bg-popover p-1.5 shadow-lg"
        >
          <div className="max-h-64 space-y-0.5 overflow-y-auto">
            {currencies.map((item) => {
              const isSelected = item.code === currency
              return (
                <div
                  key={item.code}
                  className={cn(
                    "group flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-xs transition-colors",
                    isSelected ? "bg-muted" : "hover:bg-muted/60"
                  )}
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelect(item.code)
                      setOpen(false)
                    }}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                  >
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5">
                        <strong className="font-semibold text-foreground tabular-nums">
                          {item.code}
                        </strong>
                        <span className="truncate text-[11px] text-muted-foreground">
                          {item.name}
                        </span>
                      </span>
                      <span className="block text-[10.5px] text-muted-foreground tabular-nums">
                        {item.code === "MYR"
                          ? t.currencyModal.baseBadge
                          : `1 ${item.code} = ${item.rateToMyr} MYR`}
                      </span>
                    </span>
                    {isSelected && (
                      <Check
                        className="size-3.5 shrink-0 text-brand"
                        strokeWidth={2.25}
                      />
                    )}
                  </button>

                  {!item.isBuiltIn && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onRemove(item.code)
                      }}
                      aria-label={`${t.controls.removeCurrency} ${item.code}`}
                      title={t.controls.removeCurrency}
                      className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-expense-soft hover:text-expense"
                    >
                      <Trash2 className="size-3.5" strokeWidth={1.85} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-1.5 border-t border-border pt-1.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onOpenAdd()
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand-soft"
            >
              <Plus className="size-3.5" strokeWidth={2.25} />
              <span>{t.controls.addCurrency}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
