// =============================================================================
// Transactions Page (Server Component)
// =============================================================================
// Fetches the initial (unfiltered) transactions on the server for a fast first
// paint, then hands off to the client component for filtering and CRUD.
// =============================================================================

import { getTransactions } from "@/actions/transactions";
import TransactionsClient from "./TransactionsClient";
import type { Transaction } from "@/types";

// Auth-gated: reads cookies, so always render on demand (no static probe).
export const dynamic = "force-dynamic";

export default async function TransactionsPage() {
  const result = await getTransactions({ type: "all", category: "all" });
  const initialTransactions = result.success ? (result.data as Transaction[]) : [];
  return <TransactionsClient initialTransactions={initialTransactions} />;
}
