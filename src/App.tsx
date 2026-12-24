import { Compass, PieChart, Wallet } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground">
              PF
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">
                Personal Finance Tracking
              </h1>
              <p className="text-xs text-muted-foreground">Web Dashboard</p>
            </div>
          </div>
          <Badge variant="secondary">React + TypeScript + Tailwind + shadcn/ui</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-2xl">
                Welcome to your Finance Dashboard
              </CardTitle>
              <CardDescription className="mt-1">
                shadcn/ui and Lucide icons are installed and ready. Start building
                monthly reviews, accounts, transactions, and travel group views.
              </CardDescription>
            </div>
            <Button>Add Transaction</Button>
          </CardHeader>

          <CardContent className="grid gap-4 sm:grid-cols-3">
            <Card size="sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="size-4 text-muted-foreground" />
                  Monthly Review
                </CardTitle>
                <CardDescription>
                  Track revenue, spending, net savings, and category breakdowns.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="size-4 text-muted-foreground" />
                  Wallets &amp; Accounts
                </CardTitle>
                <CardDescription>
                  Manage bank, cash, card, and e-wallet balances in multiple
                  currencies.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Compass className="size-4 text-muted-foreground" />
                  Travel &amp; Event Groups
                </CardTitle>
                <CardDescription>
                  Monitor trip budgets, remaining funds, and shared group splits.
                </CardDescription>
              </CardHeader>
            </Card>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

export default App
