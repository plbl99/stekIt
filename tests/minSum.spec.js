import { test, expect } from "../src/ui/fixtures/index.js";

test("Минимальная сумма платежа", async ({ lkMainPage }) => {
  const currencyPromise = lkMainPage.waitForCurrencyAvailable();
  await lkMainPage.goto();

  const currency = "USD";
  const value = 2000;
  const currencyPayload = await currencyPromise;
  const minAmount = currencyPayload.send.currencySend[0].minAmount;

  await lkMainPage.selectReceiveCurrency(currency);
  await lkMainPage.fillReceiveAmount(value);

  await expect(lkMainPage.errorHint).toBeVisible();

  const hintAmount = await lkMainPage.getErrorHintAmount();
  expect(hintAmount).toBe(minAmount);

  await lkMainPage.checkContinueBtnDisabled();
});
