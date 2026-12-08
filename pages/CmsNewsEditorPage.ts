import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { loginToCms as loginToConfiguredCms } from '../utils/cmsLogin';

export class CmsNewsEditorPage extends BasePage {
  readonly titleInput: Locator;
  readonly saveButton: Locator;
  readonly validationMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.titleInput = page.getByLabel(/title/i)
      .or(page.getByPlaceholder(/title/i))
      .or(page.locator('input[name*="title" i], input[placeholder*="title" i]'))
      .first();
    this.saveButton = page.getByRole('button', { name: /save|publish|submit/i }).first();
    this.validationMessage = page.getByRole('alert')
      .or(page.locator('.invalid-feedback, .text-danger'))
      .first();
  }

  async prepareForEditing(newsUrl: string, cmsUrl: string, username: string, password: string): Promise<void> {
    try {
      await this.navigate(newsUrl);
      await loginToConfiguredCms(this.page, cmsUrl, username, password);
    } catch (error) {
      throw new Error("prepareForEditing failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async enterTitle(title: string): Promise<void> {
    try {
      await expect(this.titleInput).toBeVisible();
      await this.titleInput.fill(title);
    } catch (error) {
      throw new Error("enterTitle failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getTitleLength(): Promise<number> {
    try {
      return (await this.titleInput.inputValue()).length;
    } catch (error) {
      throw new Error("getTitleLength failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async attemptSave(): Promise<void> {
    try {
      await expect(this.saveButton).toBeVisible();
      await this.saveButton.click();
    } catch (error) {
      throw new Error("attemptSave failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
