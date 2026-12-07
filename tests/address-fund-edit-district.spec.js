import { test, expect } from "../src/fixtures/addressFund.js";

test.describe("Редактирование района", () => {
  test("Добавление и редактирование записи района", async ({
    addressFundPage,
  }) => {
    const testRecordName = `TD${Date.now()}`;
    const newName = `${testRecordName}_Edited`;

    await test.step("Переход в раздел", async () => {
      await addressFundPage.navigateToResidentsAddresses();
    });

    await test.step("Добавление новой записи", async () => {
      await addressFundPage.addNewDistrict(testRecordName, "998");
    });

    await test.step("Проверка добавления", async () => {
      await addressFundPage.verifyRecordExists(testRecordName);
    });

    await test.step("Открытие редактирования", async () => {
      await addressFundPage.openEditDialogForRecord(testRecordName);
    });

    await test.step("Проверка диалога редактирования", async () => {
      await expect(addressFundPage.editRecordDialog).toBeVisible();
      await expect(addressFundPage.editDialogTitle).toContainText(
        "редактирование",
      );
      await expect(addressFundPage.districtNameField).toHaveValue(
        testRecordName,
      );
      await expect(addressFundPage.editSaveButton).toBeDisabled();
      await expect(addressFundPage.editCancelButton).toBeEnabled();
    });

    await test.step("Редактирование записи", async () => {
      await addressFundPage.districtNameField.clear();
      await addressFundPage.districtNameField.fill(newName);
      await expect(addressFundPage.editSaveButton).toBeDisabled();

      await addressFundPage.districtCodeField.click();
      await expect(addressFundPage.editSaveButton).toBeEnabled();

      await addressFundPage.editSaveButton.click();
      await expect(addressFundPage.editRecordDialog).toBeHidden();
    });

    await test.step("Проверка изменений", async () => {
      await addressFundPage.verifyRecordExists(newName);
    });

    await test.step("Удаление тестовой записи", async () => {
      await addressFundPage.selectRecordForDeletion(newName);
      await addressFundPage.deleteButton.click();
      await addressFundPage.confirmDeletion();
    });
  });
});
