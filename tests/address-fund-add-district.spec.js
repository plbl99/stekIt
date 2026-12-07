import { test, expect } from "../src/fixtures/addressFund.js";

test.describe("Адресный фонд - Добавление района", () => {
  test("Диалог добавления района и появление записи в таблице", async ({
    addressFundPage,
  }) => {
    const districtName = `Add${Date.now()}`;
    const numList = "999";

    await test.step("Переход в раздел 'Адреса проживающих'", async () => {
      await addressFundPage.navigateToResidentsAddresses();
    });

    await test.step("Открытие диалога добавления района", async () => {
      await addressFundPage.openAddDistrictDialog();
    });

    await test.step("Проверка диалогового окна", async () => {
      await addressFundPage.verifyDialogStructure();
    });

    await test.step("Сохранение записи", async () => {
      await addressFundPage.fillDistrictForm(districtName, numList);
      await addressFundPage.saveRecord();
    });

    await test.step("Проверка появления записи в таблице", async () => {
      await addressFundPage.verifyRecordExists(districtName);
    });

    await test.step("Удаление тестовой записи", async () => {
      await addressFundPage.selectRecordForDeletion(districtName);
      await addressFundPage.deleteButton.click();
      await addressFundPage.confirmDeletion();
    });
  });

  test("Отмена добавления района не создаёт запись", async ({
    addressFundPage,
  }) => {
    const districtName = `CancelAdd${Date.now()}`;

    await test.step("Переход в раздел и открытие диалога", async () => {
      await addressFundPage.navigateToResidentsAddresses();
      await addressFundPage.openAddDistrictDialog();
    });

    await test.step("Заполнение формы", async () => {
      await addressFundPage.fillDistrictForm(districtName, "997");
    });

    await test.step("Отмена добавления", async () => {
      await addressFundPage.cancelButton.click();
      await expect(addressFundPage.addRecordDialog).toBeHidden();
    });

    await test.step("Запись не появилась в таблице", async () => {
      await expect(
        addressFundPage.findRecordByName(districtName),
      ).toBeHidden();
    });
  });
});
