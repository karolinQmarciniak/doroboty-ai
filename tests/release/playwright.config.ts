import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: "rollback.spec.ts",
  workers: 1,
  outputDir: "../../test-results/rollback",
  timeout: 60000,
  reporter: "list",
});
