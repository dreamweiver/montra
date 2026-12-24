import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChartTooltip } from "./ChartTooltip";
import { formatCurrency } from "@/lib/utils";

describe("ChartTooltip", () => {
  it("renders nothing when inactive", () => {
    const { container } = render(
      <ChartTooltip active={false} payload={[{ name: "Income", value: 100 }]} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when payload is empty", () => {
    const { container } = render(<ChartTooltip active payload={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the label, series name, and formatted value when active", () => {
    render(
      <ChartTooltip
        active
        label="Apr 2026"
        payload={[{ name: "Income", value: 5000, color: "#16a34a" }]}
      />
    );
    expect(screen.getByText("Apr 2026")).toBeInTheDocument();
    expect(screen.getByText("Income")).toBeInTheDocument();
    expect(screen.getByText(formatCurrency(5000))).toBeInTheDocument();
  });

  it("renders a row per payload entry", () => {
    render(
      <ChartTooltip
        active
        payload={[
          { name: "Income", value: 5000, color: "#16a34a" },
          { name: "Expense", value: 3000, color: "#dc2626" },
        ]}
      />
    );
    expect(screen.getByText("Income")).toBeInTheDocument();
    expect(screen.getByText("Expense")).toBeInTheDocument();
  });

  it("uses the slice name (payload.name) when useItemName is set", () => {
    render(
      <ChartTooltip
        active
        useItemName
        payload={[{ name: "value", value: 200, payload: { name: "Food", fill: "#ef4444" } }]}
      />
    );
    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.queryByText("value")).not.toBeInTheDocument();
  });

  it("formats the value in the provided currency", () => {
    render(
      <ChartTooltip
        active
        currency="USD"
        payload={[{ name: "Total", value: 1234 }]}
      />
    );
    expect(screen.getByText(formatCurrency(1234, "USD"))).toBeInTheDocument();
  });
});
