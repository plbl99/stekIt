import { test, expect } from "../src/fixtures/addressFund.js";

test.describe("Адресный фонд - Удаление района", () => {


  test("Удаление записи района", async ({ addressFundPage }) => {
    const districtName = `DeleteTest${Date.now()}`;

    await test.step("Создаем тестовую запись", async () => {
      await addressFundPage.navigateToResidentsAddresses();
      await addressFundPage.addNewDistrict(districtName, "999");
    });

    await test.step("Проверяем, что запись создана", async () => {
      await addressFundPage.verifyRecordExists(districtName);
    });

    await test.step("Выбираем запись через чекбокс", async () => {
      await addressFundPage.selectRecordForDeletion(districtName);
    });

    await test.step("Открываем диалог удаления", async () => {
      await expect(addressFundPage.deleteButton).toBeVisible();
      await addressFundPage.deleteButton.click();
    });

    await test.step("Проверяем диалог подтверждения", async () => {
      await addressFundPage.verifyDeleteConfirmDialog();
      const confirmText = await addressFundPage.getDeleteConfirmText();
      expect(confirmText).toContain("Вы уверены");
      expect(confirmText).toContain("1");
    });

    await test.step("Подтверждаем удаление", async () => {
      await addressFundPage.confirmDeletion();
    });

    await test.step("Проверяем, что запись удалена", async () => {
      await addressFundPage.verifyRecordDeleted(districtName);
    });
  });

  test("Отмена удаления оставляет запись", async ({ addressFundPage }) => {
    const districtName = `CancelDelete${Date.now()}`;

    await test.step("Создаем тестовую запись", async () => {
      await addressFundPage.navigateToResidentsAddresses();
      await addressFundPage.addNewDistrict(districtName, "996");
    });

    await test.step("Открываем диалог удаления и отменяем", async () => {
      await addressFundPage.selectRecordForDeletion(districtName);
      await addressFundPage.deleteButton.click();
      await addressFundPage.verifyDeleteConfirmDialog();
      await addressFundPage.deleteCancelButton.click();
      await expect(addressFundPage.deleteConfirmDialog).toBeHidden();
    });

    await test.step("Запись осталась в таблице", async () => {
      await addressFundPage.verifyRecordExists(districtName);
    });

    await test.step("Удаляем тестовую запись", async () => {
      await addressFundPage.selectRecordForDeletion(districtName);
      await addressFundPage.deleteButton.click();
      await addressFundPage.confirmDeletion();
    });
  });
});
