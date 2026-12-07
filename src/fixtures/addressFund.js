import { test as base, expect } from "@playwright/test";
import { AddressFundPage } from "../ui/pages/addressFundPage.js";

export const test = base.extend({
  addressFundPage: async ({ page }, use) => {
    await use(new AddressFundPage(page));
  },
});

export { expect };
