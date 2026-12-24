"use client";

import { Card } from "@/components/ui/card";
import { Wallet, TrendingUp, ArrowUpDown, PieChart } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { getGainColorClass } from "@/lib/colors";

interface InvestmentStatsCardsProps {
  totalInvested: number;
  currentValue: number;
  totalGainLoss: number;
  gainPercentage: number;
  holdingCount: number;
  currency?: string;
}

export default function InvestmentStatsCards({
  totalInvested,
  currentValue,
  totalGainLoss,
  gainPercentage,
  holdingCount,
  currency = "INR",
}: InvestmentStatsCardsProps) {
  const gainColor = getGainColorClass(totalGainLoss >= 0);
  const gainWrap =
    totalGainLoss >= 0
      ? "bg-gradient-to-br from-green-500/20 to-green-500/5 ring-1 ring-green-500/20"
      : "bg-gradient-to-br from-red-500/20 to-red-500/5 ring-1 ring-red-500/20";

  const stats = [
    {
      title: "Total Invested",
      value: formatCurrency(totalInvested, currency),
      icon: Wallet,
      color: "text-blue-600 dark:text-blue-400",
      iconWrap: "bg-gradient-to-br from-blue-500/20 to-blue-500/5 ring-1 ring-blue-500/20",
    },
    {
      title: "Current Value",
      value: formatCurrency(currentValue, currency),
      icon: TrendingUp,
      color: "text-purple-600 dark:text-purple-400",
      iconWrap: "bg-gradient-to-br from-purple-500/20 to-purple-500/5 ring-1 ring-purple-500/20",
    },
    {
      title: "Gain / Loss",
      value: `${formatCurrency(totalGainLoss, currency)} (${gainPercentage}%)`,
      icon: ArrowUpDown,
      color: gainColor,
      iconWrap: gainWrap,
    },
    {
      title: "Holdings",
      value: holdingCount.toString(),
      icon: PieChart,
      color: "text-indigo-600 dark:text-indigo-400",
      iconWrap: "bg-gradient-to-br from-indigo-500/20 to-indigo-500/5 ring-1 ring-indigo-500/20",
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
              <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              <p className={`mt-2 text-2xl font-bold tabular-nums ${stat.color}`}>{stat.value}</p>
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
