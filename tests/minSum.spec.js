import { test, expect } from "../src/ui/fixtures/index.js";

const TEST_DATA = {
  receiveCurrency: "USD",
  receiveAmount: 2000,
};

test("Минимальная сумма платежа", async ({ lkMainPage }) => {
  await lkMainPage.goto();

  const minAmount = await lkMainPage.getMinSendAmount();

  await lkMainPage.selectReceiveCurrency(TEST_DATA.receiveCurrency);
  await lkMainPage.fillReceiveAmount(TEST_DATA.receiveAmount);

  await lkMainPage.checkMinAmountError(minAmount);
  await lkMainPage.checkContinueBtnDisabled();
});
