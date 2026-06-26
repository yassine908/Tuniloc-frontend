import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@toast": fileURLToPath(new URL("./src/components/common/toast/index.jsx", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/tests/setup.js"],
    include: ["src/**/*.{test,spec}.{js,jsx}"],
    exclude: ["e2e/**", "node_modules/**", "dist/**"],
    css: false,
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "./coverage",
      include: [
        "src/components/common/http.jsx",
        "src/components/common/RequireAuth.jsx",
        "src/components/reservations/reservationHelpers.js",
        "src/components/reservations/useReservations.js",
        "src/components/reservations/BookingForm.jsx",
        "src/components/authentication/**/*.{js,jsx}",
        "src/components/PagesAccueil/PageHome/AllHomes.jsx",
        "src/components/PagesAccueil/PageHome/HomeDetails.jsx",
      ],
      exclude: [
        "node_modules/**",
        "dist/**",
        "src/tests/**",
        "src/**/*.css",
        "src/main.jsx",
        "src/App.jsx",
        "**/*.config.js",
      ],
      thresholds: {
        statements: 50,
        branches: 40,
        functions: 45,
        lines: 50,
      },
    },
  },
});