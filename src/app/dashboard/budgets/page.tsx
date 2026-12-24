// =============================================================================
// Budgets Page (Server Component)
// =============================================================================
// Fetches budget data on the server for a fast first paint, then hands off to
// the client component for the interactive form. loading.tsx covers the
// Suspense fallback.
// =============================================================================

import { getBudgetPageData } from "@/actions/budgets";
import BudgetsClient from "./BudgetsClient";

// Auth-gated: reads cookies, so always render on demand (no static probe).
export const dynamic = "force-dynamic";

export default async function BudgetsPage() {
  const initialData = await getBudgetPageData();
  return <BudgetsClient initialData={initialData} />;
}
