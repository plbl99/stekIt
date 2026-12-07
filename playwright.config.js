// @ts-check
import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  globalSetup: "./global-setup.js",

  timeout: 120000,

  reporter: "html",
  use: {
    ignoreHTTPSErrors: true,
    trace: "retain-on-failure",
    baseURL: process.env.BASE_URL,
    storageState: "auth/user.json",
    actionTimeout: 35000,
    navigationTimeout: 35000,
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
});
