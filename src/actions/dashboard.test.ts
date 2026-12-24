import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockSql, mockGetAuthUser } = vi.hoisted(() => ({
  mockSql: vi.fn(),
  mockGetAuthUser: vi.fn(),
}));

vi.mock("@/db/neon", () => ({ sql: mockSql }));
vi.mock("@/actions/auth", () => ({ getAuthUser: mockGetAuthUser }));

import { getDashboardSummary, getDashboardCharts } from "@/actions/dashboard";

describe("getDashboardSummary", () => {
  const mockUser = { id: "user-123" };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAuthUser.mockResolvedValue(mockUser);
  });

  // sql call order inside getDashboardSummary: stats, budgets, budgetSpent, investments
  function setupSummarySql(overrides: Partial<{
    stats: Record<string, string>[];
    budgets: Record<string, string>[];
    budgetSpent: Record<string, string>[];
    investments: Record<string, string | null>[];
  }> = {}) {
    const defaults = {
      stats: [{ total_income: "0", total_expense: "0", transaction_count: "0", income_count: "0", expense_count: "0" }],
      budgets: [],
      budgetSpent: [{ total: "0" }],
      investments: [{ holding_count: "0", total_invested: null, total_current: "0" }],
    };
    const data = { ...defaults, ...overrides };
    mockSql
      .mockResolvedValueOnce(data.stats)
      .mockResolvedValueOnce(data.budgets)
      .mockResolvedValueOnce(data.budgetSpent)
      .mockResolvedValueOnce(data.investments);
  }

  it("returns empty data when user is not authenticated", async () => {
    mockGetAuthUser.mockResolvedValue(null);

    const result = await getDashboardSummary();

    expect(result.stats.totalIncome).toBe(0);
    expect(result.stats.totalExpense).toBe(0);
    expect(result.budgetStatus).toBeNull();
    expect(result.investmentStats).toBeNull();
    expect(mockSql).not.toHaveBeenCalled();
  });

  it("aggregates stats for an authenticated user", async () => {
    setupSummarySql({
      stats: [{ total_income: "5000", total_expense: "3000", transaction_count: "10", income_count: "4", expense_count: "6" }],
    });

    const result = await getDashboardSummary();

    expect(result.stats.totalIncome).toBe(5000);
    expect(result.stats.totalExpense).toBe(3000);
    expect(result.stats.balance).toBe(2000);
    expect(result.stats.transactionCount).toBe(10);
  });

  it("includes budget status when a budget exists", async () => {
    setupSummarySql({
      budgets: [{ monthly_limit: "50000", currency: "INR" }],
      budgetSpent: [{ total: "25000" }],
    });

    const result = await getDashboardSummary();

    expect(result.budgetStatus).not.toBeNull();
    expect(result.budgetStatus!.hasBudget).toBe(true);
    expect(result.budgetStatus!.limit).toBe(50000);
    expect(result.budgetStatus!.spent).toBe(25000);
    expect(result.budgetStatus!.percentage).toBe(50);
  });

  it("returns null budget status when no budget set", async () => {
    setupSummarySql();
    const result = await getDashboardSummary();
    expect(result.budgetStatus).toBeNull();
  });

  it("includes investment stats when holdings exist", async () => {
    setupSummarySql({
      investments: [{ holding_count: "3", total_invested: "100000", total_current: "120000" }],
    });

    const result = await getDashboardSummary();

    expect(result.investmentStats).not.toBeNull();
    expect(result.investmentStats!.holdingCount).toBe(3);
    expect(result.investmentStats!.totalInvested).toBe(100000);
    expect(result.investmentStats!.currentValue).toBe(120000);
  });

  it("returns null investment stats when no holdings", async () => {
    setupSummarySql();
    const result = await getDashboardSummary();
    expect(result.investmentStats).toBeNull();
  });
});

describe("getDashboardCharts", () => {
  const mockUser = { id: "user-123" };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAuthUser.mockResolvedValue(mockUser);
  });

  // sql call order inside getDashboardCharts: spending, trend, recent
  function setupChartsSql(overrides: Partial<{
    spending: Record<string, string>[];
    trend: Record<string, string>[];
    recent: Record<string, string>[];
  }> = {}) {
    const defaults = { spending: [], trend: [], recent: [] };
    const data = { ...defaults, ...overrides };
    mockSql
      .mockResolvedValueOnce(data.spending)
      .mockResolvedValueOnce(data.trend)
      .mockResolvedValueOnce(data.recent);
  }

  it("returns empty data when user is not authenticated", async () => {
    mockGetAuthUser.mockResolvedValue(null);

    const result = await getDashboardCharts();

    expect(result.spending).toEqual([]);
    expect(result.trend).toEqual([]);
    expect(result.recentTransactions).toEqual([]);
    expect(mockSql).not.toHaveBeenCalled();
  });

  it("maps spending, trend, and recent transactions", async () => {
    setupChartsSql({
      spending: [{ category: "Food", total: "1500", color: "#ef4444", icon: "🍕" }],
      trend: [{ month: "Apr 2026", income: "5000", expense: "3000" }],
      recent: [{ id: "1", amount: "100", type: "expense", description: "Lunch", category: "Food", transaction_date: "2026-04-01" }],
    });

    const result = await getDashboardCharts();

    expect(result.spending).toHaveLength(1);
    expect(result.spending[0].category).toBe("Food");
    expect(result.spending[0].percentage).toBe(100);
    expect(result.trend).toHaveLength(1);
    expect(result.trend[0].income).toBe(5000);
    expect(result.recentTransactions).toHaveLength(1);
  });

  it("defaults category color and icon when missing", async () => {
    setupChartsSql({
      spending: [{ category: "", total: "200", color: null as unknown as string, icon: null as unknown as string }],
    });

    const result = await getDashboardCharts();

    expect(result.spending[0].category).toBe("Uncategorized");
    expect(result.spending[0].color).toBe("#6b7280");
    expect(result.spending[0].icon).toBe("📦");
  });
});
