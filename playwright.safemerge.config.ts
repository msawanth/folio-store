import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: ["tests/generated/**/*.spec.ts"],
  timeout: 60000,
  retries: 0,
  reporter: "list",
  // Spec files run in parallel across workers; tests inside one file stay in
  // order, so a file that logs in once and reuses the session still works.
  workers: 1,
  fullyParallel: false,
  use: {
    baseURL: process.env.BASE_URL ?? "https://folio-store-five.vercel.app",
    headless: true,
    // A screenshot at the moment of failure is the fastest way to see why a
    // test broke — it travels into the dashboard and stays useful in the repo.
    screenshot: "only-on-failure",
  },
});
