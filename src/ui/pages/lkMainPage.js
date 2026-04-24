import { expect, test } from "@playwright/test";

export class LkMainPage {
  constructor(page) {
    this.page = page;

    this.sendSelect = page.locator('[data-cy="send--input-and-select"]');
    this.receiveSelect = page.locator('[data-cy="receive--input-and-select"]');
    this.continueBtn = page.locator('[data-cy="btn--continue"]');
    this.feeMessage = page.locator("p.t-mini.t-color-secondary");
    this.errorHint = page.locator(
      '[data-cy="hint-message"].hint-message--error',
    );
  }

  /**
   * Переходит на главную страницу личного кабинета (раздел отправки fiat)
   */
  async goto() {
    await test.step("Открыть главную страницу ЛК (fiat / SEND)", async () => {
      await this.page.goto(
        "https://app.stage.p.ab-payments.ru/?paymentCommonType=fiat&direction=SEND",
      );
    });
  }

  /**
   * Регистрирует ожидание ответа /v2/payment/currency/available и возвращает Promise.
   * ВАЖНО: вызывать ДО goto(), чтобы не пропустить запрос.
   * @returns {Promise<object>} payload ответа
   */
  async waitForCurrencyAvailable() {
    return this.page
      .waitForResponse(
        (r) => r.url().includes("/v2/payment/currency/available") && r.ok(),
      )
      .then((r) => r.json())
      .then((body) => body.payload);
  }

  /**
   * Регистрирует ожидание ответа /v1/payment/calculate/amount и возвращает Promise.
   * ВАЖНО: вызывать ДО действия, которое триггерит запрос (fillReceiveAmount).
   * @returns {Promise<object>} payload с полями fixedFeeAmount, fixedFeeThreshold и др.
   */
  async waitForCalculateAmount() {
    return this.page
      .waitForResponse(
        (r) => r.url().includes("/v1/payment/calculate/amount") && r.ok(),
      )
      .then((r) => r.json())
      .then((body) => body.payload);
  }

  /**
   * Выбирает валюту в селекте "Сумма к получению", если она ещё не выбрана
   * @param {string} currency - код валюты, например "USD"
   */
  async selectReceiveCurrency(currency) {
    await test.step(`Выбрать валюту получения: ${currency}`, async () => {
      const current = await this.receiveSelect
        .locator(".el-select__placeholder")
        .first()
        .innerText();

      if (current.trim() !== currency) {
        await this.receiveSelect.click();
        await this.page
          .getByRole("option", { name: currency, exact: true })
          .click();
      }
    });
  }

  /**
   * Вводит сумму в поле "Сумма к получению"
   * @param {number|string} amount - сумма для ввода
   */
  async fillReceiveAmount(amount) {
    await test.step(`Ввести сумму к получению: ${amount}`, async () => {
      await this.receiveSelect.fill(String(amount));
    });
  }

  /**
   * Проверяет текст сообщения о фиксированной комиссии в поле Fee.
   * Сравнивает N1 (fixedFeeAmount) и N2 (fixedFeeThreshold) из ответа /v1/payment/calculate/amount
   * с текстом, отображаемым в интерфейсе.
   * @param {number} fixedFeeAmount - сумма комиссии (N1)
   * @param {number} fixedFeeThreshold - порог суммы (N2)
   */
  async checkFeeMessage(fixedFeeAmount, fixedFeeThreshold) {
    await test.step(`Проверить сообщение о комиссии: N1=${fixedFeeAmount} RUB, N2=${fixedFeeThreshold} RUB`, async () => {
      const fmt = (n) => n.toLocaleString("ru-RU").replace(/\u00a0/g, " ");
      const expected = `Additional flat fee of ${fmt(fixedFeeAmount)} RUB added as the transaction amount is less than ${fmt(fixedFeeThreshold)} RUB`;

      await expect(this.feeMessage).toBeVisible();
      await expect(this.feeMessage).toHaveText(expected);
    });
  }

  /**
   * Проверяет что кнопка "Продолжить" активна
   */
  async checkContinueBtnEnabled() {
    await test.step("Проверить что кнопка 'Продолжить' активна", async () => {
      await expect(this.continueBtn).toBeEnabled();
    });
  }

  /**
   * Проверяет что кнопка "Продолжить" неактивна
   */
  async checkContinueBtnDisabled() {
    await test.step("Проверить что кнопка 'Продолжить' неактивна", async () => {
      await expect(this.continueBtn).toBeDisabled();
    });
  }

  /**
   * Читает текст ошибки минимальной суммы под полем "К оплате" и возвращает число.
   * Например: "Сумма должна быть не менее 415 000 RUB" → 415000
   * @returns {Promise<number>}
   */
  async getErrorHintAmount() {
    return test.step("Получить минимальную сумму из сообщения об ошибке", async () => {
      const text = await this.errorHint.innerText();
      return parseInt(text.replace(/\D/g, ""), 10);
    });
  }

  /**
   * Вводит сумму и дожидается ответа /v1/payment/calculate/amount.
   * Комбинирует waitForCalculateAmount + fillReceiveAmount в один шаг.
   * @param {number|string} amount - сумма для ввода
   * @returns {Promise<object>} payload ответа calculate/amount
   */
  async calculateReceiveAmount(amount) {
    const calculatePromise = this.waitForCalculateAmount();
    await this.fillReceiveAmount(amount);
    return calculatePromise;
  }

  /**
   * Возвращает минимальную сумму отправки для первой валюты из ответа /v2/payment/currency/available.
   * ВАЖНО: вызывать ДО goto(), чтобы не пропустить запрос.
   * @returns {Promise<number>} минимальная сумма в RUB
   */
  async getMinSendAmount() {
    const currencyPayload = await this.waitForCurrencyAvailable();
    return currencyPayload.send.currencySend[0].minAmount;
  }

  /**
   * Проверяет что под полем "К оплате" отображается ошибка с минимальной суммой,
   * и что сумма в сообщении совпадает с ожидаемым значением из API.
   * @param {number} expectedAmount - ожидаемая минимальная сумма из payload API
   */
  async checkMinAmountError(expectedAmount) {
    await expect(this.errorHint).toBeVisible();
    const actualAmount = await this.getErrorHintAmount();
    expect(actualAmount).toBe(expectedAmount);
  }
}
