import { expect } from "@playwright/test";

/**
 * Page Object для раздела "Адресный фонд" - "Адреса проживающих"
 */
export class AddressFundPage {
  constructor(page) {
    this.page = page;

    this.residentsAddressesMenuItem = page.getByRole("link", {
      name: /адреса проживающих/i,
    });

    this.addButton = page.locator('button[title="Добавить запись"]');

    this.levelDropdown = page.locator('[role="menu"]:has-text("Район")');
    this.districtLevelOption = page
      .getByRole("menuitem", { name: "Район", exact: true })
      .or(page.getByRole("option", { name: "Район", exact: true }));

    this.addRecordDialog = page.locator(
      '[role="dialog"]:has-text("Район (создание)")',
    );
    this.editRecordDialog = page.locator(
      '[role="dialog"]:has-text("Район (редактирование)")',
    );

    this.dialogTitle = this.addRecordDialog
      .locator(".v-card__title, .dialog-title")
      .or(this.addRecordDialog.getByText(/район.*создание/i));
    this.editDialogTitle = this.editRecordDialog
      .locator(".v-card__title, .dialog-title")
      .or(this.editRecordDialog.getByText(/район.*редактирование/i));

    this.districtNameField = page
      .locator('[role="dialog"]')
      .getByLabel(/название района/i);
    this.districtCodeField = page
      .locator('[role="dialog"]')
      .getByLabel(/номер в списке/i);

    this.saveButton = this.addRecordDialog.getByRole("button", {
      name: "Внести",
    });
    this.cancelButton = this.addRecordDialog.getByRole("button", {
      name: "Отмена",
    });

    this.editSaveButton = this.editRecordDialog.getByRole("button", {
      name: "Сохранить",
    });
    this.editCancelButton = this.editRecordDialog.getByRole("button", {
      name: "Отмена",
    });

    this.recordsTable = page.locator("table, [role='table']");

    this.deleteButton = page.locator('button[title*="Удалить" i]');
    this.deleteConfirmDialog = page.locator(
      '[role="dialog"]:has-text("Вы уверены")',
    );
    this.deleteConfirmButton = this.deleteConfirmDialog.getByRole("button", {
      name: "Да",
    });
    this.deleteCancelButton = this.deleteConfirmDialog.getByRole("button", {
      name: "Нет",
    });
  }

  async navigateToResidentsAddresses() {
    await this.page.goto("/passport");
    await this.page.waitForLoadState("networkidle");
    await this.residentsAddressesMenuItem.click();
    await this.page.waitForLoadState("networkidle");
  }

  async openAddDistrictDialog() {
    await this.addButton.click();
    await expect(this.levelDropdown).toBeVisible();
    await this.districtLevelOption.click();
  }

  async verifyDialogStructure() {
    await expect(this.addRecordDialog).toBeVisible();
    await expect(this.dialogTitle).toBeVisible();
    await expect(this.dialogTitle).not.toBeEmpty();

    await expect(this.districtNameField).toBeVisible();
    await expect(this.districtNameField).toBeEditable();
    await expect(this.districtCodeField).toBeVisible();
    await expect(this.districtCodeField).toBeEditable();

    await expect(this.saveButton).toBeVisible();
    await expect(this.cancelButton).toBeVisible();
    await expect(this.cancelButton).toBeEnabled();
  }

  async fillDistrictForm(name, code) {
    await this.districtNameField.fill(name);
    if (code) {
      await this.districtCodeField.click();
      await this.page.keyboard.press("Control+A");
      await this.page.keyboard.press("Backspace");
      await this.districtCodeField.pressSequentially(code);
    }
  }

  async saveRecord() {
    await expect(this.saveButton).toBeEnabled();
    await this.saveButton.click();
    await expect(this.addRecordDialog).toBeHidden();
  }

  async addNewDistrict(name, code) {
    await this.openAddDistrictDialog();
    await this.page.waitForTimeout(1000);
    await this.fillDistrictForm(name, code);
    await this.saveRecord();
    await this.page.waitForTimeout(2000);
  }

  findRecordByName(name) {
    return this.recordsTable.locator("tr").filter({ hasText: name });
  }

  async openEditDialogForRecord(recordName) {
    const recordRow = this.findRecordByName(recordName);
    await expect(recordRow).toBeVisible();
    await recordRow.locator('button[data-cy="btn-edit"]').click();
    await expect(this.editRecordDialog).toBeVisible();
  }

  async selectRecordForDeletion(recordName) {
    const recordRow = this.findRecordByName(recordName);
    await expect(recordRow).toBeVisible();

    const checkbox = recordRow.locator(
      'input[type="checkbox"][data-cy="checkbox"]',
    );
    await expect(checkbox).toBeVisible();
    if (!(await checkbox.isChecked())) {
      await checkbox.click({ force: true });
      await this.page.waitForTimeout(500);
    }
  }

  async verifyDeleteConfirmDialog() {
    await expect(this.deleteConfirmDialog).toBeVisible();
    await expect(this.deleteConfirmButton).toBeVisible();
    await expect(this.deleteConfirmButton).toBeEnabled();
    await expect(this.deleteCancelButton).toBeVisible();
    await expect(this.deleteCancelButton).toBeEnabled();
  }

  async getDeleteConfirmText() {
    return await this.deleteConfirmDialog.textContent();
  }

  async confirmDeletion() {
    await this.deleteConfirmButton.click();
    await expect(this.deleteConfirmDialog).toBeHidden();
  }

  async verifyRecordDeleted(recordName) {
    await expect(this.findRecordByName(recordName)).toBeHidden();
  }

  async verifyRecordExists(recordName) {
    await expect(this.findRecordByName(recordName)).toBeVisible();
  }
}
