import { test as base } from "@playwright/test";
import { LkMainPage } from "../pages/lkMainPage.js";

export const test = base.extend({
  lkMainPage: async ({ page }, use) => {
    await use(new LkMainPage(page));
  },

  // Устанавливает язык приложения на EN только через localStorage (сервер не меняется, безопасно для параллельного выполнения)

  langEN: [
    async ({ page }, use) => {
      await page.addInitScript(() => {
        localStorage.setItem("lang", "en");
      });
      await use();
    },
    { auto: false },
  ],
});

export { expect } from "@playwright/test";
