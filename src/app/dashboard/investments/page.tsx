// =============================================================================
// Investments Page (Server Component)
// =============================================================================
// Fetches holdings, stats, and favourites on the server for a fast first paint,
// then hands off to the client component for live refresh, filtering, and CRUD.
// =============================================================================

import { getInvestmentPageData } from "@/actions/investments";
import { getFavouriteStockIds } from "@/actions/favourites";
import { computeGains } from "@/lib/investment";
import InvestmentsClient from "./InvestmentsClient";

// Auth-gated: reads cookies, so always render on demand (no static probe).
export const dynamic = "force-dynamic";

export default async function InvestmentsPage() {
  const [{ investments, stats }, favouriteIds] = await Promise.all([
    getInvestmentPageData(),
    getFavouriteStockIds(),
  ]);

  return (
    <InvestmentsClient
      initialInvestments={investments.map(computeGains)}
      initialStats={stats}
      initialFavouriteIds={favouriteIds}
    />
  );
}
