import { expect, Locator, Page } from '@playwright/test';

export class CmsContentCrudPage {
  constructor(private readonly page: Page) {}

  async openHomeContentList(): Promise<void> {
    try {
      await this.page.goto('https://cms.gctp.in/chennai-Cms', {
        waitUntil: 'domcontentloaded',
      });

      const popupCloseButton = this.page.getByRole('button', { name: '✕' });
      if (await popupCloseButton.isVisible().catch(() => false)) {
        await popupCloseButton.click();
      }

      await expect(this.page.getByRole('heading', { name: 'Content List' })).toBeVisible();
    } catch (error) {
      throw new Error(`Failed to open CMS Home content list: ${this.errorMessage(error)}`);
    }
  }

  async createTrafficUpdate(title: string, body: string): Promise<void> {
    try {
      await this.page.getByRole('button', { name: 'New Content' }).click();
      await this.page.getByRole('combobox').nth(2).selectOption('TRAFFIC UPDATES');
      await this.page.getByRole('textbox', { name: 'Title*: Tamil Title*:' }).fill(title);
      await this.page.locator('.ql-editor').first().fill(body);
      await this.page.locator('#title').nth(1).fill(title);
      await this.page.locator('.ql-editor.ql-blank').first().fill(body);
      await this.page.getByRole('button', { name: 'Save' }).click();
      await expect(this.page.getByRole('alert')).toContainText(/Details Saved Successfully/i);
      await expect(this.getContentRow(title)).toHaveCount(1);
    } catch (error) {
      throw new Error(`Failed to create traffic update "${title}": ${this.errorMessage(error)}`);
    }
  }

  getContentRow(title: string): Locator {
    return this.page.getByRole('row').filter({ hasText: title });
  }

  async printContentRow(title: string): Promise<void> {
    try {
      const row = this.getContentRow(title).first();
      await expect(row).toBeVisible();
      console.log('Content Row:', await row.innerText());
    } catch (error) {
      throw new Error(`Failed to print content row "${title}": ${this.errorMessage(error)}`);
    }
  }

  async updateTitle(currentTitle: string, updatedTitle: string): Promise<void> {
    try {
      const row = this.getContentRow(currentTitle);
      await expect(row).toHaveCount(1);
      await row.locator('path').first().click();

      const titleInput = this.page.locator('input[name="f_title"]');
      await expect(titleInput).toBeVisible();
      await titleInput.fill(updatedTitle);
      await this.page.getByRole('button', { name: 'Update' }).click();

      await expect(this.page.getByRole('alert')).toBeVisible();
      await expect(this.getContentRow(updatedTitle)).toContainText('TRAFFIC UPDATES');
    } catch (error) {
      throw new Error(`Failed to update content "${currentTitle}": ${this.errorMessage(error)}`);
    }
  }

  async openDeleteConfirmation(title: string): Promise<void> {
    try {
      const row = this.getContentRow(title);
      await expect(row).toHaveCount(1);
      await row.locator('path').nth(2).click();
      await expect(this.page.getByRole('heading', { name: 'DELETE RECORD X' })).toBeVisible();
    } catch (error) {
      throw new Error(`Failed to open delete confirmation for "${title}": ${this.errorMessage(error)}`);
    }
  }

  async closeDeleteConfirmation(): Promise<void> {
    try {
      const dialog = this.page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await dialog.getByText('X', { exact: true }).click();
      await expect(dialog).toBeHidden();
    } catch (error) {
      throw new Error(`Failed to close delete confirmation: ${this.errorMessage(error)}`);
    }
  }

  async cancelDelete(): Promise<void> {
    try {
      await this.page.getByRole('button', { name: 'No', exact: true }).click();
      await expect(this.page.getByRole('dialog')).toBeHidden();
    } catch (error) {
      throw new Error(`Failed to cancel content deletion: ${this.errorMessage(error)}`);
    }
  }

  async confirmDelete(title: string): Promise<void> {
    try {
      await this.page.getByRole('button', { name: 'Yes', exact: true }).click();
      await expect(this.getContentRow(title)).toContainText('SENT_FOR_DELETION');
      await expect(this.page.getByText('Deleted Successfully', { exact: true })).toBeVisible();
      await this.page.getByRole('button', { name: 'Close' }).click();
    } catch (error) {
      throw new Error(`Failed to confirm deletion for "${title}": ${this.errorMessage(error)}`);
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
