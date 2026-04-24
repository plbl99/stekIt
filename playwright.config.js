// @ts-check
import { defineConfig, devices } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const STORAGE_STATE = path.join(__dirname, "auth/user.json");

export default defineConfig({
  globalSetup: "./global-setup.js",
  testDir: "./tests",

  fullyParallel: true,

  reporter: "html",
  use: {
    ignoreHTTPSErrors: true,
    trace: "retain-on-failure",
    baseURL: process.env.BASE_URL,
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        storageState: STORAGE_STATE,
      },
    },
  ],
});
