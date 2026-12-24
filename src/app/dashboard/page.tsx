// =============================================================================
// Dashboard Page (Server Component, streamed)
// =============================================================================
// The shell + header paint immediately. The summary (stat cards + budget +
// investments) and the charts (trend + spending + recent) each fetch behind
// their own Suspense boundary, so fast data streams in without waiting on the
// slower slice. loading.tsx covers the initial navigation.
// =============================================================================

import { Suspense } from "react";
import { Target, TrendingUp } from "lucide-react";
import Link from "next/link";
import { getDashboardSummary, getDashboardCharts } from "@/actions/dashboard";
import { formatCurrency } from "@/lib/utils";
import { getBudgetProgressColor, getBudgetTextColor } from "@/lib/budget";
import { getGainColorClass } from "@/lib/colors";
import { Card } from "@/components/ui/card";
import {
  StatsCards,
  SpendingChart,
  MonthlyTrendChart,
  RecentTransactions,
} from "@/components/features/dashboard";

// Auth-gated: reads cookies, so always render on demand (no static probe).
export const dynamic = "force-dynamic";

// -----------------------------------------------------------------------------
// Summary section (streams first — cheap queries)
// -----------------------------------------------------------------------------
async function SummarySection() {
  const { stats, budgetStatus, investmentStats } = await getDashboardSummary();

  return (
    <>
      <StatsCards
        totalIncome={stats.totalIncome}
        totalExpense={stats.totalExpense}
        balance={stats.balance}
        transactionCount={stats.transactionCount}
      />

      {budgetStatus && (
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Monthly Budget</span>
            </div>
            <span className={`text-sm font-medium tabular-nums ${getBudgetTextColor(budgetStatus.percentage)}`}>
              {budgetStatus.percentage}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden ring-1 ring-black/5 dark:ring-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${getBudgetProgressColor(budgetStatus.percentage)}`}
              style={{ width: `${Math.min(budgetStatus.percentage, 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {formatCurrency(budgetStatus.spent, budgetStatus.currency)} of {formatCurrency(budgetStatus.limit, budgetStatus.currency)} spent
          </p>
        </Card>
      )}

      {investmentStats && (
        <Link href="/dashboard/investments" className="block">
          <Card className="cursor-pointer p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Investments</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium tabular-nums">
                  {formatCurrency(investmentStats.currentValue)}
                </span>
                <span className={`text-sm font-medium tabular-nums ${getGainColorClass(investmentStats.gainPercentage >= 0)}`}>
                  {investmentStats.gainPercentage >= 0 ? "+" : ""}{investmentStats.gainPercentage}%
                </span>
              </div>
            </div>
          </Card>
        </Link>
      )}
    </>
  );
}

// -----------------------------------------------------------------------------
// Charts section (streams second — heavier aggregation queries)
// -----------------------------------------------------------------------------
async function ChartsSection() {
  const { spending, trend, recentTransactions } = await getDashboardCharts();

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyTrendChart data={trend} />
        <SpendingChart data={spending} />
      </div>
      <RecentTransactions transactions={recentTransactions} />
    </>
  );
}

// -----------------------------------------------------------------------------
// Skeletons
// -----------------------------------------------------------------------------
function SummarySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="h-[104px] animate-pulse p-6" />
      ))}
    </div>
  );
}

function ChartsSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="h-[360px] animate-pulse p-6" />
      <Card className="h-[360px] animate-pulse p-6" />
    </div>
  );
}

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------
export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here&apos;s your financial overview.
        </p>
      </div>

      <Suspense fallback={<SummarySkeleton />}>
        <SummarySection />
      </Suspense>

      <Suspense fallback={<ChartsSkeleton />}>
        <ChartsSection />
      </Suspense>
    </div>
  );
}
