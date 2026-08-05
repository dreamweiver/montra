import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockSql, mockGetAuthUser, mockYahooQuote } = vi.hoisted(() => ({
  mockSql: vi.fn(),
  mockGetAuthUser: vi.fn(),
  mockYahooQuote: vi.fn(),
}));

vi.mock("@/db/neon", () => ({ sql: mockSql }));
vi.mock("@/actions/auth", () => ({ getAuthUser: mockGetAuthUser }));
vi.mock("yahoo-finance2", () => ({
  default: class {
    quote = mockYahooQuote;
  },
}));

import { refreshInvestmentPrices } from "@/actions/refreshPrices";

describe("refreshInvestmentPrices", () => {
  const mockUser = { id: "user-123" };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAuthUser.mockResolvedValue(mockUser);
  });

  it("should return 0 when user is not authenticated", async () => {
    mockGetAuthUser.mockResolvedValue(null);
    const result = await refreshInvestmentPrices();
    expect(result).toEqual({ updated: 0 });
  });

  it("should return 0 when no eligible investments exist", async () => {
    mockSql.mockResolvedValue([]);
    const result = await refreshInvestmentPrices();
    expect(result).toEqual({ updated: 0 });
  });

  it("should skip refresh within cooldown period", async () => {
    mockSql.mockResolvedValue([
      { id: 1, symbol: "AAPL", type: "stock", currency: "USD", updated_at: new Date().toISOString() },
    ]);

    const result = await refreshInvestmentPrices();
    expect(result).toEqual({ updated: 0 });
    expect(mockYahooQuote).not.toHaveBeenCalled();
  });

  it("should bypass cooldown when force is true", async () => {
    mockSql
      .mockResolvedValueOnce([
        { id: 1, symbol: "AAPL", type: "stock", currency: "USD", updated_at: new Date().toISOString() },
      ])
      .mockResolvedValue([]);

    mockYahooQuote.mockResolvedValue({ regularMarketPrice: 180, currency: "USD" });

    const result = await refreshInvestmentPrices({ force: true });
    expect(result).toEqual({ updated: 1 });
    expect(mockYahooQuote).toHaveBeenCalledWith("AAPL");
  });

  it("should fetch and update prices after cooldown", async () => {
    const oldDate = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    mockSql
      .mockResolvedValueOnce([
        { id: 1, symbol: "AAPL", type: "stock", currency: "USD", updated_at: oldDate },
      ])
      .mockResolvedValue([]);

    mockYahooQuote.mockResolvedValue({ regularMarketPrice: 180, currency: "USD" });

    const result = await refreshInvestmentPrices();
    expect(result).toEqual({ updated: 1 });
    // Native price + currency should be persisted (no conversion applied).
    const updateCall = mockSql.mock.calls.find((args) =>
      Array.isArray(args[0]) && args[0].some((s: string) => typeof s === "string" && s.includes("market_price"))
    );
    expect(updateCall).toBeDefined();
    // Bind values include the native price and native currency.
    expect(updateCall).toEqual(expect.arrayContaining([180, "USD"]));
  });

  it("stores the native quote currency without forex conversion", async () => {
    const oldDate = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    mockSql
      .mockResolvedValueOnce([
        { id: 1, symbol: "AAPL", type: "stock", currency: "INR", updated_at: oldDate },
      ])
      .mockResolvedValue([]);

    // Holding is stored as INR but the stock trades in USD.
    mockYahooQuote.mockResolvedValue({ regularMarketPrice: 180, currency: "USD" });

    const result = await refreshInvestmentPrices();
    expect(result).toEqual({ updated: 1 });
    // No forex pair should be requested — only the stock symbol itself.
    expect(mockYahooQuote).toHaveBeenCalledTimes(1);
    expect(mockYahooQuote).toHaveBeenCalledWith("AAPL");
    expect(mockYahooQuote).not.toHaveBeenCalledWith("USDINR=X");
    // The UPDATE should store the native price (180) and flip currency to USD.
    const updateCall = mockSql.mock.calls.find((args) =>
      Array.isArray(args[0]) && args[0].some((s: string) => typeof s === "string" && s.includes("current_price"))
    );
    expect(updateCall).toEqual(expect.arrayContaining([180, "USD"]));
  });

  it("should handle quote fetch failure gracefully", async () => {
    const oldDate = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    mockSql
      .mockResolvedValueOnce([
        { id: 1, symbol: "INVALID", type: "stock", currency: "USD", updated_at: oldDate },
      ])
      .mockResolvedValue([]);

    mockYahooQuote.mockRejectedValue(new Error("Symbol not found"));

    const result = await refreshInvestmentPrices();
    expect(result).toEqual({ updated: 0 });
  });

  it("should return 0 on unexpected error", async () => {
    mockSql.mockRejectedValue(new Error("DB connection failed"));
    const result = await refreshInvestmentPrices();
    expect(result).toEqual({ updated: 0 });
  });
});
