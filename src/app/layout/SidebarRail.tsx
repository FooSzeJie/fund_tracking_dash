import type { LucideIcon } from "lucide-react"
import { Download, LogOut, Search, ShieldCheck, X } from "lucide-react"
import { NavLink } from "react-router"
import { ROUTES, type AppRoutePath } from "@/config/routes"
import { useI18n } from "@/i18n/I18nContext"
import { cn } from "@/shared/utils/cn"

export interface SidebarNavItem {
  to: AppRoutePath
  label: string
  icon: LucideIcon
}

interface SidebarRailProps {
  navItems: SidebarNavItem[]
  adminName?: string
  adminEmail?: string
  onNavigate?: () => void
  onCloseMobile?: () => void
  onOpenCommand?: () => void
  onExportCsv?: () => void
  onExportJson?: () => void
  canExport?: boolean
  onRequestLogout: () => void
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "SA"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase()
}

export function SidebarRail({
  navItems,
  adminName,
  adminEmail,
  onNavigate,
  onCloseMobile,
  onOpenCommand,
  onExportCsv,
  onExportJson,
  canExport = false,
  onRequestLogout,
}: SidebarRailProps) {
  const { t } = useI18n()
  const displayName = adminName?.trim() || t.adminRole
  const subtitle = adminEmail?.trim() || t.adminRole
  const initials = getInitials(displayName)

  return (
    <div className="flex h-full flex-col justify-between bg-sidebar px-4 py-5 text-sidebar-foreground">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-sm font-extrabold text-white">
              PF
            </div>
            <div className="min-w-0">
              <div className="truncate text-[15px] font-bold tracking-tight text-white">
                {t.brandName}
              </div>
              <div className="truncate text-[11.5px] font-medium text-sidebar-muted">
                {t.brandSub}
              </div>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={t.controls.closeNav}
              className="inline-flex size-8 items-center justify-center rounded-lg text-sidebar-muted hover:bg-sidebar-accent hover:text-white lg:hidden"
            >
              <X className="size-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Navigation Destinations */}
        <nav aria-label="Main navigation" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.overview}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                    isActive
                      ? "bg-[var(--sidebar-active)] font-semibold text-white"
                      : "text-sidebar-muted hover:bg-sidebar-accent hover:text-white"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        "size-[17px] shrink-0 transition-colors",
                        isActive
                          ? "text-white"
                          : "text-sidebar-muted group-hover:text-white"
                      )}
                      strokeWidth={1.75}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Bottom Mobile Quick Actions + Privacy Status + Profile */}
      <div className="space-y-3 pt-4">
        {/* Quick Search & Export accessible inside mobile drawer without crowding the 360px top bar */}
        {onCloseMobile && (
          <div className="space-y-2 border-t border-sidebar-border pt-3 sm:hidden">
            {onOpenCommand && (
              <button
                type="button"
                onClick={onOpenCommand}
                className="flex h-10 w-full items-center gap-2.5 rounded-[10px] bg-[var(--sidebar-well)] px-3 text-xs font-medium text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-white"
              >
                <Search className="size-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{t.common.searchPlaceholder}</span>
              </button>
            )}
            <div className="grid grid-cols-2 gap-2">
              {onExportCsv && (
                <button
                  type="button"
                  disabled={!canExport}
                  onClick={onExportCsv}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] bg-sidebar-primary px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  <Download className="size-3.5" strokeWidth={2} />
                  <span>{t.controls.exportCsv}</span>
                </button>
              )}
              {onExportJson && (
                <button
                  type="button"
                  disabled={!canExport}
                  onClick={onExportJson}
                  className="inline-flex h-10 items-center justify-center rounded-[10px] border border-sidebar-border bg-[var(--sidebar-well)] px-3 text-xs font-semibold text-white transition-colors hover:bg-sidebar-accent disabled:opacity-40"
                >
                  {t.controls.exportJson}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-[10px] bg-emerald-500/12 px-3 py-2.5 text-[11.5px] font-semibold text-emerald-300">
          <ShieldCheck
            className="size-4 shrink-0 text-emerald-400"
            strokeWidth={1.9}
          />
          <span className="leading-snug">{t.privacy.railPill}</span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--sidebar-well)] p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-slate-800 text-xs font-bold text-slate-200">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">
                {displayName}
              </div>
              <div className="truncate text-[11px] text-sidebar-muted">
                {subtitle}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRequestLogout}
            aria-label={t.controls.logout}
            title={t.controls.logout}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-sidebar-muted transition-colors hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <LogOut className="size-4" strokeWidth={1.85} />
          </button>
        </div>
      </div>
    </div>
  )
}
