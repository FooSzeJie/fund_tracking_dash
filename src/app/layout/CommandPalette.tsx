import { useMemo, useState } from "react"
import { Globe, Search, Tags } from "lucide-react"
import { useNavigate } from "react-router"
import type { SidebarNavItem } from "@/app/layout/SidebarRail"
import { ROUTES } from "@/config/routes"
import type { PlatformAnalyticsSnapshot } from "@/features/analytics/types/analytics.types"
import { useI18n } from "@/i18n/I18nContext"

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  navItems: SidebarNavItem[]
  snapshot?: PlatformAnalyticsSnapshot
}

export function CommandPalette({
  open,
  onClose,
  navItems,
  snapshot,
}: CommandPaletteProps) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [query, setQuery] = useState("")

  const commandItems = useMemo(() => {
    const items = [
      ...navItems.map((n) => ({
        id: `nav-${n.to}`,
        label: n.label,
        hint: t.common.commandHint,
        to: n.to,
        icon: n.icon,
      })),
      ...(snapshot?.fxCorridors.map((fx) => ({
        id: `fx-${fx.id}`,
        label: `${fx.fromCurrency} → ${fx.toCurrency}`,
        hint: `${fx.activeGroups} ${t.overview.groupsCount}`,
        to: ROUTES.dailyVsTravel,
        icon: Globe,
      })) ?? []),
      ...(snapshot?.categories.slice(0, 6).map((cat) => ({
        id: `cat-${cat.id}`,
        label:
          t.categoryNames[cat.nameKey as keyof typeof t.categoryNames] ??
          cat.nameKey,
        hint: `${cat.sharePct}% ${t.common.share}`,
        to: ROUTES.categories,
        icon: Tags,
      })) ?? []),
    ]

    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 8)
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    )
  }, [query, navItems, snapshot, t])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="size-4 text-muted-foreground" strokeWidth={1.75} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.common.searchPlaceholder}
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground"
          >
            ESC
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          {commandItems.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-muted-foreground">
              {t.common.commandEmpty}
            </div>
          ) : (
            commandItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    navigate(item.to)
                    setQuery("")
                    onClose()
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted"
                >
                  <span className="flex items-center gap-2.5 font-medium text-foreground">
                    <Icon
                      className="size-4 text-muted-foreground"
                      strokeWidth={1.75}
                    />
                    {item.label}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {item.hint}
                  </span>
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
