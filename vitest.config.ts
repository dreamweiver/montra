import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/test/**",
        "src/**/*.test.{ts,tsx}",
        "src/**/*.d.ts",
        "src/components/ui/**",
        "src/db/migrations/**",
        "src/lib/config/**", // static navigation/constants data — no logic to test
      ],
      thresholds: {
        // Global floor: a ratchet that locks in current overall coverage and
        // fails CI if the codebase regresses. Raise these as UI tests are added.
        statements: 48,
        branches: 38,
        functions: 41,
        lines: 48,
        // Core business logic (pure helpers + server actions) must stay >= 80%.
        "src/lib/**/*.ts": {
          statements: 80,
          branches: 80,
          functions: 80,
          lines: 80,
        },
        "src/actions/**/*.ts": {
          statements: 80,
          branches: 80,
          functions: 80,
          lines: 80,
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
