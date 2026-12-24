// =============================================================================
// UI Color Helpers
// =============================================================================
// Centralizes the green/red gain-vs-loss and income-vs-expense color logic
// so it isn't duplicated across components. Classes are dark-mode-safe.
// =============================================================================

/**
 * Tailwind text-color class for a gain/loss value.
 * Positive (gain) → green, negative (loss) → red.
 */
export function getGainColorClass(isPositive: boolean): string {
  return isPositive
    ? "text-green-600 dark:text-green-400"
    : "text-red-600 dark:text-red-400";
}

/**
 * Tailwind text-color class for a transaction by type.
 * Income → green, expense → red.
 */
export function getTransactionColorClass(type: "income" | "expense"): string {
  return getGainColorClass(type === "income");
}

/**
 * Tailwind background-tint class for a gain/loss value (dark-mode-safe).
 */
export function getGainBgClass(isPositive: boolean): string {
  return isPositive
    ? "bg-green-500/10 ring-1 ring-green-500/20"
    : "bg-red-500/10 ring-1 ring-red-500/20";
}
