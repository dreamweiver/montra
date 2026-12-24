import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("@/lib/utils", () => ({
  formatCurrency: (amount: number, currency?: string) =>
    `${currency ?? "₹"} ${amount}`,
  cn: (...args: string[]) => args.join(" "),
}));

import InvestmentCardList from "./InvestmentCardList";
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

describe("InvestmentCardList", () => {
  const handlers = () => ({
    onToggleFavourite: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
  });

  it("renders name, symbol and type label", () => {
    render(
      <InvestmentCardList investments={[inv()]} favouriteIds={[]} {...handlers()} />
    );
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("ACME")).toBeInTheDocument();
    expect(screen.getByText("Stock")).toBeInTheDocument();
  });

  it("shows a positive gain with + prefix and green color", () => {
    render(
      <InvestmentCardList investments={[inv()]} favouriteIds={[]} {...handlers()} />
    );
    const gain = screen.getByText(/\+USD 200.*\+20\.00%/);
    expect(gain.className).toContain("text-green-600");
  });

  it("shows a loss without + prefix and red color", () => {
    render(
      <InvestmentCardList
        investments={[inv({ gain_loss: -150, gain_percentage: -15 })]}
        favouriteIds={[]}
        {...handlers()}
      />
    );
    const gain = screen.getByText(/USD -150.*-15\.00%/);
    expect(gain.className).toContain("text-red-600");
  });

  it("fires edit and delete handlers with the right arguments", () => {
    const h = handlers();
    render(<InvestmentCardList investments={[inv()]} favouriteIds={[]} {...h} />);

    fireEvent.click(screen.getByRole("button", { name: /edit/i }));
    expect(h.onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    expect(h.onDelete).toHaveBeenCalledWith(1);
  });

  it("shows the favourite button only for stocks and toggles it", () => {
    const h = handlers();
    render(<InvestmentCardList investments={[inv()]} favouriteIds={[]} {...h} />);
    fireEvent.click(screen.getByRole("button", { name: /fav/i }));
    expect(h.onToggleFavourite).toHaveBeenCalledWith(1);
  });

  it("hides the favourite button for non-stock holdings", () => {
    render(
      <InvestmentCardList
        investments={[inv({ type: "gold", symbol: null })]}
        favouriteIds={[]}
        {...handlers()}
      />
    );
    expect(screen.queryByRole("button", { name: /fav/i })).not.toBeInTheDocument();
  });
});
