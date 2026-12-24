"use client";

// =============================================================================
// StatsCards Component
// =============================================================================
// Displays summary statistics cards for the dashboard.
// Shows total income, expense, balance, and transaction count.
// =============================================================================

import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Wallet, Receipt } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

// =============================================================================
// Types
// =============================================================================
interface StatsCardsProps {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
}

// =============================================================================
// Main Component
// =============================================================================
export default function StatsCards({
  totalIncome,
  totalExpense,
  balance,
  transactionCount,
}: StatsCardsProps) {
  const stats = [
    {
      title: "Total Income",
      value: formatCurrency(totalIncome),
      icon: TrendingUp,
      color: "text-green-600 dark:text-green-400",
      iconWrap:
        "bg-gradient-to-br from-green-500/20 to-green-500/5 ring-1 ring-green-500/20",
    },
    {
      title: "Total Expense",
      value: formatCurrency(totalExpense),
      icon: TrendingDown,
      color: "text-red-600 dark:text-red-400",
      iconWrap:
        "bg-gradient-to-br from-red-500/20 to-red-500/5 ring-1 ring-red-500/20",
    },
    {
      title: "Balance",
      value: formatCurrency(balance),
      icon: Wallet,
      color: balance >= 0 ? "text-blue-600 dark:text-blue-400" : "text-red-600 dark:text-red-400",
      iconWrap:
        balance >= 0
          ? "bg-gradient-to-br from-blue-500/20 to-blue-500/5 ring-1 ring-blue-500/20"
          : "bg-gradient-to-br from-red-500/20 to-red-500/5 ring-1 ring-red-500/20",
    },
    {
      title: "Transactions",
      value: transactionCount.toString(),
      icon: Receipt,
      color: "text-purple-600 dark:text-purple-400",
      iconWrap:
        "bg-gradient-to-br from-purple-500/20 to-purple-500/5 ring-1 ring-purple-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card
          key={stat.title}
          className="p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </p>
              <p className={`mt-2 text-2xl font-bold tabular-nums ${stat.color}`}>
                {stat.value}
              </p>
            </div>
            <div className={`rounded-xl p-3 shadow-sm ${stat.iconWrap}`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
