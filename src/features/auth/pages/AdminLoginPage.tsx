import { useState, type FormEvent } from "react"
import {
  AlertCircle,
  Languages,
  Loader2,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
} from "lucide-react"
import { useTheme } from "@/app/providers/ThemeContext"
import { useI18n } from "@/i18n/I18nContext"
import { extractApiErrorMessage } from "@/shared/api/http-client"

interface AdminLoginPageProps {
  onSignIn: (email: string, password: string) => Promise<void>
}

export function AdminLoginPage({ onSignIn }: AdminLoginPageProps) {
  const { locale, toggleLocale, t } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setErrorMessage(null)
    setSubmitting(true)
    try {
      await onSignIn(email, password)
    } catch (err) {
      setErrorMessage(extractApiErrorMessage(err, t.auth.signInFailed))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Minimal utility top bar for theme & language */}
      <header className="flex h-[64px] items-center justify-end gap-2 px-4 sm:px-8">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "light" ? t.controls.switchToDark : t.controls.switchToLight
          }
          title={
            theme === "light" ? t.controls.switchToDark : t.controls.switchToLight
          }
          className="inline-flex size-9 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {theme === "light" ? (
            <Sun className="size-4" strokeWidth={1.75} />
          ) : (
            <Moon className="size-4" strokeWidth={1.75} />
          )}
        </button>

        <button
          type="button"
          onClick={toggleLocale}
          aria-label={
            locale === "en" ? t.controls.switchToZh : t.controls.switchToEn
          }
          title={
            locale === "en" ? t.controls.switchToZh : t.controls.switchToEn
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Languages
            className="size-3.5 text-muted-foreground"
            strokeWidth={1.75}
          />
          <span>{locale === "en" ? "EN" : "中文"}</span>
        </button>
      </header>

      {/* Centered Obsidian Rail Studio Auth Card */}
      <main className="flex flex-1 items-center justify-center px-4 pb-12">
        <div className="w-full max-w-[420px] space-y-4">
          <div className="studio-card p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-sm font-extrabold text-white">
                PF
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-bold tracking-tight text-foreground">
                  {t.brandName}
                </div>
                <div className="text-xs font-medium text-muted-foreground">
                  {t.brandSub}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h1 className="text-[20px] font-bold tracking-tight text-foreground">
                {t.auth.loginTitle}
              </h1>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                {t.auth.loginSubtitle}
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl bg-expense-soft px-3.5 py-2.5 text-xs font-medium text-expense"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={1.9} />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-foreground"
                >
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    strokeWidth={1.75}
                  />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={submitting}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPlaceholder}
                    className="h-10 w-full rounded-[10px] border border-control-border bg-card pr-3 pl-9 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-brand focus:ring-2 focus:ring-ring/25 disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-foreground"
                >
                  {t.auth.passwordLabel}
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    strokeWidth={1.75}
                  />
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    disabled={submitting}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-[10px] border border-control-border bg-card pr-3 pl-9 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-brand focus:ring-2 focus:ring-ring/25 disabled:opacity-60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="size-3.5 animate-spin" />}
                <span>{t.auth.signInButton}</span>
              </button>
            </form>
          </div>

          <div className="flex items-center justify-center gap-2 text-center text-xs font-medium text-muted-foreground">
            <ShieldCheck
              className="size-4 shrink-0 text-savings"
              strokeWidth={1.9}
            />
            <span>{t.auth.privacyFoot}</span>
          </div>
        </div>
      </main>
    </div>
  )
}
