import { test } from "../src/ui/fixtures/index.js";

test("Расчет финальной суммы", async ({ lkMainPage, langEN }) => {
  const currencyPromise = lkMainPage.waitForCurrencyAvailable();
  const currency = "USD";
  const value = 6000;
  await lkMainPage.goto();
  await currencyPromise;

  await lkMainPage.selectReceiveCurrency(currency);

  const calculatePromise = lkMainPage.waitForCalculateAmount();
  await lkMainPage.fillReceiveAmount(value);
  const { fixedFeeAmount, fixedFeeThreshold } = await calculatePromise;

  await lkMainPage.checkFeeMessage(fixedFeeAmount, fixedFeeThreshold);
  await lkMainPage.checkContinueBtnEnabled();
});
