import { useEffect, type FormEvent, type ReactNode } from "react"
import { Eye, Pencil, Trash2, X } from "lucide-react"
import { useI18n } from "@/i18n/I18nContext"

export interface ViewFieldItem {
  label: string
  value: ReactNode
}

interface RecordViewDialogProps {
  open: boolean
  title: string
  subtitle?: string
  fields: ViewFieldItem[]
  footnote?: string
  onClose: () => void
}

export function RecordViewDialog({
  open,
  title,
  subtitle,
  fields,
  footnote,
  onClose,
}: RecordViewDialogProps) {
  const { t } = useI18n()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-view-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-soft text-brand">
              <Eye className="size-[18px]" strokeWidth={1.85} />
            </div>
            <div className="min-w-0">
              <h2
                id="record-view-title"
                className="text-[15px] font-bold tracking-tight text-foreground"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" strokeWidth={1.85} />
          </button>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {fields.map((field) => (
            <div
              key={field.label}
              className="rounded-xl bg-muted/60 px-3.5 py-2.5"
            >
              <dt className="text-[11px] font-medium text-muted-foreground">
                {field.label}
              </dt>
              <dd className="mt-1 text-xs font-semibold text-foreground tabular-nums">
                {field.value}
              </dd>
            </div>
          ))}
        </dl>

        {footnote && (
          <p className="mt-4 text-[11.5px] leading-relaxed text-muted-foreground">
            {footnote}
          </p>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center rounded-[10px] border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t.actions.close}
          </button>
        </div>
      </div>
    </div>
  )
}

interface RecordEditDialogProps {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  onSubmit: (e: FormEvent) => void
  children: ReactNode
}

export function RecordEditDialog({
  open,
  title,
  subtitle,
  onClose,
  onSubmit,
  children,
}: RecordEditDialogProps) {
  const { t } = useI18n()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-edit-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-soft text-brand">
              <Pencil className="size-[18px]" strokeWidth={1.85} />
            </div>
            <div className="min-w-0">
              <h2
                id="record-edit-title"
                className="text-[15px] font-bold tracking-tight text-foreground"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.cancel}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" strokeWidth={1.85} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-3.5">
          {children}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-[10px] border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t.actions.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-[10px] bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t.actions.saveChanges}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

interface DeleteConfirmDialogProps {
  open: boolean
  title: string
  itemLabel: string
  description: string
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteConfirmDialog({
  open,
  title,
  itemLabel,
  description,
  onCancel,
  onConfirm,
}: DeleteConfirmDialogProps) {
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
      aria-labelledby="delete-confirm-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-[420px] rounded-2xl border border-border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-expense-soft text-expense">
            <Trash2 className="size-[18px]" strokeWidth={1.85} />
          </div>
          <div className="min-w-0">
            <h2
              id="delete-confirm-title"
              className="text-[15px] font-bold tracking-tight text-foreground"
            >
              {title}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              {description}{" "}
              <strong className="font-semibold text-foreground">
                {itemLabel}
              </strong>
              ?
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 items-center rounded-[10px] border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t.actions.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-destructive px-3.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Trash2 className="size-3.5" strokeWidth={2} />
            {t.actions.confirmDelete}
          </button>
        </div>
      </div>
    </div>
  )
}
