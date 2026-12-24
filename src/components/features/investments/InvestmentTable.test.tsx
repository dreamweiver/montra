import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";

vi.mock("@/lib/utils", () => ({
  formatCurrency: (amount: number, currency?: string) =>
    `${currency ?? "₹"} ${amount}`,
  cn: (...args: string[]) => args.join(" "),
}));

import InvestmentTable from "./InvestmentTable";
import type { InvestmentWithGains } from "@/types";

const inv = (over: Partial<InvestmentWithGains> = {}): InvestmentWithGains => ({
  id: 1,
  user_id: "u1",
  name: "Acme Corp",
  symbol: "ACME",
  type: "stock",
  quantity: "10",
  purchase_price: "100",
  current_price: "120",
  currency: "USD",
  market_price: null,
  market_currency: null,
  purchase_date: "2026-01-01",
  notes: null,
  created_at: "2026-01-01",
  updated_at: "2026-01-01",
  invested_amount: 1000,
  current_value: 1200,
  gain_loss: 200,
  gain_percentage: 20,
  ...over,
});

const handlers = () => ({
  onToggleFavourite: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
});

describe("InvestmentTable", () => {
  it("renders the column headers", () => {
    render(<InvestmentTable investments={[]} favouriteIds={[]} {...handlers()} />);
    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("Gain/Loss")).toBeInTheDocument();
    expect(screen.getByText("Gain %")).toBeInTheDocument();
  });

  it("renders a holding row with name, symbol and type label", () => {
    render(<InvestmentTable investments={[inv()]} favouriteIds={[]} {...handlers()} />);
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("ACME")).toBeInTheDocument();
    expect(screen.getByText("Stock")).toBeInTheDocument();
  });

  it("colors a positive gain green with a + prefix", () => {
    render(<InvestmentTable investments={[inv()]} favouriteIds={[]} {...handlers()} />);
    const gainCell = screen.getByText(/\+USD 200/);
    expect(gainCell.className).toContain("text-green-600");
    expect(screen.getByText("+20.00%").className).toContain("text-green-600");
  });

  it("colors a loss red without a + prefix", () => {
    render(
      <InvestmentTable
        investments={[inv({ gain_loss: -200, gain_percentage: -20 })]}
        favouriteIds={[]}
        {...handlers()}
      />
    );
    expect(screen.getByText(/USD -200/).className).toContain("text-red-600");
    expect(screen.getByText("-20.00%").className).toContain("text-red-600");
  });

  it("wires up edit, delete and favourite actions", () => {
    const h = handlers();
    render(<InvestmentTable investments={[inv()]} favouriteIds={[]} {...h} />);
    const row = screen.getByText("Acme Corp").closest("tr") as HTMLElement;
    const buttons = within(row).getAllByRole("button");
    // Order: favourite (stock only), edit, delete.
    fireEvent.click(buttons[0]);
    expect(h.onToggleFavourite).toHaveBeenCalledWith(1);
    fireEvent.click(buttons[1]);
    expect(h.onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
    fireEvent.click(buttons[2]);
    expect(h.onDelete).toHaveBeenCalledWith(1);
  });

  it("omits the favourite action for non-stock holdings", () => {
    const h = handlers();
    render(
      <InvestmentTable
        investments={[inv({ type: "gold", symbol: null })]}
        favouriteIds={[]}
        {...h}
      />
    );
    const row = screen.getByText("Acme Corp").closest("tr") as HTMLElement;
    // Only edit + delete remain.
    expect(within(row).getAllByRole("button")).toHaveLength(2);
  });
});
