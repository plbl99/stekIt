import { test } from "../src/ui/fixtures/index.js";

const TEST_DATA = {
  receiveCurrency: "USD",
  receiveAmount: 6000,
};

test("Расчет финальной суммы", async ({ lkMainPage, langEN }) => {
  await lkMainPage.goto();
  await lkMainPage.waitForCurrencyAvailable();

  await lkMainPage.selectReceiveCurrency(TEST_DATA.receiveCurrency);

  const calculationResult = await lkMainPage.calculateReceiveAmount(
    TEST_DATA.receiveAmount,
  );

  await lkMainPage.checkFeeMessage(
    calculationResult.fixedFeeAmount,
    calculationResult.fixedFeeThreshold,
  );

  await lkMainPage.checkContinueBtnEnabled();
});
