"use client";

// =============================================================================
// Transactions Client
// =============================================================================
// Interactive transactions view: filters, stats, charts, and CRUD. Seeded with
// server-fetched data so the first paint needs no client fetch; refetches only
// when filters change or a mutation bumps refreshKey.
// =============================================================================

import { useState, useEffect, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Loader2, Pencil, Trash2, PieChart, List, Download } from "lucide-react";
import { toast } from "sonner";
import { getTransactions, deleteTransaction } from "@/actions/transactions";
import { format } from "date-fns";
import { EmptyState, ConfirmDialog } from "@/components/shared";
import { formatCurrency } from "@/lib/utils";
import { getTransactionColorClass } from "@/lib/colors";
import { generateTransactionCSV } from "@/lib/csv";
import {
  AddTransactionSheet,
  EditTransactionSheet,
  TransactionFilters,
  TransactionStats,
  TransactionChart,
  TransactionPieChart,
  type TransactionFiltersType,
} from "@/components/features/transactions";
import type { Transaction } from "@/types";

export default function TransactionsClient({
  initialTransactions,
}: {
  initialTransactions: Transaction[];
}) {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [showChart, setShowChart] = useState(true);

  // Filter state
  const [filters, setFilters] = useState<TransactionFiltersType>({
    startDate: undefined,
    endDate: undefined,
    type: "all",
    category: "all",
    search: "",
  });

  // Increment to trigger data refetch from handlers
  const [refreshKey, setRefreshKey] = useState(0);

  // Skip the first effect run: initialTransactions already matches the default
  // (unfiltered) query, so there's no need to refetch on mount.
  const isFirstRun = useRef(true);

  // ---------------------------------------------
  // Fetch Transactions (on filter/refreshKey change, not on mount)
  // ---------------------------------------------
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    let cancelled = false;

    getTransactions({
      startDate: filters.startDate,
      endDate: filters.endDate,
      type: filters.type,
      category: filters.category,
    }).then((result) => {
      if (cancelled) return;
      if (!result.success) {
        toast.error(result.error || "Failed to load transactions");
      } else {
        setTransactions(result.data as Transaction[]);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [filters, refreshKey]);

  // ---------------------------------------------
  // Client-side search filter
  // ---------------------------------------------
  const filteredTransactions = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    if (!query) return transactions;
    return transactions.filter((tx) => {
      const description = (tx.description || "").toLowerCase();
      const category = (tx.category || "").toLowerCase();
      const amount = formatCurrency(parseFloat(tx.amount), tx.currency);
      return (
        description.includes(query) ||
        category.includes(query) ||
        amount.includes(query)
      );
    });
  }, [transactions, filters.search]);

  // ---------------------------------------------
  // Delete Transaction Handler
  // ---------------------------------------------
  const handleDelete = async (id: number) => {
    setDeletingId(id);
    const result = await deleteTransaction(id);

    if (result.success) {
      toast.success("Transaction deleted successfully");
      setRefreshKey((k) => k + 1);
      window.dispatchEvent(new Event("budget-refresh"));
    } else {
      toast.error(result.error || "Failed to delete transaction");
    }
    setDeletingId(null);
  };

  // ---------------------------------------------
  // Export to CSV
  // ---------------------------------------------
  const handleExportCSV = () => {
    const csv = generateTransactionCSV(filteredTransactions);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `montra-transactions-${format(new Date(), "yyyy-MM-dd")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredTransactions.length} transactions`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Transactions</h1>
          <p className="text-muted-foreground">Manage your income and expenses</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Export CSV */}
          <Button
            variant="outline"
            onClick={handleExportCSV}
            disabled={filteredTransactions.length === 0}
          >
            <Download className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Export CSV</span>
          </Button>

          {/* Toggle Chart/List View */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowChart(!showChart)}
            title={showChart ? "Hide charts" : "Show charts"}
          >
            {showChart ? <List className="h-4 w-4" /> : <PieChart className="h-4 w-4" />}
          </Button>

          <AddTransactionSheet onSuccess={() => setRefreshKey((k) => k + 1)} />
        </div>
      </div>

      {/* Filters */}
      <TransactionFilters filters={filters} onFiltersChange={setFilters} />

      {/* Stats Summary */}
      {filteredTransactions.length > 0 && (
        <TransactionStats transactions={filteredTransactions} />
      )}

      {/* Charts Row */}
      {showChart && filteredTransactions.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <TransactionChart transactions={filteredTransactions} />
          <TransactionPieChart transactions={filteredTransactions} />
        </div>
      )}

      {/* Edit Transaction Sheet */}
      <EditTransactionSheet
        transaction={editingTransaction}
        open={!!editingTransaction}
        onOpenChange={(open) => !open && setEditingTransaction(null)}
        onSuccess={() => {
          setEditingTransaction(null);
          setRefreshKey((k) => k + 1);
        }}
      />

      <Card>
        <CardHeader>
          <CardTitle>
            All Transactions
            {filters.search && filteredTransactions.length !== transactions.length && (
              <span className="text-sm font-normal text-muted-foreground ml-2">
                ({filteredTransactions.length} of {transactions.length})
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <EmptyState
              title={filters.search ? "No matching transactions" : "No transactions yet"}
              description={filters.search ? `No transactions match "${filters.search}".` : "Start tracking your finances by adding your first income or expense transaction."}
            >
              <div className="flex gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span>Track income</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-red-500" />
                  <span>Monitor expenses</span>
                </div>
              </div>
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2 md:py-3 md:px-4">Date</th>
                    <th className="text-left py-2 px-2 md:py-3 md:px-4">Description</th>
                    <th className="hidden sm:table-cell text-left py-2 px-2 md:py-3 md:px-4">Category</th>
                    <th className="text-right py-2 px-2 md:py-3 md:px-4">Amount</th>
                    <th className="text-right py-2 px-2 md:py-3 md:px-4 w-16 md:w-24">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="border-b hover:bg-muted/50">
                      <td className="py-2 px-2 md:py-3 md:px-4 whitespace-nowrap">
                        <span className="md:hidden">{format(new Date(tx.transaction_date), "dd/MM")}</span>
                        <span className="hidden md:inline">{format(new Date(tx.transaction_date), "dd MMM yyyy")}</span>
                      </td>
                      <td className="py-2 px-2 md:py-3 md:px-4">{tx.description || "-"}</td>
                      <td className="hidden sm:table-cell py-2 px-2 md:py-3 md:px-4">
                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-muted">
                          {tx.category}
                        </span>
                      </td>
                      <td className={`py-2 px-2 md:py-3 md:px-4 text-right font-medium tabular-nums ${getTransactionColorClass(tx.type)}`}>
                        {tx.type === "income" ? "+" : "-"} {formatCurrency(parseFloat(tx.amount), tx.currency)}
                      </td>
                      <td className="py-2 px-2 md:py-3 md:px-4 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 md:h-8 md:w-8"
                            onClick={() => setEditingTransaction(tx)}
                          >
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>

                          <ConfirmDialog
                            trigger={
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-10 w-10 md:h-8 md:w-8 text-destructive hover:text-destructive"
                                disabled={deletingId === tx.id}
                              >
                                {deletingId === tx.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                                <span className="sr-only">Delete</span>
                              </Button>
                            }
                            title="Delete Transaction"
                            description={`Are you sure you want to delete this ${tx.type}? This action cannot be undone.`}
                            confirmText="Delete"
                            destructive
                            onConfirm={() => handleDelete(tx.id)}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
