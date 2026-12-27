import { Eye, Pencil, Trash2, UserCheck, UserX } from "lucide-react"
import { useI18n } from "@/i18n/I18nContext"
import { cn } from "@/shared/utils/cn"

interface TableRowActionsProps {
  itemLabel: string
  onView: () => void
  onEdit?: () => void
  /** Provide for tables that support deleting records (omitted on User Directory). */
  onDelete?: () => void
  /** Provide for User Directory rows to toggle between Active and Inactive instead of deleting. */
  statusToggle?: {
    isActive: boolean
    onToggle: () => void
  }
}

export function TableRowActions({
  itemLabel,
  onView,
  onEdit,
  onDelete,
  statusToggle,
}: TableRowActionsProps) {
  const { t } = useI18n()

  return (
    <div className="inline-flex shrink-0 items-center justify-end gap-0.5">
      <button
        type="button"
        onClick={onView}
        aria-label={`${t.actions.view} ${itemLabel}`}
        title={t.actions.view}
        className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Eye className="size-3.5" strokeWidth={1.85} />
      </button>

      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`${t.actions.edit} ${itemLabel}`}
          title={t.actions.edit}
          className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Pencil className="size-3.5" strokeWidth={1.85} />
        </button>
      )}

      {statusToggle && (
        <button
          type="button"
          onClick={statusToggle.onToggle}
          aria-label={
            statusToggle.isActive
              ? `${t.actions.deactivate} ${itemLabel}`
              : `${t.actions.activate} ${itemLabel}`
          }
          title={
            statusToggle.isActive ? t.actions.deactivate : t.actions.activate
          }
          className={cn(
            "inline-flex size-7 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            statusToggle.isActive
              ? "text-travel-ink hover:bg-travel-soft"
              : "text-savings-ink hover:bg-savings-soft"
          )}
        >
          {statusToggle.isActive ? (
            <UserX className="size-3.5" strokeWidth={1.85} />
          ) : (
            <UserCheck className="size-3.5" strokeWidth={1.85} />
          )}
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`${t.actions.delete} ${itemLabel}`}
          title={t.actions.delete}
          className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-expense-soft hover:text-expense focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Trash2 className="size-3.5" strokeWidth={1.85} />
        </button>
      )}
    </div>
  )
}
