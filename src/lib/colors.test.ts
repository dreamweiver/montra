import { describe, it, expect } from "vitest";
import { getGainColorClass, getTransactionColorClass, getGainBgClass } from "./colors";

describe("getGainColorClass", () => {
  it("returns green for positive", () => {
    expect(getGainColorClass(true)).toBe("text-green-600 dark:text-green-400");
  });
  it("returns red for negative", () => {
    expect(getGainColorClass(false)).toBe("text-red-600 dark:text-red-400");
  });
});

describe("getTransactionColorClass", () => {
  it("returns green for income", () => {
    expect(getTransactionColorClass("income")).toBe("text-green-600 dark:text-green-400");
  });
  it("returns red for expense", () => {
    expect(getTransactionColorClass("expense")).toBe("text-red-600 dark:text-red-400");
  });
});

describe("getGainBgClass", () => {
  it("returns green tint for positive", () => {
    expect(getGainBgClass(true)).toContain("bg-green-500/10");
  });
  it("returns red tint for negative", () => {
    expect(getGainBgClass(false)).toContain("bg-red-500/10");
  });
});
