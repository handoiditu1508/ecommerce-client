import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

// Reuses vite.config.ts (alias "@", envDir "environments"); Vitest runs in mode "test" so `.env.test` is loaded.
export default mergeConfig(viteConfig, defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    css: false,
    // MUI + jsdom renders are slower than unit tests
    testTimeout: 15000,
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "html", "cobertura"],
      reportsDirectory: "coverage",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/test/**",
        "src/**/*.d.ts",
        "src/**/index.ts",
        "src/main.tsx",
        "src/models/**",
        "src/icons/**",
        "src/themes/**",
      ],
    },
  },
}));
