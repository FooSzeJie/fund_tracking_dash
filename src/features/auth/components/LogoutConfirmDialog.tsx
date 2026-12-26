import { useEffect } from "react"
import { LogOut } from "lucide-react"
import { useI18n } from "@/i18n/I18nContext"

interface LogoutConfirmDialogProps {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function LogoutConfirmDialog({
  open,
  onCancel,
  onConfirm,
}: LogoutConfirmDialogProps) {
  const { t } = useI18n()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-dialog-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-expense-soft text-expense">
            <LogOut className="size-[18px]" strokeWidth={1.85} />
          </div>
          <div className="min-w-0">
            <h2
              id="logout-dialog-title"
              className="text-[15px] font-bold tracking-tight text-foreground"
            >
              {t.auth.confirmTitle}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              {t.auth.confirmBody}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 items-center rounded-[10px] border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t.auth.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-destructive px-3.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LogOut className="size-3.5" strokeWidth={2} />
            {t.auth.confirmAction}
          </button>
        </div>
      </div>
    </div>
  )
}
