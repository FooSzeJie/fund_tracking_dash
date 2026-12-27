import { useEffect, useMemo, useState, type ReactNode } from "react"
import {
  ArrowLeftRight,
  CreditCard,
  LayoutDashboard,
  Tags,
  Users,
} from "lucide-react"
import { toast } from "sonner"
import { AddCurrencyDialog } from "@/app/layout/AddCurrencyDialog"
import { CommandPalette } from "@/app/layout/CommandPalette"
import { SidebarRail, type SidebarNavItem } from "@/app/layout/SidebarRail"
import { TopUtilityBar } from "@/app/layout/TopUtilityBar"
import { ROUTES } from "@/config/routes"
import type { PlatformAnalyticsSnapshot } from "@/features/analytics/types/analytics.types"
import {
  exportAnalyticsCsv,
  exportAnalyticsJson,
} from "@/features/analytics/utils/export-analytics"
import { LogoutConfirmDialog } from "@/features/auth/components/LogoutConfirmDialog"
import { useI18n } from "@/i18n/I18nContext"
import type { StoredAdminProfile } from "@/shared/api/http-client"
import type {
  CurrencyDefinition,
  ReportingCurrency,
} from "@/shared/types/currency"

interface DashboardShellProps {
  month: string
  onMonthChange: (nextMonth: string) => void
  currency: ReportingCurrency
  currencies: CurrencyDefinition[]
  onCurrencyChange: (currency: ReportingCurrency) => void
  onAddCurrency: (definition: CurrencyDefinition) => void
  onRemoveCurrency: (code: string) => void
  onLogout: () => void
  admin?: StoredAdminProfile | null
  snapshot?: PlatformAnalyticsSnapshot
  children: ReactNode
}

export function DashboardShell({
  month,
  onMonthChange,
  currency,
  currencies,
  onCurrencyChange,
  onAddCurrency,
  onRemoveCurrency,
  onLogout,
  admin,
  snapshot,
  children,
}: DashboardShellProps) {
  const { t } = useI18n()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [addCurrencyOpen, setAddCurrencyOpen] = useState(false)

  const navItems = useMemo<SidebarNavItem[]>(
    () => [
      { to: ROUTES.overview, label: t.nav.overview, icon: LayoutDashboard },
      { to: ROUTES.growth, label: t.nav.growth, icon: Users },
      {
        to: ROUTES.dailyVsTravel,
        label: t.nav.dailyVsTravel,
        icon: ArrowLeftRight,
      },
      { to: ROUTES.categories, label: t.nav.categories, icon: Tags },
      { to: ROUTES.paymentMix, label: t.nav.paymentMix, icon: CreditCard },
    ],
    [t.nav]
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
      } else if (e.key === "Escape") {
        setCommandOpen(false)
        setMobileNavOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const handleExportCsv = () => {
    if (!snapshot) return
    exportAnalyticsCsv(snapshot, currency)
    toast.success(t.states.exportCsvSuccess)
  }

  const handleExportJson = () => {
    if (!snapshot) return
    exportAnalyticsJson(snapshot, currency)
    toast.success(t.states.exportJsonSuccess)
  }

  const handleRequestLogout = () => {
    setMobileNavOpen(false)
    setLogoutConfirmOpen(true)
  }

  return (
    <div className="flex min-h-screen overflow-x-clip bg-background text-foreground">
      {/* Desktop Obsidian Navigation Rail (full document height background) */}
      <aside className="hidden w-[248px] shrink-0 bg-sidebar lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarRail
            navItems={navItems}
            adminName={admin?.displayName}
            adminEmail={admin?.email}
            onRequestLogout={handleRequestLogout}
          />
        </div>
      </aside>

      {/* Mobile / Tablet Slide-Over Rail */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/55"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 h-full w-[264px]">
            <SidebarRail
              navItems={navItems}
              adminName={admin?.displayName}
              adminEmail={admin?.email}
              onNavigate={() => setMobileNavOpen(false)}
              onCloseMobile={() => setMobileNavOpen(false)}
              onOpenCommand={() => {
                setMobileNavOpen(false)
                setCommandOpen(true)
              }}
              onExportCsv={() => {
                setMobileNavOpen(false)
                handleExportCsv()
              }}
              onExportJson={() => {
                setMobileNavOpen(false)
                handleExportJson()
              }}
              canExport={Boolean(snapshot)}
              onRequestLogout={handleRequestLogout}
            />
          </div>
        </div>
      )}

      {/* Command Search Palette (Ctrl K) */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        navItems={navItems}
        snapshot={snapshot}
      />

      {/* Add Reporting Currency Modal */}
      <AddCurrencyDialog
        open={addCurrencyOpen}
        existingCodes={currencies.map((c) => c.code)}
        onClose={() => setAddCurrencyOpen(false)}
        onAdd={onAddCurrency}
      />

      {/* Sign Out Confirmation Modal */}
      <LogoutConfirmDialog
        open={logoutConfirmOpen}
        onCancel={() => setLogoutConfirmOpen(false)}
        onConfirm={() => {
          setLogoutConfirmOpen(false)
          onLogout()
        }}
      />

      {/* Main Studio Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopUtilityBar
          month={month}
          availableMonths={snapshot?.availableMonths}
          onMonthChange={onMonthChange}
          currency={currency}
          currencies={currencies}
          onCurrencyChange={onCurrencyChange}
          onOpenAddCurrency={() => setAddCurrencyOpen(true)}
          onRemoveCurrency={onRemoveCurrency}
          canExport={Boolean(snapshot)}
          onExportCsv={handleExportCsv}
          onExportJson={handleExportJson}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenCommand={() => setCommandOpen(true)}
        />

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-4 py-5 sm:px-8 sm:py-6">
          {children}
        </main>
      </div>
    </div>
  )
}
