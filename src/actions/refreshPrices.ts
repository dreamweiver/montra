"use server";

// =============================================================================
// Refresh Investment Prices
// =============================================================================
// Fetches live prices from Yahoo Finance for all eligible holdings
// (stock, mutual_fund, crypto with symbols) and updates the DB.
// Stores the price in the quote's native trading currency and aligns the
// holding's currency with it (no forex conversion), so each holding is
// tracked in its own market currency.
// =============================================================================

import { sql } from "@/db/neon";
import { getAuthUser } from "@/actions/auth";
import { LIVE_FETCH_TYPES } from "@/lib/constants";
import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance();

interface QuoteResult {
  regularMarketPrice?: number | null;
  currency?: string;
}

const REFRESH_COOLDOWN_MS = 5 * 60 * 1000;

export async function refreshInvestmentPrices(
  options: { force?: boolean } = {}
): Promise<{ updated: number }> {
  try {
    const user = await getAuthUser();
    if (!user) return { updated: 0 };

    // Skip if prices were refreshed within the cooldown period.
    // `force` bypasses the cooldown for explicit user-initiated refreshes.
    const investments = await sql`
      SELECT id, symbol, type, currency, updated_at FROM investments
      WHERE user_id = ${user.id}
        AND symbol IS NOT NULL
        AND symbol != ''
        AND type = ANY(${LIVE_FETCH_TYPES as unknown as string[]})
      ORDER BY updated_at DESC
    `;

    if (investments.length === 0) return { updated: 0 };

    if (!options.force) {
      const lastUpdate = new Date(investments[0].updated_at).getTime();
      if (Date.now() - lastUpdate < REFRESH_COOLDOWN_MS) {
        return { updated: 0 };
      }
    }

    // Fetch quotes in parallel
    const quotes = new Map<number, { price: number; quoteCurrency: string }>();

    await Promise.all(
      investments.map(async (inv) => {
        try {
          const quote = await yahooFinance.quote(inv.symbol) as QuoteResult;
          if (quote.regularMarketPrice != null) {
            quotes.set(inv.id, {
              price: quote.regularMarketPrice,
              quoteCurrency: (quote.currency || "USD").toUpperCase(),
            });
          }
        } catch {
          // Skip symbols that fail
        }
      })
    );

    if (quotes.size === 0) return { updated: 0 };

    // Store the price in the stock's native trading currency (no forex
    // conversion) and align the holding's currency with the quote currency,
    // so gains are computed and displayed in the stock's own market currency.
    // Non-fetched types (e.g. gold) are untouched and keep their local currency.
    let updated = 0;
    for (const [id, { price, quoteCurrency }] of quotes) {
      await sql`
        UPDATE investments
        SET current_price = ${price},
            currency = ${quoteCurrency},
            market_price = ${price},
            market_currency = ${quoteCurrency},
            updated_at = NOW()
        WHERE id = ${id} AND user_id = ${user.id}
      `;
      updated++;
    }

    return { updated };
  } catch (error) {
    // Log rather than swallow silently — a schema/connection failure here
    // otherwise looks identical to "no updates available" to the caller.
    console.error("refreshInvestmentPrices failed:", error);
    return { updated: 0 };
  }
}
